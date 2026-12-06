"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Horizontal, snap-scrolling rail. Native scrolling everywhere (touch swipe,
 * trackpad, shift+wheel, keyboard), plus: mouse drag-to-scroll (clicks are
 * suppressed after a drag), prev/next buttons, a live progress bar and counter.
 * Children are the slides; each one becomes a snap point.
 */
export function CertificationsRail({ children, count, label }: { children: ReactNode; count: number; label: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [index, setIndex] = useState(0);
  const [edges, setEdges] = useState({ start: true, end: count <= 1 });

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const p = max > 0 ? el.scrollLeft / max : 0;
    setProgress(p);
    setEdges({ start: el.scrollLeft < 4, end: el.scrollLeft > max - 4 });
    // current = the slide whose left edge is closest to the track's scroll padding
    const pad = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
    const slides = Array.from(el.children) as HTMLElement[];
    let best = 0;
    let dist = Infinity;
    slides.forEach((s, i) => {
      const d = Math.abs(s.offsetLeft - pad - el.scrollLeft);
      if (d < dist) {
        dist = d;
        best = i;
      }
    });
    setIndex(max > 0 && p > 0.995 ? slides.length - 1 : best);
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    measure();
    el.addEventListener("scroll", onScroll, { passive: true });
    const ro = new ResizeObserver(onScroll);
    ro.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", onScroll);
      ro.disconnect();
    };
  }, [measure]);

  const step = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const slides = Array.from(el.children) as HTMLElement[];
    const target = slides[Math.max(0, Math.min(slides.length - 1, index + dir))];
    if (!target) return;
    const pad = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: target.offsetLeft - pad, behavior: reduced ? "auto" : "smooth" });
  };

  /* mouse drag-to-scroll (touch and pen use native scrolling) */
  const drag = useRef({ active: false, moved: false, x: 0, left: 0, id: -1 });
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || !track.current) return;
    drag.current = { active: true, moved: false, x: e.clientX, left: track.current.scrollLeft, id: e.pointerId };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    const el = track.current;
    if (!d.active || !el) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true;
      el.setPointerCapture(d.id);
      el.dataset.dragging = "true";
    }
    if (d.moved) el.scrollLeft = d.left - dx;
  };
  const endDrag = () => {
    const el = track.current;
    const d = drag.current;
    d.active = false;
    if (el && d.moved) {
      delete el.dataset.dragging;
      if (el.hasPointerCapture(d.id)) el.releasePointerCapture(d.id);
      // let snapping settle on the nearest slide
      const slides = Array.from(el.children) as HTMLElement[];
      const pad = parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0;
      const nearest = slides.reduce((a, s) =>
        Math.abs(s.offsetLeft - pad - el.scrollLeft) < Math.abs(a.offsetLeft - pad - el.scrollLeft) ? s : a,
      );
      el.scrollTo({ left: nearest.offsetLeft - pad, behavior: "smooth" });
    }
  };
  const onClickCapture = (e: React.MouseEvent) => {
    if (drag.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      drag.current.moved = false;
    }
  };

  return (
    <div>
      <div
        ref={track}
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
        tabIndex={0}
        data-lenis-prevent-horizontal
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={onClickCapture}
        className="cert-track flex snap-x snap-mandatory gap-5 overflow-x-auto overscroll-x-contain pt-2 pb-8 focus-visible:outline-none sm:gap-7"
      >
        {children}
      </div>

      <div className="container-x mt-2 flex items-center gap-5">
        <p className="font-mono text-xs text-muted tabular-nums" aria-live="polite">
          <span className="text-fg">{String(index + 1).padStart(2, "0")}</span>
          <span className="text-subtle"> / {String(count).padStart(2, "0")}</span>
        </p>
        <div className="relative h-px flex-1 overflow-hidden bg-line" aria-hidden="true">
          <span
            className="absolute inset-y-0 left-0 w-full origin-left bg-accent transition-transform duration-150 ease-out"
            style={{ transform: `scaleX(${Math.max(0.04, count > 1 ? progress : 1)})` }}
          />
        </div>
        <div className="flex gap-2">
          <RailButton label="Previous certificate" onClick={() => step(-1)} disabled={edges.start}>
            ←
          </RailButton>
          <RailButton label="Next certificate" onClick={() => step(1)} disabled={edges.end}>
            →
          </RailButton>
        </div>
      </div>
    </div>
  );
}

function RailButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={cn(
        "grid size-11 place-items-center rounded-full border border-line-strong text-lg transition-[background-color,opacity,transform] duration-200",
        "hover:bg-fg/[0.06] active:scale-90 disabled:pointer-events-none disabled:opacity-30",
      )}
    >
      <span aria-hidden="true">{children}</span>
    </button>
  );
}
