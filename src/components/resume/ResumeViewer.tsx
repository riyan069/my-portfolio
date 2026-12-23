"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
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
 * Continuous scroll through every page. Desktop: toolbar + thumbnail rail +
 * subtle sheet tilt. Touch: native scroll, pinch zoom, double-tap zoom, bottom
 * toolbar. Keyboard: ↑/↓ scroll, ←/→ PageUp/PageDown jump pages, +/− zoom,
 * 0 fit width, F fullscreen, Esc exits fullscreen / closes.
 * Pages render lazily as they near the viewport; DPR capped at 2; render tasks
 * cancelled when the zoom changes or a page unmounts.
 */
export type ViewerDoc = {
  /** PDF URL (same origin). */
  src: string;
  /** Suggested download filename. */
  filename: string;
  /** Accessible name of the document. */
  label: string;
  /** Height of the inline stage (Tailwind classes). */
  stageClass?: string;
  /** Skeleton aspect ratio while loading (CSS aspect-ratio). */
  aspect?: string;
  /** Show the file's Last-Modified date in the toolbar. */
  showUpdated?: boolean;
  /** Fit-to-width floor on phones (the CV stays readable at 0.85; landscape documents fit fully with 0). */
  phoneMinScale?: number;
};

const CV_DOC: ViewerDoc = {
  src: RESUME_URL,
  filename: RESUME_FILENAME,
  label: "CV of G.M. Shahariyar Riyan",
  showUpdated: true,
};

