"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import { loadPdfjs, RESUME_FILENAME, RESUME_URL } from "@/lib/pdf";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/cn";

type Zoom = { mode: "fit-width" | "fit-page" | "custom"; scale: number };
type Variant = "inline" | "modal" | "page";

const MIN = 0.4;
const MAX = 4;
const PAD = 16;
/** Fit-to-width never exceeds this (≈ 950px wide on desktop: text is crisp but not oversized). */
const FIT_MAX = 1.6;

/**
 * Premium PDF "document stage" built on pdf.js — canvas render + selectable
 * text layer + clickable links (works on iOS Safari, unlike <iframe>/<embed>).
 * Desktop: toolbar + thumbnail rail + subtle sheet tilt. Touch: pinch zoom,
 * double-tap zoom, swipe between pages, bottom toolbar. Keyboard: ←/→ pages,
 * +/− zoom, 0 fit width, F fullscreen, Esc exits fullscreen / closes.
 * Renders only the visible page; DPR capped at 2; render tasks cancelled on change.
 */
export default function ResumeViewer({ variant = "inline", onClose }: { variant?: Variant; onClose?: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const linksRef = useRef<HTMLDivElement>(null);
  const taskRef = useRef<RenderTask | null>(null);

  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [pages, setPages] = useState(0);
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState<Zoom>({ mode: "fit-width", scale: 1 });
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [sheet, setSheet] = useState({ w: 0, h: 0 });
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const [full, setFull] = useState(false);
  const [updated, setUpdated] = useState<string | null>(null);
  const [thumbs, setThumbs] = useState<string[]>([]);

  /* load document (lazily: this component itself is only mounted near the viewport) */
  useEffect(() => {
    let cancelled = false;
    let loaded: PDFDocumentProxy | null = null;
    loadPdfjs()
      .then((pdfjs) => pdfjs.getDocument({ url: RESUME_URL }).promise)
      .then((d) => {
        if (cancelled) return d.destroy();
        loaded = d;
        setDoc(d);
        setPages(d.numPages);
      })
      .catch(() => !cancelled && setError(true));
    // honest "last updated": the file's Last-Modified header, if the server sends one
    fetch(RESUME_URL, { method: "HEAD" })
      .then((r) => r.headers.get("last-modified"))
      .then((lm) => {
        if (!cancelled && lm)
          setUpdated(new Date(lm).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      loaded?.destroy();
    };
  }, []);

  /* stage size → fit modes */
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* render the current page */
  useEffect(() => {
    if (!doc || !size.w) return;
    let cancelled = false;
    (async () => {
      const pdfjs = await loadPdfjs();
      const p = await doc.getPage(page);
      const base = p.getViewport({ scale: 1 });
      // phones: never smaller than 0.85 so the text stays legible (pan sideways / pinch for more)
      const fitW = Math.max(Math.min(FIT_MAX, (size.w - PAD * 2) / base.width), size.w < 640 ? 0.85 : 0);
      const fitP = Math.min(fitW, (size.h - PAD * 2) / base.height);
      const scale = zoom.mode === "fit-width" ? fitW : zoom.mode === "fit-page" ? fitP : zoom.scale;
      const viewport = p.getViewport({ scale: Math.max(MIN, Math.min(MAX, scale)) });
      const canvas = canvasRef.current;
      const textEl = textRef.current;
      const linksEl = linksRef.current;
      if (!canvas || !textEl || !linksEl || cancelled) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      taskRef.current?.cancel();
      canvas.width = Math.floor(viewport.width * dpr);
      canvas.height = Math.floor(viewport.height * dpr);
      canvas.style.width = `${viewport.width}px`;
      canvas.style.height = `${viewport.height}px`;
      setSheet({ w: viewport.width, h: viewport.height });
      const task = p.render({
        canvasContext: canvas.getContext("2d")!,
        viewport,
        transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : undefined,
      });
      taskRef.current = task;
      try {
        await task.promise;
      } catch {
        return; // cancelled by a newer render
      }
      if (cancelled) return;
      // selectable text
      textEl.replaceChildren();
      textEl.style.setProperty("--scale-factor", String(viewport.scale));
      await new pdfjs.TextLayer({ textContentSource: p.streamTextContent(), container: textEl, viewport }).render();
      // clickable links (LinkedIn, GitHub, diunotes.com…)
      linksEl.replaceChildren();
      for (const a of await p.getAnnotations()) {
        if (a.subtype !== "Link" || !a.url) continue;
        const [x1, y1, x2, y2] = viewport.convertToViewportRectangle(a.rect);
        const link = document.createElement("a");
        link.href = a.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.className = "resume-link";
        link.setAttribute("aria-label", a.url.replace(/^mailto:/, ""));
        Object.assign(link.style, {
          left: `${Math.min(x1, x2)}px`,
          top: `${Math.min(y1, y2)}px`,
          width: `${Math.abs(x2 - x1)}px`,
          height: `${Math.abs(y2 - y1)}px`,
        });
        linksEl.appendChild(link);
      }
      setReady(true);
    })().catch(() => !cancelled && setError(true));
    return () => {
      cancelled = true;
      taskRef.current?.cancel();
    };
  }, [doc, page, zoom, size.w, size.h]);

  /* thumbnails (desktop rail) — tiny, rendered once after the first page */
  useEffect(() => {
    if (!doc || !ready || thumbs.length || variant === "inline") return;
    let cancelled = false;
    (async () => {
      const out: string[] = [];
      for (let i = 1; i <= doc.numPages; i++) {
        const p = await doc.getPage(i);
        const vp = p.getViewport({ scale: 0.22 });
        const c = document.createElement("canvas");
        c.width = Math.floor(vp.width * 2);
        c.height = Math.floor(vp.height * 2);
        await p.render({ canvasContext: c.getContext("2d")!, viewport: vp, transform: [2, 0, 0, 2, 0, 0] }).promise;
        out.push(c.toDataURL("image/webp", 0.8));
      }
      if (!cancelled) setThumbs(out);
    })().catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [doc, ready, thumbs.length, variant]);

  /* fullscreen */
  useEffect(() => {
    const onFs = () => setFull(document.fullscreenElement === rootRef.current);
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);
  const toggleFull = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else rootRef.current?.requestFullscreen?.().catch(() => {});
  };

  const go = useCallback(
    (d: number) => {
      setPage((p) => {
        const n = Math.max(1, Math.min(pages || 1, p + d));
        if (n !== p) haptic(6);
        return n;
      });
    },
    [pages],
  );
  const zoomBy = (f: number) => {
    const base = sheetBaseWidth.current ? sheet.w / sheetBaseWidth.current : zoom.scale;
    setZoom({ mode: "custom", scale: Math.max(MIN, Math.min(MAX, base * f)) });
  };
  // track the scale-1 width of the page to convert fit modes into a numeric scale
  const sheetBaseWidth = useRef(0);
  useEffect(() => {
    if (!doc) return;
    doc.getPage(1).then((p) => (sheetBaseWidth.current = p.getViewport({ scale: 1 }).width));
  }, [doc]);

  const print = () => {
    const f = document.createElement("iframe");
    f.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
    f.src = RESUME_URL;
    f.onload = () => {
      try {
        f.contentWindow?.focus();
        f.contentWindow?.print();
      } catch {
        window.open(RESUME_URL, "_blank", "noopener");
      }
      window.setTimeout(() => f.remove(), 60_000);
    };
    document.body.appendChild(f);
  };

  const onKey = (e: ReactKeyboardEvent) => {
    if ((e.target as HTMLElement).closest("input, textarea")) return;
    const k = e.key;
    const act = (fn: () => void) => {
      e.preventDefault();
      fn();
    };
    if (k === "ArrowRight" || k === "PageDown") act(() => go(1));
    else if (k === "ArrowLeft" || k === "PageUp") act(() => go(-1));
    else if (k === "+" || k === "=") act(() => zoomBy(1.2));
    else if (k === "-" || k === "_") act(() => zoomBy(1 / 1.2));
    else if (k === "0") setZoom({ mode: "fit-width", scale: 1 });
    else if (k.toLowerCase() === "f") act(toggleFull);
    else if (k === "Escape") {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      else onClose?.();
    }
  };

  /* touch: pinch zoom, double-tap zoom, swipe pages */
  const touch = useRef({
    pts: new Map<number, { x: number; y: number }>(),
    d0: 0,
    startX: 0,
    startY: 0,
    t0: 0,
    lastTap: 0,
    pinch: 1,
  });
  const onPointerDown = (e: ReactPointerEvent) => {
    if (e.pointerType === "mouse") return;
    const t = touch.current;
    t.pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (t.pts.size === 2) {
      const [a, b] = [...t.pts.values()];
      t.d0 = Math.hypot(a.x - b.x, a.y - b.y);
    } else {
      t.startX = e.clientX;
      t.startY = e.clientY;
      t.t0 = performance.now();
    }
  };
  const onPointerMove = (e: ReactPointerEvent) => {
    const t = touch.current;
    if (!t.pts.has(e.pointerId)) return;
    t.pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (t.pts.size === 2 && t.d0 && sheetRef.current) {
      const [a, b] = [...t.pts.values()];
      t.pinch = Math.hypot(a.x - b.x, a.y - b.y) / t.d0;
      sheetRef.current.style.transform = `scale(${t.pinch})`;
    }
  };
  const onPointerUp = (e: ReactPointerEvent) => {
    const t = touch.current;
    if (!t.pts.has(e.pointerId)) return;
    const wasPinch = t.pts.size === 2;
    t.pts.delete(e.pointerId);
    if (wasPinch) {
      if (sheetRef.current) sheetRef.current.style.transform = "";
      if (Math.abs(t.pinch - 1) > 0.05) zoomBy(t.pinch);
      t.pinch = 1;
      t.d0 = 0;
      return;
    }
    const dx = e.clientX - t.startX;
    const dy = e.clientY - t.startY;
    const dt = performance.now() - t.t0;
    const stage = stageRef.current;
    const overflowX = stage ? stage.scrollWidth > stage.clientWidth + 2 : false;
    if (!overflowX && Math.abs(dx) > 60 && Math.abs(dy) < 50 && dt < 600) {
      go(dx < 0 ? 1 : -1);
      return;
    }
    if (Math.abs(dx) < 8 && Math.abs(dy) < 8 && dt < 250) {
      const now = performance.now();
      if (now - t.lastTap < 300) {
        haptic(8);
        setZoom((z) =>
          z.mode === "custom"
            ? { mode: "fit-width", scale: 1 }
            : { mode: "custom", scale: (sheetBaseWidth.current ? sheet.w / sheetBaseWidth.current : 1) * 2 },
        );
        t.lastTap = 0;
      } else t.lastTap = now;
    }
  };

  const tall = variant !== "inline";
  return (
    <div
      ref={rootRef}
      onKeyDown={onKey}
      className={cn(
        "resume-viewer group/rv relative flex flex-col overflow-hidden rounded-2xl border border-line-strong bg-[#0e0f12] text-[#ece8e1]",
        full && "rounded-none",
        variant !== "inline" && "h-full",
      )}
      data-variant={variant}
    >
      {/* toolbar (top on desktop, bottom on phones) */}
      <div
        className={cn(
          "flex items-center gap-1 border-white/10 px-2 py-1.5 sm:order-first sm:border-t-0 sm:border-b sm:px-3",
          // inline: toolbar on top (the phone dock floats over the page bottom); modal/page: thumb-zone bottom bar on phones
          variant === "inline" ? "order-first border-b" : "order-last border-t",
        )}
        role="toolbar"
        aria-label="CV viewer controls"
      >
        <TB label="Previous page (←)" onClick={() => go(-1)} disabled={page <= 1}>
          ‹
        </TB>
        <span className="min-w-[4.5rem] text-center font-mono text-xs text-white/70" aria-live="polite">
          {pages ? `${page} / ${pages}` : "– / –"}
        </span>
        <TB label="Next page (→)" onClick={() => go(1)} disabled={!pages || page >= pages}>
          ›
        </TB>
        <span aria-hidden="true" className="mx-1 hidden h-5 w-px bg-white/10 sm:block" />
        <TB label="Zoom out (−)" onClick={() => zoomBy(1 / 1.2)}>
          −
        </TB>
        <TB label="Zoom in (+)" onClick={() => zoomBy(1.2)}>
          +
        </TB>
        <TB
          label="Fit to width (0)"
          onClick={() => setZoom({ mode: "fit-width", scale: 1 })}
          pressed={zoom.mode === "fit-width"}
          className="hidden sm:grid"
        >
          ↔
        </TB>
        <TB
          label="Fit to page"
          onClick={() => setZoom({ mode: "fit-page", scale: 1 })}
          pressed={zoom.mode === "fit-page"}
          className="hidden sm:grid"
        >
          ⤢
        </TB>
        <div className="ml-auto flex items-center gap-1">
          {updated && (
            <span className="mr-2 hidden font-mono text-[0.65rem] text-white/45 lg:inline">updated {updated}</span>
          )}
          <TB label="Fullscreen (F)" onClick={toggleFull} pressed={full}>
            {full ? "⤡" : "⛶"}
          </TB>
          <TB label="Print" onClick={print} className="hidden sm:grid">
            ⎙
          </TB>
          <a
            href={RESUME_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rv-btn hidden sm:grid"
            aria-label="Open in new tab"
            title="Open in new tab"
          >
            ↗
          </a>
          <a
            href={RESUME_URL}
            download={RESUME_FILENAME}
            className="rv-btn rv-btn-primary"
            aria-label="Download PDF"
            title="Download PDF"
          >
            <span aria-hidden="true">↓</span>
            <span className="hidden sm:inline">PDF</span>
          </a>
          {onClose && (
            <TB label="Close (Esc)" onClick={onClose}>
              ✕
            </TB>
          )}
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
        {/* thumbnail rail (desktop) */}
        {tall && (
          <div
            className="hidden w-28 shrink-0 flex-col gap-3 overflow-y-auto border-r border-white/10 p-3 lg:flex"
            data-lenis-prevent
          >
            {(thumbs.length ? thumbs : Array.from({ length: pages || 2 }, () => "")).map((src, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setPage(i + 1)}
                aria-label={`Page ${i + 1}`}
                aria-current={page === i + 1}
                className={cn(
                  "overflow-hidden rounded-md border transition-colors",
                  page === i + 1 ? "border-accent" : "border-white/10 hover:border-white/30",
                )}
              >
                {src ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={src} alt="" className="block w-full bg-white" />
                ) : (
                  <span className="block aspect-[1/1.414] w-full animate-pulse bg-white/10" />
                )}
                <span className="block py-1 font-mono text-[0.6rem] text-white/50">{i + 1}</span>
              </button>
            ))}
          </div>
        )}

        {/* the stage */}
        <div
          ref={stageRef}
          tabIndex={0}
          role="document"
          aria-label={`CV of G.M. Shahariyar Riyan${pages ? `, page ${page} of ${pages}` : ""}`}
          data-lenis-prevent
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className={cn(
            "resume-stage relative min-w-0 flex-1 [touch-action:pan-x_pan-y] overflow-auto overscroll-contain",
            tall ? "h-full" : "h-[min(88svh,1000px)]",
          )}
        >
          <div className="flex min-h-full w-max min-w-full items-start" style={{ padding: PAD }}>
            <div
              key={page}
              ref={sheetRef}
              className="resume-sheet relative mx-auto shrink-0"
              style={{ width: sheet.w || undefined, height: sheet.h || undefined }}
            >
              <canvas ref={canvasRef} className="block" aria-hidden="true" />
              <div ref={textRef} className="textLayer" />
              <div ref={linksRef} className="absolute inset-0" />
            </div>
          </div>

          {!ready && !error && (
            <div className="absolute inset-0 grid place-items-center p-6" aria-hidden="true">
              <div className="resume-skeleton aspect-[1/1.414] h-[85%] max-h-full max-w-full rounded-sm" />
            </div>
          )}
          {error && (
            <div role="alert" className="absolute inset-0 grid place-items-center p-6 text-center">
              <div>
                <p className="font-display text-2xl">The viewer couldn&apos;t load.</p>
                <p className="mt-2 text-sm text-white/60">You can still read or save the PDF directly.</p>
                <div className="mt-5 flex justify-center gap-2">
                  <a className="rv-btn rv-btn-primary px-4" href={RESUME_URL} download={RESUME_FILENAME}>
                    Download PDF
                  </a>
                  <a className="rv-btn px-4" href={RESUME_URL} target="_blank" rel="noopener noreferrer">
                    Open in new tab
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function TB({
  label,
  onClick,
  disabled,
  pressed,
  className,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  pressed?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      className={cn("rv-btn", className)}
    >
      <span aria-hidden="true">{children}</span>
    </button>
  );
}
