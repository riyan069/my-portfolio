"use client";

import { useEffect, type RefObject } from "react";
import { atmosphereDpr } from "@/lib/atmosphere";

export type LoopApi<C> = {
  ctx: C;
  width: number; // CSS px
  height: number;
  dpr: number;
};

type Options<C> = {
  setup: (canvas: HTMLCanvasElement) => C | null;
  resize?: (api: LoopApi<C>) => void;
  frame: (api: LoopApi<C>, t: number, dt: number) => void;
  /** Called if setup fails (e.g. no WebGL): keep the static fallback. */
  onFail?: () => void;
  /** Cleanup for anything setup attached (listeners, GL resources). */
  dispose?: (ctx: C) => void;
};

/**
 * Shared render loop for atmosphere canvases:
 *  - DPR-aware sizing via ResizeObserver (reduced DPR on touch screens)
 *  - pauses when the canvas is off-screen or the tab is hidden
 *  - capped at the display refresh (rAF), skips frames > 60fps
 *  - marks the canvas ready (fade-in) after the first frame
 */
export function useCanvasLoop<C>(ref: RefObject<HTMLCanvasElement | null>, opts: Options<C>) {
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = opts.setup(canvas);
    if (!ctx) {
      opts.onFail?.();
      return;
    }
    const api: LoopApi<C> = { ctx, width: 0, height: 0, dpr: atmosphereDpr() };
    const size = () => {
      const r = canvas.getBoundingClientRect();
      api.width = Math.max(1, r.width);
      api.height = Math.max(1, r.height);
      api.dpr = atmosphereDpr();
      canvas.width = Math.round(api.width * api.dpr);
      canvas.height = Math.round(api.height * api.dpr);
      opts.resize?.(api);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(canvas);

    let inView = false;
    let pageVisible = document.visibilityState === "visible";
    let raf = 0;
    let last = 0;
    let first = true;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!inView || !pageVisible) return;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      if (now - last < 15) return; // ~60fps cap on high-refresh screens
      last = now;
      opts.frame(api, now / 1000, dt);
      if (first) {
        first = false;
        canvas.dataset.ready = "true";
      }
    };
    raf = requestAnimationFrame(loop);
    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      last = 0;
    });
    io.observe(canvas);
    const onVis = () => {
      pageVisible = document.visibilityState === "visible";
      last = 0;
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      opts.dispose?.(ctx);
    };
    // options are stable per mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref]);
}
