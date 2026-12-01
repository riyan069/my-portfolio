import { connection } from "next/server";
import { cacheLife } from "next/cache";
import { proof } from "@/content/site";

export type StatusPayload = {
  /** 2xx/3xx only. A 4xx (e.g. a bot challenge) is "responding", not "operational". */
  up: boolean;
  /** Any HTTP response below 500. */
  reachable: boolean;
  status: number;
  ms: number | null;
  checkedAt: string;
};

/** Real reachability check of the live product, cached for 60s server-side. */
async function checkStatus(): Promise<StatusPayload> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 300 });
  const started = performance.now();
  try {
    const res = await fetch(proof.url, {
      method: "GET",
      redirect: "follow",
      signal: AbortSignal.timeout(6000),
      headers: { "user-agent": "portfolio-status-check/1.0" },
    });
    // Drain nothing; we only need the status line.
    res.body?.cancel().catch(() => {});
    return {
      up: res.status >= 200 && res.status < 400,
      reachable: res.status > 0 && res.status < 500,
      status: res.status,
      ms: Math.round(performance.now() - started),
      checkedAt: new Date().toISOString(),
    };
  } catch {
    return { up: false, reachable: false, status: 0, ms: null, checkedAt: new Date().toISOString() };
  }
}

export async function GET() {
  await connection();
  const data = await checkStatus();
  return Response.json(data, {
    headers: { "cache-control": "public, s-maxage=60, stale-while-revalidate=120" },
  });
}
