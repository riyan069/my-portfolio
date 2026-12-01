import { flushSync } from "react-dom";

type VTDocument = Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };

/**
 * Shared-element transition into a case study: the card's media morphs into the
 * detail panel's media (View Transitions API). Falls back to the normal panel
 * animation when unsupported or with reduced motion.
 */
export function openWithTransition(source: HTMLElement | null, open: () => void) {
  const doc = document as VTDocument;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!doc.startViewTransition || reduced || !source) return open();
  const root = document.documentElement;
  source.style.viewTransitionName = "case-media";
  root.dataset.vt = "case";
  const t = doc.startViewTransition(() => {
    source.style.viewTransitionName = "";
    flushSync(open);
  });
  t.finished.finally(() => {
    delete root.dataset.vt;
  });
}
