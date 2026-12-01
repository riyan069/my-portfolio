import { ImageResponse } from "next/og";
import { person, stackLayers } from "@/content/site";
import { loadGoogleFont } from "@/lib/og-font";

export const alt = `${person.name} — ${person.title}, ${person.subtitle}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const BG = "#0c0d0f";
const FG = "#ece8e1";
const MUTED = "#8c877f";
const LINE = "rgba(236,232,225,0.14)";
const ACCENT = "#ff7a2f";

export default async function OpengraphImage() {
  const title = "G.M. Shahariyar";
  const italic = "Riyan.";
  const [serif, serifItalic] = await Promise.all([
    loadGoogleFont("Instrument Serif", title),
    loadGoogleFont("Instrument Serif", italic, true),
  ]);
  const fonts = [
    serif && { name: "Serif", data: serif, style: "normal" as const, weight: 400 as const },
    serifItalic && { name: "Serif", data: serifItalic, style: "italic" as const, weight: 400 as const },
  ].filter(Boolean) as { name: string; data: ArrayBuffer; style: "normal" | "italic"; weight: 400 }[];

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: BG,
        color: FG,
        padding: "64px 72px",
        backgroundImage: `linear-gradient(${LINE} 1px, transparent 1px), linear-gradient(90deg, ${LINE} 1px, transparent 1px)`,
        backgroundSize: "48px 48px",
        backgroundPosition: "-1px -1px",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          flex: 1,
          background: "transparent",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 22, color: MUTED }}>
          <div style={{ width: 36, height: 2, background: ACCENT }} />
          GET /riyan · Dhaka, Bangladesh
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontFamily: "Serif", lineHeight: 0.92 }}>
          <div style={{ fontSize: 112, letterSpacing: -2 }}>{title}</div>
          <div style={{ display: "flex", fontSize: 112, fontStyle: "italic" }}>
            Riyan<span style={{ color: ACCENT, fontStyle: "normal" }}>.</span>
          </div>
        </div>
        <div style={{ fontSize: 26, color: FG, display: "flex" }}>
          {person.title} — {person.subtitle}
        </div>
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          width: 300,
          gap: 18,
          paddingLeft: 40,
          borderLeft: `1px solid ${LINE}`,
        }}
      >
        {stackLayers.map((l, i) => (
          <div
            key={l.name}
            style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 21, color: i === 2 ? FG : MUTED }}
          >
            <div
              style={{
                width: 12,
                height: 12,
                borderRadius: 12,
                background: i <= 2 ? ACCENT : "transparent",
                border: `2px solid ${i <= 2 ? ACCENT : LINE}`,
              }}
            />
            {l.name}
          </div>
        ))}
        <div style={{ display: "flex", fontSize: 19, color: ACCENT, marginTop: 8 }}>← 200 OK</div>
      </div>
    </div>,
    { ...size, fonts: fonts.length ? fonts : undefined },
  );
}
