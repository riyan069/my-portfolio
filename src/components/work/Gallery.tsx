"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { Shot } from "@/lib/project-media";
import { cn } from "@/lib/cn";

/** Screenshots: one large frame with thumbnails. The native <dialog> gives a zoomed view with focus handling. */
export function Gallery({ shots, name }: { shots: Shot[]; name: string }) {
  const [active, setActive] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const shot = shots[active];
  if (!shot) return null;
  const alt = `${name}, screenshot ${active + 1} of ${shots.length}`;

  return (
    <div>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        data-cursor="card"
        data-cursor-label="Zoom"
        aria-label={`Enlarge ${alt}`}
        className="frame group block w-full"
      >
        <Image
          key={shot.src}
          src={shot.src}
          alt={alt}
          width={shot.width}
          height={shot.height}
          placeholder="blur"
          blurDataURL={shot.blurDataURL}
          priority
          sizes="(min-width: 1280px) 80rem, 100vw"
          className="gallery-shot h-auto w-full transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.012]"
        />
      </button>
      {shots.length > 1 && (
        <ul className="mt-4 flex gap-3 overflow-x-auto p-1" aria-label="Screenshots">
          {shots.map((s, i) => (
            <li key={s.src} className="shrink-0">
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show screenshot ${i + 1}`}
                aria-current={i === active}
                className={cn(
                  "block w-28 overflow-hidden rounded-lg border transition-[border-color,opacity] duration-300 sm:w-36",
                  i === active ? "border-accent" : "border-line-strong opacity-60 hover:opacity-100",
                )}
              >
                <Image src={s.src} alt="" width={s.width} height={s.height} className="aspect-[16/10] object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <dialog
        ref={dialog}
        aria-label={alt}
        onClick={() => dialog.current?.close()}
        className="gallery-dialog m-auto max-h-[94dvh] max-w-[96vw] overflow-hidden rounded-xl border border-line-strong bg-surface"
      >
        <button type="button" autoFocus aria-label="Close enlarged screenshot" className="block">
          <Image
            src={shot.src}
            alt={alt}
            width={shot.width}
            height={shot.height}
            className="h-auto max-h-[92dvh] w-auto object-contain"
          />
        </button>
      </dialog>
    </div>
  );
}
