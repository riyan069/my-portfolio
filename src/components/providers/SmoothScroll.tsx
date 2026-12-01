"use client";

import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotionPref } from "@/lib/use-media";

gsap.registerPlugin(ScrollTrigger);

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

  useEffect(() => {
    if (reduced) return;
    const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, anchors: false });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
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

  const lock = useCallback((locked: boolean) => {
    const lenis = lenisRef.current;
    if (lenis) {
      if (locked) lenis.stop();
      else lenis.start();
    }
    document.documentElement.style.overflow = locked ? "hidden" : "";
  }, []);

  return <ScrollContext.Provider value={{ scrollTo, lock }}>{children}</ScrollContext.Provider>;
}
