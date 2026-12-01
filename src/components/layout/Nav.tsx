"use client";

import { useEffect, useState } from "react";
import { sections } from "@/content/site";
import { useActiveSection } from "@/lib/active-section";
import { useScrollApi } from "@/components/providers/SmoothScroll";
import { useUI } from "@/components/providers/UIState";
import { ThemeToggle } from "./ThemeToggle";
import { CalmToggle } from "./CalmToggle";
import { cn } from "@/lib/cn";

/** Sticky minimal top bar with active-section highlighting (desktop links; phones use <MobileDock>). */
export function Nav() {
  const active = useActiveSection();
  const { scrollTo } = useScrollApi();
  const { setPaletteOpen } = useUI();
  const [scrolled, setScrolled] = useState(false);
  const [isMac, setIsMac] = useState(true);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    // Keyboard hint only — platform detection for a label, not for behaviour.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsMac(/Mac|iPhone|iPad/.test(navigator.platform));
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      data-print-hide
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500",
        scrolled ? "border-b border-line bg-bg/75 backdrop-blur-md" : "border-b border-transparent",
      )}
    >
      <nav aria-label="Primary" className="container-x flex h-16 items-center justify-between gap-6">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            scrollTo("top");
          }}
          className="group flex items-center gap-2 font-mono text-sm tracking-tight"
          aria-label="gm.riyan — back to top"
        >
          <span aria-hidden="true" className="relative grid size-6 place-items-center">
            <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-line-strong" />
            <span className="size-2 rounded-full bg-accent transition-transform duration-500 group-hover:translate-y-1.5" />
          </span>
          <span>
            gm<span className="text-subtle">.</span>riyan
          </span>
        </a>

        <ul className="hidden items-center gap-1 lg:flex">
          {sections.slice(1).map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo(s.id);
                }}
                aria-current={active === s.id ? "location" : undefined}
                className={cn(
                  "relative flex h-9 items-center rounded-full px-3 text-[0.8125rem] transition-colors",
                  active === s.id ? "text-fg" : "text-subtle hover:text-fg",
                )}
              >
                {active === s.id && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-accent"
                  />
                )}
                {s.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="hidden h-9 items-center gap-2 rounded-full border border-line px-3 font-mono text-xs text-muted transition-colors hover:border-line-strong hover:text-fg sm:flex"
            aria-label="Open command palette"
            aria-keyshortcuts={isMac ? "Meta+K" : "Control+K"}
          >
            <span>{isMac ? "⌘" : "Ctrl"} K</span>
          </button>
          <CalmToggle />
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
