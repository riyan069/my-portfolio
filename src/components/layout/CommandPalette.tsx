"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, m } from "motion/react";
import { useRouter } from "next/navigation";
import { certifications, person, projects, proof, sections } from "@/content/site";
import { useUI } from "@/components/providers/UIState";
import { useScrollApi } from "@/components/providers/SmoothScroll";
import { toggleTheme } from "@/lib/theme";
import { cn } from "@/lib/cn";

type Command = {
  id: string;
  group: "Navigate" | "Work" | "Case studies" | "Certifications" | "Actions" | "Links";
  method: "GET" | "POST" | "OPEN";
  label: string;
  path: string;
  run: () => void;
};

/** ⌘K / Ctrl+K — an API-console-style command palette. Lazy-loaded. */
export default function CommandPalette() {
  const { paletteOpen: open, setPaletteOpen: setOpen, openProject, setResumeOpen } = useUI();
  const { scrollTo, lock } = useScrollApi();
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const [toast, setToast] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  const router = useRouter();
  const commands = useMemo<Command[]>(
    () => [
      ...sections.map((s) => ({
        id: `nav-${s.id}`,
        group: "Navigate" as const,
        method: "GET" as const,
        label: s.label,
        path: s.path,
        run: () => scrollTo(s.id),
      })),
      ...projects.map((p) => ({
        id: `work-${p.slug}`,
        group: "Work" as const,
        method: "GET" as const,
        label: p.name,
        path: "quick look",
        run: () => openProject(p.slug),
      })),
      ...projects.map((p) => ({
        id: `case-${p.slug}`,
        group: "Case studies" as const,
        method: "GET" as const,
        label: `${p.name} — full case study`,
        path: `/work/${p.slug}`,
        run: () => router.push(`/work/${p.slug}`),
      })),
      {
        id: "cert-all",
        group: "Certifications" as const,
        method: "GET" as const,
        label: "All certifications",
        path: "/certifications",
        run: () => router.push("/certifications"),
      },
      ...certifications.map((c) => ({
        id: `cert-${c.slug}`,
        group: "Certifications" as const,
        method: "GET" as const,
        label: c.title,
        path: `/certifications/${c.slug}`,
        run: () => router.push(`/certifications/${c.slug}`),
      })),
      {
        id: "copy-email",
        group: "Actions",
        method: "POST",
        label: "Copy email address",
        path: "/clipboard",
        run: () => {
          navigator.clipboard?.writeText(person.email).then(
            () => setToast("Email copied"),
            () => (window.location.href = `mailto:${person.email}`),
          );
        },
      },
      {
        id: "resume-view",
        group: "Actions",
        method: "GET",
        label: "View CV",
        path: "/cv",
        run: () => setResumeOpen(true),
      },
      {
        id: "resume",
        group: "Actions",
        method: "GET",
        label: "Download CV (PDF)",
        path: person.resume,
        run: () => window.open(person.resume, "_blank"),
      },
      {
        id: "theme",
        group: "Actions",
        method: "POST",
        label: "Toggle light / dark theme",
        path: "/theme",
        run: toggleTheme,
      },
      {
        id: "diunotes",
        group: "Links",
        method: "OPEN",
        label: "DIU Notes (live)",
        path: proof.host,
        run: () => window.open(proof.url, "_blank", "noopener"),
      },
      {
        id: "fixscope",
        group: "Links",
        method: "OPEN",
        label: "FixScope (live demo)",
        path: "fixscope.pages.dev",
        run: () => window.open("https://fixscope.pages.dev", "_blank", "noopener"),
      },
      {
        id: "folio",
        group: "Links",
        method: "OPEN",
        label: "Folio (live)",
        path: "folio.gmriyan.me",
        run: () => window.open("https://folio.gmriyan.me", "_blank", "noopener"),
      },
      {
        id: "github",
        group: "Links",
        method: "OPEN",
        label: "GitHub",
        path: "github.com/riyan069",
        run: () => window.open(person.social.github, "_blank", "noopener"),
      },
      {
        id: "linkedin",
        group: "Links",
        method: "OPEN",
        label: "LinkedIn",
        path: "linkedin.com/in/…",
        run: () => window.open(person.social.linkedin, "_blank", "noopener"),
      },
    ],
    [scrollTo, openProject, setResumeOpen, router],
  );

  const results = useMemo(() => {
    const q = query
      .trim()
      .toLowerCase()
      .replace(/^(get|post|open)\s+/, "");
    if (!q) return commands;
    return commands.filter((c) => `${c.label} ${c.path} ${c.group}`.toLowerCase().includes(q));
  }, [commands, query]);

  useEffect(() => {
    if (!open) return;
    returnFocus.current = document.activeElement as HTMLElement | null;
    lock(true);
    const t = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => {
      window.clearTimeout(t);
      lock(false);
      setQuery("");
      setCursor(0);
      returnFocus.current?.focus?.();
    };
  }, [open, lock]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(""), 1800);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${cursor}"]`)?.scrollIntoView({ block: "nearest" });
  }, [cursor]);

  const run = (c: Command) => {
    setOpen(false);
    window.setTimeout(c.run, 60);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setCursor((c) => Math.min(results.length - 1, c + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setCursor((c) => Math.max(0, c - 1));
    } else if (e.key === "Enter" && results[cursor]) {
      e.preventDefault();
      run(results[cursor]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === "Tab") {
      e.preventDefault(); // keep focus in the dialog; arrows navigate
    }
  };

  let lastGroup = "";

  return (
    <>
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[85] flex items-start justify-center px-4 pt-[12vh]" data-print-hide>
            <m.div
              className="absolute inset-0 bg-black/75"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              aria-hidden="true"
            />
            <m.div
              role="dialog"
              aria-modal="true"
              aria-label="Command palette"
              className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-line-strong bg-surface shadow-[var(--shadow)]"
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 500, damping: 36 }}
            >
              <div className="flex items-center gap-3 border-b border-line px-4">
                <span className="font-mono text-xs font-semibold text-accent">GET</span>
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setCursor(0);
                  }}
                  onKeyDown={onKeyDown}
                  role="combobox"
                  aria-expanded="true"
                  aria-controls="cmdk-list"
                  aria-activedescendant={results[cursor] ? `cmd-${results[cursor].id}` : undefined}
                  aria-label="Search sections, projects and actions"
                  placeholder="/ where to? try “notes”, “cv”, “theme”"
                  className="h-14 flex-1 bg-transparent font-mono text-[0.9rem] text-fg placeholder:text-subtle focus:outline-none focus-visible:outline-none"
                />
                <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-[0.65rem] text-subtle">esc</kbd>
              </div>
              <ul
                ref={listRef}
                id="cmdk-list"
                role="listbox"
                aria-label="Results"
                data-lenis-prevent
                className="max-h-[50vh] overflow-y-auto overscroll-contain p-2"
              >
                {results.length === 0 && (
                  <li className="px-3 py-8 text-center font-mono text-sm text-subtle">
                    404 · no route matches “{query}”
                  </li>
                )}
                {results.map((c, i) => {
                  const header = c.group !== lastGroup ? c.group : null;
                  lastGroup = c.group;
                  return (
                    <li key={c.id} role="presentation">
                      {header && (
                        <p className="px-3 pt-3 pb-1 font-mono text-[0.65rem] tracking-wider text-subtle uppercase">
                          {header}
                        </p>
                      )}
                      <div
                        id={`cmd-${c.id}`}
                        role="option"
                        aria-selected={i === cursor}
                        data-index={i}
                        onPointerMove={() => setCursor(i)}
                        onClick={() => run(c)}
                        className={cn(
                          "flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-3 py-2",
                          i === cursor ? "bg-accent-soft text-fg" : "text-muted",
                        )}
                      >
                        <span
                          className={cn("w-10 font-mono text-[0.65rem]", i === cursor ? "text-accent" : "text-subtle")}
                        >
                          {c.method}
                        </span>
                        <span className="text-[0.95rem]">{c.label}</span>
                        <span className="ml-auto truncate font-mono text-[0.7rem] text-subtle">{c.path}</span>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <div className="flex items-center gap-4 border-t border-line px-4 py-2.5 font-mono text-[0.65rem] text-subtle">
                <span>↑↓ navigate</span>
                <span>↵ run</span>
                <span className="ml-auto">{results.length} routes</span>
              </div>
            </m.div>
          </div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {toast && (
          <m.p
            role="status"
            className="fixed bottom-24 left-1/2 z-[86] -translate-x-1/2 rounded-full border border-line-strong bg-surface px-4 py-2 font-mono text-xs text-fg shadow-[var(--shadow)] lg:bottom-8"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
          >
            <span className="text-ok">✓</span> {toast}
          </m.p>
        )}
      </AnimatePresence>
    </>
  );
}
