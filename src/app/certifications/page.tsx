import type { Metadata } from "next";
import { certifications, certificationsSection, person, siteUrl } from "@/content/site";
import { SubpageHeader } from "@/components/layout/SubpageHeader";
import { CertificateCard } from "@/components/certifications/CertificateCard";
import { Reveal } from "@/components/interaction/Reveal";
import { certAssets, certPath } from "@/lib/certifications";

const description = `Certificates of ${person.name}: programming contests and a datathon by DIU CPC, Department of CSE, Daffodil International University.`;
const first = certifications[0];

export const metadata: Metadata = {
  title: "Certifications",
  description,
  alternates: { canonical: "/certifications" },
  openGraph: {
    type: "website",
    url: "/certifications",
    title: `Certifications — ${person.name}`,
    description,
    images: first ? [{ url: certAssets(first.slug).og, width: 1200, height: 630, alt: first.event }] : undefined,
  },
  twitter: { card: "summary_large_image", title: `Certifications — ${person.name}`, description },
};

export default function CertificationsPage() {
  const contests = certifications.filter((c) => c.kind === "Programming contest").length;
  const finals = certifications.filter((c) => c.result?.startsWith("Finalist")).length;
  const stats = [
    { value: certifications.length, label: certifications.length === 1 ? "certificate" : "certificates" },
    { value: contests, label: contests === 1 ? "programming contest" : "programming contests" },
    { value: finals, label: finals === 1 ? "final round" : "final rounds" },
  ];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Certifications — ${person.name}`,
    itemListElement: certifications.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${siteUrl}${certPath(c.slug)}`,
      name: c.title,
    })),
  };
  return (
    <main id="main" className="relative isolate min-h-dvh bg-bg">
      <div aria-hidden="true" className="cert-page-glow pointer-events-none absolute inset-x-0 top-0 -z-10 h-[70vh]" />
      <div className="mx-auto max-w-[88rem] px-4 pt-4 pb-24 sm:px-8 sm:pt-6">
        <SubpageHeader crumbs={[{ label: "riyan", href: "/" }, { label: "certifications" }]} />

        <div className="mt-14 grid gap-10 md:mt-24 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="flex items-center gap-3 eyebrow">
              <span className="text-accent">GET</span>
              <span aria-hidden="true" className="h-px w-8 bg-line-strong" />
              /certifications
            </p>
            <h1 className="mt-6 font-display text-[clamp(2.75rem,8vw,6.5rem)] leading-[0.92] tracking-[-0.02em]">
              Certifications<span className="text-accent">.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-pretty text-muted">
              {certificationsSection.intro}
            </p>
          </div>
          <dl className="grid grid-cols-3 gap-4 border-t border-line pt-6 lg:col-span-4">
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-display text-5xl leading-none tabular-nums">{s.value}</dd>
                <dd className="mt-2 font-mono text-[0.68rem] leading-snug text-subtle">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <ul className="mt-14 grid gap-6 md:mt-20 md:grid-cols-2 xl:grid-cols-3">
          {certifications.map((c, i) => (
            <Reveal as="li" key={c.slug} delay={i * 0.07}>
              <CertificateCard
                cert={c}
                index={i}
                priority={i < 2}
                sizes="(min-width: 1280px) 28rem, (min-width: 768px) 46vw, 92vw"
              />
            </Reveal>
          ))}
        </ul>
        <p className="mt-10 font-mono text-xs text-subtle">{certificationsSection.privacyNote}</p>
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </main>
  );
}
