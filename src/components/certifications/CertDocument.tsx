"use client";

import { LazyResumeViewer } from "@/components/resume/LazyResumeViewer";

/** The certificate PDF in the shared pdf.js document box (landscape stage, fits fully on phones). */
export function CertDocument({
  src,
  filename,
  label,
  eager,
}: {
  src: string;
  filename: string;
  label: string;
  eager?: boolean;
}) {
  return (
    <LazyResumeViewer
      variant="inline"
      eager={eager}
      document={{
        src,
        filename,
        label,
        aspect: "1.414/1",
        stageClass: "h-[min(62svh,40rem)] sm:h-[min(72svh,46rem)]",
        phoneMinScale: 0,
      }}
    />
  );
}
