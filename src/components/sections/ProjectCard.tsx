"use client";

import type { Project } from "@/content/site";
import { sectionCopy } from "@/content/site";
import { TiltCard } from "@/components/interaction/TiltCard";
import { ProjectCover } from "@/components/ui/ProjectCover";
import { Chip } from "@/components/ui/Chip";
import { SkillChip } from "@/components/ui/SkillChip";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/cn";

type Props = {
  project: Project;
  index: number;
  onOpen: (slug: string) => void;
  featured?: boolean;
  playing?: boolean;
};

export function ProjectCard({ project, index, onOpen, featured, playing }: Props) {
  const shown = project.stack.slice(0, featured ? 7 : 4);
  const extra = project.stack.length - shown.length;
  return (
    <TiltCard className="rounded-2xl" max={featured ? 4 : 6}>
      <article
        data-playing={playing ? "true" : undefined}
        className={cn(
          "group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-colors duration-500 hover:border-line-strong",
          featured && "lg:flex-row",
        )}
      >
        <div
          className={cn(
            "relative overflow-hidden border-b border-line",
            featured && "lg:w-[58%] lg:shrink-0 lg:border-r lg:border-b-0",
          )}
        >
          <ProjectCover
            slug={project.slug}
            name={project.name}
            image={project.image}
            className={cn(
              "transition-transform duration-[1.2s] ease-[var(--ease-out)] group-hover:scale-[1.03]",
              featured && "lg:aspect-auto lg:h-full lg:min-h-[26rem]",
            )}
          />
          <span className="absolute top-4 left-4 flex items-center gap-2 rounded-full border border-line bg-bg/80 px-2.5 py-1 font-mono text-[0.68rem] text-muted backdrop-blur">
            <span
              aria-hidden="true"
              className={cn("size-1.5 rounded-full", project.status === "live" ? "bg-ok" : "bg-subtle")}
            />
            {project.statusLabel}
          </span>
        </div>
        <div className="flex flex-1 flex-col p-6 sm:p-7">
          <p className="font-mono text-[0.7rem] text-subtle">
            <span className="text-accent">{String(index + 1).padStart(2, "0")}</span> · {project.role}
          </p>
          <h3
            className={cn(
              "mt-3 font-display leading-[1] tracking-tight",
              featured ? "text-[clamp(2.2rem,4vw,3.4rem)]" : "text-[2.1rem]",
            )}
          >
            {/* Full-card hit area: the heading button stretches over the card */}
            <button
              type="button"
              onClick={() => {
                haptic(8);
                onOpen(project.slug);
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
