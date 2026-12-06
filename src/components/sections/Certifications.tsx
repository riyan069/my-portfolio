import Link from "next/link";
import { certifications, certificationsSection } from "@/content/site";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Atmosphere } from "@/components/atmosphere/Atmosphere";
import { Reveal } from "@/components/interaction/Reveal";
import { CertificationsRail } from "@/components/certifications/CertificationsRail";
import { CertificateCard } from "@/components/certifications/CertificateCard";

export function Certifications() {
  return (
    <section
      id="certifications"
      aria-labelledby="certifications-heading"
      className="cv-auto relative isolate overflow-hidden border-t border-line py-28 md:py-40"
    >
      <Atmosphere kind="journey" />
      <div className="container-x">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeader
            id="certifications"
            heading={certificationsSection.heading}
            intro={certificationsSection.intro}
            italic={["on", "the", "record."]}
            className="mb-10 md:mb-14"
          />
          <Reveal className="mb-10 shrink-0 md:mb-16">
            <Link
              href="/certifications"
              className="group inline-flex h-12 items-center gap-2 rounded-full border border-line-strong px-6 text-[0.9375rem] font-medium hover:bg-fg/[0.04] active:scale-95"
            >
              All certifications
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                →
              </span>
            </Link>
          </Reveal>
        </div>
      </div>
      <CertificationsRail count={certifications.length} label="Certifications">
        {certifications.map((c, i) => (
          <Reveal key={c.slug} className="cert-slide" delay={i * 0.08}>
            <CertificateCard cert={c} index={i} sizes="(min-width: 640px) 34rem, 86vw" />
          </Reveal>
        ))}
      </CertificationsRail>
    </section>
  );
}
