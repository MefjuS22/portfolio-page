import { FINE_POINTER, REDUCED_MOTION, whileNotMatching } from '../lib/motion';

/*
 * Pointer-following "charging network" behind the page: a soft spotlight (CSS vars on .page-glow)
 * and a canvas of nodes that light up near the cursor with small arcs between them.
 * Only on fine pointers without reduced motion. The animation loop pauses after IDLE_MS without
 * pointer movement and resumes on the next move, so an idle tab costs no CPU.
 */

const IDLE_MS = 4000;
const EASE = 0.05;

type Node = {
  x: number;
  y: number;
  ox: number;
  oy: number;
  phase: number;
  seed: number;
  i: number;
  light: number;
  dist: number;
};

type Flow = {
  fromCursor: boolean;
  a: number;
  b: number;
  seed: number;
  age: number;
  life: number;
  strength: number;
};

/** Deterministic pseudo-random 0..1 so the node layout is stable across resizes. */
const hash = (n: number) => {
  const s = Math.sin(n) * 43758.5453;
  return s - Math.floor(s);
};

export function startEnergyField(
  glow: HTMLElement,
  canvas: HTMLCanvasElement,
): () => void {
  return whileNotMatching(REDUCED_MOTION, () => {
    if (!window.matchMedia(FINE_POINTER).matches) return () => {};
    return run(glow, canvas);
  });
}

