"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/**
 * The requested path on the (statically prerendered) 404 page. The server
 * can't know it, so it renders a neutral placeholder and the browser fills in
 * the real path after hydration — no text mismatch.
 */
export function MissingPath() {
  const path = useSyncExternalStore(
    noop,
    () => window.location.pathname,
    () => "",
  );
  return <span className="break-all">{path || "/…"}</span>;
}
