/* Portfolio DOM runtime (scroll snap, scrub, typewriter, energy field). */
import runtimeSource from "./runtime.raw.js?raw";

export function startPortfolioRuntime(): () => void {
  let cancelled = false;
  const timers = new Set<ReturnType<typeof setTimeout>>();
  const rafs = new Set<number>();
  const listeners: Array<{
    target: EventTarget;
    type: string;
    handler: EventListenerOrEventListenerObject;
    options?: boolean | AddEventListenerOptions;
  }> = [];

  const setTimeoutTracked = ((
    handler: TimerHandler,
    timeout?: number,
    ...args: unknown[]
  ) => {
    const id = window.setTimeout(
      (...cbArgs: unknown[]) => {
        timers.delete(id);
        if (!cancelled && typeof handler === "function") {
          (handler as (...a: unknown[]) => void)(...cbArgs);
        }
      },
      timeout,
      ...args,
    );
    timers.add(id);
    return id;
  }) as typeof window.setTimeout;

  const requestAnimationFrameTracked = ((cb: FrameRequestCallback) => {
    const id = window.requestAnimationFrame((time) => {
      rafs.delete(id);
      if (!cancelled) cb(time);
    });
    rafs.add(id);
    return id;
  }) as typeof window.requestAnimationFrame;

  const addEventListenerTracked = ((
    type: string,
    handler: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions,
  ) => {
    window.addEventListener(type, handler, options);
    listeners.push({ target: window, type, handler, options });
  }) as typeof window.addEventListener;

  const run = new Function(
    "setTimeout",
    "requestAnimationFrame",
    "addEventListener",
    runtimeSource,
  );

  run(setTimeoutTracked, requestAnimationFrameTracked, addEventListenerTracked);

  return () => {
    cancelled = true;
    timers.forEach((id) => clearTimeout(id));
    timers.clear();
    rafs.forEach((id) => cancelAnimationFrame(id));
    rafs.clear();
    listeners.forEach(({ target, type, handler, options }) => {
      target.removeEventListener(type, handler, options as never);
    });
    listeners.length = 0;
  };
}
