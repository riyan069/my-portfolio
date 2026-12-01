"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { person } from "@/content/site";
import { haptic } from "@/lib/haptics";

/** The email as the hero of the closing: one tap copies it (falls back to mailto). */
const [user, domain] = person.email.split("@");

export function CopyEmail() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(person.email);
      haptic([6, 40, 6]);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${person.email}`;
    }
  };

  return (
    <div className="flex flex-col items-start gap-3">
      <button
        type="button"
        onClick={copy}
        data-cursor="link"
        data-cursor-label="Copy"
        className="group relative max-w-full text-left transition-transform active:scale-[0.98]"
        aria-describedby="copy-status"
      >
        <span className="block font-display text-[clamp(1.55rem,3.4vw,2.9rem)] leading-[1.1] tracking-tight [overflow-wrap:anywhere] text-fg">
          {user}@<wbr />
          {domain}
        </span>
        <span
          aria-hidden="true"
          className="mt-2 block h-px w-full origin-left scale-x-[0.25] bg-accent transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-x-100 group-focus-visible:scale-x-100 group-active:scale-x-100"
        />
      </button>
      <div className="flex items-center gap-4 font-mono text-[0.75rem]">
        <span id="copy-status" role="status" className="relative inline-flex min-w-[9rem] text-subtle">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={copied ? "y" : "n"}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className={copied ? "text-ok" : undefined}
            >
              {copied ? "✓ copied to clipboard" : "click to copy"}
            </motion.span>
          </AnimatePresence>
        </span>
        <a
          href={`mailto:${person.email}`}
          className="inline-flex min-h-10 items-center text-muted underline-offset-4 hover:text-fg hover:underline"
        >
          or open mail app ↗
        </a>
      </div>
    </div>
  );
}
