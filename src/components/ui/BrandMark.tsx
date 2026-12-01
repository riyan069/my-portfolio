import { cn } from "@/lib/cn";

/**
 * Brand mark: the face-crop avatar in a circle with a thin accent ring, plus
 * the wordmark. Hover (mouse) / press (touch) animates the ring and scales the
 * avatar. Plain <img>: a 2 KB pre-sized WebP needs no optimizer round-trip.
 */
export function BrandMark({
  size = 32,
  className,
  wordmark = true,
}: {
  size?: number;
  className?: string;
  wordmark?: boolean;
}) {
  return (
    <span className={cn("brand group/brand inline-flex items-center gap-2.5", className)}>
      <span className="brand-avatar relative inline-block shrink-0 rounded-full" style={{ width: size, height: size }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/avatar.webp"
          alt=""
          width={size}
          height={size}
          className="brand-img size-full rounded-full object-cover"
        />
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
