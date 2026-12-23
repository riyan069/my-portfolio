import { ImageResponse } from "next/og";
import { person, projects } from "@/content/site";
import { getProject } from "@/lib/work";
import { loadGoogleFont } from "@/lib/og-font";

export const alt = "Case study";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

/** Social card per case study, rendered once at build time. */
export default async function WorkOgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProject(slug);
  const serif = await loadGoogleFont("Instrument Serif", "");
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "60px 64px",
        color: "#ece8e1",
        background: "radial-gradient(70% 90% at 85% 40%, #3a1f14 0%, #0c0d0f 60%)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 24, color: "#a8a39b" }}>
        <div style={{ width: 36, height: 2, background: "#ff7a2f" }} />
        {`GET /work/${slug}`}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ display: "flex", fontFamily: "Serif", fontSize: 118, lineHeight: 0.95, letterSpacing: -2 }}>
          {p?.name ?? person.name}
        </div>
        <div style={{ display: "flex", fontSize: 32, color: "#a8a39b", maxWidth: 900 }}>{p?.tagline ?? ""}</div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24 }}>
        <div style={{ display: "flex" }}>{person.name}</div>
        <div style={{ display: "flex", color: "#ff7a2f" }}>{p?.stack.slice(0, 4).join(" · ") ?? ""}</div>
      </div>
    </div>,
    { ...size, fonts: serif ? [{ name: "Serif", data: serif, style: "normal", weight: 400 }] : undefined },
  );
}
