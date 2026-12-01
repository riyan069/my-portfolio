"use client";

import { useEffect } from "react";

/** Scroll-staged entrance for the product frame: it settles into place as you arrive. */
export function ProofMotion() {
  useEffect(() => {
    let revert = () => {};
    let disposed = false;
    import("@/lib/gsap").then(({ gsap }) => {
      if (disposed) return;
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
      revert = () => mm.revert();
    });
    return () => {
      disposed = true;
      revert();
    };
  }, []);
  return null;
}
