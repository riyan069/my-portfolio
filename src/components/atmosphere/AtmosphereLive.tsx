"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useAnimatedAtmosphere } from "@/lib/atmosphere";

export type LiveKind = "flow" | "signals" | "constellation";

const FlowField = dynamic(() => import("./FlowField"), { ssr: false });
const SignalPaths = dynamic(() => import("./SignalPaths"), { ssr: false });
const Constellation = dynamic(() => import("./Constellation"), { ssr: false });

/**
 * Client half of <Atmosphere>: mounts the animated layer only when allowed
 * (motion budget) and when the section is near the viewport; drives the
 * section cross-fade (data-active) and the cursor/touch spotlight.
 */
export function AtmosphereLive({ kind, spotlight }: { kind?: LiveKind; spotlight: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const animate = useAnimatedAtmosphere();
  const [near, setNear] = useState(false);
  const [settled, setSettled] = useState(false);

  // Animated layers never compete with first paint: start after load + idle.
  useEffect(() => {
    let id = 0;
    const ric = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1200));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const go = () => (id = ric(() => setSettled(true), { timeout: 2500 }));
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => {
      window.removeEventListener("load", go);
      cancel(id);
    };
  }, []);

  useEffect(() => {
    const host = ref.current?.parentElement; // .atm
    const section = host?.parentElement;
    if (!host || !section) return;

    // cross-fade: active when the section owns a good share of the viewport
    const fade = new IntersectionObserver(
      ([e]) => {
        host.dataset.active = e.isIntersecting ? "true" : "false";
      },
      { rootMargin: "-20% 0px -20% 0px" },
    );
    fade.observe(section);

    // mount animated layer a little before it scrolls into view
    const mount = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "50% 0px 50% 0px" });
    mount.observe(section);

    // spotlight follows mouse / finger (CSS vars only, rAF-throttled)
    let raf = 0;
    const onMove = (ev: PointerEvent) => {
      if (!spotlight) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = section.getBoundingClientRect();
        host.style.setProperty("--spot-x", `${ev.clientX - r.left}px`);
        host.style.setProperty("--spot-y", `${ev.clientY - r.top}px`);
        host.dataset.spot = "on";
      });
    };
    const onLeave = () => {
      host.dataset.spot = "off";
    };
    section.addEventListener("pointermove", onMove, { passive: true });
    section.addEventListener("pointerdown", onMove, { passive: true });
    section.addEventListener("pointerleave", onLeave);
    return () => {
      fade.disconnect();
      mount.disconnect();
      cancelAnimationFrame(raf);
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerdown", onMove);
      section.removeEventListener("pointerleave", onLeave);
    };
  }, [spotlight]);

  const show = animate && settled && near && kind;
  return (
    <div ref={ref} className="absolute inset-0">
      {spotlight && <div className="atm-spot" />}
      {show && kind === "flow" && <FlowField />}
      {show && kind === "signals" && <SignalPaths />}
      {show && kind === "constellation" && <Constellation />}
    </div>
  );
}
