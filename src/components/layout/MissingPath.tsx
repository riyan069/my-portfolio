"use client";

import { usePathname } from "next/navigation";

export function MissingPath() {
  const path = usePathname();
  return <span className="break-all">{path || "/unknown"}</span>;
}