function run(glow: HTMLElement, canvas: HTMLCanvasElement): () => void {
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return () => {};

  let w = 0;
  let h = 0;
  let t = 0;
  let gap = 128;
  let nodes: Node[] = [];
  let flows: Flow[] = [];
  let reshuffleIn = 0;

  // Eased cursor (mx/my) chasing the real one (tx/ty); smear drives the blob parallax.
  let mx = window.innerWidth * 0.5;
  let my = window.innerHeight * 0.42;
  let tx = mx;
  let ty = my;
  let smearX = 0;
  let smearY = 0;
  let smearTx = 0;
  let smearTy = 0;

  let frame = 0;
  let lastMove = performance.now();

  const rebuild = () => {
    const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1), 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.max(1, Math.floor(w * dpr));
    canvas.height = Math.max(1, Math.floor(h * dpr));
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    gap = w < 700 ? 120 : 140;

    const count = Math.max(18, Math.floor((w * h) / (gap * gap * 1.55)));
    nodes = Array.from({ length: count }, (_, i) => {
      const ox = hash(i * 17.13 + 2.1) * w;
      const oy = hash(i * 9.77 + 5.4) * h;
      return {
        x: ox,
        y: oy,
        ox,
        oy,
        phase: hash(i * 3.1) * Math.PI * 2,
        seed: i * 41.7,
        i,
        light: 0,
        dist: 0,
      };
    });
    mx = tx = w * 0.5;
    my = ty = h * 0.42;
    flows = [];
    reshuffleIn = 0;
  };

  /** `color` contains the literal ALPHA, replaced per gradient stop. */
  const drawSoftDot = (
    x: number,
    y: number,
    radius: number,
    color: string,
    alpha: number,
  ) => {
    if (alpha < 0.02 || radius < 0.2) return;
    const r = Math.max(radius * 2.4, 3.5);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color.replace('ALPHA', Math.min(1, alpha).toFixed(3)));
    g.addColorStop(0.35, color.replace('ALPHA', (alpha * 0.45).toFixed(3)));
    g.addColorStop(1, color.replace('ALPHA', '0'));
    ctx.beginPath();
    ctx.fillStyle = g;
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };

  const strokePath = (pts: { x: number; y: number }[]) => {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();
  };

  /** Jittery "electric" arc between two points, drawn as a glow plus a bright core. */
  const drawArc = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    energy: number,
    seed: number,
  ) => {
    if (energy < 0.06) return;
    const steps = 5;
    const pts = [{ x: x1, y: y1 }];
    const ox = -(y2 - y1);
    const oy = x2 - x1;
    const len = Math.hypot(ox, oy) || 1;
    for (let i = 1; i < steps; i++) {
      const p = i / steps;
      const amp = (3 + energy * 6) * Math.sin(Math.PI * p);
      const j = (hash(seed + i * 17 + Math.floor(t * 0.006)) - 0.5) * 2;
      const wobble = Math.sin(t * 0.01 + seed + i) * energy * 0.85;
      pts.push({
        x: x1 + (x2 - x1) * p + (ox / len) * (amp * j + wobble),
        y: y1 + (y2 - y1) * p + (oy / len) * (amp * j - wobble * 0.5),
      });
    }
    pts.push({ x: x2, y: y2 });

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = `rgba(90, 190, 255, ${0.04 + energy * 0.12})`;
    ctx.lineWidth = 2.2 + energy * 1.4;
    strokePath(pts);
    ctx.strokeStyle = `rgba(210, 242, 255, ${0.07 + energy * 0.2})`;
    ctx.lineWidth = 0.9 + energy * 0.45;
    strokePath(pts);
  };

  const addFlow = (from: Node | null, to: Node, life: number) => {
    flows.push({
      fromCursor: from === null,
      a: from ? from.i : -1,
      b: to.i,
      seed: (from ? from.seed : 11.3) + to.seed,
      age: 0,
      life,
      strength: 0.32 + Math.random() * 0.3,
    });
  };

  /** Every few seconds: drop the oldest arcs, add one from the cursor and 1–2 between lit nodes. */
  const reshuffleFlows = (lit: Node[]) => {
    if (lit.length < 2) return;
    const maxLink2 = (gap * 1.95) ** 2;
    if (flows.length > 12) {
      flows.sort((u, v) => v.age / v.life - u.age / u.life);
      flows.length = 9;
    }
    const hub = lit[Math.floor(Math.random() * Math.min(lit.length, 8))];
    if (hub.light >= 0.28)
      addFlow(null, hub, 180 + Math.floor(Math.random() * 90));

    const edgeAdds = 1 + Math.floor(Math.random() * 2);
    let added = 0;
    for (let tries = 0; added < edgeAdds && tries < 28; tries++) {
      const a = lit[Math.floor(Math.random() * lit.length)];
      const b = lit[Math.floor(Math.random() * lit.length)];
      if (a.i === b.i) continue;
      const d2 = (a.ox - b.ox) ** 2 + (a.oy - b.oy) ** 2;
      if (d2 > maxLink2 || d2 < gap * gap * 0.3) continue;
      const exists = flows.some(
        (f) =>
          !f.fromCursor &&
          ((f.a === a.i && f.b === b.i) || (f.a === b.i && f.b === a.i)),
      );
      if (exists) continue;
      addFlow(a, b, 170 + Math.floor(Math.random() * 140));
      added += 1;
    }
  };

  const updateNodes = () => {
    const reach = Math.min(w, h) * 0.62;
    const lit: Node[] = [];
    for (const n of nodes) {
      const dx = n.ox - mx;
      const dy = n.oy - my;
      const dist = Math.hypot(dx, dy) || 1;
      n.light = Math.max(0, 1 - dist / reach);
      n.dist = dist;
      if (n.light > 0.06) {
        // Nodes near the cursor are pushed slightly away from it.
        const force = Math.min(28, 5200 / (dist + 60)) * (0.08 + n.light);
        n.x += (n.ox - (dx / dist) * force * 0.28 - n.x) * 0.07;
        n.y += (n.oy - (dy / dist) * force * 0.28 - n.y) * 0.07;
      } else {
        n.x += (n.ox - n.x) * 0.09;
        n.y += (n.oy - n.y) * 0.09;
      }
      if (n.light > 0.18) lit.push(n);
    }
    return lit.sort((a, b) => a.dist - b.dist);
  };

  const drawFlows = () => {
    for (let i = flows.length - 1; i >= 0; i--) {
      const f = flows[i];
      f.age += 1;
      const lifeT = f.age / f.life;
      if (lifeT >= 1) {
        flows.splice(i, 1);
        continue;
      }
      const fade =
        lifeT < 0.22 ? lifeT / 0.22 : lifeT > 0.78 ? (1 - lifeT) / 0.22 : 1;
      const b = nodes[f.b];
      const a = f.fromCursor ? null : nodes[f.a];
      // Age out faster when an endpoint has left the light.
      if (!b || b.light < 0.1 || (!f.fromCursor && (!a || a.light < 0.1))) {
        f.age += 2;
        continue;
      }
      const pulse = 0.88 + 0.12 * Math.sin(t * 0.018 + f.seed);
      const energy =
        Math.min(a ? a.light : 1, b.light) * f.strength * fade * pulse;
      drawArc(a ? a.x : mx, a ? a.y : my, b.x, b.y, energy, f.seed);
    }
  };

  const drawNodes = () => {
    for (const n of nodes) {
      if (n.light < 0.08) continue;
      const pulse = 0.86 + 0.14 * Math.sin(t * 0.018 + n.phase);
      const color =
        n.light > 0.58
          ? 'rgba(255, 236, 170, ALPHA)'
          : 'rgba(140, 214, 255, ALPHA)';
      drawSoftDot(
        n.x,
        n.y,
        1.4 + n.light * 2.1 * pulse,
        color,
        0.08 + n.light * 0.42 * pulse,
      );
    }
  };

  const drawCursor = () => {
    const pulse = 0.88 + 0.12 * Math.sin(t * 0.022);
    drawSoftDot(
      mx,
      my,
      3.2 * pulse,
      'rgba(255, 246, 210, ALPHA)',
      0.55 * pulse,
    );
    drawSoftDot(mx, my, 9 * pulse, 'rgba(77, 196, 255, ALPHA)', 0.18 * pulse);
    ctx.beginPath();
    ctx.strokeStyle = `rgba(120, 210, 255, ${0.14 * pulse})`;
    ctx.lineWidth = 1.25;
    ctx.arc(mx, my, 14 + 2 * pulse, 0, Math.PI * 2);
    ctx.stroke();
  };

  const tick = () => {
    frame = 0;
    t += 1;
    mx += (tx - mx) * EASE;
    my += (ty - my) * EASE;
    smearX += (smearTx - smearX) * EASE;
    smearY += (smearTy - smearY) * EASE;
    if ((t & 1) === 0) {
      glow.style.setProperty('--x', `${(mx / Math.max(w, 1)) * 100}%`);
      glow.style.setProperty('--y', `${(my / Math.max(h, 1)) * 100}%`);
      glow.style.setProperty('--mx', smearX.toFixed(2));
      glow.style.setProperty('--my', smearY.toFixed(2));
    }

    ctx.clearRect(0, 0, w, h);
    const lit = updateNodes();
    if (reshuffleIn <= 0) {
      reshuffleFlows(lit);
      reshuffleIn = 110 + Math.floor(Math.random() * 70);
    } else {
      reshuffleIn -= 1;
    }
    drawFlows();
    drawNodes();
    drawCursor();

    if (performance.now() - lastMove < IDLE_MS)
      frame = requestAnimationFrame(tick);
  };

  const wake = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };

  const onPointerMove = (event: PointerEvent) => {
    tx = event.clientX;
    ty = event.clientY;
    smearTx = (event.clientX / Math.max(window.innerWidth, 1) - 0.5) * 24;
    smearTy = (event.clientY / Math.max(window.innerHeight, 1) - 0.5) * 16;
    lastMove = performance.now();
    wake();
  };

  const onResize = () => {
    rebuild();
    lastMove = performance.now();
    wake();
  };

  rebuild();
  wake();
  window.addEventListener('resize', onResize);
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('pointermove', onPointerMove);
    ctx.clearRect(0, 0, w, h);
  };
}
