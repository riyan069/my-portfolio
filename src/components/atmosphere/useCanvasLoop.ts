"use client";

import { useEffect, type RefObject } from "react";
import { atmosphereDpr } from "@/lib/atmosphere";
import { isFastScrolling, onFrame } from "@/lib/ticker";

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
  /** Frame-rate cap (default 30 — ambient). */
  fps?: number;
  /** Cleanup for anything setup attached (listeners, GL resources). */
  dispose?: (ctx: C) => void;
};

/**
 * Shared render loop for atmosphere canvases:
 *  - DPR-aware sizing via ResizeObserver (reduced DPR on touch screens)
 *  - runs on the shared ticker (30fps ambient by default); pauses off-screen,
 *    in hidden tabs and during fast scrolling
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
    let first = true;
    // ambient: 30fps on the shared ticker; skipped off-screen and while fast-scrolling
    const tick = onFrame((t, dt) => {
      if (!inView || (!first && isFastScrolling())) return;
      opts.frame(api, t, dt);
      if (first) {
        first = false;
        canvas.dataset.ready = "true";
      }
    }, opts.fps ?? 30);
    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
    });
    io.observe(canvas);
    return () => {
      tick.off();
      ro.disconnect();
      io.disconnect();
      opts.dispose?.(ctx);
    };
    // options are stable per mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref]);
}
