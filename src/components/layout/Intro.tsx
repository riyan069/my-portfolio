"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

const LINES = [
  { text: "→ GET / HTTP/2", tone: "fg" },
  { text: "  host: riyan · resolving stack…", tone: "muted" },
  { text: "← 200 OK", tone: "accent" },
] as const;

/**
 * Intro reveal (< 1.6s, skippable by click, tap, key, wheel or touch-move).
 * Rendered in the server HTML so it covers the first paint; the hero beneath is
 * already painted, so it doesn't delay LCP. Skipped before paint on repeat
 * visits in the session and under reduced motion (see theme-script).
 */
export function Intro() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (document.documentElement.dataset.intro === "off") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setVisible(false);
      return;
    }
    const done = () => {
      setVisible(false);
      try {
        sessionStorage.setItem("intro-seen", "1");
      } catch {
        /* storage unavailable */
      }
    };
    const timer = window.setTimeout(done, 1500);
    const skip = () => done();
    window.addEventListener("keydown", skip, { once: true });
    window.addEventListener("wheel", skip, { once: true, passive: true });
    window.addEventListener("touchmove", skip, { once: true, passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("wheel", skip);
      window.removeEventListener("touchmove", skip);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          data-intro-overlay
          data-print-hide
          aria-hidden="true"
          onClick={() => setVisible(false)}
          className="fixed inset-0 z-[95] flex items-end bg-bg p-[var(--gutter)] pb-[12vh]"
          exit={{ y: "-100%" }}
          transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="w-full max-w-3xl font-mono text-[0.8rem] leading-7 sm:text-sm lg:ml-[var(--rail)]">
            {LINES.map((line, i) => (
              <p
                key={line.text}
                className="intro-line whitespace-pre"
                style={{
                  animationDelay: `${i * 320}ms`,
                  color:
                    line.tone === "accent" ? "var(--accent)" : line.tone === "muted" ? "var(--fg-subtle)" : "var(--fg)",
                }}
              >
                {line.text}
              </p>
            ))}
            <div className="mt-6 h-px w-full overflow-hidden bg-line">
              <div className="intro-bar h-full w-full origin-left bg-accent" />
            </div>
            <p className="mt-3 text-[0.7rem] text-subtle">click or press any key to skip</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
