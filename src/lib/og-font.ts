import { cacheLife } from "next/cache";

/**
 * Loads a Google Font subset (TTF) for ImageResponse at build time.
 * Returns null on failure so OG generation never breaks the build.
 */
export async function loadGoogleFont(family: string, text: string, ital = false): Promise<ArrayBuffer | null> {
  "use cache";
  cacheLife("max");
  try {
    const spec = ital ? `${family.replace(/ /g, "+")}:ital@1` : family.replace(/ /g, "+");
    const css = await fetch(
      `https://fonts.googleapis.com/css2?family=${spec}${text ? `&text=${encodeURIComponent(text)}` : ""}`,
      {
        signal: AbortSignal.timeout(8000),
      },
    ).then((r) => r.text());
    const url = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
    if (!url) return null;
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    return res.ok ? res.arrayBuffer() : null;
  } catch {
    return null;
  }
}
