"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { MediaMap, Shot } from "@/lib/project-media";

const MediaContext = createContext<MediaMap>({});

/** Build-time screenshot map, provided once from the server page. */
export function MediaProvider({ value, children }: { value: MediaMap; children: ReactNode }) {
  return <MediaContext.Provider value={value}>{children}</MediaContext.Provider>;
}

export function useShots(slug: string): Shot[] {
  return useContext(MediaContext)[slug] ?? [];
}
