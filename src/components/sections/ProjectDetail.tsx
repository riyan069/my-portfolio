"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, m, useDragControls } from "motion/react";
import Link from "next/link";
import { projects, sectionCopy } from "@/content/site";
import { workPath } from "@/lib/work-path";
import { useUI } from "@/components/providers/UIState";
import { useScrollApi } from "@/components/providers/SmoothScroll";
import { useMedia } from "@/lib/use-media";
import { ProjectMedia } from "@/components/ui/ProjectMedia";
import { SkillChip } from "@/components/ui/SkillChip";
import { MiniGraph } from "@/components/graph/MiniGraph";
import { skillsForProject } from "@/lib/skill-usage";
import { haptic } from "@/lib/haptics";

/**
 * Case-study view. Desktop: side panel. Phones: bottom sheet with drag-to-dismiss.
 * A real modal: focus trapped, Escape closes, focus returns to the trigger.
 */
export default function ProjectDetail() {
  const { project: slug, openProject, openSkill } = useUI();
  const { lock } = useScrollApi();
  const wide = useMedia("(min-width: 768px)", true);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const drag = useDragControls();

  const idx = projects.findIndex((p) => p.slug === slug);
  const project = idx >= 0 ? projects[idx] : null;
  const open = project !== null;
  // opened through a View Transition: the browser morphs the media, so skip the slide-in
  const viaVT = typeof document !== "undefined" && document.documentElement.dataset.vt === "case";

  useEffect(() => {
    if (!open) return;
    returnFocus.current = document.activeElement as HTMLElement | null;
    lock(true);
    const t = window.setTimeout(() => closeRef.current?.focus(), 50);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        // a skill sheet opened from here handles its own Escape first
        if (document.getElementById("skill-title")) return;
        return openProject(null);
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const f = panelRef.current.querySelectorAll<HTMLElement>(
        "a[href],button:not([disabled]),[tabindex]:not([tabindex='-1'])",
      );
      if (f.length === 0) return;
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
      returnFocus.current?.focus?.();
    };
  }, [open, lock, openProject]);

  // reset inner scroll when switching projects
  useEffect(() => {
    panelRef.current?.querySelector("[data-scroll]")?.scrollTo({ top: 0 });
  }, [slug]);

  const go = (d: number) => {
    haptic(6);
    openProject(projects[(idx + d + projects.length) % projects.length].slug);
  };

  return (
    <AnimatePresence>
      {project && (
        <div className="fixed inset-0 z-[80]" data-print-hide>
          <m.div
            className="absolute inset-0 bg-black/75"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => openProject(null)}
            aria-hidden="true"
          />
          <m.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-title"
            className={
              wide
                ? "absolute top-0 right-0 bottom-0 flex w-[min(44rem,94vw)] flex-col border-l border-line-strong bg-surface"
                : "absolute inset-x-0 bottom-0 flex max-h-[92dvh] flex-col rounded-t-3xl border-t border-line-strong bg-surface"
            }
            initial={viaVT ? false : wide ? { x: "100%" } : { y: "100%" }}
            animate={wide ? { x: 0 } : { y: 0 }}
            exit={wide ? { x: "100%" } : { y: "100%" }}
            transition={{ type: "spring", stiffness: 340, damping: 38 }}
            drag={wide ? false : "y"}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.5 }}
            dragListener={false}
            dragControls={drag}
            onDragEnd={(_, info) => {
              if (info.offset.y > 120 || info.velocity.y > 600) openProject(null);
            }}
          >
            {/* drag handle zone (phones): the grabber + header start the sheet drag */}
            <div className="shrink-0 touch-none" onPointerDown={(e) => !wide && drag.start(e)}>
              {!wide && <div aria-hidden="true" className="mx-auto mt-3 h-1 w-10 rounded-full bg-line-strong" />}
              <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-3 sm:px-7">
                <p className="font-mono text-[0.72rem] text-subtle">
                  <span className="text-accent">GET</span> /work/{project.slug}
                </p>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => openProject(null)}
                  className="grid size-11 place-items-center rounded-full text-muted transition-colors hover:bg-fg/5 hover:text-fg"
                  aria-label="Close case study"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
                  </svg>
                </button>
              </div>
            </div>

            <div data-scroll data-lenis-prevent className="flex-1 overflow-y-auto overscroll-contain">
              <div data-playing="true" className="border-b border-line" style={{ viewTransitionName: "case-media" }}>
                <ProjectMedia project={project} chrome={false} sizes="(min-width: 768px) 44rem, 100vw" />
              </div>
              <div className="px-5 py-8 sm:px-7">
                <p className="font-mono text-[0.72rem] text-subtle">
                  <span className="text-accent">{String(idx + 1).padStart(2, "0")}</span> · {project.statusLabel}
                </p>
                <h2
                  id="case-title"
                  className="mt-3 font-display text-[clamp(2.4rem,6vw,3.6rem)] leading-[0.98] tracking-tight"
                >
                  {project.name}
                </h2>
                <p className="mt-3 text-lg text-muted">{project.tagline}</p>

                <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line font-mono text-[0.78rem]">
                  <div className="bg-bg-elev p-4">
                    <dt className="text-subtle">role</dt>
                    <dd className="mt-1 text-fg">{project.role}</dd>
                  </div>
                  <div className="bg-bg-elev p-4">
                    <dt className="text-subtle">status</dt>
                    <dd className="mt-1 text-fg">{project.statusLabel}</dd>
                  </div>
                </dl>

                {project.metrics.length > 0 && (
                  <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                    {project.metrics.map((m) => (
                      <div key={m.label} className="rounded-xl border border-line p-4">
                        <dd className="font-display text-3xl">{m.value}</dd>
                        <dt className="mt-1 text-sm text-subtle">{m.label}</dt>
                      </div>
                    ))}
                  </dl>
                )}

                <Link
                  href={workPath(project.slug)}
                  onClick={() => openProject(null)}
                  className="group/full mt-8 flex min-h-14 items-center justify-between gap-4 rounded-xl border border-line-strong px-5 font-medium text-fg transition-colors hover:border-accent"
                >
                  {sectionCopy.projects.full}
                  <span
                    aria-hidden="true"
                    className="text-accent transition-transform duration-500 group-hover/full:translate-x-1"
                  >
                    →
                  </span>
                </Link>

                <Block title="Problem">
                  <p>{project.problem}</p>
                </Block>
                <Block title="Approach">
                  <p>{project.approach}</p>
                </Block>
                <Block title="What I built">
                  <ol className="space-y-3">
                    {project.highlights.map((h, i) => (
                      <li key={h} className="grid grid-cols-[2rem_1fr] gap-2">
                        <span className="font-mono text-xs leading-7 text-accent">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ol>
                </Block>
                <Block title="Skills used here">
                  <MiniGraph
                    center={project.name}
                    centerKind="project"
                    satellites={skillsForProject(project.slug).map((sk) => ({
                      id: sk.name,
                      label: sk.name,
                      layer: sk.layer,
                      onClick: () => openSkill(sk.name),
                    }))}
                  />
                </Block>
                <Block title="Stack">
                  <div className="flex flex-wrap gap-1.5">
                    {project.stack.map((t) => (
                      <SkillChip key={t} label={t} />
                    ))}
                  </div>
                </Block>
                {project.links.length > 0 && (
                  <div className="mt-10 flex flex-wrap gap-3">
                    {project.links.map((l) => (
                      <a
                        key={l.href}
                        href={l.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 text-[0.9375rem] font-medium text-accent-fg transition-[filter] hover:brightness-110 active:scale-95"
                      >
                        {l.label} <span aria-hidden="true">↗</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center justify-between border-t border-line px-3 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
              <button
                type="button"
                onClick={() => go(-1)}
                className="flex min-h-11 items-center gap-2 rounded-full px-4 font-mono text-xs text-muted hover:text-fg"
              >
                ← {projects[(idx - 1 + projects.length) % projects.length].name}
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                className="flex min-h-11 items-center gap-2 rounded-full px-4 font-mono text-xs text-muted hover:text-fg"
              >
                {projects[(idx + 1) % projects.length].name} →
              </button>
            </div>
          </m.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h3 className="mb-4 eyebrow">{title}</h3>
      <div className="text-[1.0625rem] leading-relaxed text-pretty text-muted">{children}</div>
    </section>
  );
}
