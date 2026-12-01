"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { projects } from "@/content/site";
import { contextNode, skills, skillsForProject } from "@/lib/skill-usage";
import { SkillsExplorer } from "@/components/sections/SkillsExplorer";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/cn";

const ConnectionGraph = dynamic(() => import("./ConnectionGraph"), {
  ssr: false,
  loading: () => <GraphSkeleton />,
});

function GraphSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="mb-3 h-11 rounded-full border border-line bg-surface/40 lg:w-64" />
      <div className="grid h-[min(72svh,560px)] place-items-center rounded-2xl border border-line bg-surface/40 font-mono text-xs text-subtle md:h-[620px]">
        mapping connections…
      </div>
    </div>
  );
}

/**
 * Stack section body: "Graph" (the signature connection graph, lazy-loaded
 * when the section approaches) or "Layers" (the L1–L8 explorer — also the
 * keyboard/screen-reader friendly list view). A visually hidden list mirrors
 * every connection for assistive tech.
 */
export function GraphSection() {
  const [view, setView] = useState<"graph" | "layers">("graph");
  const [near, setNear] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "400px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref}>
      <div
        role="tablist"
        aria-label="Stack view"
        className="mb-6 inline-flex rounded-full border border-line bg-surface/60 p-1"
      >
        {(["graph", "layers"] as const).map((v) => (
          <button
            key={v}
            role="tab"
            id={`stack-tab-${v}`}
            aria-selected={view === v}
            aria-controls={`stack-panel-${v}`}
            onClick={() => {
              haptic(5);
              setView(v);
            }}
            className={cn(
              "h-10 rounded-full px-5 text-sm capitalize transition-colors active:scale-95",
              view === v ? "bg-fg text-bg" : "text-muted hover:text-fg",
            )}
          >
            {v}
          </button>
        ))}
      </div>

      <div id="stack-panel-graph" role="tabpanel" aria-labelledby="stack-tab-graph" hidden={view !== "graph"}>
        {view === "graph" && (near ? <ConnectionGraph /> : <GraphSkeleton />)}
      </div>
      <div id="stack-panel-layers" role="tabpanel" aria-labelledby="stack-tab-layers" hidden={view !== "layers"}>
        {view === "layers" && <SkillsExplorer />}
      </div>

      {/* Text equivalent of every connection */}
      <div id="graph-list" className="sr-only">
        <h3>Connections by project</h3>
        <ul>
          {projects.map((p) => (
            <li key={p.slug}>
              {p.name}:{" "}
              {skillsForProject(p.slug)
                .map((s) => s.name)
                .join(", ")}
            </li>
          ))}
          {contextNode && (
            <li>
              {contextNode.name}:{" "}
              {skills
                .filter((s) => s.context)
                .map((s) => s.name)
                .join(", ")}
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
