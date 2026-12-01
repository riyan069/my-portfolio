"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { SmoothScroll } from "./SmoothScroll";
import { UIProvider } from "./UIState";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", stiffness: 380, damping: 32 }}>
      <SmoothScroll>
        <UIProvider>{children}</UIProvider>
      </SmoothScroll>
    </MotionConfig>
  );
}
