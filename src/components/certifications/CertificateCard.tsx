import Link from "next/link";
import type { Certification } from "@/content/site";
import { TiltCard } from "@/components/interaction/TiltCard";
import { Chip } from "@/components/ui/Chip";
import { CertificateImage } from "./CertificateImage";
import { certPath } from "@/lib/certifications";
import { cn } from "@/lib/cn";

/** One certificate: the sheet on a lit stage, then the facts. The whole card links to its shareable page. */
export function CertificateCard({
  cert,
  index,
  sizes,
  priority,
  className,
}: {
  cert: Certification;
  index: number;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <TiltCard className={cn("h-full rounded-2xl", className)} max={4}>
      <Link
        href={certPath(cert.slug)}
        draggable={false}
        className="card-surface group relative flex h-full flex-col overflow-hidden rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        aria-label={`${cert.title}: view certificate and details`}
      >
        <div className="cert-stage relative p-4 sm:p-6">
          <CertificateImage
            slug={cert.slug}
            alt={`Certificate: ${cert.event}`}
            sizes={sizes}
            priority={priority}
            className="transition-transform duration-700 ease-[var(--ease-out)] group-hover:-translate-y-1.5 group-hover:rotate-[-0.4deg]"
          />
          <span className="absolute top-6 left-6 rounded-full border border-white/15 bg-black/55 px-2.5 py-1 font-mono text-[0.62rem] tracking-wider text-white/85 uppercase sm:top-8 sm:left-8">
            {cert.kind}
          </span>
        </div>

        <div className="flex flex-1 flex-col gap-4 p-6 pt-2 sm:p-7 sm:pt-3">
          <p className="flex items-center justify-between gap-3 font-mono text-[0.7rem] text-subtle">
            <span>
              <span className="text-accent">{String(index + 1).padStart(2, "0")}</span> · {cert.date}
            </span>
            <span className="truncate">DIU CPC</span>
          </p>
          <h3 className="font-display text-[1.75rem] leading-[1.02] tracking-tight text-balance sm:text-[2rem]">
            {cert.title}
          </h3>
          <div className="flex flex-wrap gap-2">
            {cert.result && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent-soft px-2.5 py-1 font-mono text-[0.7rem] leading-none text-fg">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
                {cert.result.split(" · ")[0]}
              </span>
            )}
            <Chip>{cert.recognition}</Chip>
          </div>
          <p className="line-clamp-3 leading-relaxed text-pretty text-muted">{cert.summary}</p>
          <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4">
            <span className="font-mono text-[0.7rem] text-subtle">{cert.skills.slice(0, 3).join(" · ")}</span>
            <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-fg">
              View
              <span
                aria-hidden="true"
                className="transition-transform duration-300 ease-[var(--ease-out)] group-hover:translate-x-1"
              >
                →
              </span>
            </span>
          </div>
        </div>
      </Link>
    </TiltCard>
  );
}
