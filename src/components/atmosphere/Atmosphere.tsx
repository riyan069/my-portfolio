import { cn } from "@/lib/cn";
import { AtmosphereLive, type LiveKind } from "./AtmosphereLive";

export type AtmosphereKind = "hero" | "about" | "proof" | "stack" | "journey" | "approach" | "contact";

const LIVE: Partial<Record<AtmosphereKind, LiveKind>> = {
  hero: "flow",
  proof: "signals",
  stack: "constellation",
};

/**
 * Section background ("atmosphere"). Always renders a static, server-side CSS
 * gradient (zero CLS, works without JS, the reduced-motion / Calm fallback),
 * plus — where the section has one — a lazily loaded animated layer that fades
 * in on top. Each section has its own personality; all share palette + grain.
 */
export function Atmosphere({ kind, className }: { kind: AtmosphereKind; className?: string }) {
  const live = LIVE[kind];
  return (
    <div
      aria-hidden="true"
      className={cn("atm pointer-events-none absolute inset-0 -z-10 overflow-hidden", className)}
      data-atm={kind}
    >
      <div className={`atm-static atm-${kind}`} />
      {(kind === "journey" || kind === "approach" || kind === "contact" || kind === "about") && (
        <>
          <div className="atm-blob atm-blob-a" />
          <div className="atm-blob atm-blob-b" />
        </>
      )}
      {kind === "contact" && <div className="atm-horizon" />}
      <AtmosphereLive kind={live} spotlight={kind !== "hero"} />
      <div className="atm-vignette" />
    </div>
  );
}
