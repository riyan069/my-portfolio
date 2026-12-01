"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import {
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  forceX,
  forceY,
  type Simulation,
  type SimulationNodeDatum,
} from "d3-force";
import { projects, skillGroups } from "@/content/site";
import { contextNode, LAYER_COLORS, skills } from "@/lib/skill-usage";
import { useUI } from "@/components/providers/UIState";
import { useFinePointer, useReducedMotionPref } from "@/lib/use-media";
import { useTheme } from "@/lib/theme";
import { haptic } from "@/lib/haptics";
import { isFastScrolling, onFrame, type TickerHandle } from "@/lib/ticker";
import { cn } from "@/lib/cn";

/* ── Data ─────────────────────────────────────────────────────────────── */

type Kind = "project" | "context" | "skill";
type GNode = SimulationNodeDatum & {
  id: string;
  kind: Kind;
  label: string;
  sub: string;
  layer: number; // -1 for hubs
  count: number; // projects using it (skills) / skills used (hubs)
  r: number;
  slug?: string;
  ax: number;
  ay: number;
  seed: number;
};
type GLink = { source: GNode; target: GNode; dashed: boolean };

const WORLD = { w: 1000, h: 760 };
/** measureText is costly per frame — label widths are cached per font + text. */
const widthCache = new Map<string, number>();

function seeded(i: number) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function buildGraph(portrait: boolean) {
  // phones: a tall layout fills a portrait frame instead of shrinking to fit
  const [hx, hy, sx, sy] = portrait ? [150, 290, 250, 560] : [250, 185, 470, 360];
  const cx = WORLD.w / 2;
  const cy = WORLD.h / 2;
  const nodes: GNode[] = [];
  const hubAngles = [-0.75, -0.25, 0.25, 0.75].map((a) => a * Math.PI); // diamond-ish
  const zigzag = [
    [-80, -270],
    [80, -95],
    [-80, 95],
    [80, 270],
  ];
  projects.forEach((p, i) => {
    const a = hubAngles[i % 4] - Math.PI / 2;
    const ax = portrait ? cx + zigzag[i % 4][0] : cx + Math.cos(a) * hx;
    const ay = portrait ? cy + zigzag[i % 4][1] : cy + Math.sin(a) * hy;
    nodes.push({
      id: `p-${p.slug}`,
      kind: "project",
      label: portrait ? (p.shortName ?? p.name) : p.name,
      sub: p.statusLabel,
      layer: -1,
      count: 0,
      r: 15,
      slug: p.slug,
      ax,
      ay,
      x: ax,
      y: ay,
      seed: i,
    });
  });
  if (contextNode) {
    nodes.push({
      id: contextNode.id,
      kind: "context",
      label: contextNode.name,
      sub: contextNode.title,
      layer: -1,
      count: 0,
      r: 11,
      ax: cx,
      ay: cy,
      x: cx,
      y: cy,
      seed: 99,
    });
  }
  skills.forEach((s, i) => {
    const a = (s.layer / skillGroups.length) * Math.PI * 2 - Math.PI / 2 + 0.2;
    const ax = cx + Math.cos(a) * sx;
    const ay = cy + Math.sin(a) * sy;
    nodes.push({
      id: `s-${s.name}`,
      kind: "skill",
      label: s.name,
      sub: s.group.name,
      layer: s.layer,
      count: s.projects.length,
      r: 4 + s.projects.length * 1.8,
      ax,
      ay,
      x: ax + (seeded(i) - 0.5) * 80,
      y: ay + (seeded(i + 50) - 0.5) * 80,
      seed: i + 10,
    });
  });
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const links: GLink[] = [];
  skills.forEach((s) => {
    const sn = byId.get(`s-${s.name}`)!;
    s.projects.forEach((slug) => links.push({ source: byId.get(`p-${slug}`)!, target: sn, dashed: false }));
    if (s.context && contextNode) links.push({ source: byId.get(contextNode.id)!, target: sn, dashed: true });
  });
  nodes.forEach((n) => {
    if (n.kind !== "skill") n.count = links.filter((l) => l.source === n).length;
  });
  const neighbors = new Map<string, Set<string>>();
  nodes.forEach((n) => neighbors.set(n.id, new Set()));
  links.forEach((l) => {
    neighbors.get(l.source.id)!.add(l.target.id);
    neighbors.get(l.target.id)!.add(l.source.id);
  });
  return { nodes, links, neighbors, byId };
}

/* ── Component ────────────────────────────────────────────────────────── */

type Theme = {
  fg: string;
  muted: string;
  subtle: string;
  surface: string;
  bg: string;
  accent: string;
  line: string;
  light: boolean;
  sans: string;
  serif: string;
  mono: string;
};

