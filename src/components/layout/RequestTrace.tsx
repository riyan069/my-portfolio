"use client";

import { useEffect, useState } from "react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { sections } from "@/content/site";
import { useActiveSection } from "@/lib/active-section";
import { useScrollApi } from "@/components/providers/SmoothScroll";
import { cn } from "@/lib/cn";

/**
 * The scroll progress indicator *is* the request: a trace down the left rail
 * with a hop per section. Wide screens (xl, ≥1280px) show the rail; smaller screens get a
 * hairline progress bar at the top (and the current hop in <MobileDock>).
 */
export function RequestTrace() {
  const active = useActiveSection();
  const { scrollTo } = useScrollApi();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });
  const packetY = useTransform(progress, (p) => `${p * 100}%`);
  const [hops, setHops] = useState<number[]>([]);

  useEffect(() => {
    const measure = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setHops(
        sections.map((s) => {
          const el = document.getElementById(s.id);
          if (!el || max <= 0) return 0;
          return Math.min(1, Math.max(0, el.offsetTop / max));
        }),
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    return () => ro.disconnect();
  }, []);

  return (
    <>
      {/* phones / tablets */}
      <motion.div
        aria-hidden="true"
        data-print-hide
        className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-accent xl:hidden"
        style={{ scaleX: progress }}
      />

      {/* desktop rail */}
      <nav
        aria-label="Page progress"
        data-print-hide
        className="fixed top-0 bottom-0 left-0 z-40 hidden w-[var(--rail)] xl:block"
      >
        <div className="absolute top-24 bottom-10 left-1/2 w-px -translate-x-1/2">
          <span className="absolute inset-0 bg-line" />
          <motion.span className="absolute inset-0 origin-top bg-accent/70" style={{ scaleY: progress }} />
          {/* the request */}
          <motion.span aria-hidden="true" className="absolute inset-x-0 top-0 h-full" style={{ y: packetY }}>
            <span className="absolute top-0 left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent shadow-[0_0_0_4px_var(--accent-soft),0_0_18px_2px_var(--accent-glow)]" />
          </motion.span>

          <ol>
            {sections.map((s, i) => (
              <li
                key={s.id}
                className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2"
                style={{ top: `${(hops[i] ?? 0) * 100}%` }}
              >
                <a
                  href={`#${s.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo(s.id);
                  }}
                  aria-current={active === s.id ? "location" : undefined}
                  className="group relative grid size-7 place-items-center"
                >
                  <span
                    className={cn(
                      "size-[7px] rounded-full border transition-all duration-300",
                      active === s.id
                        ? "scale-125 border-accent bg-accent"
                        : "border-line-strong bg-bg group-hover:border-fg",
                    )}
                  />
                  <span
                    className={cn(
                      "pointer-events-none absolute left-7 rounded-md border border-line bg-surface px-2 py-1 font-mono text-[0.68rem] whitespace-nowrap transition-all duration-300",
                      active === s.id
                        ? "translate-x-0 text-fg opacity-100"
                        : "-translate-x-1 text-muted opacity-0 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100",
                    )}
                  >
                    <span className="text-accent">{String(i + 1).padStart(2, "0")}</span> {s.path}
                    <span className="sr-only"> — {s.label}</span>
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </nav>
    </>
  );
}
