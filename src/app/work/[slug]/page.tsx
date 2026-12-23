import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { person, projects, siteUrl } from "@/content/site";
import { getCaseStudy, getProject, workNeighbours, workPath } from "@/lib/work";
import { getProjectMedia } from "@/lib/project-media";
import { SubpageHeader } from "@/components/layout/SubpageHeader";
import { ArchitectureFlow } from "@/components/work/ArchitectureFlow";
import { CountUp } from "@/components/work/CountUp";
import { Gallery } from "@/components/work/Gallery";
import { ShareButton } from "@/components/certifications/ShareButton";
import { Reveal } from "@/components/interaction/Reveal";
import { ProjectCover } from "@/components/ui/ProjectCover";
import { Chip } from "@/components/ui/Chip";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  const title = `${p.name} — Case study`;
  return {
    title,
    description: `${p.tagline} ${p.problem}`,
    alternates: { canonical: workPath(slug) },
    openGraph: { type: "article", url: workPath(slug), title: `${title} · ${person.name}`, description: p.tagline },
    twitter: { card: "summary_large_image", title: `${title} · ${person.name}`, description: p.tagline },
  };
}

function Heading({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="font-display text-[clamp(2.2rem,4.6vw,3.8rem)] leading-[0.98] tracking-[-0.02em]">
      {children}
    </h2>
  );
}

