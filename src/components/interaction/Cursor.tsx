"use client";

import { useEffect, useRef } from "react";
import { onFrame, type TickerHandle } from "@/lib/ticker";

type Mode = "default" | "link" | "card" | "text" | "hidden";

/**
 * Custom cursor (fine pointers ≥1280px only; mounted lazily by <InteractionLayer>).
 *  - the dot is written directly in the pointermove handler: zero added latency
 *  - the ring follows with a stiff spring on the shared ticker and sleeps when settled
 *  - morph state comes from the nearest [data-cursor] ancestor on pointerover —
 *    no layout reads (getBoundingClientRect) while moving
 */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.cursor = "on";
    const pos = { x: -100, y: -100 };
    const ringPos = { x: -100, y: -100 };
    let mode: Mode = "default";
    let visible = false;
    let ticker: TickerHandle | null = null;

    const step = () => {
      ringPos.x += (pos.x - ringPos.x) * 0.5;
      ringPos.y += (pos.y - ringPos.y) * 0.5;
      if (ring.current) ring.current.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;
      if (Math.abs(pos.x - ringPos.x) < 0.2 && Math.abs(pos.y - ringPos.y) < 0.2) {
        ticker?.off();
        ticker = null;
      }
    };

    const setMode = (next: Mode, text = "") => {
      if (label.current && label.current.textContent !== text) label.current.textContent = text;
      if (next === mode) return;
      mode = next;
      ring.current?.setAttribute("data-mode", next);
      dot.current?.setAttribute("data-mode", next);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (dot.current) dot.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      if (!visible) {
        visible = true;
        ringPos.x = pos.x;
        ringPos.y = pos.y;
        ring.current?.style.setProperty("opacity", "1");
        dot.current?.style.setProperty("opacity", "1");
      }
      if (!ticker) ticker = onFrame(step, 60);
    };

    const onOver = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>(
        "[data-cursor], a, button, input, textarea, select, [role='button']",
      );
      if (!el) return setMode("default");
      const kind = el.dataset.cursor;
      if (kind === "hidden") return setMode("hidden");
      if (kind === "card") return setMode("card", el.dataset.cursorLabel ?? "Open");
      if (kind === "text" || el.matches("input, textarea")) return setMode("text");
      if (kind === "none") return setMode("default");
      setMode("link", el.dataset.cursorLabel ?? "");
    };

    const onLeaveWindow = () => {
      visible = false;
      ring.current?.style.setProperty("opacity", "0");
      dot.current?.style.setProperty("opacity", "0");
    };
    const onDown = () => ring.current?.setAttribute("data-down", "true");
    const onUp = () => ring.current?.removeAttribute("data-down");

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("pointerleave", onLeaveWindow);
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    return () => {
      ticker?.off();
      delete root.dataset.cursor;
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerleave", onLeaveWindow);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90]" data-print-hide>
      <div
        ref={ring}
        data-mode="default"
        className="cursor-ring absolute top-0 left-0 opacity-0 transition-opacity duration-300"
      >
        <div className="cursor-ring-shape">
          <span ref={label} className="cursor-label" />
        </div>
      </div>
      <div
        ref={dot}
        data-mode="default"
        className="cursor-dot absolute top-0 left-0 opacity-0 transition-opacity duration-300"
      />
    </div>
  );
}
