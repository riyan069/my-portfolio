/**
 * One shared requestAnimationFrame loop for every continuous animation
 * (Lenis, background canvases, the request diagram, the graph, the cursor).
 * Each subscriber declares an fps cap: interactive work runs at 60, ambient
 * loops at 30. Skips work while the tab is hidden.
 */
type Sub = { fn: (t: number, dt: number) => void; fps: number; last: number };

const subs = new Set<Sub>();
let raf = 0;

/** Latest scroll velocity in px/frame (written by the smooth-scroll provider). */
export const scrollState = { velocity: 0 };

/** True while the page is being scrolled fast — ambient layers pause. */
export const isFastScrolling = () => Math.abs(scrollState.velocity) > 14;

function loop(now: number) {
  raf = requestAnimationFrame(loop);
  if (document.hidden) return;
  for (const s of subs) {
    const min = 1000 / s.fps - 2;
    if (now - s.last < min) continue;
    const dt = s.last ? Math.min(0.1, (now - s.last) / 1000) : 1 / s.fps;
    s.last = now;
    s.fn(now / 1000, dt);
  }
}

export type TickerHandle = { setFps: (fps: number) => void; off: () => void };

export function onFrame(fn: (t: number, dt: number) => void, fps = 60): TickerHandle {
  const s: Sub = { fn, fps, last: 0 };
  subs.add(s);
  if (!raf) raf = requestAnimationFrame(loop);
  return {
    setFps: (f) => {
      s.fps = f;
    },
    off: () => {
      subs.delete(s);
      if (subs.size === 0 && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    },
  };
}
