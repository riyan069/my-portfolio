#!/usr/bin/env node
// Self-host the pdf.js worker (version-matched with the installed pdfjs-dist).
import fs from "node:fs/promises";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const src = path.join(root, "node_modules/pdfjs-dist/build/pdf.worker.min.mjs");
const dir = path.join(root, "public/pdfjs");
await fs.mkdir(dir, { recursive: true });
await fs.copyFile(src, path.join(dir, "pdf.worker.min.mjs"));
console.log("✓ pdf.js worker → public/pdfjs/pdf.worker.min.mjs");
