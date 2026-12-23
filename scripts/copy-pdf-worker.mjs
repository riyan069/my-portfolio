#!/usr/bin/env node
// Self-host the pdf.js worker (version-matched with the installed pdfjs-dist).
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = path.join(root, "node_modules/pdfjs-dist/build/pdf.worker.min.mjs");
const dir = path.join(root, "public/pdfjs");
await fs.mkdir(dir, { recursive: true });
await fs.copyFile(src, path.join(dir, "pdf.worker.min.mjs"));
console.log("✓ pdf.js worker → public/pdfjs/pdf.worker.min.mjs");
