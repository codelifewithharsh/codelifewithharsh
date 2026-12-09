// Open tracking. Called by the invite page's own JavaScript, so WhatsApp's
// link-preview crawler (which runs none) never marks an invite as opened.

import { NextResponse, type NextRequest } from "next/server";
import { isAdmin } from "@/lib/wedding/admin-auth";
import { weddingDb } from "@/lib/wedding/db";
import { getInvite } from "@/lib/wedding/queries";

// Not "WhatsApp": its in-app browser, used by real guests, can contain that.
const BOTS = /bot|crawler|spider|facebookexternalhit|Slackbot|Discordbot|TelegramBot|Twitterbot/i;

export async function POST(req: NextRequest) {
  const done = new NextResponse(null, { status: 204 });
  if (BOTS.test(req.headers.get("user-agent") ?? "")) return done;
  try {
    const body: unknown = await req.json();
    const token = (body as { token?: unknown } | null)?.token;
    const invite = typeof token === "string" ? await getInvite(token) : null;
    if (!invite || invite.wedding.is_demo || invite.wedding.status !== "live" || (await isAdmin())) return done;
    const { error } = await weddingDb().rpc("wed_track_open", { p_token: invite.guest.invite_token });
    if (error) console.error("Open tracking failed:", error.message);
  } catch (err) {
    console.error("Open tracking failed:", err instanceof Error ? err.message : "unknown error");
  }
  return done;
}
