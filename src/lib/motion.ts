/** Media queries shared by the scroll and pointer effects. Keep in sync with portfolio.css. */
export const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

/** Below this width, or with reduced motion, the scroll runways render as static sections. */
export const STATIC_RUNWAYS = `(max-width: 900px), ${REDUCED_MOTION}`;

export const FINE_POINTER = '(pointer: fine)';

export const clamp = (n: number, min: number, max: number) =>
  Math.min(Math.max(n, min), max);

export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Runs `start` while `query` does not match and stops it when it does.
 * Returns a cleanup that stops everything.
 */
export function whileNotMatching(
  query: string,
  start: () => () => void,
  onMatch?: () => void,
): () => void {
  const media = window.matchMedia(query);
  let stop: (() => void) | null = null;

  const sync = () => {
    if (media.matches) {
      stop?.();
      stop = null;
      onMatch?.();
    } else if (!stop) {
      stop = start();
    }
  };

  sync();
  media.addEventListener('change', sync);
  return () => {
    media.removeEventListener('change', sync);
    stop?.();
  };
}
