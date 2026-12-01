"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

type UIState = {
  paletteOpen: boolean;
  setPaletteOpen: (open: boolean) => void;
  /** Slug of the project whose case study is open, or null. */
  project: string | null;
  openProject: (slug: string | null) => void;
  /** Skill whose "where it shows up" sheet is open, or null. */
  skill: string | null;
  openSkill: (name: string | null) => void;
  /** Resume viewer modal. */
  resumeOpen: boolean;
  setResumeOpen: (open: boolean) => void;
};

const UIContext = createContext<UIState | null>(null);

export function useUI(): UIState {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error("useUI must be used inside <UIProvider>");
  return ctx;
}

export function UIProvider({ children }: { children: ReactNode }) {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [project, openProject] = useState<string | null>(null);
  const [skill, openSkill] = useState<string | null>(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  const value = useMemo(
    () => ({ paletteOpen, setPaletteOpen, project, openProject, skill, openSkill, resumeOpen, setResumeOpen }),
    [paletteOpen, project, skill, resumeOpen],
  );
  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}
