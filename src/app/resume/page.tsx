import type { Metadata } from "next";
import Link from "next/link";
import { person } from "@/content/site";
import { LazyResumeViewer } from "@/components/resume/LazyResumeViewer";
import { BrandMark } from "@/components/ui/BrandMark";
import { RESUME_FILENAME } from "@/lib/pdf";

export const metadata: Metadata = {
  title: "Resume",
  description: `Resume of ${person.name} — ${person.title}, ${person.subtitle}.`,
  alternates: { canonical: "/resume" },
};

/** Full-size resume viewer. */
export default function ResumePage() {
  return (
    <main id="main" className="flex h-dvh flex-col gap-4 bg-bg p-3 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/" className="flex min-h-11 items-center gap-3 rounded-full" aria-label="Back to the portfolio">
          <BrandMark size={28} />
          <span className="hidden font-mono text-xs text-muted sm:inline">← back to site</span>
        </Link>
        <h1 className="font-display text-2xl tracking-tight sm:text-3xl">Resume</h1>
        <a
          href={person.resume}
          download={RESUME_FILENAME}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-medium text-accent-fg hover:brightness-110"
        >
          Download <span aria-hidden="true">↓</span>
        </a>
      </header>
      <div className="min-h-0 flex-1">
        <LazyResumeViewer variant="page" eager />
      </div>
    </main>
  );
}
