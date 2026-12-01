"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { person, sections } from "@/content/site";
import { useActiveSection } from "@/lib/active-section";
import { useScrollApi } from "@/components/providers/SmoothScroll";
import { useUI } from "@/components/providers/UIState";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/cn";

/**
 * Thumb-zone navigation for phones/tablets: a floating dock showing the current
 * hop, opening a bottom sheet with every section and quick actions.
 */
export function MobileDock() {
  const active = useActiveSection();
  const { scrollTo, lock } = useScrollApi();
  const { setPaletteOpen } = useUI();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const idx = Math.max(
    0,
    sections.findIndex((s) => s.id === active),
  );
  const current = sections[idx];

  useEffect(() => {
    if (!open) return;
    lock(true);
    sheetRef.current?.querySelector<HTMLElement>("a,button")?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    const trigger = triggerRef.current;
    return () => {
      lock(false);
      window.removeEventListener("keydown", onKey);
      trigger?.focus();
    };
  }, [open, lock]);

  const go = (id: string) => {
    haptic(6);
    setOpen(false);
    window.setTimeout(() => scrollTo(id), 220);
  };

  return (
    <div data-print-hide className="lg:hidden">
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-line-strong bg-surface/85 p-1.5 shadow-[var(--shadow)] backdrop-blur-xl">
          <span className="flex h-11 items-center gap-2 px-3 font-mono text-[0.72rem]" aria-live="polite">
            <span className="text-accent">{String(idx + 1).padStart(2, "0")}</span>
            <span className="text-muted">{current.path}</span>
          </span>
          <button
            ref={triggerRef}
            type="button"
            onClick={() => {
              haptic(8);
              setOpen(true);
            }}
            aria-haspopup="dialog"
            aria-expanded={open}
            className="flex h-11 items-center gap-2 rounded-full bg-fg px-4 text-sm font-medium text-bg transition-transform active:scale-95"
          >
            Menu
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              aria-hidden="true"
            />
            <motion.div
              ref={sheetRef}
              role="dialog"
              aria-modal="true"
              aria-label="Site navigation"
              className="fixed inset-x-0 bottom-0 z-[71] rounded-t-3xl border-t border-line-strong bg-surface px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 420, damping: 40 }}
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.6 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 90 || info.velocity.y > 500) setOpen(false);
              }}
            >
              <div aria-hidden="true" className="mx-auto mb-4 h-1 w-10 rounded-full bg-line-strong" />
              <ol className="grid gap-0.5">
                {sections.map((s, i) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => go(s.id)}
                      aria-current={active === s.id ? "location" : undefined}
                      className={cn(
                        "flex min-h-12 w-full items-center gap-4 rounded-xl px-3 text-left active:bg-fg/5",
                        active === s.id ? "text-fg" : "text-muted",
                      )}
                    >
                      <span className={cn("font-mono text-xs", active === s.id ? "text-accent" : "text-subtle")}>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="font-display text-2xl">{s.label}</span>
                      <span className="ml-auto font-mono text-[0.7rem] text-subtle">{s.path}</span>
                    </button>
                  </li>
                ))}
              </ol>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <a
                  href={person.resume}
                  download
                  className="flex min-h-12 items-center justify-center rounded-full bg-accent text-sm font-medium text-accent-fg transition-transform active:scale-95"
                >
                  Resume
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    setPaletteOpen(true);
                  }}
                  className="flex min-h-12 items-center justify-center rounded-full border border-line-strong text-sm transition-transform active:scale-95"
                >
                  Search…
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
