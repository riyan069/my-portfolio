"use client";

import type { Project } from "@/content/site";
import { sectionCopy } from "@/content/site";
import { TiltCard } from "@/components/interaction/TiltCard";
import { ProjectMedia } from "@/components/ui/ProjectMedia";
import { Chip } from "@/components/ui/Chip";
import { SkillChip } from "@/components/ui/SkillChip";
import { haptic } from "@/lib/haptics";
import { openWithTransition } from "@/lib/view-transition";
import { useRef } from "react";
import { cn } from "@/lib/cn";

export type CardVariant = "hero" | "compact" | "wide";

type Props = {
  project: Project;
  index: number;
  onOpen: (slug: string) => void;
  variant?: CardVariant;
  playing?: boolean;
};

/**
 * Case-study card. Variants make a balanced bento: "hero" (DIU Notes, two rows,
 * with highlight preview), "compact" (side column) and "wide" (full-width row,
 * media beside text). Mouse: tilt + glare + lift; touch: press-tilt + spring.
 */
export function ProjectCard({ project, index, onOpen, variant = "compact", playing }: Props) {
  const mediaRef = useRef<HTMLDivElement>(null);
  const hero = variant === "hero";
  const wide = variant === "wide";
  const shown = project.stack.slice(0, hero ? 8 : wide ? 6 : 4);
  const extra = project.stack.length - shown.length;
  return (
    <TiltCard className="h-full rounded-2xl" max={hero ? 3 : 5}>
      <article
        data-playing={playing ? "true" : undefined}
        className={cn(
          "card-surface group relative flex h-full flex-col overflow-hidden rounded-2xl",
          wide && "md:flex-row",
        )}
      >
        <div
          ref={mediaRef}
          className={cn(
            "media-stage relative p-3 sm:p-4",
            wide && "md:w-[55%] md:shrink-0 md:self-center",
            hero && "md:p-5 lg:flex lg:min-h-0 lg:flex-1 lg:flex-col",
          )}
        >
          <ProjectMedia
            project={project}
            fill={hero}
            className="transition-transform duration-700 ease-[var(--ease-out)] group-hover:-translate-y-1 group-data-[pressed=true]/tilt:-translate-y-0.5"
            sizes={
              hero
                ? "(min-width: 1024px) 60vw, 92vw"
                : wide
                  ? "(min-width: 768px) 50vw, 92vw"
                  : "(min-width: 1024px) 30vw, (min-width: 768px) 46vw, 86vw"
            }
          />
        </div>

        <div
          className={cn(
            "flex flex-1 flex-col p-6 pt-4 sm:p-7 sm:pt-5",
            wide && "md:justify-center md:pt-7",
            hero && "lg:flex-none",
          )}
        >
          <div className="flex items-center justify-between gap-3">
            <p className="font-mono text-[0.7rem] text-subtle">
              <span className="text-accent">{String(index + 1).padStart(2, "0")}</span> · {project.role}
            </p>
            <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-line px-2.5 py-1 font-mono text-[0.65rem] whitespace-nowrap text-muted">
              <span
                aria-hidden="true"
                className={cn("size-1.5 rounded-full", project.status === "live" ? "bg-ok" : "bg-subtle")}
              />
              {project.statusLabel}
            </span>
          </div>
          <h3
            className={cn(
              "mt-3 font-display leading-[1] tracking-tight",
              hero ? "text-[2rem] md:text-[clamp(2.4rem,4.4vw,3.6rem)]" : "text-[2rem]",
            )}
          >
            {/* Full-card hit area: the heading button stretches over the card */}
            <button
              type="button"
              onClick={() => {
                haptic(8);
                openWithTransition(mediaRef.current, () => onOpen(project.slug));
              }}
              data-cursor="card"
              data-cursor-label="Open"
              aria-haspopup="dialog"
              className="text-left after:absolute after:inset-0 after:z-[1] after:content-[''] focus-visible:outline-none focus-visible:after:rounded-2xl focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-accent"
            >
              {project.name}
            </button>
          </h3>
          <p className="mt-3 max-w-xl text-[1.0625rem] leading-relaxed text-pretty text-muted">{project.tagline}</p>

          {hero && (
            <ul className="mt-5 hidden space-y-2 text-[0.95rem] leading-relaxed text-muted md:block">
              {project.highlights.slice(0, 3).map((h) => (
                <li key={h} className="flex gap-3">
                  <span aria-hidden="true" className="mt-[0.7em] h-px w-3 shrink-0 bg-accent" />
                  <span className="text-pretty">{h}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-6 flex flex-wrap gap-1.5">
            {shown.map((t) => (
              <SkillChip key={t} label={t} />
            ))}
            {extra > 0 && <Chip className="text-subtle">+{extra}</Chip>}
          </div>
          <p className="mt-auto flex items-center gap-2 pt-7 font-mono text-[0.75rem] text-subtle transition-colors group-hover:text-accent">
            {sectionCopy.projects.open}
            <span aria-hidden="true" className="transition-transform duration-500 group-hover:translate-x-1">
              →
            </span>
          </p>
        </div>
      </article>
    </TiltCard>
  );
}
