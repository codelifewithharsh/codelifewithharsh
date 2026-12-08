"use server";

import { z } from "zod";
import { UserError, type ActionResult } from "../admin-action";
import { changeSchema, type Change } from "../dashboard";
import { weddingDb } from "../db";
import { findHostWedding } from "../host-queries";
import { validPax } from "../status";
import { newInviteToken } from "../tokens";
import type { Guest, Wedding } from "../types";

/** The host link is the family's key: every id is checked against its wedding. */
export async function changeGuestList(hostToken: string, input: Change): Promise<ActionResult> {
  try {
    const change = changeSchema.parse(input);
    const wedding = await findHostWedding(hostToken);
    if (!wedding) throw new UserError("This dashboard link no longer works. Please ask for a new one.");
    // The public demo changes only in the visitor's browser.
    if (wedding.is_demo) return { ok: true, data: undefined };
    if (wedding.status === "archived") throw new UserError("This wedding is archived, so its guest list can't be changed.");
    await apply(wedding, change);
    return { ok: true, data: undefined };
  } catch (err) {
    if (err instanceof UserError) return { ok: false, error: err.message };
    if (err instanceof z.ZodError) return { ok: false, error: err.issues[0]?.message ?? "Please check what you entered." };
    console.error("Guest list change failed:", err);
    return { ok: false, error: "That didn't save. Please try again." };
  }
}

async function ownGuest(wedding: Wedding, id: string): Promise<Guest> {
  const { data, error } = await weddingDb().from("wed_guests").select("*").eq("id", z.uuid().parse(id)).eq("wedding_id", wedding.id).maybeSingle<Guest>();
  if (error) throw error;
  if (!data) throw new UserError("That family is no longer on the guest list.");
  return data;
}

async function checkEvents(wedding: Wedding, ids: Iterable<string>): Promise<void> {
  const { data, error } = await weddingDb().from("wed_events").select("id").eq("wedding_id", wedding.id).returns<{ id: string }[]>();
  if (error) throw error;
  const own = new Set(data.map((e) => e.id));
  for (const id of ids) if (!own.has(id)) throw new UserError("One of those functions has changed. Please refresh the page.");
}

async function checkPhones(wedding: Wedding, phones: (string | null)[], exceptId?: string): Promise<void> {
  const given = phones.filter((p) => p !== null);
  if (new Set(given).size !== given.length) throw new UserError("The same phone number appears twice.");
  for (let i = 0; i < given.length; i += 200) {
    const { data, error } = await weddingDb().from("wed_guests").select("id, display_name").eq("wedding_id", wedding.id).in("phone", given.slice(i, i + 200)).returns<{ id: string; display_name: string }[]>();
    if (error) throw error;
    const other = data.find((g) => g.id !== exceptId);
    if (other) throw new UserError(`That phone number already belongs to ${other.display_name}.`);
  }
}

async function apply(wedding: Wedding, change: Change): Promise<void> {
  const db = weddingDb();
  const now = new Date().toISOString();
  const must = <T extends { error: unknown }>(result: T) => {
    if (result.error) throw result.error;
    return result;
  };

  switch (change.type) {
    case "sent":
    case "reminded": {
      const guest = await ownGuest(wedding, change.id);
      const values = change.type === "reminded" ? { last_reminded_at: now } : { sent_at: change.sent ? now : null };
      must(await db.from("wed_guests").update(values).eq("id", guest.id));
      return;
    }
    case "add": {
      await checkEvents(wedding, new Set(change.guests.flatMap((g) => g.eventIds)));
      await checkPhones(wedding, change.guests.map((g) => g.phone));
      const rows = change.guests.map((g) => ({ id: crypto.randomUUID(), wedding_id: wedding.id, display_name: g.name, phone: g.phone, side: g.side, group_label: g.group, max_pax: g.maxPax, invite_token: newInviteToken() }));
      const invites = change.guests.flatMap((g, i) => [...new Set(g.eventIds)].map((event_id) => ({ guest_id: rows[i].id, event_id })));
      must(await db.from("wed_guests").insert(rows));
      const linked = await db.from("wed_guest_events").insert(invites);
      if (linked.error) {
        // No half-added families: without functions their invite would be empty.
        for (let i = 0; i < rows.length; i += 200) await db.from("wed_guests").delete().in("id", rows.slice(i, i + 200).map((r) => r.id));
        throw linked.error;
      }
      return;
    }
    case "edit": {
      const guest = await ownGuest(wedding, change.id);
      const { name, phone, side, group, maxPax, eventIds } = change.guest;
      await checkEvents(wedding, eventIds);
      await checkPhones(wedding, [phone], guest.id);
      must(await db.from("wed_guests").update({ display_name: name, phone, side, group_label: group, max_pax: maxPax }).eq("id", guest.id));
      must(await db.from("wed_guest_events").upsert(eventIds.map((event_id) => ({ guest_id: guest.id, event_id })), { onConflict: "guest_id,event_id", ignoreDuplicates: true }));
      must(await db.from("wed_guest_events").delete().eq("guest_id", guest.id).not("event_id", "in", `(${eventIds.join(",")})`));
      must(await db.from("wed_guest_events").update({ pax: maxPax, updated_at: now }).eq("guest_id", guest.id).gt("pax", maxPax));
      return;
    }
    case "delete": {
      const guest = await ownGuest(wedding, change.id);
      must(await db.from("wed_guests").delete().eq("id", guest.id));
      return;
    }
    case "reply": {
      const guest = await ownGuest(wedding, change.id);
      const { data, error } = await db.from("wed_guest_events").select("event_id, rsvp").eq("guest_id", guest.id).returns<{ event_id: string; rsvp: string }[]>();
      if (error) throw error;
      const invited = new Set(data.map((r) => r.event_id));
      const rows = Object.entries(change.answers).map(([event_id, a]) => {
        const pax = validPax(a.rsvp, a.pax, guest.max_pax);
        if (!invited.has(event_id) || pax === null) throw new UserError("Please check the number of guests.");
        return { guest_id: guest.id, event_id, rsvp: a.rsvp, pax, updated_at: now };
      });
      if (!rows.length) return;
      must(await db.from("wed_guest_events").upsert(rows, { onConflict: "guest_id,event_id" }));
      const answered = data.some((r) => (change.answers[r.event_id]?.rsvp ?? r.rsvp) !== "pending");
      must(await db.from("wed_guests").update({ responded_at: answered ? now : null, ...(change.message === undefined ? {} : { rsvp_message: change.message || null }) }).eq("id", guest.id));
      return;
    }
    case "messages":
      must(await db.from("wed_weddings").update({ whatsapp_template: change.invite, reminder_template: change.reminder }).eq("id", wedding.id));
      return;
    case "music":
      must(await db.from("wed_weddings").update({ music_url: change.url }).eq("id", wedding.id));
      return;
  }
}
