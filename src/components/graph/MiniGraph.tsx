"use client";

import { useTheme } from "@/lib/theme";
import { LAYER_COLORS } from "@/lib/skill-usage";
import { cn } from "@/lib/cn";

type Sat = { id: string; label: string; layer: number; onClick?: () => void };

/**
 * Compact radial version of the connection graph: one centre node and its
 * connections arranged by layer, with curved edges. Used in case studies
 * ("Skills used here") and in the skill sheet.
 */
export function MiniGraph({
  center,
  centerKind,
  satellites,
  className,
}: {
  center: string;
  centerKind: "project" | "skill";
  satellites: Sat[];
  className?: string;
}) {
  const light = useTheme() === "light";
  const W = 560;
  const H = 330;
  const cx = W / 2;
  const cy = H / 2;
  const n = satellites.length;
  const sorted = [...satellites].sort((a, b) => a.layer - b.layer);
  const pts = sorted.map((s, i) => {
    const a = (i / Math.max(1, n)) * Math.PI * 2 - Math.PI / 2;
    // many satellites: two staggered rings keep labels apart
    const stagger = n > 12 && i % 2 === 1 ? 0.78 : 1;
    const rx = (n > 12 ? 175 : 150) * stagger;
    const ry = (n > 12 ? 128 : 105) * stagger;
    return { ...s, x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry, a };
  });
  const col = (layer: number) =>
    layer < 0 ? "var(--accent)" : `rgb(${light ? LAYER_COLORS[layer].light : LAYER_COLORS[layer].dark})`;
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={cn("mx-auto w-full max-w-[36rem]", className)}
      role="img"
      aria-label={`${center} connects to ${satellites.map((s) => s.label).join(", ")}`}
    >
      {pts.map((p) => {
        const mx = (cx + p.x) / 2 - (p.y - cy) * 0.15;
        const my = (cy + p.y) / 2 + (p.x - cx) * 0.15;
        return (
          <path
            key={`e-${p.id}`}
            d={`M${cx},${cy} Q${mx},${my} ${p.x},${p.y}`}
            fill="none"
            stroke={col(p.layer)}
            strokeOpacity="0.45"
            strokeWidth="1"
            className="mini-edge"
          />
        );
      })}
      {pts.map((p) => (
        <g key={p.id} className={p.onClick ? "cursor-pointer" : undefined} onClick={p.onClick}>
          <circle
            cx={p.x}
            cy={p.y}
            r={p.layer < 0 ? 7 : 4.5}
            fill={p.layer < 0 ? "var(--surface)" : col(p.layer)}
            stroke={p.layer < 0 ? "var(--accent)" : "none"}
            strokeWidth="1.5"
          />
          <text
            x={p.x + (Math.cos(p.a) >= 0 ? 8 : -8)}
            y={p.y + 3.5}
            textAnchor={Math.cos(p.a) >= 0 ? "start" : "end"}
            fontSize={n > 12 ? 10.5 : 12}
            fill="var(--fg-muted)"
            fontFamily="var(--font-geist)"
          >
            {p.label}
          </text>
        </g>
      ))}
      <circle
        cx={cx}
        cy={cy}
        r={centerKind === "project" ? 14 : 9}
        fill={centerKind === "project" ? "var(--surface)" : "var(--accent)"}
        stroke="var(--accent)"
        strokeWidth="2"
      />
      <circle cx={cx} cy={cy} r="3.5" fill={centerKind === "project" ? "var(--accent)" : "var(--surface)"} />
    </svg>
  );
}
