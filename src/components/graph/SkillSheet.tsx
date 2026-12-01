"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { projects } from "@/content/site";
import { skillInfo, contextNode } from "@/lib/skill-usage";
import { useUI } from "@/components/providers/UIState";
import { useScrollApi } from "@/components/providers/SmoothScroll";
import { MiniGraph } from "./MiniGraph";

/** Opens when any skill chip is clicked anywhere: where that skill shows up. */
export default function SkillSheet() {
  const { skill, openSkill, openProject } = useUI();
  const { lock } = useScrollApi();
  const closeRef = useRef<HTMLButtonElement>(null);
  const info = skill ? skillInfo(skill) : undefined;

  useEffect(() => {
    if (!skill) return;
    const prev = document.activeElement as HTMLElement | null;
    lock(true);
    const t = window.setTimeout(() => closeRef.current?.focus(), 40);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && openSkill(null);
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      lock(false);
      prev?.focus?.();
    };
  }, [skill, lock, openSkill]);

  const used = info ? projects.filter((p) => info.projects.includes(p.slug)) : [];

  return (
    <AnimatePresence>
      {info && (
        <div className="fixed inset-0 z-[82] flex items-end justify-center sm:items-center" data-print-hide>
          <motion.div
            className="absolute inset-0 bg-black/55 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => openSkill(null)}
            aria-hidden="true"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="skill-title"
            className="relative w-full max-w-lg rounded-t-3xl border border-line-strong bg-surface p-6 shadow-[var(--shadow-card)] sm:rounded-3xl"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: "spring", stiffness: 420, damping: 36 }}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[0.68rem] tracking-wider text-subtle uppercase">
                  skill · {info.group.name}
                </p>
                <h2 id="skill-title" className="mt-1 font-display text-4xl leading-none tracking-tight">
                  {info.name}
                </h2>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={() => openSkill(null)}
                className="grid size-11 place-items-center rounded-full text-muted hover:bg-fg/5 hover:text-fg"
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            <MiniGraph
              className="mt-4"
              center={info.name}
              centerKind="skill"
              satellites={[
                ...used.map((p) => ({
                  id: p.slug,
                  label: p.name,
                  layer: -1,
                  onClick: () => {
                    openSkill(null);
                    openProject(p.slug);
                  },
                })),
                ...(info.context && contextNode ? [{ id: contextNode.id, label: contextNode.name, layer: -1 }] : []),
              ]}
            />
            <p className="mt-3 text-sm text-muted">
              {used.length
                ? `Used in ${used.length} project${used.length > 1 ? "s" : ""}.`
                : "Not used in a listed project yet — coursework, practice and internship work."}
              {info.context && contextNode ? ` Also part of my ${contextNode.name}.` : ""}
            </p>
            {used.length > 0 && (
              <ul className="mt-4 grid gap-2">
                {used.map((p) => (
                  <li key={p.slug}>
                    <button
                      type="button"
                      onClick={() => {
                        openSkill(null);
                        openProject(p.slug);
                      }}
                      className="flex min-h-12 w-full items-center justify-between rounded-xl border border-line px-4 text-left text-sm hover:border-line-strong active:scale-[0.99]"
                    >
                      <span>{p.name}</span>
                      <span className="font-mono text-xs text-subtle">case study →</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
