"use client";

import { useRef } from "react";
import { useCanvasLoop } from "./useCanvasLoop";
import { glowSprite, isLight } from "./glow";

/**
 * "In production" atmosphere: requests moving through infrastructure.
 * Faint curved signal paths cross the section; glowing packets travel along
 * them with short trails, occasionally pausing at a node like a hop.
 */

type Path = { pts: Float32Array; len: number };
type Packet = { path: number; t: number; speed: number; trail: number };
type State = {
  ctx: CanvasRenderingContext2D;
  paths: Path[];
  packets: Packet[];
  sprite: HTMLCanvasElement;
  spriteLight: HTMLCanvasElement;
};

const SAMPLES = 140;

function buildPaths(w: number, h: number): Path[] {
  const count = w < 700 ? 4 : 7;
  const paths: Path[] = [];
  for (let i = 0; i < count; i++) {
    const y0 = h * (0.08 + (0.84 * i) / (count - 1));
    const amp = h * (0.06 + 0.05 * Math.sin(i * 1.7));
    const phase = i * 1.3;
    const pts = new Float32Array(SAMPLES * 2);
    let len = 0;
    for (let s = 0; s < SAMPLES; s++) {
      const u = s / (SAMPLES - 1);
      const x = -0.05 * w + u * 1.1 * w;
      const y = y0 + Math.sin(u * Math.PI * 1.6 + phase) * amp + Math.sin(u * Math.PI * 4 + phase * 2) * amp * 0.25;
      pts[s * 2] = x;
      pts[s * 2 + 1] = y;
      if (s > 0) len += Math.hypot(x - pts[s * 2 - 2], y - pts[s * 2 - 1]);
    }
    paths.push({ pts, len });
  }
  return paths;
}

function at(p: Path, t: number): [number, number] {
  const f = Math.max(0, Math.min(1, t)) * (SAMPLES - 1);
  const i = Math.floor(f);
  const k = f - i;
  const j = Math.min(SAMPLES - 1, i + 1);
  return [
    p.pts[i * 2] + (p.pts[j * 2] - p.pts[i * 2]) * k,
    p.pts[i * 2 + 1] + (p.pts[j * 2 + 1] - p.pts[i * 2 + 1]) * k,
  ];
}

export default function SignalPaths() {
  const ref = useRef<HTMLCanvasElement>(null);

  useCanvasLoop<State>(ref, {
    setup: (canvas) => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;
      return { ctx, paths: [], packets: [], sprite: glowSprite("255,122,47"), spriteLight: glowSprite("194,65,12") };
    },
    resize: ({ ctx: s, width, height }) => {
      s.paths = buildPaths(width, height);
      s.packets = s.paths.flatMap((_, i) =>
        Array.from({ length: width < 700 ? 1 : 2 }, (_, k) => ({
          path: i,
          t: Math.random(),
          speed: 0.04 + Math.random() * 0.05 + k * 0.01,
          trail: 0.06 + Math.random() * 0.05,
        })),
      );
    },
    frame: ({ ctx: s, width, height, dpr }, _t, dt) => {
      const { ctx } = s;
      const light = isLight();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // signal paths
      ctx.lineWidth = 1;
      ctx.strokeStyle = light ? "rgba(20,20,20,0.07)" : "rgba(236,232,225,0.06)";
      for (const p of s.paths) {
        ctx.beginPath();
        for (let i = 0; i < SAMPLES; i++) {
          const x = p.pts[i * 2];
          const y = p.pts[i * 2 + 1];
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // packets with trails
      const sprite = light ? s.spriteLight : s.sprite;
      const rgb = light ? "194,65,12" : "255,122,47";
      for (const k of s.packets) {
        const p = s.paths[k.path];
        k.t += (k.speed * dt * 900) / p.len;
        if (k.t > 1 + k.trail) {
          k.t = -Math.random() * 0.4;
          k.speed = 0.04 + Math.random() * 0.06;
        }
        if (k.t < 0) continue;
        const steps = 14;
        for (let i = 0; i < steps; i++) {
          const a = at(p, k.t - (k.trail * i) / steps);
          const b = at(p, k.t - (k.trail * (i + 1)) / steps);
          ctx.strokeStyle = `rgba(${rgb},${0.55 * (1 - i / steps)})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(a[0], a[1]);
          ctx.lineTo(b[0], b[1]);
          ctx.stroke();
        }
        const [x, y] = at(p, k.t);
        ctx.globalAlpha = 0.9;
        ctx.drawImage(sprite, x - 14, y - 14, 28, 28);
        ctx.globalAlpha = 1;
      }
    },
  });

  return <canvas ref={ref} className="atm-canvas" />;
}
