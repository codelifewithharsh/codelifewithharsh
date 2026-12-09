"use server";

import { z } from "zod";
import { adminAction, editableWedding, UserError, type ActionResult } from "../admin-action";
import { eventSchema, weddingSchema } from "../admin-schema";
import { utcToWallClock, wallClockToUtc } from "../dates";
import { weddingDb } from "../db";
import { deleteWeddingFiles } from "../storage";
import { newHostToken } from "../tokens";
import type { WeddingEvent } from "../types";

export type WeddingInput = z.input<typeof weddingSchema>;
export type EventInput = z.input<ReturnType<typeof eventSchema>>;

function check(error: { code?: string; message: string } | null): void {
  if (!error) return;
  if (error.code === "23505") throw new UserError("Another wedding already uses that short name.");
  throw error;
}

/** Returns the new wedding's id. */
export async function createWedding(input: WeddingInput): Promise<ActionResult<string>> {
  return adminAction(async () => {
    const values = weddingSchema.parse(input);
    const { data, error } = await weddingDb()
      .from("wed_weddings")
      .insert({ ...values, host_token: newHostToken() })
      .select("id")
      .single<{ id: string }>();
    check(error);
    return data!.id;
  });
}

export async function updateWedding(id: string, input: WeddingInput): Promise<ActionResult> {
  return adminAction(async () => {
    const before = await editableWedding(id);
    const values = weddingSchema.parse(input);
    const db = weddingDb();
    check((await db.from("wed_weddings").update(values).eq("id", before.id)).error);

    // "7 pm" stays 7 pm when the timezone is corrected.
    if (values.timezone !== before.timezone) {
      const { data, error } = await db.from("wed_events").select("*").eq("wedding_id", before.id).returns<WeddingEvent[]>();
      check(error);
      const move = (iso: string) => wallClockToUtc(utcToWallClock(iso, before.timezone), values.timezone);
      const moved = data!.map((e) => ({ ...e, starts_at: move(e.starts_at), ends_at: e.ends_at && move(e.ends_at) }));
      if (moved.length) check((await db.from("wed_events").upsert(moved)).error);
    }
    return undefined;
  });
}

export async function setWeddingStatus(id: string, status: "draft" | "live" | "archived"): Promise<ActionResult> {
  return adminAction(async () => {
    const wedding = await editableWedding(id);
    const next = z.enum(["draft", "live", "archived"]).parse(status);
    const db = weddingDb();
    if (next === "live") {
      const { count, error } = await db.from("wed_events").select("id", { count: "exact", head: true }).eq("wedding_id", wedding.id);
      check(error);
      if (!count) throw new UserError("Add at least one function before going live.");
    }
    check((await db.from("wed_weddings").update({ status: next }).eq("id", wedding.id)).error);
    return undefined;
  });
}

/** The old link stops working straight away. */
export async function regenerateHostLink(id: string): Promise<ActionResult> {
  return adminAction(async () => {
    const wedding = await editableWedding(id);
    check((await weddingDb().from("wed_weddings").update({ host_token: newHostToken() }).eq("id", wedding.id)).error);
    return undefined;
  });
}

/** `confirmation` must be the wedding's short name. Guests, replies and photos go too. */
export async function deleteWedding(id: string, confirmation: string): Promise<ActionResult> {
  return adminAction(async () => {
    const wedding = await editableWedding(id);
    if (confirmation !== wedding.slug) throw new UserError("The short name doesn't match, so nothing was deleted.");
    await deleteWeddingFiles(wedding.id);
    check((await weddingDb().from("wed_weddings").delete().eq("id", wedding.id)).error);
    return undefined;
  });
}

/** `eventId` null adds a function. */
export async function saveEvent(weddingId: string, eventId: string | null, input: EventInput): Promise<ActionResult> {
  return adminAction(async () => {
    const wedding = await editableWedding(weddingId);
    const values = eventSchema(wedding.timezone).parse(input);
    const db = weddingDb();
    const saved = eventId
      ? await db.from("wed_events").update(values).eq("id", z.uuid().parse(eventId)).eq("wedding_id", wedding.id).select("id")
      : await db.from("wed_events").insert({ ...values, wedding_id: wedding.id }).select("id");
    check(saved.error);
    const id = saved.data?.[0]?.id;
    if (!id) throw new UserError("This function no longer exists.");
    if (values.is_main) check((await db.from("wed_events").update({ is_main: false }).eq("wedding_id", wedding.id).neq("id", id)).error);
    return undefined;
  });
}

export async function deleteEvent(weddingId: string, eventId: string): Promise<ActionResult> {
  return adminAction(async () => {
    const wedding = await editableWedding(weddingId);
    check((await weddingDb().from("wed_events").delete().eq("id", z.uuid().parse(eventId)).eq("wedding_id", wedding.id)).error);
    return undefined;
  });
}
