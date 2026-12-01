"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useMedia, useReducedMotionPref } from "@/lib/use-media";
import { useUI } from "@/components/providers/UIState";

const Cursor = dynamic(() => import("./Cursor"), { ssr: false });
const CommandPalette = dynamic(() => import("@/components/layout/CommandPalette"), { ssr: false });
const ProjectDetail = dynamic(() => import("@/components/sections/ProjectDetail"), { ssr: false });
const SkillSheet = dynamic(() => import("@/components/graph/SkillSheet"), { ssr: false });
const ResumeModal = dynamic(() => import("@/components/resume/ResumeModal"), { ssr: false });
const PerfOverlay = dynamic(() => import("@/components/dev/PerfOverlay"), { ssr: false });

/**
 * Lazy-loads heavy, non-critical interaction code after the page is idle:
 * custom cursor (fine pointers, motion allowed), command palette, case-study sheet.
 */
export function InteractionLayer() {
  // custom cursor: precise pointer AND wide screen only — never on touch / below 1280px
  const fine = useMedia("(hover: hover) and (pointer: fine) and (min-width: 1280px)");
  const reduced = useReducedMotionPref();
  const { paletteOpen, setPaletteOpen, project, skill, resumeOpen } = useUI();
  const [idle, setIdle] = useState(false);
  const [perf, setPerf] = useState(false);

  useEffect(() => {
    const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1200));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const id = ric(() => {
      // ?perf → frame-time HUD (opt-in, any build)
      setPerf(new URLSearchParams(window.location.search).has("perf"));
      setIdle(true);
      // ambient loops (grain, contour flow, pings) start only once the page has settled
      document.documentElement.dataset.settled = "true";
    });
    return () => cancel(id);
  }, []);

  // ⌘K / Ctrl+K works immediately, even before the palette chunk loads
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(!paletteOpen);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [paletteOpen, setPaletteOpen]);

  return (
    <>
      {idle && fine && !reduced && <Cursor />}
      {(idle || paletteOpen) && <CommandPalette />}
      {(idle || project) && <ProjectDetail />}
      {skill && <SkillSheet />}
      {resumeOpen && <ResumeModal />}
      {perf && <PerfOverlay />}
    </>
  );
}
