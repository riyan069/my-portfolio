"use client";

import type { ReactNode } from "react";
import { LazyMotion, MotionConfig } from "motion/react";
import { SmoothScroll } from "./SmoothScroll";
import { UIProvider } from "./UIState";

/** Motion's animation features load after hydration, off the critical path. */
const loadFeatures = () => import("@/lib/motion-features").then((r) => r.default);

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", stiffness: 380, damping: 32 }}>
      <LazyMotion features={loadFeatures} strict>
        <SmoothScroll>
          <UIProvider>{children}</UIProvider>
        </SmoothScroll>
      </LazyMotion>
    </MotionConfig>
  );
}
