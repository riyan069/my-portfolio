"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useAnimatedAtmosphere } from "@/lib/atmosphere";
import { useTheme } from "@/lib/theme";

const AtmosphereGL = dynamic(() => import("./AtmosphereGL"), { ssr: false });

/**
 * The site-wide background, fixed behind every section:
 *  1. CSS gradient (instant, server-rendered)
 *  2. a pre-rendered still of the contour field, drawn into a canvas after
 *     first paint (canvases never become the LCP element) — this is what
 *     no-WebGL, weak-device, reduced-motion and Calm-mode visitors see
 *  3. the live WebGL2 atmosphere, cross-faded in when the device can afford it
 */
export function GlobalAtmosphere() {
  const theme = useTheme();
  const animate = useAnimatedAtmosphere();
  const stillRef = useRef<HTMLCanvasElement>(null);
  const [settled, setSettled] = useState(false);
  const [live, setLive] = useState<"off" | "ready" | "failed">("off");

  // start decorative work only after load + idle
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

  // static still: drawn to cover the viewport, redrawn on resize / theme change
  useEffect(() => {
    if (!settled) return;
    const canvas = stillRef.current;
    if (!canvas) return;
    const img = new Image();
    img.decoding = "async";
    img.src = `/images/atmosphere/contours-${theme}.webp`;
    const draw = () => {
      if (!img.complete || !img.naturalWidth) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const dw = img.naturalWidth * s;
      const dh = img.naturalHeight * s;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
      canvas.dataset.ready = "true";
    };
    img.onload = draw;
    window.addEventListener("resize", draw, { passive: true });
    return () => window.removeEventListener("resize", draw);
  }, [settled, theme]);

  return (
    <div aria-hidden="true" className="global-atm" data-live={live} data-print-hide>
      <canvas ref={stillRef} className="atm-still" />
      {settled && animate && live !== "failed" && (
        <AtmosphereGL onReady={() => setLive("ready")} onFail={() => setLive("failed")} />
      )}
      <div className="global-vignette" />
    </div>
  );
}
