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
        stageClass: "aspect-[1.36/1] max-h-[min(80svh,46rem)] w-full",
        phoneMinScale: 0,
      }}
    />
  );
}
