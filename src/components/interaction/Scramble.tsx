"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>{}[]=+-_.:#";

type Props = {
  text: string;
  className?: string;
  /** ms before starting once visible */
  delay?: number;
  /** Re-run on hover (fine pointer) / tap. */
  replayOnHover?: boolean;
};

/**
 * Mono label that resolves from noise into its text when it enters the view.
 * Text content is always correct for SSR, SEO and screen readers; only the
 * visible glyphs are scrambled, and never under reduced motion.
 */
export function Scramble({ text, className, delay = 0, replayOnHover = false }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const frame = useRef(0);
  const settle = useRef(0);

  const run = () => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    cancelAnimationFrame(frame.current);
    const start = performance.now();
    // short: resolves in < 600ms so labels never sit on noise
    const duration = Math.min(550, 160 + text.length * 16);
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const settled = Math.floor(p * text.length);
      let out = "";
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        out += i < settled || ch === " " ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      el.textContent = out;
      if (p < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    // guarantee: the final text is shown even if rAF is throttled or paused
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => {
      cancelAnimationFrame(frame.current);
      el.textContent = text;
    }, duration + 40);
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timer = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          timer = window.setTimeout(run, delay);
          io.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
      window.clearTimeout(settle.current);
      cancelAnimationFrame(frame.current);
      el.textContent = text;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, delay]);

  return (
    <span className={cn("relative inline-block", className)} onPointerEnter={replayOnHover ? run : undefined}>
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden="true">
        {text}
      </span>
    </span>
  );
}
