"use client";

import { useMemo, useSyncExternalStore } from "react";

function subscribeTo(query: string) {
  return (onChange: () => void) => {
    const mql = window.matchMedia(query);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  };
}

/** Reactive media query. Returns `serverValue` during SSR / first hydration. */
export function useMedia(query: string, serverValue = false): boolean {
  const subscribe = useMemo(() => subscribeTo(query), [query]);
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

/** True for a precise pointer that can hover (mouse / trackpad). Never UA-sniffed. */
export function useFinePointer(): boolean {
  return useMedia("(hover: hover) and (pointer: fine)");
}

export function useReducedMotionPref(): boolean {
  return useMedia("(prefers-reduced-motion: reduce)");
}
