"use client";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex h-10 items-center rounded-full bg-accent px-5 text-sm font-medium text-accent-fg hover:brightness-110"
    >
      Print / Save as PDF
    </button>
  );
}
