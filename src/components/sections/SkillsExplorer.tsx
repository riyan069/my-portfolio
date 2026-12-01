"use client";

import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { projects, sectionCopy, skillGroups } from "@/content/site";
import { useFinePointer } from "@/lib/use-media";
import { useUI } from "@/components/providers/UIState";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/cn";

const ALIASES: Record<string, string[]> = {
  "RESTful APIs": ["REST"],
  RBAC: ["role-based"],
  "Java (17, 21)": ["Java"],
  "React.js": ["React"],
};

/** Projects whose stack / highlights genuinely mention a skill (derived, never hand-claimed). */
function projectsFor(skill: string): string[] {
  const keys = ALIASES[skill] ?? [skill.replace(/\s*\(.*\)/, "")];
  return projects
    .filter((p) => {
      const haystack = [...p.stack, ...p.highlights, p.approach].join(" ").toLowerCase();
      return keys.some((k) => {
        const esc = k.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        return new RegExp(`(^|[^a-z0-9])${esc}([^a-z0-9]|$)`).test(haystack);
      });
    })
    .map((p) => p.slug);
}

export function SkillsExplorer() {
  const fine = useFinePointer();
  const { openProject } = useUI();
  const [active, setActive] = useState(1); // Backend first: it's the heart of the work
  const [focusSkill, setFocusSkill] = useState<string | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const hoverTimer = useRef(0);

  const usage = useMemo(() => {
    const map = new Map<string, string[]>();
    skillGroups.forEach((g) => g.skills.forEach((s) => map.set(s, projectsFor(s))));
    return map;
  }, []);

  const group = skillGroups[active];
  const groupProjects = useMemo(() => {
    const set = new Set<string>();
    group.skills.forEach((s) => usage.get(s)?.forEach((p) => set.add(p)));
    return projects.filter((p) => set.has(p.slug));
  }, [group, usage]);
  const highlighted = focusSkill ? new Set(usage.get(focusSkill) ?? []) : null;

  const select = (i: number) => {
    if (i === active) return;
    setActive(i);
    setFocusSkill(null);
  };

  const onKey = (e: KeyboardEvent, i: number) => {
    const n = skillGroups.length;
    const next =
      e.key === "ArrowDown" || e.key === "ArrowRight"
        ? (i + 1) % n
        : e.key === "ArrowUp" || e.key === "ArrowLeft"
          ? (i - 1 + n) % n
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? n - 1
              : -1;
    if (next < 0) return;
    e.preventDefault();
    select(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
      {/* The stack: one plate per layer */}
      <div
        role="tablist"
        aria-label="Skill layers"
        aria-orientation="vertical"
        className="-mx-[var(--gutter)] flex snap-x snap-mandatory [scrollbar-width:none] gap-2 overflow-x-auto px-[var(--gutter)] pb-2 lg:col-span-5 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:px-0 lg:pb-0"
      >
        {skillGroups.map((g, i) => {
          const isActive = i === active;
          return (
            <button
              key={g.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              role="tab"
              id={`tab-${g.id}`}
              aria-selected={isActive}
              aria-controls="skill-panel"
              tabIndex={isActive ? 0 : -1}
              onKeyDown={(e) => onKey(e, i)}
              onClick={() => {
                haptic(6);
                select(i);
              }}
              onPointerEnter={(e) => {
                if (!fine || e.pointerType !== "mouse") return;
                window.clearTimeout(hoverTimer.current);
                hoverTimer.current = window.setTimeout(() => select(i), 90);
              }}
              onPointerLeave={() => window.clearTimeout(hoverTimer.current)}
              className={cn(
                "group relative flex shrink-0 snap-start items-center gap-4 rounded-full border px-4 py-2.5 text-left transition-[background-color,border-color,transform] duration-500 ease-[var(--ease-out)] active:scale-[0.97]",
                "lg:rounded-none lg:border-x-0 lg:border-t-0 lg:px-2 lg:py-4 lg:active:scale-100",
                isActive
                  ? "border-accent bg-accent-soft lg:translate-x-3 lg:border-line lg:bg-transparent"
                  : "border-line lg:hover:translate-x-1.5",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-1/2 -left-3 hidden h-8 w-[2px] -translate-y-1/2 bg-accent transition-transform duration-500 lg:block",
                  isActive ? "scale-y-100" : "scale-y-0",
                )}
              />
              <span className={cn("font-mono text-[0.68rem]", isActive ? "text-accent" : "text-subtle")}>L{i + 1}</span>
              <span
                className={cn(
                  "text-[0.95rem] whitespace-nowrap transition-colors lg:font-display lg:text-[1.9rem] lg:leading-none",
                  isActive ? "text-fg" : "text-muted group-hover:text-fg",
                )}
              >
                {g.name}
              </span>
              <span className="ml-auto hidden font-mono text-[0.7rem] text-subtle lg:inline">
                {String(g.skills.length).padStart(2, "0")}
              </span>
            </button>
          );
        })}
      </div>

      {/* The layer, opened */}
      <div
        id="skill-panel"
        role="tabpanel"
        aria-labelledby={`tab-${group.id}`}
        className="relative min-h-[26rem] rounded-2xl border border-line bg-surface p-6 sm:p-8 lg:col-span-7"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={group.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-baseline justify-between gap-4 border-b border-line pb-5">
              <div>
                <p className="font-mono text-[0.72rem] text-subtle">
                  layer <span className="text-accent">{String(active + 1).padStart(2, "0")}</span> /{" "}
                  {String(skillGroups.length).padStart(2, "0")}
                </p>
                <h3 className="mt-2 font-display text-4xl leading-none tracking-tight">{group.name}</h3>
              </div>
              <p className="hidden max-w-[14rem] text-right text-sm text-subtle sm:block">{group.summary}</p>
            </div>

            <ul className="mt-6 flex flex-wrap gap-2" aria-label={`${group.name} skills`}>
              {group.skills.map((skill, i) => {
                const count = usage.get(skill)?.length ?? 0;
                const isFocus = focusSkill === skill;
                return (
                  <motion.li
                    key={skill}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.03 * i, duration: 0.3 }}
                  >
                    <button
                      type="button"
                      aria-pressed={isFocus}
                      onPointerEnter={(e) => e.pointerType === "mouse" && setFocusSkill(skill)}
                      onPointerLeave={(e) => e.pointerType === "mouse" && setFocusSkill(null)}
                      onFocus={() => setFocusSkill(skill)}
                      onBlur={() => setFocusSkill(null)}
                      onClick={() => {
                        haptic(5);
                        setFocusSkill(isFocus ? null : skill);
                      }}
                      className={cn(
                        "flex min-h-10 items-center gap-2 rounded-lg border px-3 py-2 text-[0.9rem] transition-colors active:scale-95",
                        isFocus
                          ? "border-accent bg-accent-soft text-fg"
                          : "border-line bg-bg-elev text-muted hover:text-fg",
                      )}
                    >
                      {skill}
                      {count > 0 && (
                        <span
                          className="font-mono text-[0.65rem] text-subtle"
                          aria-label={`used in ${count} project${count > 1 ? "s" : ""}`}
                        >
                          ×{count}
                        </span>
                      )}
                    </button>
                  </motion.li>
                );
              })}
            </ul>

            <div className="mt-8">
              <p className="mb-3 eyebrow">{sectionCopy.skills.usedIn}</p>
              {groupProjects.length > 0 ? (
                <ul className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 sm:[&>li:last-child:nth-child(odd)]:col-span-2">
                  {groupProjects.map((p) => {
                    const dim = highlighted && !highlighted.has(p.slug);
                    return (
                      <li key={p.slug} className="bg-surface">
                        <button
                          type="button"
                          onClick={() => openProject(p.slug)}
                          className={cn(
                            "flex min-h-12 w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm transition-opacity duration-300",
                            dim ? "opacity-30" : "opacity-100",
                          )}
                        >
                          <span className="flex items-center gap-2.5">
                            <span
                              aria-hidden="true"
                              className={cn(
                                "size-1.5 rounded-full",
                                highlighted?.has(p.slug) ? "bg-accent" : "bg-subtle",
                              )}
                            />
                            {p.name}
                          </span>
                          <span aria-hidden="true" className="font-mono text-xs text-subtle">
                            ↗
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="text-sm text-subtle">{sectionCopy.skills.notInProjects}</p>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
