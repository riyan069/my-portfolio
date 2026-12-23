import { availability, person, profileCard } from "@/content/site";
import { portrait } from "@/content/portrait";
import { TiltCard } from "@/components/interaction/TiltCard";
import { Contours } from "./Contours";
import { GyroParallax } from "./GyroParallax";

/**
 * The response to the hero's request: a "200 OK · profile" card.
 * The photo is never blurred or filtered over the face — only a gentle warm
 * grade (baked by scripts/process-portrait.mjs) and a soft fade at the bottom.
 * Desktop: cursor parallax + 3D tilt + glare. Touch: tilt follows the finger,
 * optional gyroscope. Load: a soft scan-line wipe (skipped for reduced motion).
 */
const SIZES = "(min-width: 640px) 26rem, 92vw";

export function PortraitCard() {
  return (
    <GyroParallax>
      <TiltCard className="rounded-[28px]" max={5}>
        <figure className="portrait-card relative overflow-hidden rounded-[28px] border border-line-strong bg-surface">
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 font-mono text-[0.72rem] sm:px-5">
            <span className="flex items-center gap-2">
              <span className="relative flex size-2">
                <span className="absolute inset-0 rounded-full bg-accent" />
                <span className="settled-ping absolute -inset-1 rounded-full bg-accent/40 motion-reduce:hidden" />
              </span>
              <span className="text-fg">← {profileCard.status}</span>
              <span className="text-subtle">· {profileCard.type}</span>
            </span>
            <span className="text-subtle">application/json</span>
          </div>

          <div className="portrait-stage relative aspect-[4/4.4] overflow-hidden">
            <Contours className="portrait-contours absolute inset-[-6%] h-[112%] w-[112%] text-[#f3d9c4]" />
            {portrait.available ? (
              <>
                {/* preload the LCP image (React hoists this into <head>) */}
                <link
                  rel="preload"
                  as="image"
                  type="image/avif"
                  imageSrcSet={portrait.avif}
                  imageSizes={SIZES}
                  fetchPriority="high"
                />
                {/* pre-encoded AVIF/WebP (4:4:4, high alpha quality): no optimizer re-encode smearing the hair edge */}
                <picture>
                  <source type="image/avif" srcSet={portrait.avif} sizes={SIZES} />
                  <source type="image/webp" srcSet={portrait.webp} sizes={SIZES} />
                  <img
                    src={portrait.src}
                    alt={profileCard.alt}
                    width={portrait.width}
                    height={portrait.height}
                    fetchPriority="high"
                    decoding="async"
                    className="portrait-img absolute inset-x-0 bottom-0 mx-auto h-[96%] w-auto max-w-none object-contain object-bottom"
                  />
                </picture>
              </>
            ) : (
              <div
                className="absolute inset-0 grid place-items-center font-mono text-xs text-subtle"
                role="img"
                aria-label="Portrait placeholder"
              >
                add public/images/riyan.jpg · npm run portrait
              </div>
            )}
            <span aria-hidden="true" className="portrait-scan" />
          </div>

          <figcaption className="border-t border-line px-4 py-4 sm:px-5">
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-display text-[1.65rem] leading-none tracking-tight">{person.name}</p>
            </div>
            <p className="mt-1.5 text-sm leading-snug text-muted">
              {person.title} <span className="text-subtle">—</span> {person.subtitle}
            </p>
            <p className="mt-2 font-mono text-[0.7rem] text-subtle">{profileCard.caption}</p>
            <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Core stack">
              {profileCard.tags.map((t) => (
                <li
                  key={t}
                  className="rounded-full border border-line px-2.5 py-1 font-mono text-[0.68rem] leading-none text-muted"
                >
                  {t}
                </li>
              ))}
            </ul>
            {availability.open && (
              <p className="mt-4 flex items-center gap-2.5 border-t border-line pt-3.5 text-sm text-ok">
                <span aria-hidden="true" className="relative flex size-2">
                  <span className="settled-ping absolute inset-0 rounded-full bg-ok/50" />
                  <span className="relative size-2 rounded-full bg-ok" />
                </span>
                {availability.label}
              </p>
            )}
          </figcaption>
        </figure>
      </TiltCard>
    </GyroParallax>
  );
}
