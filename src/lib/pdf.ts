/**
 * Lazily loads pdf.js (only when a viewer is near the viewport or opened) and
 * points it at the self-hosted, version-matched worker in /public/pdfjs.
 */
let loading: Promise<typeof import("pdfjs-dist")> | null = null;

export function loadPdfjs() {
  if (!loading) {
    loading = import("pdfjs-dist").then((pdfjs) => {
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.mjs";
      return pdfjs;
    });
  }
  return loading;
}

export const RESUME_URL = "/resume.pdf";
export const RESUME_FILENAME = "G.M._Shahariyar_Riyan_CV.pdf";
