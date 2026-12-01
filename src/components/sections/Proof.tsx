import { projects, proof } from "@/content/site";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ProjectMedia } from "@/components/ui/ProjectMedia";
import { SkillChip } from "@/components/ui/SkillChip";
import { Reveal } from "@/components/interaction/Reveal";
import { Pressable } from "@/components/interaction/Pressable";
import { buttonStyles } from "@/lib/button-styles";
import { LiveStatus } from "./LiveStatus";
import { ProofMotion } from "./ProofMotion";
import { Atmosphere } from "@/components/atmosphere/Atmosphere";

function List({ title, items, index }: { title: string; items: readonly string[]; index: string }) {
  return (
    <Reveal>
      <h3 className="mb-5 flex items-center gap-3 eyebrow">
        <span className="text-accent">{index}</span> {title}
      </h3>
      <ul className="divide-y divide-line border-y border-line">
        {items.map((item) => (
          <li key={item} className="flex gap-4 py-4 text-[1.0625rem] leading-relaxed text-muted">
            <span aria-hidden="true" className="mt-[0.7em] h-px w-3 shrink-0 bg-accent" />
            <span className="text-pretty">{item}</span>
          </li>
        ))}
      </ul>
    </Reveal>
  );
}

export function Proof() {
  return (
    <section
      id="proof"
      aria-labelledby="proof-heading"
      className="relative isolate border-t border-line bg-bg-elev/35 py-28 md:py-40"
    >
      <Atmosphere kind="proof" />
      <ProofMotion />
      <div className="container-x">
        <SectionHeader id="proof" heading={proof.heading} intro={proof.intro} italic={["live,"]} />

        {/* The product, framed */}
        <Reveal>
          <div
            data-proof-frame
            className="group overflow-hidden rounded-2xl border border-line-strong bg-surface shadow-[var(--shadow)]"
            data-playing="true"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
              <div className="flex min-w-0 items-center gap-3 font-mono text-[0.75rem]">
                <svg
                  aria-hidden="true"
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="shrink-0 text-ok"
                >
                  <rect x="5" y="10" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="2" />
                  <path d="M8 10V7a4 4 0 1 1 8 0v3" stroke="currentColor" strokeWidth="2" />
                </svg>
                <span className="truncate text-muted">
                  https://<span className="text-fg">{proof.host}</span>
                </span>
              </div>
              <LiveStatus />
            </div>
            <ProjectMedia
              project={projects[0]}
              chrome={false}
              sizes="(min-width: 1280px) 80rem, 100vw"
              className="lg:[&>*]:aspect-[21/9]"
            />
          </div>
        </Reveal>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {proof.stack.map((t) => (
              <SkillChip key={t} label={t} />
            ))}
          </div>
          <Pressable
            href={proof.url}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonStyles.primary}
            cursorLabel="Visit"
          >
            Visit {proof.host} <span aria-hidden="true">↗</span>
          </Pressable>
        </div>

        {/* Staged: what it does → what I built → what I operate */}
        <div className="mt-24 grid gap-16 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <p className="font-display text-[clamp(2rem,3.4vw,3rem)] leading-[1.02] tracking-tight text-balance">
                {proof.stagedHeading} <span className="text-muted italic">{proof.stagedHeadingMuted}</span>
              </p>
              <p className="mt-5 max-w-sm leading-relaxed text-subtle">{proof.stagedNote}</p>
            </div>
          </div>
          <div className="grid gap-16 lg:col-span-8">
            <List index="A" title={proof.labels.does} items={proof.whatItDoes} />
            <List index="B" title={proof.labels.built} items={proof.whatIBuilt} />
            <Reveal>
              <h3 className="mb-5 flex items-center gap-3 eyebrow">
                <span className="text-accent">C</span> {proof.labels.operate}
              </h3>
              <ul className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
                {proof.whatIOperate.map((o) => (
                  <li key={o.label} className="bg-surface p-5">
                    <p className="flex items-center gap-2 font-mono text-[0.8rem] text-fg">
                      <span aria-hidden="true" className="size-1.5 rounded-full bg-ok" />
                      {o.label}
                    </p>
                    <p className="mt-1.5 text-sm text-subtle">{o.detail}</p>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
