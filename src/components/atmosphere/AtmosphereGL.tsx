"use client";

import { useEffect, useRef } from "react";
import { sections } from "@/content/site";
import { onFrame, isFastScrolling } from "@/lib/ticker";
import { FRAG, LOOKS, PALETTE, VERT, type Look } from "./shader";

type Props = { onReady: () => void; onFail: () => void };

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
}

const KEYS: Array<keyof Look> = ["contour", "density", "glow", "side", "gx", "gy", "aurora", "fog", "horizon"];

/**
 * Live, site-wide atmosphere: one fixed WebGL2 canvas rendered at reduced
 * resolution (CSS upscales it), 30fps ambient / 60fps while the pointer moves,
 * section looks cross-faded by scroll. Software rasterisers are rejected.
 */
export default function AtmosphereGL({ onReady, onFail }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: false,
      premultipliedAlpha: true,
      powerPreference: "low-power",
    });
    const dbg = gl?.getExtension("WEBGL_debug_renderer_info");
    const renderer = gl && dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : "";
    const vs = gl && compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = gl && compile(gl, gl.FRAGMENT_SHADER, FRAG);
    const prog = gl?.createProgram();
    if (!gl || !vs || !fs || !prog || /swiftshader|llvmpipe|software|basic render/i.test(renderer)) {
      onFail();
      return;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      onFail();
      return;
    }
    gl.useProgram(prog);
    gl.bindVertexArray(gl.createVertexArray());
    const u = Object.fromEntries(
      ["R", "T", "M", "MA", "C0", "C1", "K", "P", "G", "A"].map((n) => [n, gl.getUniformLocation(prog, n)]),
    );

    // resolution: reduced and upscaled by CSS (cheap, still soft-sharp)
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const scale = coarse ? 0.5 : 0.6;
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1 : 1.5);
      canvas.width = Math.round(window.innerWidth * dpr * scale);
      canvas.height = Math.round(window.innerHeight * dpr * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    size();

    // section anchors for scroll blending (measured on resize, not per frame)
    let anchors: Array<{ y: number; look: Look }> = [];
    const measure = () => {
      anchors = sections
        .map((s) => {
          const el = document.getElementById(s.id);
          return el ? { y: el.offsetTop + el.offsetHeight / 2, look: LOOKS[s.id] ?? LOOKS.top } : null;
        })
        .filter((a): a is { y: number; look: Look } => a !== null);
    };
    measure();
    const ro = new ResizeObserver(() => {
      size();
      measure();
    });
    ro.observe(document.body);

    const cur: Look = { ...LOOKS.top };
    const pointer = { x: -9999, y: -9999, amt: 0, target: 0, lastMove: 0 };
    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.target = 1;
      pointer.lastMove = performance.now();
      tick.setFps(60);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onMove, { passive: true });

    let ready = false;
    const tick = onFrame((t, dt) => {
      if (ready && isFastScrolling()) return;
      // pointer: interactive 60fps while moving, back to 30fps ambient after 1.5s
      if (performance.now() - pointer.lastMove > 1500) {
        pointer.target = 0;
        tick.setFps(30);
      }
      pointer.amt += (pointer.target - pointer.amt) * Math.min(1, dt * 3);

      // blend section looks around the viewport centre
      const c = window.scrollY + window.innerHeight / 2;
      let target = anchors[0]?.look ?? LOOKS.top;
      for (let i = 0; i < anchors.length - 1; i++) {
        const a = anchors[i];
        const b = anchors[i + 1];
        if (c >= a.y && c <= b.y) {
          const f = (c - a.y) / (b.y - a.y);
          const s = f * f * (3 - 2 * f);
          target = Object.fromEntries(KEYS.map((k) => [k, a.look[k] + (b.look[k] - a.look[k]) * s])) as Look;
          break;
        }
        if (i === anchors.length - 2 && c > b.y) target = b.look;
      }
      const ease = ready ? Math.min(1, dt * 2.5) : 1;
      for (const k of KEYS) cur[k] += (target[k] - cur[k]) * ease;

      const pal = document.documentElement.dataset.theme === "light" ? PALETTE.light : PALETTE.dark;
      const w = canvas.width;
      const h = canvas.height;
      const sx = w / window.innerWidth;
      gl.uniform2f(u.R, w, h);
      gl.uniform1f(u.T, t);
      gl.uniform2f(u.M, pointer.x * sx, h - pointer.y * sx);
      gl.uniform1f(u.MA, pointer.amt);
      gl.uniform3fv(u.C0, pal.c0);
      gl.uniform3fv(u.C1, pal.c1);
      gl.uniform1f(u.K, pal.k);
      gl.uniform4f(u.P, cur.contour, cur.density, cur.glow, cur.side);
      gl.uniform2f(u.G, cur.gx, cur.gy);
      gl.uniform4f(u.A, cur.aurora, cur.fog, cur.horizon, (window.scrollY / window.innerHeight) * 0.06);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!ready) {
        ready = true;
        canvas.dataset.ready = "true";
        onReady();
      }
    }, 30);

    return () => {
      tick.off();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
    };
    // mount-once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <canvas ref={ref} className="atm-gl" />;
}
