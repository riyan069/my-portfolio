"use client";

import { useRef } from "react";
import { useCanvasLoop } from "./useCanvasLoop";
import { isLight } from "./glow";

/**
 * Stack atmosphere: a slow drifting constellation. It listens for the
 * connection graph's "graph:focus" event and leans toward the focused node,
 * tinting nearby stars in that node's layer colour.
 */

type Star = { x: number; y: number; vx: number; vy: number; r: number };
type State = {
  ctx: CanvasRenderingContext2D;
  stars: Star[];
  focus: { x: number; y: number; rgb: string; amt: number; target: number };
  off: () => void;
};

export type GraphFocusDetail = { x: number; y: number; rgb: string } | null;

export default function Constellation() {
  const ref = useRef<HTMLCanvasElement>(null);

  useCanvasLoop<State>(ref, {
    setup: (canvas) => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;
      const state: State = {
        ctx,
        stars: [],
        focus: { x: 0.5, y: 0.5, rgb: "255,122,47", amt: 0, target: 0 },
        off: () => {},
      };
      const onFocus = (e: Event) => {
        const d = (e as CustomEvent<GraphFocusDetail>).detail;
        if (d) {
          const r = canvas.getBoundingClientRect();
          state.focus.x = d.x - r.left;
          state.focus.y = d.y - r.top;
          state.focus.rgb = d.rgb;
          state.focus.target = 1;
        } else state.focus.target = 0;
      };
      window.addEventListener("graph:focus", onFocus);
      state.off = () => window.removeEventListener("graph:focus", onFocus);
      return state;
    },
    dispose: (s) => s.off(),
    resize: ({ ctx: s, width, height }) => {
      const n = Math.round(Math.min(90, (width * height) / 16000));
      s.stars = Array.from({ length: n }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 6,
        vy: (Math.random() - 0.5) * 6,
        r: 0.6 + Math.random() * 1.2,
      }));
    },
    frame: ({ ctx: s, width, height, dpr }, _t, dt) => {
      const { ctx, stars, focus } = s;
      const light = isLight();
      focus.amt += (focus.target - focus.amt) * Math.min(1, dt * 2.5);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const base = light ? "20,20,20" : "236,232,225";
      const link = 130;

      for (const st of stars) {
        if (focus.amt > 0.01) {
          const dx = focus.x - st.x;
          const dy = focus.y - st.y;
          const d = Math.hypot(dx, dy) + 1;
          if (d < 420) {
            st.vx += (dx / d) * 4 * focus.amt * dt;
            st.vy += (dy / d) * 4 * focus.amt * dt;
          }
        }
        st.vx *= 0.995;
        st.vy *= 0.995;
        st.x += st.vx * dt;
        st.y += st.vy * dt;
        if (st.x < -20) st.x = width + 20;
        if (st.x > width + 20) st.x = -20;
        if (st.y < -20) st.y = height + 20;
        if (st.y > height + 20) st.y = -20;
      }

      ctx.lineWidth = 1;
      for (let i = 0; i < stars.length; i++) {
        const a = stars[i];
        for (let j = i + 1; j < stars.length; j++) {
          const b = stars[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > link * link) continue;
          const near =
            focus.amt > 0.01 ? Math.max(0, 1 - Math.hypot(a.x - focus.x, a.y - focus.y) / 380) * focus.amt : 0;
          const alpha = (1 - Math.sqrt(d2) / link) * (0.08 + near * 0.25);
          ctx.strokeStyle = `rgba(${near > 0.05 ? focus.rgb : base},${alpha})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
      for (const st of stars) {
        const near =
          focus.amt > 0.01 ? Math.max(0, 1 - Math.hypot(st.x - focus.x, st.y - focus.y) / 380) * focus.amt : 0;
        ctx.fillStyle = `rgba(${near > 0.05 ? focus.rgb : base},${0.25 + near * 0.5})`;
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r + near, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  });

  return <canvas ref={ref} className="atm-canvas" />;
}
