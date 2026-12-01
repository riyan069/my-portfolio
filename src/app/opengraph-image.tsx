import { ImageResponse } from "next/og";
import { cacheLife } from "next/cache";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { person } from "@/content/site";
import { loadGoogleFont } from "@/lib/og-font";

export const alt = `${person.name} — ${person.title}, ${person.subtitle}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const BG = "#0c0d0f";
const FG = "#ece8e1";
const MUTED = "#8c877f";
const LINE = "rgba(236,232,225,0.14)";
const ACCENT = "#ff7a2f";

/** Build-time assets, cached so the image is prerendered statically. */
async function assets() {
  "use cache";
  cacheLife("max");
  const [serif, serifItalic, photo] = await Promise.all([
    loadGoogleFont("Instrument Serif", ""),
    loadGoogleFont("Instrument Serif", "", true),
    readFile(join(process.cwd(), "src/assets/og-portrait.png")).catch(() => null),
  ]);
  return { serif, serifItalic, photo: photo ? photo.toString("base64") : null };
}

export default async function OpengraphImage() {
  const title = "G.M. Shahariyar";
  const { serif, serifItalic, photo } = await assets();
  const fonts = [
    serif && { name: "Serif", data: serif, style: "normal" as const, weight: 400 as const },
    serifItalic && { name: "Serif", data: serifItalic, style: "italic" as const, weight: 400 as const },
  ].filter(Boolean) as { name: string; data: ArrayBuffer; style: "normal" | "italic"; weight: 400 }[];
  const src = photo ? `data:image/png;base64,${photo}` : null;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: `radial-gradient(70% 90% at 85% 40%, #3a1f14 0%, ${BG} 60%)`,
        color: FG,
        padding: "60px 64px",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 22, color: MUTED }}>
          <div style={{ width: 36, height: 2, background: ACCENT }} />
          GET /riyan · Dhaka, Bangladesh
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontFamily: "Serif", lineHeight: 0.92 }}>
          <div style={{ fontSize: 104, letterSpacing: -2 }}>{title}</div>
          <div style={{ display: "flex", fontSize: 104, fontStyle: "italic" }}>
            Riyan<span style={{ color: ACCENT, fontStyle: "normal" }}>.</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ fontSize: 26, display: "flex" }}>
            {person.title} — {person.subtitle}
          </div>
          <div style={{ fontSize: 20, color: MUTED, display: "flex" }}>Founder of DIU Notes · DIU CSE &apos;28</div>
        </div>
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: 380,
          borderRadius: 28,
          border: `1px solid ${LINE}`,
          overflow: "hidden",
          background: "#15161a",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            padding: "14px 20px",
            fontSize: 17,
            color: MUTED,
            borderBottom: `1px solid ${LINE}`,
          }}
        >
          <span style={{ color: FG }}>← 200 OK · profile</span>
          <span>json</span>
        </div>
        <div
          style={{
            display: "flex",
            flex: 1,
            alignItems: "flex-end",
            justifyContent: "center",
            background: "radial-gradient(70% 60% at 50% 42%, #6a3620 0%, #2a1812 55%, #120e0d 100%)",
          }}
        >
          {src && (
            <img src={src} alt="" width={380} height={449} style={{ objectFit: "cover", objectPosition: "top" }} />
          )}
        </div>
      </div>
    </div>,
    { ...size, fonts: fonts.length ? fonts : undefined },
  );
}
