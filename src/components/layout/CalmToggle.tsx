"use client";

import { setCalm, useCalm } from "@/lib/atmosphere";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/cn";

/** Turns the animated backgrounds off (and back on). Persisted. */
export function CalmToggle({ className, withLabel = false }: { className?: string; withLabel?: boolean }) {
  const calm = useCalm();
  return (
    <button
      type="button"
      onClick={() => {
        haptic(6);
        setCalm(!calm);
      }}
      aria-pressed={calm}
      aria-label={
        withLabel
          ? undefined
          : calm
            ? "Calm mode on — turn animated backgrounds back on"
            : "Calm mode — turn off animated backgrounds"
      }
      title={calm ? "Calm mode on" : "Calm mode"}
      className={cn(
        "grid size-10 place-items-center rounded-full text-muted transition-colors hover:text-fg active:scale-90",
        withLabel && "flex w-auto gap-2 px-4",
        className,
      )}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        {calm ? (
          <path d="M3 12h18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        ) : (
          <path
            d="M3 12c2.5-4 5-4 7.5 0s5 4 7.5 0c1-1.6 2-2.4 3-2.4"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        )}
      </svg>
      {withLabel && <span className="text-sm">{calm ? "Calm mode on" : "Calm mode"}</span>}
    </button>
  );
}
