import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { posterSvg } from "@/components/wedding/scenery/poster";
import { WEDDING_PRODUCT } from "@/lib/wedding/config";

export const alt = `${WEDDING_PRODUCT.name}: Indian wedding invitations with live RSVP`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const font = (file: string) => readFile(join(process.cwd(), "components/wedding/og-fonts", file));

export default async function WeddingsPreviewImage() {
  const [script, heading] = await Promise.all([font("GreatVibes-Regular.ttf"), font("CormorantGaramond-SemiBold.ttf")]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#210a2b" }}>
        <img alt="" src={`data:image/svg+xml;base64,${Buffer.from(posterSvg({ couple: true })).toString("base64")}`} width={1200} height={630} style={{ position: "absolute", top: 0, left: 0 }} />
        <div style={{ position: "absolute", right: 60, top: 0, width: 600, height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#fff3dc", fontFamily: "Cormorant", textAlign: "center" }}>
          <div style={{ display: "flex", fontFamily: "Great Vibes", fontSize: 130, color: "#f7dc95", lineHeight: 1.2 }}>{WEDDING_PRODUCT.name}</div>
          <div style={{ display: "flex", fontSize: 52, lineHeight: 1.15 }}>Every family gets their own invitation. You get every answer.</div>
        </div>
        <div style={{ position: "absolute", top: 18, left: 18, right: 18, bottom: 18, display: "flex", border: "2px solid #e9cf86" }} />
      </div>
    ),
    { ...size, fonts: [{ name: "Great Vibes", data: script, weight: 400 }, { name: "Cormorant", data: heading, weight: 600 }] }
  );
}
