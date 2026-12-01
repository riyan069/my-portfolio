"use client";

import Image from "next/image";
import type { Project } from "@/content/site";
import { useShots } from "@/components/providers/MediaContext";
import { ProjectCover } from "./ProjectCover";
import { cn } from "@/lib/cn";

type Props = {
  project: Pick<Project, "slug" | "name" | "frame" | "frameLabel">;
  /** Wrap in the project's device frame (browser / window / terminal). */
  chrome?: boolean;
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** Grow to fill the parent's height (lg+) instead of a fixed 16:10 box — balances tall bento cards. */
  fill?: boolean;
};

/**
 * A project's media: the first real screenshot from /public/images/projects/<slug>/
 * (next/image, blur placeholder) — or, gracefully, the designed illustration.
 * Optionally framed: browser for web apps, a Swing-style window for the
 * desktop app, a terminal for the distributed prototype.
 */
export function ProjectMedia({
  project,
  chrome = true,
  className,
  sizes = "(min-width: 1024px) 50vw, 92vw",
  priority,
  fill,
}: Props) {
  const shots = useShots(project.slug);
  const shot = shots[0];
  const body = shot ? (
    <div
      className={cn(
        "relative aspect-[16/10] overflow-hidden bg-bg-elev",
        fill && "lg:aspect-auto lg:min-h-[18rem] lg:flex-1",
      )}
    >
      <Image
        src={shot.src}
        alt={`${project.name} — screenshot`}
        width={shot.width}
        height={shot.height}
        placeholder="blur"
        blurDataURL={shot.blurDataURL}
        sizes={sizes}
        priority={priority}
        className={cn(
          "absolute inset-0 size-full object-cover",
          shot.height > shot.width ? "object-top" : "object-center",
        )}
      />
    </div>
  ) : (
    <ProjectCover
      slug={project.slug}
      name={project.name}
      className={fill ? "lg:aspect-auto lg:min-h-[18rem] lg:flex-1" : undefined}
    />
  );

  if (!chrome) return <div className={className}>{body}</div>;
  return (
    <div className={cn("frame", `frame-${project.frame}`, fill && "lg:flex lg:flex-1 lg:flex-col", className)}>
      <FrameBar frame={project.frame} label={project.frameLabel} />
      {body}
    </div>
  );
}

function FrameBar({ frame, label }: { frame: Project["frame"]; label: string }) {
  if (frame === "window") {
    // Java Swing "Metal" title bar: title left, window controls right
    return (
      <div className="frame-bar flex items-center justify-between gap-3 px-3">
        <span className="flex min-w-0 items-center gap-2 truncate text-[0.68rem] font-medium">
          <span aria-hidden="true" className="size-2.5 rounded-[2px] bg-accent/80" />
          {label}
        </span>
        <span aria-hidden="true" className="flex gap-1">
          {["–", "□", "×"].map((g) => (
            <span
              key={g}
              className="grid size-4 place-items-center rounded-[3px] border border-line-strong text-[0.6rem] leading-none text-subtle"
            >
              {g}
            </span>
          ))}
        </span>
      </div>
    );
  }
  if (frame === "terminal") {
    return (
      <div className="frame-bar flex items-center gap-3 px-3 font-mono text-[0.66rem]">
        <span aria-hidden="true" className="text-accent">
          ❯
        </span>
        <span className="truncate text-muted">{label}</span>
        <span aria-hidden="true" className="ml-auto text-subtle">
          bash
        </span>
      </div>
    );
  }
  return (
    <div className="frame-bar flex items-center gap-3 px-3">
      <span aria-hidden="true" className="flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <span key={i} className="size-2 rounded-full bg-fg/15" />
        ))}
      </span>
      <span className="mx-auto flex max-w-[70%] min-w-0 items-center gap-1.5 truncate rounded-md bg-fg/[0.05] px-3 py-0.5 font-mono text-[0.64rem] text-muted">
        <svg aria-hidden="true" width="8" height="8" viewBox="0 0 24 24" fill="none" className="shrink-0 text-ok">
          <rect x="5" y="10" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="2.5" />
          <path d="M8 10V7a4 4 0 1 1 8 0v3" stroke="currentColor" strokeWidth="2.5" />
        </svg>
        {label}
      </span>
      <span aria-hidden="true" className="w-8" />
    </div>
  );
}
