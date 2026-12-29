import {
  REDUCED_MOTION,
  STATIC_RUNWAYS,
  clamp,
  whileNotMatching,
} from '../lib/motion';

/*
 * Soft settle-snap (no CSS scroll-snap). After scrolling stops, nudges to the next/previous
 * [data-snap] section in the scroll direction, but only when it is close (about half a viewport),
 * so long jumps never happen. Skipped while a scrub runway is active, during middle-click
 * autoscroll and at the bottom of the page. From the hero, a small downward nudge commits
 * to the next section so the page never rests half-way out of the hero.
 */

const NAV_HEIGHT = 52;
const MIN_DELTA = 18;
const MAX_SETTLE_VELOCITY = 1.85;

export function startSoftSnap(root: ParentNode = document): () => void {
  return whileNotMatching(REDUCED_MOTION, () => run(root));
}

function run(root: ParentNode): () => void {
  const sections = [...root.querySelectorAll<HTMLElement>('[data-snap]')];
  const scrubs = [...root.querySelectorAll<HTMLElement>('[data-scrub]')];
  const hero = root.querySelector<HTMLElement>('.hero');
  const staticRunways = window.matchMedia(STATIC_RUNWAYS);

  let settleTimer = 0;
  let snapTimer = 0;
  let snapping = false;
  let middleScroll = false;
  let lastY = window.scrollY;
  let lastTs = performance.now();
  let velocity = 0;
  let gestureDelta = 0;

  const maxScroll = () =>
    Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

  const targetFor = (el: HTMLElement) => {
    const top = el.getBoundingClientRect().top + window.scrollY;
    const height = el.offsetHeight;
    const centered =
      el.dataset.snap === 'center' && height <= window.innerHeight * 1.35;
    const y = centered
      ? top + height / 2 - window.innerHeight / 2
      : top - NAV_HEIGHT;
    return clamp(y, 0, maxScroll());
  };

  const inHeroZone = () => {
    if (!hero) return window.scrollY < window.innerHeight * 0.45;
    const rect = hero.getBoundingClientRect();
    return (
      rect.bottom > window.innerHeight * 0.55 &&
      rect.top < window.innerHeight * 0.35
    );
  };

  const insideScrub = () =>
    !staticRunways.matches &&
    scrubs.some((section) => {
      const rect = section.getBoundingClientRect();
      return (
        rect.top < window.innerHeight * 0.35 &&
        rect.bottom > window.innerHeight * 0.65
      );
    });

  const pickDirectional = (dir: 1 | -1) => {
    if (dir > 0) {
      return sections.find((el) => targetFor(el) > window.scrollY + 28) ?? null;
    }
    for (let i = sections.length - 1; i >= 0; i--) {
      if (targetFor(sections[i]) < window.scrollY - 28) return sections[i];
    }
    return sections[0] ?? null;
  };

  const snapTo = (el: HTMLElement, durationMs: number) => {
    const target = targetFor(el);
    if (Math.abs(target - window.scrollY) < MIN_DELTA) return;
    snapping = true;
    window.scrollTo({ top: target, behavior: 'smooth' });
    window.clearTimeout(snapTimer);
    snapTimer = window.setTimeout(() => {
      snapping = false;
    }, durationMs);
  };

  const settle = () => {
    settleTimer = 0;
    if (middleScroll || snapping) return;
    if (Math.abs(velocity) > MAX_SETTLE_VELOCITY) return;
    // Let scrubs play out, and don't yank the footer away at the bottom.
    if (insideScrub() || window.scrollY >= maxScroll() - 64) {
      gestureDelta = 0;
      return;
    }
    const fromHero = inHeroZone();
    const downNeed = fromHero ? 3 : 10;
    const upNeed = fromHero ? 14 : 10;
    const dir = gestureDelta > downNeed ? 1 : gestureDelta < -upNeed ? -1 : 0;
    gestureDelta = 0;
    if (!dir) return;
    const el = pickDirectional(dir);
    if (!el) return;
    const delta = targetFor(el) - window.scrollY;
    if (Math.abs(delta) < MIN_DELTA) return;
    // Outside the hero, only settle within ~half a viewport (no giant section skips).
    if (!fromHero && Math.abs(delta) > window.innerHeight * 0.55) return;
    snapTo(el, fromHero ? 720 : 520);
  };

  const scheduleSettle = (ms: number) => {
    window.clearTimeout(settleTimer);
    settleTimer = window.setTimeout(settle, ms);
  };

  const onScroll = () => {
    const now = performance.now();
    const dy = window.scrollY - lastY;
    velocity = dy / Math.max(1, now - lastTs);
    gestureDelta += dy;
    lastY = window.scrollY;
    lastTs = now;
    if (snapping || middleScroll) return;
    scheduleSettle(inHeroZone() ? 70 : 140);
  };

  // A small wheel tick down from the hero jumps straight to the next section.
  const onWheel = (event: WheelEvent) => {
    if (snapping || middleScroll || event.ctrlKey) return;
    if (!inHeroZone() || event.deltaY < 2) return;
    const next = pickDirectional(1);
    if (!next || next === hero) return;
    event.preventDefault();
    gestureDelta = 0;
    snapTo(next, 720);
  };

  const onMouseDown = (event: MouseEvent) => {
    if (event.button === 1) middleScroll = true;
  };
  const onMouseUp = (event: MouseEvent) => {
    if (event.button !== 1) return;
    middleScroll = false;
    scheduleSettle(180);
  };
  const onBlur = () => {
    middleScroll = false;
  };

  window.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);
  window.addEventListener('blur', onBlur);

  return () => {
    window.clearTimeout(settleTimer);
    window.clearTimeout(snapTimer);
    window.removeEventListener('wheel', onWheel);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('mousedown', onMouseDown);
    window.removeEventListener('mouseup', onMouseUp);
    window.removeEventListener('blur', onBlur);
  };
}
