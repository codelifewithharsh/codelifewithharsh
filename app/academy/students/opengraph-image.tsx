import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "AI Basics Course for Recent Graduates";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "#1d1d1f",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, color: "#2997ff", fontWeight: 600, marginBottom: 28 }}>
          codelifewithharsh · AI Basics for Graduates
        </div>
        <div style={{ display: "flex", fontSize: 58, fontWeight: 600, lineHeight: 1.15, maxWidth: 980 }}>
          You graduated. AI didn&apos;t wait for you to catch up.
        </div>
        <div style={{ display: "flex", fontSize: 30, color: "#9a9a9e", marginTop: 32 }}>
          Live on Zoom · Recording included · ₹499
        </div>
      </div>
    ),
    { ...size }
  );
}
