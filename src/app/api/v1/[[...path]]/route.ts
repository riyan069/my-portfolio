import { resolveApi } from "@/lib/public-api";

/** Public and read-only, so any origin may read it. */
export async function GET(request: Request, { params }: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await params;
  const { status, body } = resolveApi(path, new URL(request.url).searchParams);
  return Response.json(body, {
    status,
    headers: {
      "access-control-allow-origin": "*",
      "cache-control": status === 200 ? "public, max-age=300, s-maxage=3600" : "no-store",
    },
  });
}
