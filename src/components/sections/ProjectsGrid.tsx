"use client";

import { useEffect, useRef, useState } from "react";
import { projects } from "@/content/site";
import { useUI } from "@/components/providers/UIState";
import { Reveal } from "@/components/interaction/Reveal";
import { ProjectCard, type CardVariant } from "./ProjectCard";

function variantFor(i: number, n: number): CardVariant {
  if (i === 0) return "hero";
  // after the hero (+2 side cards), a trailing odd card becomes a full-width row
  if (i === n - 1 && (n - 1) % 2 === 1) return "wide";
  return "compact";
}
import { cn } from "@/lib/cn";

/**
 * Desktop/tablet: editorial grid (featured first, spanning two columns).
 * Phones: swipeable carousel with native momentum + snap, an index readout, and
 * the centred card's illustration playing (touch has no hover).
 */
export function ProjectsGrid() {
  const { openProject } = useUI();
  const trackRef = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const items = Array.from(track.children) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setCurrent(items.indexOf(e.target as HTMLElement));
        });
      },
      { root: track, threshold: 0.6 },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const scrollToCard = (i: number) => {
    const el = trackRef.current?.children[i] as HTMLElement | undefined;
    el?.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
  };

  return (
    <>
      {/* phones */}
      <div className="md:hidden">
        <ul
          ref={trackRef}
          aria-label="Projects"
          className="-mx-[var(--gutter)] flex snap-x snap-mandatory scroll-px-[var(--gutter)] [scrollbar-width:none] gap-4 overflow-x-auto px-[var(--gutter)] pb-4 [&::-webkit-scrollbar]:hidden"
        >
          {projects.map((p, i) => (
            <li key={p.slug} className="w-[86%] shrink-0 snap-start">
              <ProjectCard project={p} index={i} onOpen={openProject} variant="compact" playing={i === current} />
            </li>
          ))}
        </ul>
        <div className="mt-4 flex items-center justify-between">
          <p className="font-mono text-xs text-subtle" aria-live="polite">
            <span className="text-fg">{String(current + 1).padStart(2, "0")}</span> /{" "}
            {String(projects.length).padStart(2, "0")} · swipe
          </p>
          <div className="flex gap-1">
            {projects.map((p, i) => (
              <button
                key={p.slug}
                type="button"
                onClick={() => scrollToCard(i)}
                aria-label={`Show ${p.name}`}
                aria-current={i === current}
                className="grid size-11 place-items-center"
              >
                <span
                  className={cn(
                    "h-1 rounded-full transition-all duration-300",
                    i === current ? "w-6 bg-accent" : "w-2 bg-line-strong",
                  )}
                />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* tablet / desktop: balanced bento — DIU Notes is the hero, the last odd card spans the row */}
      <ul className="hidden gap-5 md:grid md:grid-cols-2 lg:grid-cols-6">
        {projects.map((p, i) => {
          const variant = variantFor(i, projects.length);
          return (
            <Reveal
              as="li"
              key={p.slug}
              delay={(i % 3) * 0.06}
              className={cn(
                variant === "hero" && "md:col-span-2 lg:col-span-4 lg:row-span-2",
                variant === "compact" && "lg:col-span-2",
                variant === "wide" && "md:col-span-2 lg:col-span-6",
              )}
            >
              <ProjectCard project={p} index={i} onOpen={openProject} variant={variant} />
            </Reveal>
          );
        })}
      </ul>
    </>
  );
}
