"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const ResumeViewer = dynamic(() => import("./ResumeViewer"), { ssr: false, loading: () => <ViewerSkeleton /> });

function ViewerSkeleton({ tall }: { tall?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`grid place-items-center rounded-2xl border border-line-strong bg-[#0e0f12] p-6 ${tall ? "h-full" : "h-[min(88svh,1000px)]"}`}
    >
      <div className="resume-skeleton aspect-[1/1.414] h-[85%] rounded-sm" />
    </div>
  );
}

/** Mounts the pdf.js viewer only when it approaches the viewport (no pdf.js on first load). */
export function LazyResumeViewer({
  variant = "inline",
  eager = false,
  onClose,
}: {
  variant?: "inline" | "modal" | "page";
  eager?: boolean;
  onClose?: () => void;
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
      {near ? <ResumeViewer variant={variant} onClose={onClose} /> : <ViewerSkeleton tall={variant !== "inline"} />}
    </div>
  );
}
