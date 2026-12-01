"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/cn";

type Props = {
  text: string;
  id?: string;
  className?: string;
  as?: "h1" | "h2" | "h3" | "p";
  delay?: number;
  /** Words to render in italic (display serif accent). */
  italic?: string[];
};

/**
 * Word-by-word masked reveal. The real text is exposed to assistive tech via
 * aria-label; the animated spans are hidden from it.
 */
export function SplitText({ text, id, className, as = "h2", delay = 0, italic = [] }: Props) {
  const Tag = motion[as];
  const words = text.split(" ");
  const italicSet = new Set(italic.map((w) => w.replace(/[.,]/g, "")));
  return (
    <Tag
      id={id}
      className={cn("text-balance", className)}
      aria-label={text}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ staggerChildren: 0.045, delayChildren: delay }}
    >
      {words.map((word, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="-mx-[0.06em] -mb-[0.14em] inline-block overflow-hidden px-[0.06em] pt-[0.02em] pb-[0.2em] align-top"
        >
          <motion.span
            className={cn("inline-block", italicSet.has(word.replace(/[.,]/g, "")) && "italic")}
            variants={{
              hidden: { y: "110%" },
              show: { y: "0%", transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } },
            }}
          >
            {word}
            {i < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}
