import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { cacheLife } from "next/cache";
import { projects } from "@/content/site";

export type Shot = { src: string; width: number; height: number; blurDataURL: string };
export type MediaMap = Record<string, Shot[]>;

const EXT = /\.(png|jpe?g|webp|avif)$/i;

/**
 * Discovers screenshots at build time: /public/images/projects/<slug>/*.{png,jpg,webp,avif}
 * Sorted by filename (name them 01-home.webp, 02-search.webp…); the first is the cover.
 * Each gets intrinsic size + a tiny blur placeholder. Missing folder → [] (illustration fallback).
 */
export async function getProjectMedia(): Promise<MediaMap> {
  "use cache";
  cacheLife("max");
  const root = join(process.cwd(), "public/images/projects");
  const entries = await Promise.all(
    projects.map(async (p) => {
      const dir = join(root, p.slug);
      const files = (await readdir(dir).catch(() => [] as string[])).filter((f) => EXT.test(f)).sort();
      const shots = await Promise.all(
        files.map(async (f): Promise<Shot | null> => {
          try {
            const sharp = (await import("sharp")).default;
            const img = sharp(join(dir, f));
            const meta = await img.metadata();
            const blur = await img.resize(16).webp({ quality: 40 }).toBuffer();
            return {
              src: `/images/projects/${p.slug}/${f}`,
              width: meta.width ?? 1600,
              height: meta.height ?? 1000,
              blurDataURL: `data:image/webp;base64,${blur.toString("base64")}`,
            };
          } catch {
            return null;
          }
        }),
      );
      return [p.slug, shots.filter((s): s is Shot => s !== null)] as const;
    }),
  );
  return Object.fromEntries(entries);
}
