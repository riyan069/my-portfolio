"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { ViewerDoc } from "./ResumeViewer";

const ResumeViewer = dynamic(() => import("./ResumeViewer"), { ssr: false, loading: () => <ViewerSkeleton /> });

function ViewerSkeleton({ tall, doc }: { tall?: boolean; doc?: ViewerDoc }) {
  const aspect = doc?.aspect ?? "1/1.414";
  const [w, h] = aspect.split("/").map(Number);
  return (
    <div
      aria-hidden="true"
      className={`grid grid-cols-[minmax(0,1fr)] place-items-center overflow-hidden rounded-2xl border border-line-strong bg-[#0e0f12] p-6 ${tall ? "h-full" : (doc?.stageClass ?? "h-[min(88svh,1000px)]")}`}
    >
      <div
        className={`resume-skeleton max-h-full max-w-full rounded-sm ${w < h ? "h-[85%]" : "w-[min(85%,900px)]"}`}
        style={{ aspectRatio: aspect }}
      />
    </div>
  );
}

/** Mounts the pdf.js viewer only when it approaches the viewport (no pdf.js on first load). */
export function LazyResumeViewer({
  variant = "inline",
  eager = false,
  onClose,
  document,
}: {
  variant?: "inline" | "modal" | "page";
  eager?: boolean;
  onClose?: () => void;
  /** Any same-origin PDF; defaults to the CV. */
  document?: ViewerDoc;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(eager);
  useEffect(() => {
    if (near) return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "600px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [near]);
  return (
    <div ref={ref} className={variant === "inline" ? undefined : "h-full"}>
      {near ? (
        <ResumeViewer variant={variant} onClose={onClose} document={document} />
      ) : (
        <ViewerSkeleton tall={variant !== "inline"} doc={document} />
      )}
    </div>
  );
}
