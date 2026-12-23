"use client";

import { useEffect, useRef, useState } from "react";
import type { StatusPayload } from "@/app/api/status/route";
import { cn } from "@/lib/cn";

type State = { kind: "loading" } | { kind: "ok"; data: StatusPayload } | { kind: "error" };

function ago(iso: string): string {
  const s = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  return `${m} min ago`;
}

/** Live reachability badge for diunotes.com — real data from /api/status, fetched when visible. */
export function LiveStatus({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let cancelled = false;
    const load = () =>
      fetch("/api/status")
        .then((r) => (r.ok ? (r.json() as Promise<StatusPayload>) : Promise.reject(r.status)))
        .then((data) => !cancelled && setState({ kind: "ok", data }))
        .catch(() => !cancelled && setState({ kind: "error" }));
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        load();
        io.disconnect();
      }
    });
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
    };
  }, []);

  const up = state.kind === "ok" && state.data.up;
  const label =
    state.kind === "loading"
      ? "checking diunotes.com…"
      : state.kind === "error"
        ? "status unavailable"
        : up
          ? `operational${state.data.ms ? ` · ${state.data.ms} ms` : ""} · checked ${ago(state.data.checkedAt)}`
          : state.data.challenged
            ? "edge online · bot check active"
            : state.data.reachable
              ? `responding · HTTP ${state.data.status}`
              : "unreachable right now";

  return (
    <div
      ref={ref}
      role="status"
      className={cn(
        "inline-flex items-center gap-2.5 rounded-full border border-line bg-surface px-3 py-1.5 font-mono text-[0.72rem] text-muted",
        className,
      )}
    >
      <span className="relative flex size-2">
        <span
          className={cn(
            "absolute inset-0 rounded-full",
            state.kind === "loading"
              ? "animate-[pulse-dot_1.2s_ease-in-out_infinite] bg-subtle"
              : up
                ? "bg-ok"
                : "bg-subtle",
          )}
        />
        {up && <span className="absolute -inset-1 animate-ping rounded-full bg-ok/40 motion-reduce:hidden" />}
      </span>
      <span>{label}</span>
    </div>
  );
}
