"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, m } from "motion/react";
import { useUI } from "@/components/providers/UIState";
import { useScrollApi } from "@/components/providers/SmoothScroll";
import { LazyResumeViewer } from "./LazyResumeViewer";

/** The resume viewer in an accessible dialog: focus trap, Esc to close, scroll lock. */
export default function ResumeModal() {
  const { resumeOpen, setResumeOpen } = useUI();
  const { lock } = useScrollApi();
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!resumeOpen) return;
    const prev = document.activeElement as HTMLElement | null;
    lock(true);
    const t = window.setTimeout(() => panel.current?.querySelector<HTMLElement>("[role=document]")?.focus(), 80);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.fullscreenElement) setResumeOpen(false);
      if (e.key !== "Tab" || !panel.current) return;
      const f = panel.current.querySelectorAll<HTMLElement>(
        "a[href],button:not([disabled]),[tabindex]:not([tabindex='-1'])",
      );
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      lock(false);
      prev?.focus?.();
    };
  }, [resumeOpen, lock, setResumeOpen]);

  return (
    <AnimatePresence>
      {resumeOpen && (
        <div className="fixed inset-0 z-[83] flex items-end justify-center sm:items-center sm:p-6" data-print-hide>
          <m.div
            className="absolute inset-0 bg-black/80"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setResumeOpen(false)}
            aria-hidden="true"
          />
          <m.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label="Resume"
            className="relative h-[94dvh] w-full max-w-6xl sm:h-[90vh]"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 36 }}
          >
            <LazyResumeViewer variant="modal" eager onClose={() => setResumeOpen(false)} />
          </m.div>
        </div>
      )}
    </AnimatePresence>
  );
}
