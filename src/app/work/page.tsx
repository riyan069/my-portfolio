import type { Metadata } from "next";
import Link from "next/link";
import { person, projects, sectionCopy } from "@/content/site";
import { workPath } from "@/lib/work";
import { SubpageHeader } from "@/components/layout/SubpageHeader";

export const metadata: Metadata = {
  title: "Work",
  description: `Case studies by ${person.name}: ${projects.map((p) => p.name).join(", ")}.`,
  alternates: { canonical: "/work" },
};

/** Plain, fast index of every case study. */
export default function WorkIndex() {
  return (
    <main id="main" className="relative isolate min-h-dvh bg-bg">
      <div aria-hidden="true" className="cert-page-glow pointer-events-none absolute inset-x-0 top-0 -z-10 h-[80vh]" />
      <div className="mx-auto max-w-[88rem] px-4 pt-4 pb-24 sm:px-8 sm:pt-6">
        <SubpageHeader crumbs={[{ label: "riyan", href: "/" }, { label: "work" }]} />
        <h1 className="mt-12 max-w-4xl font-display text-[clamp(2.75rem,7vw,5.75rem)] leading-[0.95] tracking-[-0.02em] text-balance md:mt-20">
          {sectionCopy.projects.heading}
        </h1>
        <ul className="mt-14 border-t border-line-strong md:mt-20">
          {projects.map((p) => (
            <li key={p.slug} className="border-b border-line">
              <Link
                href={workPath(p.slug)}
                className="work-row group grid gap-x-8 gap-y-2 py-7 md:grid-cols-12 md:items-baseline"
              >
                <span className="font-display text-3xl tracking-tight transition-transform duration-500 ease-[var(--ease-out)] group-hover:translate-x-3 md:col-span-5 md:text-4xl">
                  {p.name}
                </span>
                <span className="text-pretty text-muted md:col-span-5">{p.tagline}</span>
                <span className="flex items-center gap-2 font-mono text-xs text-subtle md:col-span-2 md:justify-end">
                  <span
                    aria-hidden="true"
                    className={`size-1.5 rounded-full ${p.status === "live" ? "bg-ok" : "bg-subtle"}`}
                  />
                  {p.statusLabel}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
