"use client";

import { useSyncExternalStore } from "react";
import { sections, type SectionId } from "@/content/site";

/**
 * One shared IntersectionObserver tracks which section is "current".
 * A section is current when it crosses a line ~40% down the viewport.
 */
let current: SectionId = "top";
const listeners = new Set<() => void>();
let observer: IntersectionObserver | null = null;

function start() {
  if (observer) return;
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const id = entry.target.id as SectionId;
          if (id !== current) {
            current = id;
            listeners.forEach((l) => l());
          }
        }
      }
    },
    { rootMargin: "-40% 0px -59% 0px" },
  );
  for (const s of sections) {
    const el = document.getElementById(s.id);
    if (el) observer.observe(el);
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  start();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      observer?.disconnect();
      observer = null;
    }
  };
}

export function useActiveSection(): SectionId {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => "top" as SectionId,
  );
}
