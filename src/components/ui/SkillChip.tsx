"use client";

import { resolveSkill } from "@/lib/skill-usage";
import { useUI } from "@/components/providers/UIState";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/cn";

/** A chip that opens "where this skill shows up" when it maps to a known skill. */
export function SkillChip({ label, className }: { label: string; className?: string }) {
  const { openSkill } = useUI();
  const skill = resolveSkill(label);
  const base =
    "relative z-[2] inline-flex items-center rounded-full border border-line px-2.5 py-1 font-mono text-[0.7rem] leading-none text-muted";
  if (!skill) return <span className={cn(base, className)}>{label}</span>;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        haptic(5);
        openSkill(skill);
      }}
      className={cn(base, "min-h-7 transition-colors hover:border-accent hover:text-fg active:scale-95", className)}
      aria-label={`${label} — see where I use it`}
    >
      {label}
    </button>
  );
}