export default function ResumeViewer({
  variant = "inline",
  onClose,
  document: d0 = CV_DOC,
}: {
  variant?: Variant;
  onClose?: () => void;
  document?: ViewerDoc;
}) {
  const {
    src,
    filename,
    label,
    stageClass = "h-[min(88svh,1000px)]",
    aspect = "1/1.414",
    showUpdated = false,
    phoneMinScale = 0.85,
  } = d0;
  const [aw, ah] = aspect.split("/").map(Number);
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const pagesRef = useRef<HTMLDivElement>(null);

  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [pages, setPages] = useState(0);
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState<Zoom>({ mode: "fit-width", scale: 1 });
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [dims, setDims] = useState<Array<{ w: number; h: number }>>([]); // page sizes at scale 1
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
      .then((pdfjs) => pdfjs.getDocument({ url: src }).promise)
      .then((d) => {
        if (cancelled) return d.destroy();
        loaded = d;
        return Promise.all(Array.from({ length: d.numPages }, (_, i) => d.getPage(i + 1))).then((ps) => {
          if (cancelled) return;
          setDims(ps.map((p) => ({ w: p.getViewport({ scale: 1 }).width, h: p.getViewport({ scale: 1 }).height })));
          setDoc(d);
          setPages(d.numPages);
        });
      })
      .catch(() => !cancelled && setError(true));
    // honest "last updated": the file's Last-Modified header, if the server sends one
    if (showUpdated)
      fetch(src, { method: "HEAD" })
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
  }, [src, showUpdated]);

  /* stage size → fit modes */
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* effective scale from the zoom mode and the stage size */
  const base = dims[0];
  const fitW = base ? Math.max(Math.min(FIT_MAX, (size.w - PAD * 2) / base.w), size.w < 640 ? phoneMinScale : 0) : 1;
  const fitP = base ? Math.min(fitW, (size.h - PAD * 2) / base.h) : 1;
  const scale = Math.max(
    MIN,
    Math.min(MAX, zoom.mode === "fit-width" ? fitW : zoom.mode === "fit-page" ? fitP : zoom.scale),
  );

  /* keep the reading position when the zoom changes */
  const scrollFrac = useRef<{ x: number; y: number } | null>(null);
  const setZoomKeep = useCallback((z: Zoom) => {
    const st = stageRef.current;
    if (st)
      scrollFrac.current = {
        x: st.scrollLeft / Math.max(1, st.scrollWidth),
        y: st.scrollTop / Math.max(1, st.scrollHeight),
      };
    setZoom(z);
  }, []);
  useLayoutEffect(() => {
    const st = stageRef.current;
    const f = scrollFrac.current;
    if (!st || !f) return;
    st.scrollTop = f.y * st.scrollHeight;
    st.scrollLeft = f.x * st.scrollWidth;
    scrollFrac.current = null;
  }, [scale]);

  /* current page = the one occupying the upper third of the stage */
  useEffect(() => {
    const st = stageRef.current;
    if (!st || !pages) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const mark = st.scrollTop + st.clientHeight / 3;
        const els = pagesRef.current?.children;
        if (!els) return;
        let n = 1;
        for (let k = 0; k < els.length; k++) if ((els[k] as HTMLElement).offsetTop <= mark) n = k + 1;
        setPage(n);
      });
    };
    st.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      st.removeEventListener("scroll", onScroll);
    };
  }, [pages]);

  const scrollToPage = useCallback((n: number) => {
    const st = stageRef.current;
    const el = pagesRef.current?.children[n - 1] as HTMLElement | undefined;
    if (!st || !el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    st.scrollTo({ top: el.offsetTop - PAD, behavior: reduced ? "auto" : "smooth" });
  }, []);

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
      const n = Math.max(1, Math.min(pages || 1, page + d));
      if (n !== page) haptic(6);
      scrollToPage(n);
    },
    [pages, page, scrollToPage],
  );
  const zoomBy = (f: number) => setZoomKeep({ mode: "custom", scale: Math.max(MIN, Math.min(MAX, scale * f)) });

  const print = () => {
    const f = document.createElement("iframe");
    f.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
    f.src = src;
    f.onload = () => {
      try {
        f.contentWindow?.focus();
        f.contentWindow?.print();
      } catch {
        window.open(src, "_blank", "noopener");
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
    else if (k === "Home") act(() => scrollToPage(1));
    else if (k === "End") act(() => scrollToPage(pages));
    else if (k === "+" || k === "=") act(() => zoomBy(1.2));
    else if (k === "-" || k === "_") act(() => zoomBy(1 / 1.2));
    else if (k === "0") setZoomKeep({ mode: "fit-width", scale: 1 });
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
    if (t.pts.size === 2 && t.d0 && pagesRef.current) {
      const [a, b] = [...t.pts.values()];
      t.pinch = Math.hypot(a.x - b.x, a.y - b.y) / t.d0;
      pagesRef.current.style.transform = `scale(${t.pinch})`;
    }
  };
  const onPointerUp = (e: ReactPointerEvent) => {
    const t = touch.current;
    if (!t.pts.has(e.pointerId)) return;
    const wasPinch = t.pts.size === 2;
    t.pts.delete(e.pointerId);
    if (wasPinch) {
      if (pagesRef.current) pagesRef.current.style.transform = "";
      if (Math.abs(t.pinch - 1) > 0.05) zoomBy(t.pinch);
      t.pinch = 1;
      t.d0 = 0;
      return;
    }
    const dx = e.clientX - t.startX;
    const dy = e.clientY - t.startY;
    const dt = performance.now() - t.t0;
    if (Math.abs(dx) < 8 && Math.abs(dy) < 8 && dt < 250) {
      const now = performance.now();
      if (now - t.lastTap < 300) {
        haptic(8);
        setZoomKeep(zoom.mode === "custom" ? { mode: "fit-width", scale: 1 } : { mode: "custom", scale: scale * 2 });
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
        aria-label={`${label}: viewer controls`}
      >
        {pages !== 1 && (
          <>
            <TB label="Previous page (PageUp)" onClick={() => go(-1)} disabled={page <= 1}>
              ‹
            </TB>
            <span className="min-w-[4.5rem] text-center font-mono text-xs text-white/70" aria-live="polite">
              {pages ? `${page} / ${pages}` : "– / –"}
            </span>
            <TB label="Next page (PageDown)" onClick={() => go(1)} disabled={!pages || page >= pages}>
              ›
            </TB>
            <span aria-hidden="true" className="mx-1 hidden h-5 w-px bg-white/10 sm:block" />
          </>
        )}
        <TB label="Zoom out (−)" onClick={() => zoomBy(1 / 1.2)}>
          −
        </TB>
        <TB label="Zoom in (+)" onClick={() => zoomBy(1.2)}>
          +
        </TB>
        <TB
          label="Fit to width (0)"
          onClick={() => setZoomKeep({ mode: "fit-width", scale: 1 })}
          pressed={zoom.mode === "fit-width"}
          className="hidden sm:grid"
        >
          ↔
        </TB>
        <TB
          label="Fit to page"
          onClick={() => setZoomKeep({ mode: "fit-page", scale: 1 })}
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
            href={src}
            target="_blank"
            rel="noopener noreferrer"
            className="rv-btn hidden sm:grid"
            aria-label="Open in new tab"
            title="Open in new tab"
          >
            ↗
          </a>
          <a
            href={src}
            download={filename}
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
        {tall && pages !== 1 && (
          <div
            className="hidden w-28 shrink-0 flex-col gap-3 overflow-y-auto border-r border-white/10 p-3 lg:flex"
            data-lenis-prevent
          >
            {(thumbs.length ? thumbs : Array.from({ length: pages || 2 }, () => "")).map((src, i) => (
              <button
                key={i}
                type="button"
                onClick={() => scrollToPage(i + 1)}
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
          aria-label={`${label}${pages > 1 ? `, page ${page} of ${pages}` : ""}`}
          data-lenis-prevent
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className={cn(
            "resume-stage relative min-w-0 flex-1 [touch-action:pan-x_pan-y] overflow-auto overscroll-contain",
            tall ? "h-full" : stageClass,
          )}
        >
          <div
            ref={pagesRef}
            className="flex w-max min-w-full origin-top flex-col items-start gap-5"
            style={{ padding: PAD }}
          >
            {doc &&
              dims.map((d, k) => (
                <PageView
                  key={k}
                  doc={doc}
                  n={k + 1}
                  width={d.w * scale}
                  height={d.h * scale}
                  scale={scale}
                  root={stageRef}
                  onRendered={k === 0 ? () => setReady(true) : undefined}
                />
              ))}
          </div>

          {!ready && !error && (
            <div
              className="absolute inset-0 grid grid-cols-[minmax(0,1fr)] place-items-center overflow-hidden p-6"
              aria-hidden="true"
            >
              <div
                className={cn(
                  "resume-skeleton max-h-full max-w-full rounded-sm",
                  aw < ah ? "h-[85%]" : "w-[min(85%,900px)]",
                )}
                style={{ aspectRatio: aspect }}
              />
            </div>
          )}
          {error && (
            <div
              role="alert"
              className="absolute inset-0 grid grid-cols-[minmax(0,1fr)] place-items-center overflow-hidden p-6 text-center"
            >
              <div>
                <p className="font-display text-2xl">The viewer couldn&apos;t load.</p>
                <p className="mt-2 text-sm text-white/60">You can still read or save the PDF directly.</p>
                <div className="mt-5 flex justify-center gap-2">
                  <a className="rv-btn rv-btn-primary px-4" href={src} download={filename}>
                    Download PDF
                  </a>
                  <a className="rv-btn px-4" href={src} target="_blank" rel="noopener noreferrer">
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

/**
 * One page of the stack: sized immediately (no layout shift), rendered when it
 * nears the viewport and again whenever the zoom changes. Canvas + selectable
 * text layer + clickable link overlays.
 */
function PageView({
  doc,
  n,
  width,
  height,
  scale,
  root,
  onRendered,
}: {
  doc: PDFDocumentProxy;
  n: number;
  width: number;
  height: number;
  scale: number;
  root: React.RefObject<HTMLDivElement | null>;
  onRendered?: () => void;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const linksRef = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), {
      root: root.current,
      rootMargin: "100% 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, [root]);

  useEffect(() => {
    if (!near) return;
    let cancelled = false;
    let task: RenderTask | null = null;
    (async () => {
      const pdfjs = await loadPdfjs();
      const p = await doc.getPage(n);
      const viewport = p.getViewport({ scale });
      const canvas = canvasRef.current;
      const textEl = textRef.current;
      const linksEl = linksRef.current;
      if (!canvas || !textEl || !linksEl || cancelled) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      // render offscreen first, then swap — no blank flash while zooming
      const off = document.createElement("canvas");
      off.width = Math.floor(viewport.width * dpr);
      off.height = Math.floor(viewport.height * dpr);
      task = p.render({
        canvasContext: off.getContext("2d")!,
        viewport,
        transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : undefined,
      });
      try {
        await task.promise;
      } catch {
        return; // cancelled by a newer zoom
      }
      if (cancelled) return;
      canvas.width = off.width;
      canvas.height = off.height;
      canvas.getContext("2d")!.drawImage(off, 0, 0);
      textEl.replaceChildren();
      textEl.style.setProperty("--scale-factor", String(viewport.scale));
      await new pdfjs.TextLayer({ textContentSource: p.streamTextContent(), container: textEl, viewport }).render();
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
      setDrawn(true);
      onRendered?.();
    })().catch(() => {});
    return () => {
      cancelled = true;
      task?.cancel();
    };
    // onRendered is a stable-per-page callback
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [near, doc, n, scale]);

  return (
    <div
      ref={wrap}
      className="resume-sheet relative mx-auto shrink-0"
      style={{ width, height }}
      role="group"
      aria-label={`Page ${n}`}
    >
      {!drawn && <div aria-hidden="true" className="resume-skeleton absolute inset-0" />}
      <canvas ref={canvasRef} className="block size-full" aria-hidden="true" />
      <div ref={textRef} className="textLayer" />
      <div ref={linksRef} className="absolute inset-0" />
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
