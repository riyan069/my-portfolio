import Link from "next/link";
import { person, sectionCopy, proof } from "@/content/site";
import { BrandMark } from "@/components/ui/BrandMark";
import { SystemStatus } from "./SystemStatus";

export function Footer() {
  return (
    <footer className="relative border-t border-line pt-14 pb-32 lg:pb-14">
      <div className="container-x grid gap-10 md:grid-cols-12">
        <div className="md:col-span-6">
          <div className="flex items-center gap-4">
            <BrandMark size={40} wordmark={false} />
            <p className="font-display text-3xl tracking-tight">{person.name}</p>
          </div>
          <p className="mt-2 max-w-sm text-sm text-subtle">{sectionCopy.footer.note}</p>
        </div>
        <nav
          aria-label="Footer"
          className="grid grid-cols-2 gap-x-6 gap-y-2 font-mono text-[0.78rem] md:col-span-6 md:justify-self-end"
        >
          <a
            className="inline-flex min-h-10 items-center text-muted hover:text-fg"
            href={person.social.github}
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub ↗
          </a>
          <a
            className="inline-flex min-h-10 items-center text-muted hover:text-fg"
            href={person.social.linkedin}
            target="_blank"
            rel="noopener noreferrer"
          >
            LinkedIn ↗
          </a>
          <a
            className="inline-flex min-h-10 items-center text-muted hover:text-fg"
            href={proof.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {proof.host} ↗
          </a>
          <a
            className="inline-flex min-h-10 items-center text-muted hover:text-fg"
            href="https://folio.gmriyan.me"
            target="_blank"
            rel="noopener noreferrer"
          >
            folio.gmriyan.me ↗
          </a>
          <Link className="inline-flex min-h-10 items-center text-muted hover:text-fg" href="/work">
            All work
          </Link>
          <a className="inline-flex min-h-10 items-center text-muted hover:text-fg" href="/cv">
            CV
          </a>
          <a className="inline-flex min-h-10 items-center text-muted hover:text-fg" href={`mailto:${person.email}`}>
            Email
          </a>
          <a className="inline-flex min-h-10 items-center text-muted hover:text-fg" href="#top">
            Back to top ↑
          </a>
        </nav>
        <div className="md:col-span-12">
          <SystemStatus />
        </div>
        <p className="font-mono text-[0.72rem] text-subtle md:col-span-12">
          <span className="text-accent">●</span> {person.location} · press{" "}
          <kbd className="rounded border border-line px-1">⌘K</kbd> /{" "}
          <kbd className="rounded border border-line px-1">Ctrl K</kbd> to navigate
        </p>
      </div>
    </footer>
  );
}
