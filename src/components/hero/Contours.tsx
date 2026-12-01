/**
 * Topographic contour rings around the portrait — the same language as the
 * hero flow field. Deterministic paths (SSR-safe); one accent ring flows.
 */
function contour(r: number, a: number, b: number, phase: number, cx = 200, cy = 190): string {
  const pts: string[] = [];
  for (let i = 0; i <= 72; i++) {
    const t = (i / 72) * Math.PI * 2;
    const rr = r * (1 + a * Math.sin(3 * t + phase) + b * Math.sin(5 * t + phase * 1.7));
    pts.push(`${(cx + rr * Math.cos(t)).toFixed(1)},${(cy + rr * 0.92 * Math.sin(t)).toFixed(1)}`);
  }
  return `M${pts.join("L")}Z`;
}

const RINGS = [
  { r: 118, a: 0.05, b: 0.03, p: 0.4 },
  { r: 142, a: 0.06, b: 0.035, p: 1.2 },
  { r: 168, a: 0.065, b: 0.04, p: 2.1 },
  { r: 196, a: 0.07, b: 0.045, p: 2.9 },
];

export function Contours({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 400" className={className} aria-hidden="true" fill="none">
      {RINGS.map((c, i) => (
        <path
          key={i}
          d={contour(c.r, c.a, c.b, c.p)}
          stroke="currentColor"
          strokeOpacity={0.12 + i * 0.02}
          strokeWidth="1"
        />
      ))}
      <path
        d={contour(142, 0.06, 0.035, 1.2)}
        className="portrait-flow"
        stroke="var(--accent)"
        strokeWidth="1.5"
        strokeLinecap="round"
        pathLength={100}
        strokeDasharray="22 78"
      />
    </svg>
  );
}
