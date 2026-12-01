"use client";

import { useEffect, useRef, useState } from "react";
import { projects } from "@/content/site";
import { useUI } from "@/components/providers/UIState";
import { Reveal } from "@/components/interaction/Reveal";
import { ProjectCard } from "./ProjectCard";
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
              <ProjectCard project={p} index={i} onOpen={openProject} playing={i === current} />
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

      {/* tablet / desktop */}
      <ul className="hidden gap-6 md:grid md:grid-cols-2">
        {projects.map((p, i) => (
          <Reveal as="li" key={p.slug} delay={(i % 2) * 0.08} className={cn(i === 0 && "md:col-span-2")}>
            <ProjectCard project={p} index={i} onOpen={openProject} featured={i === 0} />
          </Reveal>
        ))}
      </ul>
    </>
  );
}
