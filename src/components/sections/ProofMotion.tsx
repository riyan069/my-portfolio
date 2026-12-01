"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** Scroll-staged entrance for the product frame: it settles into place as you arrive. */
export function ProofMotion() {
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        "[data-proof-frame]",
        { scale: 0.92, rotateX: 8, transformPerspective: 1400, transformOrigin: "50% 0%" },
        {
          scale: 1,
          rotateX: 0,
          ease: "none",
          scrollTrigger: { trigger: "[data-proof-frame]", start: "top 95%", end: "top 35%", scrub: true },
        },
      );
    });
    return () => mm.revert();
  }, []);
  return null;
}
