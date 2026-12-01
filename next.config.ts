import type { NextConfig } from "next";
import { execSync } from "node:child_process";

// Honest build info for the footer's system-status widget (recorded at build time).
const sha = (() => {
  if (process.env.VERCEL_GIT_COMMIT_SHA) return process.env.VERCEL_GIT_COMMIT_SHA.slice(0, 7);
  try {
    return execSync("git rev-parse --short HEAD").toString().trim();
  } catch {
    return "local";
  }
})();

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // hide the dev-only Next.js indicator ("N" button) — it isn't part of the site
  devIndicators: false,
  env: { NEXT_PUBLIC_BUILD_SHA: sha, NEXT_PUBLIC_BUILD_TIME: new Date().toISOString() },
  async redirects() {
    return [
      { source: "/resume", destination: "/cv", permanent: true },
      { source: "/resume/print", destination: "/cv/print", permanent: true },
      { source: "/resume.pdf", destination: "/cv.pdf", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        // the CV: cached a day, revalidated in the background (ETag) — no re-download per visit
        source: "/cv.pdf",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
      {
        source: "/pdfjs/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
  // Cloudflare Workers can't run sharp (Next's runtime image optimizer). Images are
  // pre-optimized at build time instead (portrait: scripts/process-portrait.mjs,
  // screenshots: WebP), so serve them as-is.
  images: { unoptimized: true },
  partialPrefetching: true,
  turbopack: {
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
