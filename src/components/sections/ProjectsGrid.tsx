"use client";

import { useEffect, useRef, useState } from "react";
import { projects } from "@/content/site";
import { useUI } from "@/components/providers/UIState";
import { Reveal } from "@/components/interaction/Reveal";
import { ProjectCard, type CardVariant } from "./ProjectCard";
import { useMedia } from "@/lib/use-media";
import { cn } from "@/lib/cn";

type Slot = { variant: CardVariant; className: string };

const COMPACT: Slot = { variant: "compact", className: "lg:col-span-2" };
const HALF: Slot = { variant: "compact", className: "lg:col-span-3" };
const WIDE: Slot = { variant: "wide", className: "md:col-span-2 lg:col-span-6" };
const HERO: Slot = { variant: "hero", className: "md:col-span-2 lg:col-span-4 lg:row-span-2" };

/**
 * Six-column bento without holes: a hero with two side cards, then rows of
 * three. One leftover card fills the row, two share it. On two-column tablets
 * the hero spans both, so an odd remainder there also ends in a wide card.
 */
function slotFor(i: number, n: number): Slot {
  if (n === 1) return WIDE;
  if (n === 2) return HALF;
  if (i === 0) return HERO;
  if (i < 3) return COMPACT;
  const left = (n - 3) % 3;
  const tail = i >= n - left;
  if (tail && left === 1) return WIDE;
  if (tail && left === 2) {
    return i === n - 1 && (n - 1) % 2 === 1 ? { ...HALF, className: "md:col-span-2 lg:col-span-3" } : HALF;
  }
  return COMPACT;
}

/**
 * Phones: swipeable carousel with native momentum + snap, an index readout, and
 * the centred card's illustration playing (touch has no hover).
 * md+: balanced bento (see slotFor); the first project in view is the hero.
 */
export function ProjectsGrid() {
  const { openProject } = useUI();
  const trackRef = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useState(0);
  const phone = useMedia("(max-width: 767px)");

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

  // one list, two layouts: swipe carousel on phones → bento grid from md (no duplicated DOM)
  return (
    <>
      <ul
        ref={trackRef}
        aria-label="Projects"
        className={cn(
          "-mx-[var(--gutter)] flex snap-x snap-mandatory scroll-px-[var(--gutter)] [scrollbar-width:none] gap-4 overflow-x-auto px-[var(--gutter)] pb-4 [&::-webkit-scrollbar]:hidden",
          "md:mx-0 md:grid md:snap-none md:grid-cols-2 md:gap-5 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-6",
        )}
      >
        {projects.map((p, i) => {
          const { variant, className } = slotFor(i, projects.length);
          return (
            <Reveal
              as="li"
              key={p.slug}
              delay={(i % 3) * 0.06}
              className={cn("w-[86%] shrink-0 snap-start md:w-auto", className)}
            >
              <ProjectCard
                project={p}
                index={i}
                onOpen={openProject}
                variant={variant}
                playing={phone && i === current}
              />
            </Reveal>
          );
        })}
      </ul>
      <div className="mt-4 flex items-center justify-between md:hidden">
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
    </>
  );
}
