"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** Scroll-linked parallax for the hero: copy drifts up faster than the diagram. */
export function HeroMotion() {
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const trigger = { trigger: "#top", start: "top top", end: "bottom top", scrub: true };
      gsap.to("[data-hero-copy]", { yPercent: -18, opacity: 0.15, ease: "none", scrollTrigger: trigger });
      gsap.to("[data-hero-diagram]", { yPercent: -8, ease: "none", scrollTrigger: trigger });
      gsap.to("[data-hero-grid]", { yPercent: 12, ease: "none", scrollTrigger: trigger });
    });
    return () => mm.revert();
  }, []);
  return null;
}
