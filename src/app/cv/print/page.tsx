import type { Metadata } from "next";
import Link from "next/link";
import { person, projects, resume, siteUrl, skillGroups, timeline } from "@/content/site";
import { PrintButton } from "./PrintButton";

export const metadata: Metadata = {
  title: "CV (print)",
  description: `CV of ${person.name} — ${person.title}, ${person.subtitle}.`,
  alternates: { canonical: "/cv" },
  robots: { index: false },
};

const strip = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "");

function H({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-2 flex items-center gap-2 border-b border-[#d9d4cc] pb-1 font-mono text-[9pt] tracking-[0.12em] text-[#c2410c] uppercase">
      {children}
    </h2>
  );
}

/** Printable, brand-matching resume generated from the same content file. */
export default function ResumePage() {
  const work = timeline.filter((t) => t.kind === "work");
  const edu = timeline.filter((t) => t.kind === "education");
  return (
    <div className="min-h-dvh bg-[#e9e5de] py-10 print:bg-white print:py-0">
      <div
        data-print-hide
        className="mx-auto mb-6 flex max-w-[210mm] items-center justify-between px-4 font-mono text-sm text-[#4f4b45]"
      >
        <Link href="/cv" className="hover:underline">
          ← back to viewer
        </Link>
        <PrintButton />
      </div>
      <main
        id="main"
        className="mx-auto max-w-[210mm] bg-[#fbfaf7] px-[14mm] py-[12mm] text-[9.5pt] leading-[1.45] text-[#141414] shadow-xl print:max-w-none print:bg-white print:px-[12mm] print:py-[10mm] print:shadow-none"
      >
        <header className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[#141414] pb-4">
          <div>
            <h1 className="font-display text-[30pt] leading-none tracking-tight">
              {person.name}
              <span className="text-[#c2410c]">.</span>
            </h1>
            <p className="mt-2 font-mono text-[9pt] text-[#4f4b45]">
              {person.title} — {person.subtitle}
            </p>
          </div>
          <ul className="text-right font-mono text-[8pt] leading-[1.6] text-[#4f4b45]">
            <li>{person.location}</li>
            <li>
              <a href={`mailto:${person.email}`}>{person.email}</a>
            </li>
            <li>
              <a href={person.social.linkedin}>{strip(person.social.linkedin)}</a>
            </li>
            <li>
              <a href={person.social.github}>{strip(person.social.github)}</a> · <a href={siteUrl}>{strip(siteUrl)}</a>
            </li>
          </ul>
        </header>

        <section className="mt-4">
          <H>Summary</H>
          <p className="text-pretty">{resume.summary}</p>
        </section>

        <section className="mt-4">
          <H>Experience</H>
          {work.map((w) => (
            <div key={w.org} className="break-inside-avoid">
              <div className="flex justify-between gap-4">
                <p>
                  <strong>{w.title}</strong>, {w.org}
                </p>
                <p className="font-mono text-[8pt] text-[#4f4b45]">{w.period}</p>
              </div>
              <ul className="mt-1 list-disc space-y-0.5 pl-4 marker:text-[#c2410c]">
                {w.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <section className="mt-4">
          <H>Projects</H>
          <div className="space-y-3">
            {projects
              .filter((p) => p.onCv)
              .map((p) => (
                <div key={p.slug} className="break-inside-avoid">
                  <div className="flex flex-wrap justify-between gap-x-4">
                    <p>
                      <strong>{p.name}</strong> — {p.tagline.replace(/\.$/, "")}{" "}
                      <span className="text-[#4f4b45]">({p.role})</span>
                    </p>
                    {p.links[0] && <p className="font-mono text-[8pt] text-[#4f4b45]">{strip(p.links[0].href)}</p>}
                  </div>
                  <p className="font-mono text-[7.5pt] text-[#66615a]">{p.stack.join(" · ")}</p>
                  <ul className="mt-1 list-disc space-y-0.5 pl-4 marker:text-[#c2410c]">
                    {p.highlights.slice(0, p.slug === "diu-notes" || p.slug === "fixscope" ? 4 : 2).map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </div>
              ))}
          </div>
        </section>

        <section className="mt-4 break-inside-avoid">
          <H>Skills</H>
          <dl className="grid grid-cols-[9.5rem_1fr] gap-x-3 gap-y-0.5">
            {skillGroups.map((g) => (
              <div key={g.id} className="contents">
                <dt className="font-semibold">{g.name}</dt>
                <dd>{g.skills.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mt-4 break-inside-avoid">
          <H>Education</H>
          <div className="space-y-1.5">
            {edu.map((e) => (
              <div key={e.title}>
                <div className="flex justify-between gap-4">
                  <p>
                    <strong>{e.title}</strong>, {e.org}
                    {e.place ? `, ${e.place}` : ""}
                  </p>
                  <p className="font-mono text-[8pt] text-[#4f4b45]">{e.period}</p>
                </div>
                <p className="text-[#4f4b45]">{e.points.join(" ")}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-4 break-inside-avoid">
          <H>Additional</H>
          <ul className="space-y-0.5">
            {resume.additional.map((a) => (
              <li key={a.label}>
                <strong>{a.label}:</strong> {a.text}
                {a.href && <span className="font-mono text-[8pt] text-[#4f4b45]"> ({strip(a.href)})</span>}
              </li>
            ))}
            <li>
              <strong>Languages:</strong> {person.languages.join(", ")}
            </li>
          </ul>
        </section>
      </main>
    </div>
  );
}
