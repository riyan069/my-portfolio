"use client";

import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode } from "react";
import type Lenis from "lenis";
import { useReducedMotionPref } from "@/lib/use-media";
import { onFrame, scrollState } from "@/lib/ticker";

type ScrollApi = {
  /** Smoothly scroll to a section id (or "top"). Moves focus for keyboard/screen-reader users. */
  scrollTo: (id: string) => void;
  /** Pause / resume scrolling (e.g. while a modal is open). */
  lock: (locked: boolean) => void;
};

const ScrollContext = createContext<ScrollApi | null>(null);

export function useScrollApi(): ScrollApi {
  const ctx = useContext(ScrollContext);
  if (!ctx) throw new Error("useScrollApi must be used inside <SmoothScroll>");
  return ctx;
}

export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduced = useReducedMotionPref();
  const lenisRef = useRef<Lenis | null>(null);

  // Inertial scrolling, loaded after first paint so it never delays LCP.
  useEffect(() => {
    if (reduced) return;
    let disposed = false;
    let cleanup = () => {};
    Promise.all([import("lenis"), import("@/lib/gsap")]).then(([{ default: LenisCtor }, { ScrollTrigger }]) => {
      if (disposed) return;
      // a lighter lerp keeps scrolling responsive (less perceived lag)
      const lenis = new LenisCtor({ lerp: 0.16, wheelMultiplier: 1, anchors: false });
      lenisRef.current = lenis;
      lenis.on("scroll", (l: Lenis) => {
        scrollState.velocity = l.velocity;
        ScrollTrigger.update();
      });
      // driven by the one shared ticker (no second rAF loop)
      const tick = onFrame((t) => lenis.raf(t * 1000), 60);
      cleanup = () => {
        tick.off();
        lenis.destroy();
        lenisRef.current = null;
        scrollState.velocity = 0;
      };
    });
    return () => {
      disposed = true;
      cleanup();
    };
  }, [reduced]);

  const scrollTo = useCallback((id: string) => {
    const el = id === "top" ? document.body : document.getElementById(id);
    if (!el) return;
    const focusTarget = () => {
      const heading = id === "top" ? document.getElementById("top") : el;
      if (heading instanceof HTMLElement) {
        if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
        heading.focus({ preventScroll: true });
      }
    };
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(id === "top" ? 0 : el, { offset: 0, duration: 1.2, onComplete: focusTarget });
    } else {
      if (id === "top") window.scrollTo({ top: 0 });
      else el.scrollIntoView();
      focusTarget();
    }
    history.replaceState(null, "", id === "top" ? "/" : `#${id}`);
  }, []);

  // Ref-counted: stacked overlays (case study + skill sheet) unlock only when the last closes.
  const locks = useRef(0);
  const lock = useCallback((locked: boolean) => {
    locks.current = Math.max(0, locks.current + (locked ? 1 : -1));
    const on = locks.current > 0;
    const lenis = lenisRef.current;
    if (lenis) {
      if (on) lenis.stop();
      else lenis.start();
    }
    document.documentElement.style.overflow = on ? "hidden" : "";
  }, []);

  return <ScrollContext.Provider value={{ scrollTo, lock }}>{children}</ScrollContext.Provider>;
}
