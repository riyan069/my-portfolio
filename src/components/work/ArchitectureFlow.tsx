"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, m } from "motion/react";
import type { FlowStep } from "@/content/case-studies";
import { useReducedMotionPref } from "@/lib/use-media";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/cn";

const STEP_MS = 3200;

/**
 * The path of one request through a project, as an ARIA tab list. A packet
 * walks the steps by itself while on screen, and stops for good as soon as the
 * reader picks a step. With reduced motion it never moves by itself.
 */
export function ArchitectureFlow({ steps, title }: { steps: FlowStep[]; title: string }) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [touched, setTouched] = useState(false);
  const [visible, setVisible] = useState(false);
  const reduced = useReducedMotionPref();
  const playing = visible && !touched && !reduced;

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    const t = window.setInterval(() => setActive((i) => (i + 1) % steps.length), STEP_MS);
    return () => window.clearInterval(t);
  }, [playing, steps.length]);

  const pick = (i: number, focus = false) => {
    haptic(6);
    setTouched(true);
    setActive(i);
    if (focus) document.getElementById(`${id}-tab-${i}`)?.focus();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const last = steps.length - 1;
    const to =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? (active + 1) % steps.length
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? (active + last) % steps.length
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? last
              : -1;
    if (to < 0) return;
    e.preventDefault();
    pick(to, true);
  };

  const step = steps[active];

  return (
    <div ref={rootRef} className="card-surface overflow-hidden rounded-2xl">
      <div
        role="tablist"
        aria-label={title}
        onKeyDown={onKeyDown}
        className="flex flex-col p-5 sm:p-7 md:flex-row md:px-6 md:pt-10 md:pb-8"
      >
        {steps.map((s, i) => {
          const on = i === active;
          const passed = i < active;
          return (
            <button
              key={s.name}
              id={`${id}-tab-${i}`}
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls={`${id}-panel`}
              tabIndex={on ? 0 : -1}
              onClick={() => pick(i)}
              data-cursor="link"
              className="group/step relative flex min-h-16 flex-1 items-start gap-4 pb-4 text-left last:pb-0 md:flex-col md:items-center md:gap-4 md:pb-0 md:text-center"
            >
              {i < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute top-8 bottom-0 left-4 w-px bg-line-strong md:top-4 md:right-[calc(-50%+1.25rem)] md:bottom-auto md:left-[calc(50%+1.25rem)] md:h-px md:w-auto"
                >
                  <span
                    className={cn(
                      "absolute inset-0 origin-top bg-accent transition-transform duration-700 ease-[var(--ease-out)] md:origin-left",
                      passed ? "scale-100" : "scale-y-0 md:scale-x-0 md:scale-y-100",
                    )}
                  />
                </span>
              )}
              <span
                className={cn(
                  "relative grid size-8 shrink-0 place-items-center rounded-full border font-mono text-[0.68rem] transition-colors duration-500",
                  on || passed
                    ? "border-accent text-accent"
                    : "border-line-strong text-subtle group-hover/step:text-fg",
                )}
              >
                {on && (
                  <m.span
                    layoutId={`${id}-packet`}
                    className="flow-packet absolute inset-0 rounded-full bg-accent"
                    transition={{ type: "spring", stiffness: 170, damping: 24 }}
                  />
                )}
                <span className={cn("relative", on && "text-accent-fg")}>{i + 1}</span>
              </span>
              <span className="min-w-0 pt-0.5 md:px-2 md:pt-0">
                <span className={cn("block font-medium transition-colors", on ? "text-fg" : "text-muted")}>
                  {s.name}
                </span>
                <span className="mt-1 block font-mono text-[0.7rem] text-subtle">{s.tech}</span>
              </span>
            </button>
          );
        })}
      </div>
      <div
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-tab-${active}`}
        className="relative min-h-36 border-t border-line bg-bg-elev/60 p-6 sm:min-h-32 sm:p-8"
      >
        {playing && (
          <span
            key={active}
            aria-hidden="true"
            className="flow-timer absolute inset-x-0 top-0 h-px origin-left bg-accent"
            style={{ animationDuration: `${STEP_MS}ms` }}
          />
        )}
        <AnimatePresence mode="wait" initial={false}>
          <m.p
            key={active}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
            className="max-w-3xl text-lg leading-relaxed text-pretty text-fg md:text-xl"
          >
            {step.note}
          </m.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
