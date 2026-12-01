import type { Metadata } from "next";
import Link from "next/link";
import { MissingPath } from "@/components/layout/MissingPath";
import { BrandMark } from "@/components/ui/BrandMark";
import { Atmosphere } from "@/components/atmosphere/Atmosphere";

export const metadata: Metadata = {
  title: "404 — No handler found",
  robots: { index: false },
};

/** A nod to Spring's Whitelabel Error Page, in the site's own voice. */
export default function NotFound() {
  return (
    <main id="main" className="relative isolate flex min-h-dvh items-center overflow-hidden">
      <Atmosphere kind="contact" />
      <Link
        href="/"
        aria-label="gm.riyan — home"
        className="absolute top-5 left-[var(--gutter)] flex min-h-11 items-center rounded-full"
      >
        <BrandMark size={28} />
      </Link>
      <div className="mx-auto w-full max-w-3xl px-[var(--gutter)] py-24">
        <p className="font-mono text-sm text-accent">← HTTP/2 404 NOT_FOUND</p>
        <h1 className="mt-6 font-display text-[clamp(3rem,10vw,7rem)] leading-[0.92] tracking-[-0.025em]">
          Whitelabel <span className="italic">Error</span> Page<span className="text-accent">.</span>
        </h1>
        <div className="mt-10 overflow-hidden rounded-2xl border border-line bg-surface font-mono text-[0.8rem] leading-7">
          <div className="border-b border-line px-5 py-3 text-subtle">riyan-portfolio · DispatcherServlet</div>
          <div className="px-5 py-4 text-muted">
            <p>This application has no explicit mapping for</p>
            <p className="text-fg">
              GET <MissingPath />
            </p>
            <p className="mt-3 text-subtle">
              There was an unexpected error (type=Not Found, status=404).
              <br />
              No handler found — but every other route is working fine.
            </p>
          </div>
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            href="/"
            className="inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 text-[0.9375rem] font-medium text-accent-fg hover:brightness-110"
          >
            ← Back to /
          </Link>
          <Link
            href="/#projects"
            className="inline-flex h-12 items-center rounded-full border border-line-strong px-6 text-[0.9375rem] font-medium hover:bg-fg/[0.04]"
          >
            See the work
          </Link>
        </div>
      </div>
    </main>
  );
}
