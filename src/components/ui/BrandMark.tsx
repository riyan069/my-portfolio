import { cn } from "@/lib/cn";

/**
 * Brand mark: the FULL photo (uncropped, letterboxed on the studio backdrop)
 * in a small 4:5 rounded badge with a thin accent ring, plus the wordmark.
 * Hover (mouse) / press (touch) / focus animates the ring and scales the photo.
 * `size` is the badge width; height follows the 4:5 ratio.
 */
export function BrandMark({
  size = 28,
  className,
  wordmark = true,
}: {
  size?: number;
  className?: string;
  wordmark?: boolean;
}) {
  const h = Math.round(size * 1.25);
  return (
    <span className={cn("brand group/brand inline-flex items-center gap-2.5", className)}>
      <span
        className="brand-avatar relative inline-block shrink-0 overflow-visible rounded-[28%]"
        style={{ width: size, height: h }}
      >
        <span className="block size-full overflow-hidden rounded-[inherit]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/badge.webp" alt="" width={size} height={h} className="brand-img size-full object-cover" />
        </span>
        <span aria-hidden="true" className="brand-ring" />
      </span>
      {wordmark && (
        <span className="font-mono text-sm tracking-tight">
          gm<span className="text-subtle">.</span>riyan
        </span>
      )}
    </span>
  );
}
