import "server-only";
import { readFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { ImageResponse } from "next/og";

// Declared as build assets so the bundler ships them with the function (as in
// lib/wedding/og-fonts.ts, kept separate so neither feature imports the other).
const BOLD = new URL("./og-fonts/Archivo-SemiExpandedBold.ttf", import.meta.url);
const MEDIUM = new URL("./og-fonts/Archivo-Medium.ttf", import.meta.url);

function readAsset(asset: URL): Promise<Buffer> {
  const folder = process.env.NODE_ENV === "development" ? ".next/server/static/media" : ".next/server/chunks/static/media";
  return readFile(join(process.cwd(), folder, basename(asset.pathname)));
}

async function fonts() {
  try {
    const [bold, medium] = await Promise.all([readAsset(BOLD), readAsset(MEDIUM)]);
    return [
      { name: "Archivo", data: bold, weight: 700 as const },
      { name: "Archivo", data: medium, weight: 500 as const },
    ];
  } catch (err) {
    // A share image in the default font beats no share image.
    console.error("og fonts unavailable", err);
    return undefined;
  }
}

export const ogSize = { width: 1200, height: 630 };

const ink = "#0d1433";
const stack = [
  { bg: "#ffc94d", rotate: -14, left: 700, top: 95 },
  { bg: "#ff7d69", rotate: -7, left: 735, top: 165 },
  { bg: "#1f5a41", rotate: 0, left: 765, top: 240 },
];

/** Share image: the page's title beside the site's stack of cards. */
export async function ogImage({ title, footer, figure, accent = "#2340f0", onAccent = "#ffffff" }: {
  title: string;
  footer: string;
  /** Printed on the front card. */
  figure?: string;
  accent?: string;
  onAccent?: string;
}) {
  const card = { position: "absolute" as const, display: "flex", width: 440, height: 278, borderRadius: 24 };
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#edf0f6", color: ink, fontFamily: "Archivo", fontWeight: 500 }}>
        {stack.map((c) => ({ ...c, bg: c.bg === accent ? "#aebbff" : c.bg })).map((c) => (
          <div key={c.bg} style={{ ...card, background: c.bg, left: c.left, top: c.top, transform: `rotate(${c.rotate}deg)` }} />
        ))}
        <div style={{ ...card, flexDirection: "column", justifyContent: "space-between", padding: 34, background: accent, color: onAccent, left: 790, top: 320, transform: "rotate(7deg)" }}>
          <svg width="62" height="45" viewBox="0 0 44 32" fill="none" stroke={onAccent} strokeWidth="1.8">
            <rect x="1" y="1" width="42" height="30" rx="6" />
            <path d="M1 11h13v10H1M43 11H30v10h13M14 1v30M30 1v30" />
          </svg>
          <div style={{ display: "flex", fontSize: figure ? 66 : 34, fontWeight: 700, letterSpacing: -2 }}>{figure ?? "Harsh Goyal"}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 700, height: "100%", padding: "64px 0 60px 64px" }}>
          <div style={{ display: "flex", fontSize: 30, fontWeight: 700 }}>Harsh Goyal</div>
          <div style={{ display: "flex", fontSize: title.length > 40 ? 58 : 72, fontWeight: 700, lineHeight: 1.04, letterSpacing: -2.5, maxWidth: 620 }}>{title}</div>
          <div style={{ display: "flex", fontSize: 27, lineHeight: 1.35, color: "#47506f", maxWidth: 580 }}>{footer}</div>
        </div>
      </div>
    ),
    { ...ogSize, fonts: await fonts() }
  );
}
