// Daily data-retention job, triggered by Vercel Cron (vercel.json). Deletes
// transcripts and unanswered questions past each tenant's retention period
// (default 90 days) and stale rate-limit counters. Leads, bookings and
// handoffs are kept as the owner's records.
//
// Vercel sends `Authorization: Bearer $CRON_SECRET`; anything else gets 401,
// and without CRON_SECRET the job refuses to run at all.

import { purgeExpired } from "@/lib/desk/db";
import { isCronAuthorized } from "@/lib/desk/origin";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return Response.json({ error: "CRON_SECRET is not set" }, { status: 503 });
  if (!isCronAuthorized(req.headers.get("authorization"), secret)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const result = await purgeExpired();
    console.log("desk retention:", JSON.stringify(result));
    return Response.json({ ok: true, ...result });
  } catch (err) {
    console.error("desk retention failed", err);
    return Response.json({ ok: false, error: "Retention job failed" }, { status: 500 });
  }
}
