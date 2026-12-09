"use server";

import { z } from "zod";
import { isAdmin } from "../admin-auth";
import { isPastDeadline } from "../dates";
import { weddingDb } from "../db";
import { getInvite } from "../queries";
import { validPax } from "../status";

const schema = z.object({
  token: z.string().max(64),
  answers: z.array(z.object({ eventId: z.uuid(), rsvp: z.enum(["yes", "no"]), pax: z.number().int() })).min(1).max(30),
  message: z.string().trim().max(1000),
});

export type RsvpInput = z.infer<typeof schema>;
export type RsvpResult = { ok: true; demo: boolean } | { ok: false; error: string };

const TRY_AGAIN = "Something went wrong. Please check your answers and try again.";

export async function submitRsvp(input: RsvpInput): Promise<RsvpResult> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: TRY_AGAIN };
  const { token, answers, message } = parsed.data;

  try {
    const invite = await getInvite(token);
    if (!invite) return { ok: false, error: "We couldn't find this invitation." };
    const { guest, wedding, events } = invite;
    if (wedding.status !== "live" && !(wedding.status === "draft" && (await isAdmin()))) {
      return { ok: false, error: "This invitation isn't taking replies right now." };
    }
    if (isPastDeadline(wedding.rsvp_deadline)) return { ok: false, error: "Replies have now closed. Please contact the family directly." };

    // Only functions this family is invited to, each answered once.
    const invited = new Set(events.map((e) => e.id));
    if (new Set(answers.map((a) => a.eventId)).size !== answers.length) return { ok: false, error: TRY_AGAIN };
    const now = new Date().toISOString();
    const rows = [];
    for (const a of answers) {
      const pax = validPax(a.rsvp, a.pax, guest.max_pax);
      if (!invited.has(a.eventId) || pax === null) return { ok: false, error: TRY_AGAIN };
      rows.push({ guest_id: guest.id, event_id: a.eventId, rsvp: a.rsvp, pax, updated_at: now });
    }

    if (wedding.is_demo || invite.isPreview) return { ok: true, demo: true };

    const db = weddingDb();
    const saved = await db.from("wed_guest_events").upsert(rows, { onConflict: "guest_id,event_id" });
    if (saved.error) throw saved.error;
    const updated = await db.from("wed_guests").update({ responded_at: now, rsvp_message: message || null }).eq("id", guest.id);
    if (updated.error) throw updated.error;
    return { ok: true, demo: false };
  } catch (err) {
    console.error("RSVP failed:", err);
    return { ok: false, error: "We couldn't save your reply. Please try again in a moment." };
  }
}
