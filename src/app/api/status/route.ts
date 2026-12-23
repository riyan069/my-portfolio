import { connection } from "next/server";
import { proof } from "@/content/site";

export type StatusPayload = {
  /** 2xx/3xx only. A 4xx (e.g. a bot challenge) is "responding", not "operational". */
  up: boolean;
  /** The edge answered with a bot challenge: the check was stopped there, so the app itself is unverified. */
  challenged: boolean;
  /** Any HTTP response below 500. */
  reachable: boolean;
  status: number;
  ms: number | null;
  checkedAt: string;
};

/** Real reachability check of the live product, cached 60s at the edge via Cache-Control. */
async function checkStatus(): Promise<StatusPayload> {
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
      challenged: res.headers.get("cf-mitigated") === "challenge",
      reachable: res.status > 0 && res.status < 500,
      status: res.status,
      ms: Math.round(performance.now() - started),
      checkedAt: new Date().toISOString(),
    };
  } catch {
    return { up: false, challenged: false, reachable: false, status: 0, ms: null, checkedAt: new Date().toISOString() };
  }
}

export async function GET() {
  await connection();
  const data = await checkStatus();
  return Response.json(data, {
    headers: { "cache-control": "public, s-maxage=60, stale-while-revalidate=120" },
  });
}
