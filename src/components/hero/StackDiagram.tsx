"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { requestLine, responseLine, stackLayers } from "@/content/site";
import { useFinePointer, useReducedMotionPref } from "@/lib/use-media";
import { haptic } from "@/lib/haptics";

type Mode = "auto" | "pointer" | "manual";

const DOWN = 3.4; // s, request travelling down the stack
const HOLD_BOTTOM = 0.5;
const UP = 1.5; // s, response travelling back
const HOLD_TOP = 1.1;
const CYCLE = DOWN + HOLD_BOTTOM + UP + HOLD_TOP;

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * THE SIGNATURE: one HTTP request travelling through the stack I build.
 *  - idle: the request animates down every layer, the response returns
 *  - mouse: your cursor *is* the request — move through the layers
 *  - touch: press & hold, then drag to trace; tap a layer to inspect it
 *  - keyboard: focus, then ↑/↓ (Home/End) to step through layers
 * Per-frame work touches transforms and data-attributes only.
 */
export function StackDiagram() {
  const fine = useFinePointer();
  const reduced = useReducedMotionPref();
  const listRef = useRef<HTMLOListElement>(null);
  const packetRef = useRef<HTMLSpanElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<Array<HTMLLIElement | null>>([]);
  const [announce, setAnnounce] = useState("");

  // Mutable engine state (never triggers React renders per frame)
  const engine = useRef({
    mode: "auto" as Mode,
    y: 0,
    target: 0,
    centers: [] as number[],
    height: 0,
    active: -1,
    phase: "request" as "request" | "response",
    t0: 0,
    resumeTimer: 0,
    visible: true,
  });

  const setActive = (idx: number, speak: boolean) => {
    const e = engine.current;
    if (idx === e.active) return;
    e.active = idx;
    rowRefs.current.forEach((row, i) => {
      if (!row) return;
      row.dataset.state = i === idx ? "active" : i < idx ? "passed" : "idle";
    });
    if (speak && idx >= 0) {
      const l = stackLayers[idx];
      setAnnounce(`Layer ${idx + 1} of ${stackLayers.length}: ${l.name}, ${l.tech}. ${l.trace}`);
    }
  };

  const scheduleAuto = (delay = 1600) => {
    const e = engine.current;
    window.clearTimeout(e.resumeTimer);
    if (reduced) return;
    e.resumeTimer = window.setTimeout(() => {
      e.mode = "auto";
      e.t0 = performance.now();
    }, delay);
  };

  const goTo = (idx: number) => {
    const e = engine.current;
    const clamped = Math.max(0, Math.min(stackLayers.length - 1, idx));
    e.mode = "manual";
    e.target = e.centers[clamped] ?? 0;
    e.phase = "request";
    setActive(clamped, true);
    scheduleAuto(5000);
  };

  // Measure layer centres
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      const e = engine.current;
      e.centers = rowRefs.current.map((row) => (row ? row.offsetTop + row.offsetHeight / 2 : 0));
      e.height = list.offsetHeight;
      if (reduced && e.active < 0) {
        e.mode = "manual";
        e.y = e.target = e.centers[2] ?? 0;
        setActive(2, false);
        if (packetRef.current) packetRef.current.style.transform = `translate3d(0, ${e.y}px, 0)`;
        if (fillRef.current) fillRef.current.style.transform = `scaleY(${e.y / Math.max(1, e.height)})`;
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    return () => ro.disconnect();
  }, [reduced]);

  // Animation loop (paused offscreen / hidden tab)
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const e = engine.current;
    e.t0 = performance.now();
    if (reduced) e.mode = "manual";
    let raf = 0;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!e.visible || e.centers.length === 0) return;
      const first = e.centers[0];
      const last = e.centers[e.centers.length - 1];

      if (e.mode === "auto") {
        const t = ((now - e.t0) / 1000) % CYCLE;
        if (t < DOWN) {
          e.phase = "request";
          e.target = first - 28 + (last - first + 28) * ease(t / DOWN);
        } else if (t < DOWN + HOLD_BOTTOM) {
          e.target = last;
        } else if (t < DOWN + HOLD_BOTTOM + UP) {
          e.phase = "response";
          e.target = last - (last - first + 28) * ease((t - DOWN - HOLD_BOTTOM) / UP);
        } else {
          e.target = first - 28;
        }
      }

      e.y += (e.target - e.y) * (reduced ? 1 : 0.14);
      if (packetRef.current) packetRef.current.style.transform = `translate3d(0, ${e.y}px, 0)`;
      if (fillRef.current) fillRef.current.style.transform = `scaleY(${Math.max(0, e.y) / Math.max(1, e.height)})`;
      if (packetRef.current) packetRef.current.dataset.phase = e.phase;
      if (footerRef.current) {
        footerRef.current.dataset.state =
          e.phase === "response" || (e.mode !== "auto" && e.active === stackLayers.length - 1) ? "on" : "off";
      }

      // active layer = nearest centre within reach
      let idx = -1;
      let best = Infinity;
      e.centers.forEach((c, i) => {
        const d = Math.abs(c - e.y);
        if (d < best) {
          best = d;
          idx = i;
        }
      });
      if (best > 34) idx = e.y < first ? -1 : idx;
      if (e.mode !== "manual") setActive(idx, false);
    };
    raf = requestAnimationFrame(frame);

    const io = new IntersectionObserver(([entry]) => {
      e.visible = entry.isIntersecting && document.visibilityState === "visible";
    });
    io.observe(list);
    const onVis = () => {
      e.visible = document.visibilityState === "visible";
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.clearTimeout(e.resumeTimer);
    };
  }, [reduced]);

  // Mouse: the cursor is the request
  useEffect(() => {
    const list = listRef.current;
    if (!list || !fine) return;
    const e = engine.current;
    const onMove = (ev: PointerEvent) => {
      if (ev.pointerType !== "mouse") return;
      window.clearTimeout(e.resumeTimer);
      e.mode = "pointer";
      e.phase = "request";
      e.target = ev.clientY - list.getBoundingClientRect().top;
    };
    const onLeave = () => scheduleAuto(1200);
    list.addEventListener("pointermove", onMove, { passive: true });
    list.addEventListener("pointerleave", onLeave);
    return () => {
      list.removeEventListener("pointermove", onMove);
      list.removeEventListener("pointerleave", onLeave);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fine, reduced]);

  // Touch: press & hold, then drag to trace (doesn't hijack normal scrolling)
  useEffect(() => {
    const list = listRef.current;
    if (!list || fine) return;
    const e = engine.current;
    let holdTimer = 0;
    let dragging = false;
    let startY = 0;
    let startX = 0;

    const onStart = (ev: TouchEvent) => {
      const t = ev.touches[0];
      startX = t.clientX;
      startY = t.clientY;
      window.clearTimeout(holdTimer);
      holdTimer = window.setTimeout(() => {
        dragging = true;
        haptic(10);
        window.clearTimeout(e.resumeTimer);
        e.mode = "pointer";
        e.phase = "request";
        e.target = startY - list.getBoundingClientRect().top;
        list.dataset.tracing = "true";
      }, 220);
    };
    const onMoveTouch = (ev: TouchEvent) => {
      const t = ev.touches[0];
      if (!dragging) {
        if (Math.hypot(t.clientX - startX, t.clientY - startY) > 8) window.clearTimeout(holdTimer);
        return;
      }
      ev.preventDefault();
      const y = t.clientY - list.getBoundingClientRect().top;
      const prev = e.active;
      e.target = y;
      requestAnimationFrame(() => {
        if (e.active !== prev && e.active >= 0) haptic(4);
      });
    };
    const onEnd = () => {
      window.clearTimeout(holdTimer);
      if (dragging) {
        dragging = false;
        delete list.dataset.tracing;
        scheduleAuto(1800);
      }
    };
    list.addEventListener("touchstart", onStart, { passive: true });
    list.addEventListener("touchmove", onMoveTouch, { passive: false });
    list.addEventListener("touchend", onEnd);
    list.addEventListener("touchcancel", onEnd);
    return () => {
      window.clearTimeout(holdTimer);
      list.removeEventListener("touchstart", onStart);
      list.removeEventListener("touchmove", onMoveTouch);
      list.removeEventListener("touchend", onEnd);
      list.removeEventListener("touchcancel", onEnd);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fine, reduced]);

  const onKeyDown = (ev: KeyboardEvent) => {
    const cur = Math.max(0, engine.current.active);
    const map: Record<string, number> = {
      ArrowDown: cur + 1,
      ArrowRight: cur + 1,
      ArrowUp: cur - 1,
      ArrowLeft: cur - 1,
      Home: 0,
      End: stackLayers.length - 1,
    };
    if (ev.key in map) {
      ev.preventDefault();
      goTo(engine.current.active < 0 ? 0 : map[ev.key]);
    }
  };

  return (
    <div
      role="group"
      tabIndex={0}
      aria-roledescription="interactive diagram"
      aria-label="Request lifecycle through the stack I build. Use the arrow keys to step through each layer."
      onKeyDown={onKeyDown}
      className="group/diagram relative rounded-2xl border border-line bg-surface/70 shadow-[var(--shadow)] backdrop-blur-[2px]"
    >
      {/* header: the request line */}
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 font-mono text-[0.72rem] sm:px-5">
        <span className="flex min-w-0 items-center gap-2">
          <span className="rounded bg-accent-soft px-1.5 py-0.5 font-semibold text-accent">→</span>
          <span className="truncate text-muted">{requestLine}</span>
        </span>
        <span className="shrink-0 text-subtle">HTTP/2</span>
      </div>

      <ol ref={listRef} className="relative px-4 pt-5 pb-3 sm:px-5" aria-label="Layers">
        {/* rail */}
        <span
          aria-hidden="true"
          className="absolute top-0 bottom-0 left-[calc(1rem+11px)] w-px bg-line-strong sm:left-[calc(1.25rem+11px)]"
        />
        <span
          ref={fillRef}
          aria-hidden="true"
          className="absolute top-0 left-[calc(1rem+11px)] h-full w-px origin-top scale-y-0 bg-accent sm:left-[calc(1.25rem+11px)]"
        />
        {/* the request */}
        <span
          ref={packetRef}
          aria-hidden="true"
          data-phase="request"
          className="packet absolute top-0 left-[calc(1rem+11px)] z-10 sm:left-[calc(1.25rem+11px)]"
        />

        {stackLayers.map((layer, i) => (
          <li
            key={layer.name}
            ref={(el) => {
              rowRefs.current[i] = el;
            }}
            data-state="idle"
            className="layer-row relative"
          >
            <button
              type="button"
              tabIndex={-1}
              onClick={() => goTo(i)}
              data-cursor="none"
              className="grid w-full grid-cols-[23px_1fr] items-start gap-x-3 py-2.5 text-left sm:gap-x-4"
            >
              <span aria-hidden="true" className="layer-node mt-[3px] grid size-[23px] place-items-center">
                <span className="size-[7px] rounded-full" />
              </span>
              <span className="min-w-0">
                <span className="flex flex-wrap items-baseline gap-x-2.5">
                  <span className="font-mono text-[0.68rem] text-subtle">L{i + 1}</span>
                  <span className="layer-name text-[0.95rem] font-medium tracking-tight">{layer.name}</span>
                  <span className="text-[0.8rem] text-muted">{layer.tech}</span>
                </span>
                <span className="layer-trace mt-1 block truncate font-mono text-[0.72rem]">{layer.trace}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>

      {/* footer: the response */}
      <div
        ref={footerRef}
        data-state="off"
        className="response flex items-center justify-between gap-3 border-t border-line px-4 py-3 font-mono text-[0.72rem] sm:px-5"
      >
        <span className="flex items-center gap-2">
          <span className="response-chip rounded px-1.5 py-0.5 font-semibold">←</span>
          <span className="response-text">{responseLine}</span>
        </span>
        <span className="hidden text-subtle sm:inline">
          {fine ? "move your cursor through the stack" : "hold & drag · tap a layer"}
        </span>
      </div>
      <p className="px-4 pb-3 font-mono text-[0.68rem] text-subtle sm:hidden">hold & drag to trace · tap a layer</p>

      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
    </div>
  );
}
