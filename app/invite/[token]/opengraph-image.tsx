// The WhatsApp link preview: a film poster with the couple's names.

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { posterSvg } from "@/components/wedding/scenery/poster";
import { formatLongDate } from "@/lib/wedding/dates";
import { getInvite, mainEvent } from "@/lib/wedding/queries";
import { weddingOrigin } from "@/lib/wedding/site-url";

export const alt = "You're invited";
// Designed at 1200 × 630, drawn at two thirds: WhatsApp skips heavy previews.
export const size = { width: 800, height: 420 };
const px = (n: number) => (n * 2) / 3;
export const contentType = "image/png";
export const dynamic = "force-dynamic";

const font = (file: string) => readFile(join(process.cwd(), "components/wedding/og-fonts", file));

/** Fetched here so a missing photo falls back to the illustration. */
async function photoDataUri(url: string): Promise<string | null> {
  try {
    const res = await fetch(new URL(url, await weddingOrigin()), { signal: AbortSignal.timeout(4000) });
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || !/^image\/(jpeg|png)/.test(type)) return null;
    return `data:${type};base64,${Buffer.from(await res.arrayBuffer()).toString("base64")}`;
  } catch {
    return null;
  }
}

export default async function InvitePreviewImage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const invite = await getInvite(token);
  const live = invite?.wedding.status === "live" ? invite : null;
  const main = live && mainEvent(live.events);
  const photo = live?.hero ? await photoDataUri(live.hero.url_large) : null;
  const names = live ? [live.wedding.bride_name, live.wedding.groom_name] : null;
  const nameSize = names && Math.max(...names.map((n) => n.length)) > 9 ? 92 : 128;
  const [script, heading] = await Promise.all([font("GreatVibes-Regular.ttf"), font("CormorantGaramond-SemiBold.ttf")]);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#210a2b" }}>
        { }
        <img alt="" src={`data:image/svg+xml;base64,${Buffer.from(posterSvg({ couple: !photo })).toString("base64")}`} width={size.width} height={size.height} style={{ position: "absolute", top: 0, left: 0 }} />
        {photo && (
          <div style={{ position: "absolute", left: px(90), top: px(70), width: px(350), height: px(490), display: "flex", overflow: "hidden", borderRadius: `${px(175)}px ${px(175)}px 8px 8px`, border: "4px solid #e9cf86" }}>
            { }
            <img alt="" src={photo} width={px(350)} height={px(490)} style={{ objectFit: "cover", objectPosition: `${live!.hero!.focal_x * 100}% ${live!.hero!.focal_y * 100}%` }} />
          </div>
        )}
        <div style={{ position: "absolute", right: px(40), top: 0, width: px(620), height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#fff3dc", fontFamily: "Cormorant", textAlign: "center" }}>
          <div style={{ display: "flex", fontSize: px(44) }}>You&apos;re invited</div>
          {names && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", fontFamily: "Great Vibes", fontSize: px(nameSize), lineHeight: 1.1, color: "#f7dc95", margin: "7px 0 12px" }}>
              <div style={{ display: "flex" }}>{names[0]}</div>
              <div style={{ display: "flex", fontSize: px(nameSize * 0.5), lineHeight: 0.9 }}>&amp;</div>
              <div style={{ display: "flex" }}>{names[1]}</div>
            </div>
          )}
          {main && <div style={{ display: "flex", fontSize: px(40) }}>{formatLongDate(main.starts_at, live.wedding.timezone)}</div>}
        </div>
        <div style={{ position: "absolute", top: px(18), left: px(18), right: px(18), bottom: px(18), display: "flex", border: "2px solid #e9cf86" }} />
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Great Vibes", data: script, weight: 400 },
        { name: "Cormorant", data: heading, weight: 600 },
      ],
    }
  );
}
