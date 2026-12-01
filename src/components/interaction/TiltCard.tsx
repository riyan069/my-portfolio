"use client";

import { useRef, type ReactNode, type PointerEvent as ReactPointerEvent } from "react";
import { useReducedMotionPref } from "@/lib/use-media";
import { cn } from "@/lib/cn";

type Props = {
  children: ReactNode;
  className?: string;
  /** Max tilt in degrees. */
  max?: number;
};

/**
 * 3D tilt + glare driven by Pointer Events.
 *  - mouse: follows hover
 *  - touch/pen: follows the finger while pressed, springs back on release/cancel
 * Writes CSS variables only (transform/opacity are the only animated props).
 */
export function TiltCard({ children, className, max = 7 }: Props) {
  const reduced = useReducedMotionPref();
  const ref = useRef<HTMLDivElement>(null);
  const raf = useRef(0);

  const apply = (clientX: number, clientY: number) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (clientX - r.left) / r.width;
    const py = (clientY - r.top) / r.height;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      el.style.setProperty("--rx", `${(0.5 - py) * max}deg`);
      el.style.setProperty("--ry", `${(px - 0.5) * max}deg`);
      el.style.setProperty("--gx", `${px * 100}%`);
      el.style.setProperty("--gy", `${py * 100}%`);
      el.style.setProperty("--glare", "1");
      el.style.setProperty("--px", `${px - 0.5}`);
      el.style.setProperty("--py", `${py - 0.5}`);
    });
  };

  const reset = () => {
    const el = ref.current;
    if (!el) return;
    cancelAnimationFrame(raf.current);
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--glare", "0");
    el.style.setProperty("--px", "0");
    el.style.setProperty("--py", "0");
    el.dataset.pressed = "false";
  };

  const onMove = (e: ReactPointerEvent) => {
    if (reduced) return;
    if (e.pointerType === "mouse" || ref.current?.dataset.pressed === "true") apply(e.clientX, e.clientY);
  };
  const onDown = (e: ReactPointerEvent) => {
    if (reduced || e.pointerType === "mouse" || !ref.current) return;
    ref.current.dataset.pressed = "true";
    apply(e.clientX, e.clientY);
  };

  return (
    <div className="h-full [perspective:1100px]">
      <div
        ref={ref}
        onPointerMove={onMove}
        onPointerDown={onDown}
        onPointerUp={reset}
        onPointerLeave={reset}
        onPointerCancel={reset}
        className={cn(
          "group/tilt relative h-full transition-transform duration-500 ease-[var(--ease-out)] will-change-transform [transform-style:preserve-3d]",
          "[transform:rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))] data-[pressed=true]:scale-[0.985]",
          className,
        )}
      >
        {children}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-[var(--glare,0)] transition-opacity duration-500 [background:radial-gradient(600px_circle_at_var(--gx,50%)_var(--gy,50%),rgb(255_255_255/0.09),transparent_45%)]"
        />
      </div>
    </div>
  );
}
