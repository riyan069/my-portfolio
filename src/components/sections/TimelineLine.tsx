"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring } from "motion/react";

/** Timeline spine that draws itself as you scroll through the section. */
export function TimelineLine() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  return (
    <div ref={ref} aria-hidden="true" className="absolute top-2 bottom-2 left-2 w-px md:left-1/4">
      <span className="absolute inset-0 bg-line-strong" />
      <motion.span className="absolute inset-0 origin-top bg-accent" style={{ scaleY }} />
    </div>
  );
}
