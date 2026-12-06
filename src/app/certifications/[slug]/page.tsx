import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { certifications, certificationsSection, person, siteUrl } from "@/content/site";
import { SubpageHeader } from "@/components/layout/SubpageHeader";
import { CertDocument } from "@/components/certifications/CertDocument";
import { CertificateImage } from "@/components/certifications/CertificateImage";
import { ShareButton } from "@/components/certifications/ShareButton";
import { Chip } from "@/components/ui/Chip";
import { certAssets, certNeighbours, certPath, formatBytes, getCertification } from "@/lib/certifications";

export const dynamicParams = false;

export function generateStaticParams() {
  return certifications.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/certifications/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = getCertification(slug);
  if (!c) return {};
  const a = certAssets(slug);
  const title = `${c.title} — Certificate`;
  return {
    title,
    description: c.summary,
    alternates: { canonical: certPath(slug) },
    openGraph: {
      type: "article",
      url: certPath(slug),
      title: `${title} · ${person.name}`,
      description: c.summary,
      images: [{ url: a.og, width: 1200, height: 630, alt: `Certificate: ${c.event}` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} · ${person.name}`,
      description: c.summary,
      images: [a.og],
    },
  };
}

export default async function CertificationPage({ params }: PageProps<"/certifications/[slug]">) {
  const { slug } = await params;
  const c = getCertification(slug);
  if (!c) notFound();
  const a = certAssets(slug);
  const { prev, next, index, total } = certNeighbours(slug);
  const url = `${siteUrl}${certPath(slug)}`;

  const facts: { k: string; v: string; accent?: boolean }[] = [
    { k: "Event", v: c.event },
    { k: "Issued by", v: c.issuer },
    { k: "Date", v: c.date },
    { k: "Recognition", v: c.recognition },
    ...(c.result ? [{ k: "Result", v: c.result, accent: true }] : []),
    { k: "Type", v: c.kind },
    { k: "Document", v: c.certificate },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "EducationalOccupationalCredential",
    name: `${c.certificate.split(" · ")[0]} — ${c.event}`,
    description: c.summary,
    credentialCategory: "certificate",
    url,
    image: `${siteUrl}${a.img1600}`,
    dateCreated: c.dateISO,
    recognizedBy: { "@type": "Organization", name: "DIU Computer & Programming Club (DIU CPC)" },
    about: {
      "@type": "Event",
      name: c.event,
      organizer: { "@type": "CollegeOrUniversity", name: "Daffodil International University" },
    },
    competencyRequired: c.skills,
    holder: { "@type": "Person", name: person.name, url: siteUrl },
  };

  return (
    <main id="main" className="relative isolate min-h-dvh bg-bg">
      <div aria-hidden="true" className="cert-page-glow pointer-events-none absolute inset-x-0 top-0 -z-10 h-[80vh]" />
      <div className="mx-auto max-w-[88rem] px-4 pt-4 pb-24 sm:px-8 sm:pt-6">
        <SubpageHeader
          crumbs={[
            { label: "riyan", href: "/" },
            { label: "certifications", href: "/certifications" },
            { label: c.slug },
          ]}
          action={
            <p className="font-mono text-xs text-subtle tabular-nums">
              <span className="text-fg">{String(index + 1).padStart(2, "0")}</span> / {String(total).padStart(2, "0")}
            </p>
          }
        />

        {/* title block */}
        <div className="mt-12 md:mt-20">
          <p className="flex flex-wrap items-center gap-3 eyebrow">
            <span className="text-accent">200 OK</span>
            <span aria-hidden="true" className="h-px w-8 bg-line-strong" />
            {c.kind} · {c.date}
          </p>
          <h1 className="mt-6 max-w-5xl font-display text-[clamp(2.5rem,7vw,5.75rem)] leading-[0.95] tracking-[-0.02em] text-balance">
            {c.title}
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-pretty text-muted">{c.summary}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href={a.pdf}
              download={a.filename}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 text-[0.9375rem] font-medium text-accent-fg hover:brightness-110 active:scale-95"
            >
              Download PDF <span className="font-mono text-xs opacity-75">{formatBytes(a.pdfBytes)}</span>
            </a>
            <ShareButton url={url} title={`${c.title} — ${person.name}`} />
            <a
              href={a.pdf}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center rounded-full px-4 text-[0.9375rem] font-medium text-muted hover:text-fg"
            >
              Open original ↗
            </a>
          </div>
        </div>

        {/* document + facts */}
        <div className="mt-12 grid gap-8 md:mt-16 lg:grid-cols-12 lg:gap-10">
          <div className="min-w-0 lg:col-span-8">
            <CertDocument src={a.pdf} filename={a.filename} label={`Certificate: ${c.event}`} eager />
            {a.redacted && (
              <p className="mt-3 flex items-center gap-2 font-mono text-xs text-subtle">
                <span aria-hidden="true" className="inline-block h-2.5 w-6 rounded-sm bg-fg/20 blur-[2px]" />
                {certificationsSection.privacyNote}
              </p>
            )}
          </div>

          <aside className="min-w-0 lg:col-span-4">
            <div className="card-surface rounded-2xl p-6 sm:p-7 lg:sticky lg:top-6">
              <h2 className="eyebrow">Certificate details</h2>
              <dl className="mt-5 divide-y divide-line">
                {facts.map((f) => (
                  <div key={f.k} className="grid grid-cols-[6.5rem_1fr] gap-3 py-3 first:pt-0">
                    <dt className="font-mono text-[0.7rem] tracking-wide text-subtle uppercase">{f.k}</dt>
                    <dd className={f.accent ? "font-medium text-fg" : "text-muted"}>
                      {f.accent && (
                        <span
                          aria-hidden="true"
                          className="mr-2 inline-block size-1.5 rounded-full bg-accent align-middle"
                        />
                      )}
                      {f.v}
                    </dd>
                  </div>
                ))}
              </dl>
              <h2 className="mt-7 eyebrow">Skills</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {c.skills.map((s) => (
                  <Chip key={s}>{s}</Chip>
                ))}
              </div>
            </div>
          </aside>
        </div>

        {/* narrative */}
        <div className="mt-16 grid gap-12 border-t border-line pt-14 md:mt-24 lg:grid-cols-12 lg:gap-10">
          <section className="lg:col-span-7" aria-labelledby="what-heading">
            <h2 id="what-heading" className="font-display text-4xl tracking-tight sm:text-5xl">
              What I <em>did</em>
            </h2>
            <ul className="mt-8 space-y-4">
              {c.details.map((d) => (
                <li key={d} className="flex gap-4 text-lg leading-relaxed text-pretty text-muted">
                  <span aria-hidden="true" className="mt-[0.8em] h-px w-4 shrink-0 bg-accent" />
                  {d}
                </li>
              ))}
            </ul>
          </section>
          <div className="space-y-10 lg:col-span-5">
            <figure>
              <figcaption className="eyebrow">On the certificate</figcaption>
              <blockquote className="mt-4 border-l-2 border-accent pl-5 font-display text-2xl leading-snug text-pretty italic">
                “{c.statement}”
              </blockquote>
            </figure>
            <div>
              <h2 className="eyebrow">Organized by</h2>
              <ul className="mt-4 space-y-1.5 text-muted">
                {c.organizers.map((o) => (
                  <li key={o}>{o}</li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="eyebrow">Signed by</h2>
              <ul className="mt-4 space-y-3">
                {c.signatories.map((s) => (
                  <li key={s.name}>
                    <p className="text-fg">{s.name}</p>
                    <p className="text-sm text-subtle">{s.role}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* more certificates */}
        {total > 1 && (
          <nav
            aria-label="More certificates"
            className="mt-20 grid gap-4 border-t border-line pt-10 sm:grid-cols-2 md:mt-28"
          >
            {[
              { dir: "Previous", c: prev },
              { dir: "Next", c: next },
            ]
              .filter((x, i, arr) => x.c.slug !== slug && (i === 0 || x.c.slug !== arr[0].c.slug))
              .map(({ dir, c: o }) => (
                <Link
                  key={dir}
                  href={certPath(o.slug)}
                  className="card-surface group flex items-center gap-5 rounded-2xl p-4 sm:p-5"
                >
                  <CertificateImage slug={o.slug} alt="" sizes="9rem" className="w-28 shrink-0 sm:w-36" />
                  <span className="min-w-0">
                    <span className="block font-mono text-[0.7rem] text-subtle">
                      {dir} <span aria-hidden="true">{dir === "Next" ? "→" : "←"}</span>
                    </span>
                    <span className="mt-1 block font-display text-xl leading-tight tracking-tight sm:text-2xl">
                      {o.title}
                    </span>
                  </span>
                </Link>
              ))}
          </nav>
        )}
        <p className="mt-10">
          <Link href="/certifications" className="font-mono text-xs text-muted hover:text-fg">
            ← All certifications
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
