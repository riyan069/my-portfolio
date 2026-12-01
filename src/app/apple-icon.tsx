import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#0c0d0f",
        position: "relative",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 88,
          top: 34,
          width: 4,
          height: 112,
          background: "rgba(236,232,225,0.28)",
          borderRadius: 4,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 68,
          top: 80,
          width: 44,
          height: 44,
          borderRadius: 44,
          background: "#ff7a2f",
        }}
      />
    </div>,
    size,
  );
}
