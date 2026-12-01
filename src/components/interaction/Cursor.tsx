"use client";

import { useEffect, useRef } from "react";

type Mode = "default" | "link" | "card" | "text" | "hidden";

/**
 * Magnetic custom cursor (fine pointers only; mounted lazily by <InteractionLayer>).
 * A precise dot + a lagging ring. The ring morphs by context, read from the
 * nearest [data-cursor] ancestor:
 *   link → grows · card → large ring with label · text → I-beam · hidden.
 * Links snap the ring to their centre (magnetic). Transforms only.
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
    const target = { x: -100, y: -100 };
    let mode: Mode = "default";
    let snapEl: HTMLElement | null = null;
    let visible = false;
    let raf = 0;

    const setMode = (next: Mode, text = "") => {
      if (label.current) label.current.textContent = text;
      if (next === mode) return;
      mode = next;
      ring.current?.setAttribute("data-mode", next);
      dot.current?.setAttribute("data-mode", next);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (!visible) {
        visible = true;
        ringPos.x = pos.x;
        ringPos.y = pos.y;
        ring.current?.style.setProperty("opacity", "1");
        dot.current?.style.setProperty("opacity", "1");
      }
    };

    const onOver = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>(
        "[data-cursor], a, button, input, textarea, select, [role='button']",
      );
      snapEl = null;
      if (!el) return setMode("default");
      const kind = el.dataset.cursor;
      if (kind === "hidden") return setMode("hidden");
      if (kind === "card") return setMode("card", el.dataset.cursorLabel ?? "Open");
      if (kind === "text" || el.matches("input, textarea")) return setMode("text");
      if (kind === "none") return setMode("default");
      // link-ish
      if (el.offsetWidth < 220 && el.offsetHeight < 80) snapEl = el;
      setMode("link", el.dataset.cursorLabel ?? "");
    };

    const onLeaveWindow = () => {
      visible = false;
      ring.current?.style.setProperty("opacity", "0");
      dot.current?.style.setProperty("opacity", "0");
    };
    const onDown = () => ring.current?.setAttribute("data-down", "true");
    const onUp = () => ring.current?.removeAttribute("data-down");

    const loop = () => {
      if (snapEl && snapEl.isConnected) {
        const r = snapEl.getBoundingClientRect();
        // magnetic: ring pulled most of the way to the element centre
        target.x = r.left + r.width / 2 + (pos.x - (r.left + r.width / 2)) * 0.25;
        target.y = r.top + r.height / 2 + (pos.y - (r.top + r.height / 2)) * 0.25;
      } else {
        target.x = pos.x;
        target.y = pos.y;
      }
      ringPos.x += (target.x - ringPos.x) * 0.2;
      ringPos.y += (target.y - ringPos.y) * 0.2;
      if (dot.current) dot.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("pointerleave", onLeaveWindow);
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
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
        className="cursor-ring absolute left-0 top-0 opacity-0 transition-opacity duration-300"
      >
        <div className="cursor-ring-shape">
          <span ref={label} className="cursor-label" />
        </div>
      </div>
      <div
        ref={dot}
        data-mode="default"
        className="cursor-dot absolute left-0 top-0 opacity-0 transition-opacity duration-300"
      />
    </div>
  );
}
