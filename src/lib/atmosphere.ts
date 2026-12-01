"use client";

import { useSyncExternalStore } from "react";

/**
 * Motion budget for the animated "atmosphere" backgrounds.
 * Animated backgrounds run only when ALL of these hold:
 *  - Calm mode is off (user toggle, persisted)
 *  - no prefers-reduced-motion
 *  - no Save-Data
 *  - not a weak device (≤ 4 GB memory or ≤ 4 cores)
 * Otherwise every atmosphere falls back to its static CSS gradient.
 */
const EVENT = "atmospherechange";

type NavigatorExtras = Navigator & {
  connection?: { saveData?: boolean };
  deviceMemory?: number;
};

function lowPower(): boolean {
  const n = navigator as NavigatorExtras;
  // weak-device tier: ≤ 4 GB memory or ≤ 4 cores → static backgrounds
  return (n.deviceMemory !== undefined && n.deviceMemory <= 4) || (navigator.hardwareConcurrency ?? 8) <= 4;
}

function readAnimate(): boolean {
  const root = document.documentElement;
  if (root.dataset.calm === "on") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if ((navigator as NavigatorExtras).connection?.saveData) return false;
  return !lowPower();
}

function subscribe(cb: () => void) {
  const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
  window.addEventListener(EVENT, cb);
  mql.addEventListener("change", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    mql.removeEventListener("change", cb);
  };
}

/** True when animated backgrounds may run. False during SSR (static fallback first). */
export function useAnimatedAtmosphere(): boolean {
  return useSyncExternalStore(subscribe, readAnimate, () => false);
}

export function useCalm(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.calm === "on",
    () => false,
  );
}

export function setCalm(on: boolean): void {
  const root = document.documentElement;
  if (on) root.dataset.calm = "on";
  else delete root.dataset.calm;
  try {
    localStorage.setItem("calm", on ? "1" : "0");
  } catch {
    /* storage unavailable */
  }
  window.dispatchEvent(new Event(EVENT));
}

/** Render scale for canvases: lower on small/touch screens, capped on desktop. */
export function atmosphereDpr(): number {
  const dpr = window.devicePixelRatio || 1;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  return coarse ? Math.min(dpr, 1) * 0.75 : Math.min(dpr, 1.5);
}
