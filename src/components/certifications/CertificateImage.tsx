import { certAssets } from "@/lib/certifications";
import { cn } from "@/lib/cn";

/**
 * The certificate as a sheet of paper on a stage: pre-optimized WebP (800/1600w),
 * intrinsic size (no layout shift), blur placeholder underneath, soft paper shadow.
 */
export function CertificateImage({
  slug,
  alt,
  sizes,
  priority = false,
  className,
}: {
  slug: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const a = certAssets(slug);
  return (
    <div
      className={cn("cert-sheet relative overflow-hidden rounded-[6px] bg-[#f4f1ea]", className)}
      style={{
        aspectRatio: `${a.width} / ${a.height}`,
        backgroundImage: a.blurDataURL ? `url("${a.blurDataURL}")` : undefined,
        backgroundSize: "cover",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- pre-optimized at build time (no runtime optimizer on Workers) */}
      <img
        src={a.img1600}
        srcSet={`${a.img800} 800w, ${a.img1600} 1600w`}
        sizes={sizes}
        width={a.width}
        height={a.height}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        draggable={false}
        className="absolute inset-0 size-full object-cover select-none"
      />
      {/* paper sheen: a slow diagonal light sweep on hover (CSS only) */}
      <span aria-hidden="true" className="cert-sheen pointer-events-none absolute inset-0" />
    </div>
  );
}
