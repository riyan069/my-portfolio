"use client";

import { useEffect, useRef } from "react";

/**
 * Opt-in performance HUD: add `?perf` to the URL. Shows rolling FPS, average and
 * worst frame time over the last second, and long tasks (> 50 ms). Uses its own
 * rAF on purpose so it measures the real frame cadence.
 */
export default function PerfOverlay() {
  const ref = useRef<HTMLPreElement>(null);
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let frames: number[] = [];
    let longTasks = 0;
    let worstTask = 0;
    let windowStart = last;
    let po: PerformanceObserver | null = null;
    try {
      po = new PerformanceObserver((list) =>
        list.getEntries().forEach((e) => {
          longTasks++;
          worstTask = Math.max(worstTask, e.duration);
        }),
      );
      po.observe({ type: "longtask", buffered: false });
    } catch {
      /* longtask unsupported */
    }
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      frames.push(now - last);
      last = now;
      if (now - windowStart >= 1000 && ref.current) {
        const avg = frames.reduce((a, b) => a + b, 0) / frames.length;
        const worst = Math.max(...frames);
        ref.current.textContent = `fps   ${(1000 / avg).toFixed(0)}\navg   ${avg.toFixed(1)} ms\nworst ${worst.toFixed(1)} ms\nlong  ${longTasks} (max ${worstTask.toFixed(0)} ms)`;
        frames = [];
        windowStart = now;
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      po?.disconnect();
    };
  }, []);
  return (
    <pre
      ref={ref}
      aria-hidden="true"
      className="fixed right-3 bottom-3 z-[99] rounded-lg bg-black/85 px-3 py-2 font-mono text-[11px] leading-4 text-[#7fd1a0]"
    >
      measuring…
    </pre>
  );
}
