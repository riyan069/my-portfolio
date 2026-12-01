"use client";

import type { ReactNode, PointerEvent as ReactPointerEvent } from "react";
import { cn } from "@/lib/cn";

/** Card with a soft accent spotlight that follows the pointer (mouse hover or touch press). */
export function Spotlight({ children, className }: { children: ReactNode; className?: string }) {
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--sx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--sy", `${e.clientY - r.top}px`);
  };
  return (
    <div
      onPointerMove={onMove}
      onPointerDown={onMove}
      className={cn(
        "group/spot relative overflow-hidden",
        "before:pointer-events-none before:absolute before:inset-0 before:opacity-0 before:transition-opacity before:duration-500",
        "before:[background:radial-gradient(420px_circle_at_var(--sx,50%)_var(--sy,50%),var(--accent-soft),transparent_60%)]",
        "hover:before:opacity-100 active:before:opacity-100",
        className,
      )}
    >
      {children}
    </div>
  );
}
