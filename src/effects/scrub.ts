import {
  STATIC_RUNWAYS,
  clamp,
  easeOutCubic,
  whileNotMatching,
} from '../lib/motion';

/*
 * Scroll-scrubbed runways. Each [data-scrub] section is taller than the viewport and has a sticky pin.
 * Progress through the section is written to CSS custom properties that portfolio.css animates:
 *   --p      eased progress 0..1 (all runways)
 *   --zoom   "EV charging." zoom-in (handoff)
 *   --stage  role card growth, starts after the zoom (handoff)
 *   --exit   fade-out once the pin releases (handoff)
 *   --w      per-word highlight (words)
 */

const VARS = ['--p', '--zoom', '--stage', '--exit'] as const;

function setVar(el: HTMLElement, name: string, value: number) {
  el.style.setProperty(name, value.toFixed(4));
}

function renderSection(section: HTMLElement) {
  const distance = section.offsetHeight - window.innerHeight;
  const raw =
    distance > 0
      ? clamp(-section.getBoundingClientRect().top / distance, 0, 1)
      : 1;
  const p = easeOutCubic(raw);
  setVar(section, '--p', p);

  let stageP = p;
  if (section.dataset.scrub === 'handoff') {
    stageP = easeOutCubic(clamp((raw - 0.4) / 0.6, 0, 1));
    setVar(section, '--zoom', clamp(raw / 0.52, 0, 1));
    setVar(section, '--stage', stageP);
    const pin = section.querySelector<HTMLElement>('.handoff-pin');
    const pinTop = pin?.getBoundingClientRect().top ?? 0;
    setVar(
      section,
      '--exit',
      clamp(-pinTop / Math.max(window.innerHeight * 0.35, 1), 0, 1),
    );
  }

  const target = section.querySelector<HTMLElement>('[data-progress-target]');
  if (target) setVar(target, '--p', stageP);

  const words = section.querySelectorAll<HTMLElement>('[data-word]');
  words.forEach((word, index) => {
    const start = index / words.length;
    const progress = clamp((p - start) * words.length * 0.72, 0, 1);
    setVar(word, '--w', progress);
  });
}

/** Static layout: everything fully revealed, no fade. */
function revealAll(sections: HTMLElement[]) {
  sections.forEach((section) => {
    VARS.forEach((name) => setVar(section, name, name === '--exit' ? 0 : 1));
    section
      .querySelectorAll<HTMLElement>('[data-progress-target]')
      .forEach((el) => setVar(el, '--p', 1));
    section
      .querySelectorAll<HTMLElement>('[data-word]')
      .forEach((el) => setVar(el, '--w', 1));
  });
}

export function startScrub(root: ParentNode = document): () => void {
  const sections = [...root.querySelectorAll<HTMLElement>('[data-scrub]')];
  if (!sections.length) return () => {};

  return whileNotMatching(
    STATIC_RUNWAYS,
    () => {
      let frame = 0;
      const render = () => {
        frame = 0;
        sections.forEach(renderSection);
      };
      const requestRender = () => {
        if (!frame) frame = requestAnimationFrame(render);
      };

      render();
      window.addEventListener('scroll', requestRender, { passive: true });
      window.addEventListener('resize', requestRender);
      return () => {
        cancelAnimationFrame(frame);
        window.removeEventListener('scroll', requestRender);
        window.removeEventListener('resize', requestRender);
      };
    },
    () => revealAll(sections),
  );
}