function readTheme(): Theme {
  const cs = getComputedStyle(document.documentElement);
  const v = (n: string) => cs.getPropertyValue(n).trim();
  return {
    fg: v("--fg"),
    muted: v("--fg-muted"),
    subtle: v("--fg-subtle"),
    surface: v("--surface"),
    bg: v("--bg"),
    accent: v("--accent"),
    line: v("--line-strong"),
    light: document.documentElement.dataset.theme === "light",
    sans: v("--font-geist") || "sans-serif",
    serif: v("--font-instrument") || "serif",
    mono: v("--font-geist-mono") || "monospace",
  };
}

const rgbOf = (n: GNode, light: boolean, accent: string) =>
  n.layer >= 0 ? `rgb(${light ? LAYER_COLORS[n.layer].light : LAYER_COLORS[n.layer].dark})` : accent;
const rgbTriplet = (n: GNode, light: boolean) =>
  n.layer >= 0
    ? light
      ? LAYER_COLORS[n.layer].light
      : LAYER_COLORS[n.layer].dark
    : light
      ? "194,65,12"
      : "255,122,47";

export default function ConnectionGraph() {
  const { openProject } = useUI();
  const fine = useFinePointer();
  const reduced = useReducedMotionPref();
  const [portrait] = useState(() => window.innerWidth < 640);
  const graph = useMemo(() => buildGraph(portrait), [portrait]);
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const simRef = useRef<Simulation<GNode, GLink> | null>(null);
  const view = useRef({ k: 1, x: 0, y: 0, w: 0, h: 0, dpr: 1 });
  const theme = useRef<Theme | null>(null);
  const replayAt = useRef(-1);
  const drawRef = useRef<(t: number) => void>(() => {});
  const visibleRef = useRef(false);

  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const [filters, setFilters] = useState<Set<number>>(new Set());
  const [query, setQuery] = useState("");
  const [interactive, setInteractive] = useState(false);
  const [announce, setAnnounce] = useState("");
  const [vp, setVp] = useState({ k: 1, x: 0, y: 0, w: 0, h: 0 }); // render-time mirror of the view

  const active = selected ?? hovered ?? focused;
  const stateRef = useRef({ active, selected, filters, query, focused });
  useLayoutEffect(() => {
    stateRef.current = { active, selected, filters, query, focused };
  });

  const isVisibleNode = useCallback(
    (n: GNode, f: Set<number>) => n.kind !== "skill" || f.size === 0 || f.has(n.layer),
    [],
  );

  /* layout */
  useEffect(() => {
    const { nodes, links } = graph;
    const sim = forceSimulation<GNode, GLink>(nodes)
      .force(
        "link",
        forceLink<GNode, GLink>(links)
          .distance((l) => (l.dashed ? 190 : 135))
          .strength((l) => (l.dashed ? 0.05 : 0.22)),
      )
      .force(
        "charge",
        forceManyBody<GNode>().strength((n) => (n.kind === "skill" ? -130 : -900)),
      )
      .force(
        "collide",
        forceCollide<GNode>()
          .radius((n) => n.r + (n.kind === "skill" ? 22 : 44))
          .iterations(2),
      )
      .force(
        "x",
        forceX<GNode>((n) => n.ax).strength((n) => (n.kind === "skill" ? (n.count ? 0.025 : 0.1) : 0.6)),
      )
      .force(
        "y",
        forceY<GNode>((n) => n.ay).strength((n) => (n.kind === "skill" ? (n.count ? 0.025 : 0.1) : 0.6)),
      )
      .velocityDecay(0.35)
      .stop();
    for (let i = 0; i < 420; i++) sim.tick();
    simRef.current = sim;
    return () => {
      sim.stop();
    };
  }, [graph]);

  const fit = useCallback(() => {
    const v = view.current;
    const { nodes } = graph;
    let x0 = Infinity,
      y0 = Infinity,
      x1 = -Infinity,
      y1 = -Infinity;
    nodes.forEach((n) => {
      x0 = Math.min(x0, n.x! - 90);
      x1 = Math.max(x1, n.x! + 90);
      y0 = Math.min(y0, n.y! - 30);
      y1 = Math.max(y1, n.y! + 30);
    });
    const top = 52; // keep clear of the controls
    const k = Math.min(v.w / (x1 - x0), (v.h - top - 24) / (y1 - y0)) * 0.96;
    v.k = k;
    v.x = (v.w - (x1 - x0) * k) / 2 - x0 * k;
    v.y = top + (v.h - top - 24 - (y1 - y0) * k) / 2 - y0 * k;
    setVp({ ...view.current });
  }, [graph]);

  /* sizing */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const v = view.current;
      v.w = r.width;
      v.h = r.height;
      v.dpr = Math.min(window.devicePixelRatio || 1, fine ? 2 : 1.5);
      canvas.width = Math.round(r.width * v.dpr);
      canvas.height = Math.round(r.height * v.dpr);
      fit();
      drawRef.current(performance.now() / 1000);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const onTheme = () => {
      theme.current = readTheme();
      drawRef.current(performance.now() / 1000);
    };
    theme.current = readTheme();
    window.addEventListener("themechange", onTheme);
    return () => {
      ro.disconnect();
      window.removeEventListener("themechange", onTheme);
    };
  }, [fit, fine]);

  /* drawing */
  useLayoutEffect(() => {
    drawRef.current = (t: number) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      const th = theme.current;
      if (!canvas || !ctx || !th) return;
      const v = view.current;
      const { nodes, links, neighbors } = graph;
      const { active: act, filters: f, query: q, focused: foc, selected: sel } = stateRef.current;
      const ql = q.trim().toLowerCase();
      const matches = ql ? new Set(nodes.filter((n) => n.label.toLowerCase().includes(ql)).map((n) => n.id)) : null;
      const hood = act ? new Set([act, ...(neighbors.get(act) ?? [])]) : null;
      const idle = reduced ? 0 : 1;
      const px = (n: GNode) => n.x! + Math.sin(t * 0.6 + n.seed) * 1.6 * idle;
      const py = (n: GNode) => n.y! + Math.cos(t * 0.5 + n.seed * 1.3) * 1.6 * idle;
      const replayP = replayAt.current < 0 ? 1 : Math.min(1, (t - replayAt.current) / 2.6);

      ctx.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);
      ctx.clearRect(0, 0, v.w, v.h);
      ctx.save();
      ctx.translate(v.x, v.y);
      ctx.scale(v.k, v.k);

      // edges
      links.forEach((l, i) => {
        const s = l.source;
        const g = l.target;
        if (!isVisibleNode(g, f)) return;
        const lit = hood ? hood.has(s.id) && hood.has(g.id) && (s.id === act || g.id === act) : false;
        const dim = (hood && !lit) || (matches && !matches.has(s.id) && !matches.has(g.id));
        const order = i / links.length;
        const p = replayP >= 1 ? 1 : Math.max(0, Math.min(1, (replayP - order * 0.7) / 0.3));
        if (p <= 0) return;
        const x0 = px(s),
          y0 = py(s),
          x1 = px(g),
          y1 = py(g);
        const mx = (x0 + x1) / 2,
          my = (y0 + y1) / 2;
        const dx = x1 - x0,
          dy = y1 - y0;
        const cxp = mx - dy * 0.14,
          cyp = my + dx * 0.14;
        const rgb = rgbTriplet(g, th.light);
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        if (p >= 1) ctx.quadraticCurveTo(cxp, cyp, x1, y1);
        else {
          // partial curve for the replay animation
          const steps = 16;
          for (let k = 1; k <= steps * p; k++) {
            const u = k / steps;
            ctx.lineTo(
              (1 - u) ** 2 * x0 + 2 * (1 - u) * u * cxp + u * u * x1,
              (1 - u) ** 2 * y0 + 2 * (1 - u) * u * cyp + u * u * y1,
            );
          }
        }
        ctx.setLineDash(l.dashed ? [4 / v.k, 4 / v.k] : []);
        if (lit) {
          ctx.strokeStyle = `rgba(${rgb},0.16)`;
          ctx.lineWidth = 6 / v.k;
          ctx.stroke();
          ctx.strokeStyle = `rgba(${rgb},0.9)`;
          ctx.lineWidth = 1.6 / v.k;
          ctx.stroke();
          if (!reduced) {
            // flowing light pulse along the selected path
            ctx.setLineDash([5 / v.k, 22 / v.k]);
            ctx.lineDashOffset = (-t * 60) / v.k;
            ctx.strokeStyle = th.light ? "rgba(255,255,255,0.95)" : "rgba(255,240,225,0.95)";
            ctx.lineWidth = 2 / v.k;
            ctx.stroke();
            ctx.lineDashOffset = 0;
          }
        } else {
          ctx.strokeStyle = `rgba(${rgb},${dim ? 0.05 : th.light ? 0.28 : 0.22})`;
          ctx.lineWidth = 1 / v.k;
          ctx.stroke();
        }
      });
      ctx.setLineDash([]);

      // nodes
      nodes.forEach((n) => {
        if (!isVisibleNode(n, f)) return;
        const x = px(n),
          y = py(n);
        const inHood = !hood || hood.has(n.id);
        const dim = !inHood || (matches && !matches.has(n.id));
        ctx.globalAlpha = dim ? 0.18 : 1;
        if (n.kind === "skill") {
          const col = rgbOf(n, th.light, th.accent);
          ctx.beginPath();
          ctx.arc(x, y, n.r, 0, Math.PI * 2);
          if (n.count === 0) {
            ctx.strokeStyle = col;
            ctx.lineWidth = 1.2 / v.k;
            ctx.stroke();
          } else {
            ctx.fillStyle = col;
            ctx.fill();
          }
        } else {
          // hub: surface disc + accent ring (context: dashed ring)
          ctx.beginPath();
          ctx.arc(x, y, n.r + 6, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgbTriplet(n, th.light)},0.12)`;
          ctx.fill();
          ctx.beginPath();
          ctx.arc(x, y, n.r, 0, Math.PI * 2);
          ctx.fillStyle = th.surface;
          ctx.fill();
          ctx.setLineDash(n.kind === "context" ? [3 / v.k, 3 / v.k] : []);
          ctx.strokeStyle = th.accent;
          ctx.lineWidth = 2 / v.k;
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.beginPath();
          ctx.arc(x, y, 3.5, 0, Math.PI * 2);
          ctx.fillStyle = th.accent;
          ctx.fill();
        }
        if (n.id === foc || n.id === sel || (matches && matches.has(n.id))) {
          ctx.beginPath();
          ctx.arc(x, y, n.r + (n.kind === "skill" ? 5 : 10), 0, Math.PI * 2);
          ctx.strokeStyle = th.fg;
          ctx.lineWidth = 1.5 / v.k;
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      });
      ctx.restore();

      // labels in screen space (crisp), greedy collision avoidance
      const placed: Array<[number, number, number, number]> = [];
      const overlaps = (a: [number, number, number, number]) =>
        placed.some((b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]);
      const order = nodes
        .filter((n) => isVisibleNode(n, f))
        .map((n) => ({
          n,
          pri: n.kind !== "skill" ? 3 : (hood?.has(n.id) ? 2 : 0) + (matches?.has(n.id) ? 2 : 0) + n.count / 10,
        }))
        .sort((a, b) => b.pri - a.pri);
      for (const { n } of order) {
        const isHub = n.kind !== "skill";
        if (hood && !hood.has(n.id) && !isHub) continue;
        const sx = px(n) * v.k + v.x;
        const sy = py(n) * v.k + v.y;
        const dim = (hood && !hood.has(n.id)) || (matches && !matches.has(n.id));
        ctx.font = isHub ? `400 ${portrait ? 16 : Math.round(17 + v.k * 3)}px ${th.serif}` : `500 11.5px ${th.sans}`;
        const wKey = ctx.font + n.label;
        let w = widthCache.get(wKey);
        if (w === undefined) {
          w = ctx.measureText(n.label).width;
          widthCache.set(wKey, w);
        }
        const rr = n.r * v.k + (isHub ? 12 : 6);
        const candidates: Array<[number, number, CanvasTextAlign]> = [
          [sx + rr, sy + 4, "left"],
          [sx - rr, sy + 4, "right"],
          [sx, sy - rr - 2, "center"],
          [sx, sy + rr + 12, "center"],
        ];
        // pick the first candidate that is on-screen and free; hubs may overlap as a last resort
        const boxes = candidates.map(([lx, ly, align]) => {
          const x0 = align === "left" ? lx : align === "right" ? lx - w : lx - w / 2;
          const box: [number, number, number, number] = [x0 - 3, ly - 13, x0 + w + 3, ly + 4];
          return { lx, ly, align, box, inside: box[0] >= 2 && box[2] <= v.w - 2 };
        });
        let pick = boxes.find((b) => b.inside && !overlaps(b.box));
        if (!pick && isHub) pick = boxes.find((b) => b.inside) ?? boxes[0];
        if (!pick) continue;
        let { lx } = pick;
        const { ly, align, box } = pick;
        if (!pick.inside) {
          // clamp horizontally so long labels stay readable at the edges
          const shift = box[0] < 2 ? 2 - box[0] : box[2] > v.w - 2 ? v.w - 2 - box[2] : 0;
          lx += shift;
          box[0] += shift;
          box[2] += shift;
        }
        placed.push(box);
        ctx.textAlign = align;
        ctx.globalAlpha = dim ? 0.25 : 1;
        if (isHub) {
          ctx.lineWidth = 4;
          ctx.strokeStyle = th.bg;
          ctx.strokeText(n.label, lx, ly);
        }
        ctx.fillStyle = isHub ? th.fg : hood?.has(n.id) ? th.fg : th.muted;
        ctx.fillText(n.label, lx, ly);
        ctx.globalAlpha = 1;
      }
    };
  });

  /* render loop on the shared ticker: 60fps while interacting, 30fps idle drift */
  const tickRef = useRef<TickerHandle | null>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const io = new IntersectionObserver(([e]) => {
      visibleRef.current = e.isIntersecting;
      if (e.isIntersecting) drawRef.current(performance.now() / 1000);
    });
    io.observe(canvas);
    if (!reduced) {
      tickRef.current = onFrame((t) => {
        if (visibleRef.current && !isFastScrolling()) drawRef.current(t);
      }, 30);
    }
    const sim = simRef.current;
    sim?.on("tick", () => reduced && drawRef.current(performance.now() / 1000));
    return () => {
      tickRef.current?.off();
      tickRef.current = null;
      io.disconnect();
      sim?.on("tick", null);
    };
  }, [reduced]);

  // interactive (hover / selection pulse / drag) → 60fps; idle → 30fps
  useEffect(() => {
    tickRef.current?.setFps(active ? 60 : 30);
  }, [active]);

  // redraw on state changes when not animating
  useEffect(() => {
    drawRef.current(performance.now() / 1000);
  }, [active, filters, query, focused, selected]);

  /* coordinates + hit testing */
  const toWorld = (clientX: number, clientY: number) => {
    const r = canvasRef.current!.getBoundingClientRect();
    const v = view.current;
    return {
      x: (clientX - r.left - v.x) / v.k,
      y: (clientY - r.top - v.y) / v.k,
      sx: clientX - r.left,
      sy: clientY - r.top,
    };
  };
  const hit = (clientX: number, clientY: number): GNode | null => {
    const { x, y } = toWorld(clientX, clientY);
    const v = view.current;
    let best: GNode | null = null;
    let bestD = Infinity;
    for (const n of graph.nodes) {
      if (!isVisibleNode(n, stateRef.current.filters)) continue;
      const d = Math.hypot(n.x! - x, n.y! - y);
      const reach = Math.max(n.r + 4, 22 / v.k); // ≥ 44px touch target
      if (d < reach && d < bestD) {
        best = n;
        bestD = d;
      }
    }
    return best;
  };

  /* constellation link: tell the background where the focus is */
  useEffect(() => {
    const id = selected ?? hovered;
    const n = id ? graph.byId.get(id) : null;
    const canvas = canvasRef.current;
    if (!n || !canvas) {
      window.dispatchEvent(new CustomEvent("graph:focus", { detail: null }));
      return;
    }
    const r = canvas.getBoundingClientRect();
    const v = view.current;
    window.dispatchEvent(
      new CustomEvent("graph:focus", {
        detail: {
          x: r.left + n.x! * v.k + v.x,
          y: r.top + n.y! * v.k + v.y,
          rgb: rgbTriplet(n, theme.current?.light ?? false),
        },
      }),
    );
  }, [selected, hovered, graph]);

  const describe = useCallback(
    (n: GNode) => {
      const nb = [...(graph.neighbors.get(n.id) ?? [])].map((id) => graph.byId.get(id)!.label);
      if (n.kind === "skill")
        return `${n.label}, ${n.sub} skill. ${nb.length ? `Used in ${nb.join(", ")}.` : "Not used in a listed project yet."}`;
      return `${n.label}, ${n.kind === "context" ? "experience" : "project"}. ${nb.length} connected skills.`;
    },
    [graph],
  );

  const activate = useCallback(
    (n: GNode) => {
      haptic(8);
      if (n.kind === "project" && n.slug) {
        setSelected(n.id);
        openProject(n.slug);
        return;
      }
      setSelected((s) => (s === n.id ? null : n.id));
      setAnnounce(describe(n));
    },
    [describe, openProject],
  );

  /* pointer: hover, click/tap, drag (with inertia), pan, pinch */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const pointers = new Map<number, { x: number; y: number }>();
    let mode: "none" | "drag" | "pan" | "pinch" = "none";
    let dragNode: GNode | null = null;
    let start = { x: 0, y: 0, t: 0 };
    let last = { x: 0, y: 0, t: 0 };
    let vel = { x: 0, y: 0 };
    let pinch = { d: 0, k: 1, cx: 0, cy: 0, vx: 0, vy: 0 };

    const onDown = (e: PointerEvent) => {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      canvas.setPointerCapture(e.pointerId);
      start = { x: e.clientX, y: e.clientY, t: performance.now() };
      last = { ...start };
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const r = canvas.getBoundingClientRect();
        pinch = {
          d: Math.hypot(a.x - b.x, a.y - b.y),
          k: view.current.k,
          cx: (a.x + b.x) / 2 - r.left,
          cy: (a.y + b.y) / 2 - r.top,
          vx: view.current.x,
          vy: view.current.y,
        };
        mode = "pinch";
        if (dragNode) {
          dragNode.fx = dragNode.fy = null;
          dragNode = null;
        }
        return;
      }
      const n = hit(e.clientX, e.clientY);
      const canMove = e.pointerType === "mouse" || canvas.dataset.interactive === "true";
      if (n && canMove) {
        mode = "drag";
        dragNode = n;
        n.fx = n.x;
        n.fy = n.y;
        simRef.current?.alphaTarget(0.25).restart();
      } else if (canMove) mode = "pan";
      else mode = "none";
    };

    const onMove = (e: PointerEvent) => {
      if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const now = performance.now();
      if (mode === "pinch" && pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        const k = Math.max(0.4, Math.min(3, (pinch.k * d) / pinch.d));
        const v = view.current;
        v.x = pinch.cx - ((pinch.cx - pinch.vx) / pinch.k) * k;
        v.y = pinch.cy - ((pinch.cy - pinch.vy) / pinch.k) * k;
        v.k = k;
        setVp({ ...view.current });
        drawRef.current(now / 1000);
        return;
      }
      if (mode === "drag" && dragNode) {
        const w = toWorld(e.clientX, e.clientY);
        const dt = Math.max(1, now - last.t);
        vel = { x: ((e.clientX - last.x) / dt) * 16, y: ((e.clientY - last.y) / dt) * 16 };
        dragNode.fx = w.x;
        dragNode.fy = w.y;
        last = { x: e.clientX, y: e.clientY, t: now };
        drawRef.current(now / 1000);
        return;
      }
      if (mode === "pan") {
        const v = view.current;
        v.x += e.clientX - last.x;
        v.y += e.clientY - last.y;
        last = { x: e.clientX, y: e.clientY, t: now };
        setVp({ ...view.current });
        drawRef.current(now / 1000);
        return;
      }
      if (e.pointerType === "mouse") {
        const n = hit(e.clientX, e.clientY);
        canvas.style.cursor = n ? "pointer" : "grab";
        setHovered(n ? n.id : null);
      }
    };

    const onUp = (e: PointerEvent) => {
      const moved = Math.hypot(e.clientX - start.x, e.clientY - start.y);
      const quick = performance.now() - start.t < 450;
      pointers.delete(e.pointerId);
      if (mode === "drag" && dragNode) {
        dragNode.fx = dragNode.fy = null;
        // inertia: hand the release velocity to the simulation
        dragNode.vx = (vel.x / view.current.k) * 0.6;
        dragNode.vy = (vel.y / view.current.k) * 0.6;
        simRef.current?.alphaTarget(0);
      }
      if (moved < 6 && quick && mode !== "pinch") {
        const n = hit(e.clientX, e.clientY);
        if (n) activate(n);
        else setSelected(null);
      }
      if (pointers.size === 0) mode = "none";
      dragNode = null;
    };

    const onLeave = () => setHovered(null);
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return; // let the page scroll; pinch-zoom on trackpads sends ctrl+wheel
      e.preventDefault();
      const r = canvas.getBoundingClientRect();
      const v = view.current;
      const k = Math.max(0.4, Math.min(3, v.k * Math.exp(-e.deltaY * 0.01)));
      const mx = e.clientX - r.left,
        my = e.clientY - r.top;
      v.x = mx - ((mx - v.x) / v.k) * k;
      v.y = my - ((my - v.y) / v.k) * k;
      v.k = k;
      setVp({ ...view.current });
      drawRef.current(performance.now() / 1000);
    };

    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("wheel", onWheel);
    };
    // hit/toWorld read refs only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activate]);

  /* keyboard: arrows walk the connections, Enter opens, Esc clears */
  const onKeyDown = (e: ReactKeyboardEvent) => {
    const { nodes, neighbors, byId } = graph;
    const dirs: Record<string, [number, number]> = {
      ArrowRight: [1, 0],
      ArrowLeft: [-1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    };
    if (e.key in dirs) {
      e.preventDefault();
      const cur = focused ? byId.get(focused) : null;
      if (!cur) {
        const first = nodes.find((n) => n.kind === "project")!;
        setFocused(first.id);
        setAnnounce(describe(first));
        return;
      }
      const [dx, dy] = dirs[e.key];
      const pool = [...(neighbors.get(cur.id) ?? [])]
        .map((id) => byId.get(id)!)
        .filter((n) => isVisibleNode(n, filters));
      const candidates = pool.length ? pool : nodes.filter((n) => n !== cur && isVisibleNode(n, filters));
      let best: GNode | null = null;
      let bestScore = Infinity;
      for (const n of candidates) {
        const vx = n.x! - cur.x!,
          vy = n.y! - cur.y!;
        const len = Math.hypot(vx, vy) || 1;
        const cos = (vx * dx + vy * dy) / len;
        if (cos < 0.2) continue;
        const score = len * (2 - cos);
        if (score < bestScore) {
          bestScore = score;
          best = n;
        }
      }
      if (best) {
        setFocused(best.id);
        setAnnounce(describe(best));
      }
    } else if ((e.key === "Enter" || e.key === " ") && focused) {
      e.preventDefault();
      activate(byId.get(focused)!);
    } else if (e.key === "Escape") {
      setSelected(null);
      setFocused(null);
    }
  };

  const replay = () => {
    haptic(6);
    if (reduced) return;
    replayAt.current = performance.now() / 1000;
    window.setTimeout(() => (replayAt.current = -1), 2800);
  };

  const zoom = (factor: number) => {
    const v = view.current;
    const k = Math.max(0.4, Math.min(3, v.k * factor));
    v.x = v.w / 2 - ((v.w / 2 - v.x) / v.k) * k;
    v.y = v.h / 2 - ((v.h / 2 - v.y) / v.k) * k;
    v.k = k;
    setVp({ ...view.current });
    drawRef.current(performance.now() / 1000);
  };

  const submitSearch = () => {
    const q = query.trim().toLowerCase();
    if (!q) return;
    const n = graph.nodes.find((x) => x.label.toLowerCase().includes(q));
    if (n) {
      setSelected(n.id);
      setFocused(n.id);
      setAnnounce(describe(n));
    }
  };

  const toggleFilter = (layer: number) => {
    haptic(5);
    setFilters((prev) => {
      const next = new Set(prev);
      if (next.has(layer)) next.delete(layer);
      else next.add(layer);
      return next;
    });
  };

  /* detail card */
  const detailNode = active ? graph.byId.get(active) : null;
  const card = (() => {
    if (!detailNode) return null;
    const sx = detailNode.x! * vp.k + vp.x;
    const sy = detailNode.y! * vp.k + vp.y;
    const nb = [...(graph.neighbors.get(detailNode.id) ?? [])].map((id) => graph.byId.get(id)!);
    return { sx, sy, nb };
  })();
  const sheet = !fine; // touch: details in a bottom sheet
  const lightTheme = useTheme() === "light";

  return (
    <div ref={wrapRef} className="relative">
      {/* toolbar */}
      <div className="mb-3 flex flex-col gap-3 lg:flex-row lg:items-center">
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            submitSearch();
          }}
          className="relative lg:w-64"
        >
          <label htmlFor="graph-search" className="sr-only">
            Search skills and projects
          </label>
          <input
            id="graph-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="search: spring, jwt, mysql…"
            autoComplete="off"
            className="h-11 w-full rounded-full border border-line bg-surface px-4 font-mono text-[0.8rem] text-fg placeholder:text-subtle focus:border-accent focus:outline-none"
          />
        </form>
        <div
          className="-mx-[var(--gutter)] flex [scrollbar-width:none] gap-1.5 overflow-x-auto px-[var(--gutter)] lg:mx-0 lg:flex-1 lg:flex-wrap lg:px-0"
          role="group"
          aria-label="Filter by layer"
        >
          {skillGroups.map((g, i) => {
            const on = filters.has(i);
            const c = lightTheme ? LAYER_COLORS[i].light : LAYER_COLORS[i].dark;
            return (
              <button
                key={g.id}
                type="button"
                aria-pressed={on}
                onClick={() => toggleFilter(i)}
                className={cn(
                  "flex h-11 shrink-0 items-center gap-2 rounded-full border px-3.5 text-[0.8rem] transition-colors active:scale-95",
                  on ? "border-fg/40 bg-fg/[0.06] text-fg" : "border-line text-muted hover:text-fg",
                )}
              >
                <span aria-hidden="true" className="size-2 rounded-full" style={{ background: `rgb(${c})` }} />
                {g.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* canvas */}
      <div className="graph-frame relative h-[min(72svh,560px)] overflow-hidden rounded-2xl border border-line bg-surface/60 md:h-[620px]">
        <canvas
          ref={canvasRef}
          tabIndex={0}
          role="application"
          aria-roledescription="network graph"
          aria-label="Skill and project connection graph. Use the arrow keys to move between connected nodes, Enter to open, Escape to clear."
          aria-describedby="graph-list"
          data-interactive={interactive ? "true" : "false"}
          onKeyDown={onKeyDown}
          onFocus={() => !focused && setFocused(graph.nodes[0].id)}
          className={cn(
            "absolute inset-0 size-full",
            fine ? "cursor-grab touch-none" : interactive ? "touch-none" : "touch-pan-y",
          )}
        />

        {/* controls */}
        <div className="absolute top-3 right-3 flex gap-1.5">
          <button type="button" onClick={replay} className="graph-btn" aria-label="Replay connections">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="hidden sm:inline">Replay</span>
          </button>
          <button type="button" onClick={() => zoom(1.25)} className="graph-btn" aria-label="Zoom in">
            +
          </button>
          <button type="button" onClick={() => zoom(0.8)} className="graph-btn" aria-label="Zoom out">
            −
          </button>
          <button type="button" onClick={fit} className="graph-btn" aria-label="Fit graph to view">
            ⤢
          </button>
        </div>
        {!fine && (
          <button
            type="button"
            onClick={() => {
              haptic(8);
              setInteractive((v) => !v);
            }}
            aria-pressed={interactive}
            className="graph-btn absolute top-3 left-3"
          >
            {interactive ? "Done · scroll page" : "Drag & pan"}
          </button>
        )}
        <p className="pointer-events-none absolute bottom-3 left-4 font-mono text-[0.65rem] text-subtle">
          {fine
            ? "hover · click to pin · drag · ctrl+scroll to zoom"
            : interactive
              ? "drag nodes · pan · pinch to zoom"
              : "tap a node · pinch to zoom"}
        </p>

        {/* desktop detail card */}
        {card && detailNode && !sheet && (
          <div
            className="pointer-events-none absolute z-10 w-64 rounded-xl border border-line-strong bg-surface p-4 shadow-[var(--shadow-card)]"
            style={{
              left: card.sx - 284 > 8 ? card.sx - 284 : Math.min(card.sx + 24, vp.w - 264),
              top: Math.min(Math.max(8, card.sy - 20), vp.h - 170),
            }}
          >
            <DetailBody node={detailNode} nb={card.nb} />
            {selected === detailNode.id && (
              <p className="mt-2 font-mono text-[0.65rem] text-subtle">pinned · esc or click empty space to clear</p>
            )}
          </div>
        )}

        {/* touch bottom sheet */}
        {sheet && selected && detailNode && card && (
          <div
            className="absolute inset-x-0 bottom-0 z-10 max-h-[60%] overflow-y-auto rounded-t-2xl border-t border-line-strong bg-surface p-5 pb-6 shadow-[var(--shadow-card)]"
            data-lenis-prevent
          >
            <div aria-hidden="true" className="mx-auto -mt-2 mb-3 h-1 w-10 rounded-full bg-line-strong" />
            <DetailBody node={detailNode} nb={card.nb} />
            <div className="mt-4 flex gap-2">
              {detailNode.kind === "project" && detailNode.slug && (
                <button
                  type="button"
                  className="graph-btn graph-btn-primary"
                  onClick={() => openProject(detailNode.slug!)}
                >
                  Open case study →
                </button>
              )}
              <button type="button" className="graph-btn" onClick={() => setSelected(null)}>
                Close
              </button>
            </div>
          </div>
        )}
      </div>

      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
    </div>
  );
}

function DetailBody({ node, nb }: { node: GNode; nb: GNode[] }) {
  const kindLabel =
    node.kind === "skill" ? `skill · ${node.sub}` : node.kind === "context" ? "experience" : `project · ${node.sub}`;
  const hubs = nb.filter((n) => n.kind !== "skill");
  const skillsNb = nb.filter((n) => n.kind === "skill");
  return (
    <>
      <p className="font-mono text-[0.65rem] tracking-wider text-subtle uppercase">{kindLabel}</p>
      <p
        className={cn("mt-1 leading-tight", node.kind === "skill" ? "text-base font-medium" : "font-display text-2xl")}
      >
        {node.label}
      </p>
      {node.kind === "skill" ? (
        <p className="mt-2 text-sm text-muted">
          {hubs.length ? (
            <>
              Used in <span className="text-fg">{hubs.map((h) => h.label).join(", ")}</span>.
            </>
          ) : (
            "Not used in a listed project yet — coursework, practice and internship work."
          )}
        </p>
      ) : (
        <p className="mt-2 text-sm text-muted">
          {skillsNb.length} connected skills
          {node.kind === "project" && " · click to open the case study"}
        </p>
      )}
    </>
  );
}
