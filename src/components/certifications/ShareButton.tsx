"use client";

import { useState } from "react";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/cn";

/** Native share sheet where available (phones), otherwise copy the canonical link. */
export function ShareButton({ url, title, className }: { url: string; title: string; className?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "error">("idle");
  const flash = (s: "copied" | "error") => {
    setState(s);
    window.setTimeout(() => setState("idle"), 2200);
  };
  const share = async () => {
    haptic(8);
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      flash("copied");
    } catch {
      flash("error");
    }
  };
  return (
    <button
      type="button"
      onClick={share}
      className={cn(
        "inline-flex h-12 items-center gap-2 rounded-full border border-line-strong px-6 text-[0.9375rem] font-medium hover:bg-fg/[0.04] active:scale-95",
        className,
      )}
    >
      <span aria-hidden="true">{state === "copied" ? "✓" : "↗"}</span>
      <span aria-live="polite">{state === "copied" ? "Link copied" : state === "error" ? "Copy failed" : "Share"}</span>
    </button>
  );
}
