import { LiveStatus } from "@/components/sections/LiveStatus";

/**
 * Compact, honest system status: the live diunotes.com check (server route,
 * cached 60s) and this site's build — commit + build time. No uptime figures.
 */
export function SystemStatus() {
  const sha = process.env.NEXT_PUBLIC_BUILD_SHA ?? "local";
  const built = process.env.NEXT_PUBLIC_BUILD_TIME;
  const date = built ? new Date(built).toISOString().slice(0, 10) : null;
  return (
    <section
      aria-label="System status"
      className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[0.7rem] text-subtle"
    >
      <span className="tracking-wider uppercase">system status</span>
      <LiveStatus />
      <span>
        site build <span className="text-muted">{sha}</span>
        {date && (
          <>
            {" "}
            · <time dateTime={built}>{date}</time>
          </>
        )}
      </span>
    </section>
  );
}
