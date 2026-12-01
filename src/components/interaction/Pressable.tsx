"use client";

import {
  useRef,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useFinePointer, useReducedMotionPref } from "@/lib/use-media";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/cn";

type Common = {
  children: ReactNode;
  className?: string;
  /** Magnetic pull strength on fine pointers (0 disables). */
  magnetic?: number;
  cursorLabel?: string;
};

type AsLink = Common & { href: string } & Omit<
    AnchorHTMLAttributes<HTMLAnchorElement>,
    "href" | "className" | "children"
  >;
type AsButton = Common & { href?: undefined } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children">;

/**
 * One interactive primitive for every input type:
 *  - mouse/trackpad: magnetic pull toward the cursor
 *  - touch/pen: spring press + ripple + light haptic tick
 *  - keyboard: native focus/activation (it's a real <a>/<button>)
 */
export function Pressable(props: AsLink | AsButton) {
  const { children, className, magnetic = 0.25, cursorLabel, ...rest } = props;
  const fine = useFinePointer();
  const reduced = useReducedMotionPref();
  const ref = useRef<HTMLSpanElement>(null);
  const x = useSpring(useMotionValue(0), { stiffness: 260, damping: 18, mass: 0.6 });
  const y = useSpring(useMotionValue(0), { stiffness: 260, damping: 18, mass: 0.6 });
  const active = fine && !reduced && magnetic > 0;

  const onMove = (e: ReactPointerEvent) => {
    if (!active || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * magnetic);
    y.set((e.clientY - (r.top + r.height / 2)) * magnetic);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };
  const onDown = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.pointerType === "mouse") return;
    haptic(6);
    if (reduced) return;
    const target = e.currentTarget;
    const r = target.getBoundingClientRect();
    const dot = document.createElement("span");
    const size = Math.max(r.width, r.height) * 2.2;
    dot.setAttribute("aria-hidden", "true");
    Object.assign(dot.style, {
      position: "absolute",
      left: `${e.clientX - r.left}px`,
      top: `${e.clientY - r.top}px`,
      width: `${size}px`,
      height: `${size}px`,
      borderRadius: "9999px",
      background: "currentColor",
      pointerEvents: "none",
      animation: "ripple 600ms var(--ease-out) forwards",
    });
    target.appendChild(dot);
    window.setTimeout(() => dot.remove(), 650);
  };

  const inner = (
    <motion.span style={{ x, y }} className="relative z-[1] inline-flex items-center gap-2">
      {children}
    </motion.span>
  );

  const shared = {
    className: cn("relative isolate inline-flex overflow-hidden select-none touch-manipulation", className),
    onPointerMove: onMove,
    onPointerLeave: reset,
    onPointerDown: onDown,
    "data-cursor": "link",
    "data-cursor-label": cursorLabel,
  };

  return (
    <motion.span
      ref={ref}
      className="inline-flex"
      whileTap={reduced ? undefined : { scale: 0.96 }}
      transition={{ type: "spring", stiffness: 500, damping: 25 }}
    >
      {"href" in rest && typeof props.href === "string" ? (
        <a {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)} href={props.href} {...shared}>
          {inner}
        </a>
      ) : (
        <button type="button" {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)} {...shared}>
          {inner}
        </button>
      )}
    </motion.span>
  );
}