export default async function WorkPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const p = getProject(slug);
  const study = getCaseStudy(slug);
  if (!p || !study) notFound();
  const shots = getProjectMedia()[slug] ?? [];
  const { prev, next, index, total } = workNeighbours(slug);
  const url = `${siteUrl}${workPath(slug)}`;
  const source = p.links.find((l) => l.href.includes("github.com"));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": source ? "SoftwareSourceCode" : "SoftwareApplication",
    name: p.name,
    description: p.tagline,
    url,
    author: { "@type": "Person", name: person.name, url: siteUrl },
    keywords: p.stack.join(", "),
    ...(source
      ? { codeRepository: source.href, programmingLanguage: p.stack[0] }
      : { applicationCategory: "WebApplication", operatingSystem: "Web", sameAs: p.links.map((l) => l.href) }),
    ...(shots[0] ? { image: `${siteUrl}${shots[0].src}` } : {}),
  };

  return (
    <main id="main" className="relative isolate min-h-dvh bg-bg">
      <div aria-hidden="true" className="cert-page-glow pointer-events-none absolute inset-x-0 top-0 -z-10 h-[80vh]" />
      <div className="mx-auto max-w-[88rem] px-4 pt-4 pb-24 sm:px-8 sm:pt-6">
        <SubpageHeader
          crumbs={[{ label: "riyan", href: "/" }, { label: "work", href: "/work" }, { label: p.slug }]}
          action={
            <p className="font-mono text-xs text-subtle tabular-nums">
              <span className="text-fg">{String(index + 1).padStart(2, "0")}</span> / {String(total).padStart(2, "0")}
            </p>
          }
        />

        <div className="mt-12 md:mt-20">
          <p className="flex flex-wrap items-center gap-3 eyebrow">
            <span className="text-accent">{p.statusLabel}</span>
            <span aria-hidden="true" className="h-px w-8 bg-line-strong" />
            {p.role}
          </p>
          <h1 className="mt-6 max-w-5xl font-display text-[clamp(3rem,9vw,7.5rem)] leading-[0.9] tracking-[-0.025em] text-balance">
            {p.name}
            <span className="text-accent">.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-xl leading-relaxed text-pretty text-muted">{p.tagline}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            {p.links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 text-[0.9375rem] font-medium text-accent-fg transition-[filter,transform] hover:brightness-110 active:scale-95"
              >
                {l.label} <span aria-hidden="true">↗</span>
              </a>
            ))}
            <ShareButton url={url} title={`${p.name} — ${person.name}`} />
          </div>
        </div>

        <div className="mt-12 md:mt-16">
          {shots.length > 0 ? (
            <Gallery shots={shots} name={p.name} />
          ) : (
            <div className="frame" data-playing="true">
              <ProjectCover slug={p.slug} name={p.name} className="md:aspect-[21/9]" />
            </div>
          )}
        </div>

        {p.metrics.length > 0 && (
          <dl className="mt-14 grid gap-8 sm:grid-cols-3 md:mt-20">
            {p.metrics.map((m) => (
              <div key={m.label} className="flex flex-col-reverse justify-end border-t border-line-strong pt-5">
                <dt className="mt-2 text-muted">{m.label}</dt>
                <dd className="font-display text-[clamp(3rem,6vw,5rem)] leading-none tracking-tight">
                  <CountUp value={m.value} />
                </dd>
              </div>
            ))}
          </dl>
        )}

        <div className="mt-20 grid gap-12 md:mt-28 lg:grid-cols-2 lg:gap-20">
          <Reveal as="section">
            <Heading id="problem">The problem</Heading>
            <p className="mt-6 text-lg leading-relaxed text-pretty text-muted">{p.problem}</p>
          </Reveal>
          <Reveal as="section" delay={0.08}>
            <Heading id="approach">
              The <em>approach</em>
            </Heading>
            <p className="mt-6 text-lg leading-relaxed text-pretty text-muted">{p.approach}</p>
          </Reveal>
        </div>

        <section aria-labelledby="flow" className="mt-20 md:mt-28">
          <Heading id="flow">{study.flowTitle}</Heading>
          <p className="mt-4 mb-10 max-w-2xl text-lg text-muted">Pick a step to see what happens there.</p>
          <ArchitectureFlow steps={study.flow} title={study.flowTitle} />
        </section>

        <div className="mt-20 grid gap-14 md:mt-28 lg:grid-cols-12 lg:gap-10">
          <section aria-labelledby="built" className="lg:col-span-7">
            <Heading id="built">
              What I <em>built</em>
            </Heading>
            <ul className="mt-8 divide-y divide-line border-y border-line">
              {p.highlights.map((h) => (
                <li key={h} className="flex gap-4 py-4 text-[1.0625rem] leading-relaxed text-pretty text-muted">
                  <span aria-hidden="true" className="mt-[0.75em] h-px w-4 shrink-0 bg-accent" />
                  {h}
                </li>
              ))}
            </ul>
          </section>
          <aside className="lg:col-span-4 lg:col-start-9">
            <div className="card-surface rounded-2xl p-6 sm:p-7 lg:sticky lg:top-6">
              <h2 className="font-medium">Stack</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {p.stack.map((s) => (
                  <Chip key={s}>{s}</Chip>
                ))}
              </div>
            </div>
          </aside>
        </div>

        <section aria-labelledby="decisions" className="mt-20 md:mt-28">
          <Heading id="decisions">
            Decisions <em>and why</em>
          </Heading>
          <div className="mt-10 grid gap-x-10 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
            {study.decisions.map((d, i) => (
              <Reveal key={d.title} delay={i * 0.07}>
                <h3 className="font-display text-2xl leading-tight tracking-tight">{d.title}</h3>
                <p className="mt-3 leading-relaxed text-pretty text-muted">{d.body}</p>
              </Reveal>
            ))}
          </div>
        </section>

        <nav aria-label="More work" className="mt-20 grid gap-4 border-t border-line pt-10 sm:grid-cols-2 md:mt-28">
          {[
            { dir: "Previous", p: prev, arrow: "←" },
            { dir: "Next", p: next, arrow: "→" },
          ].map(({ dir, p: o, arrow }) => (
            <Link key={dir} href={workPath(o.slug)} className="card-surface group rounded-2xl p-6 sm:p-7">
              <span className="block font-mono text-[0.72rem] text-subtle group-hover:text-accent">
                {dir} <span aria-hidden="true">{arrow}</span>
              </span>
              <span className="mt-2 block font-display text-3xl leading-tight tracking-tight">{o.name}</span>
              <span className="mt-2 block text-pretty text-muted">{o.tagline}</span>
            </Link>
          ))}
        </nav>
        <p className="mt-10 flex flex-wrap gap-6 font-mono text-xs text-muted">
          <Link href="/work" className="inline-flex min-h-11 items-center hover:text-fg">
            ← All work
          </Link>
          <Link href="/#contact" className="inline-flex min-h-11 items-center hover:text-fg">
            Get in touch →
          </Link>
        </p>
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </main>
  );
}
