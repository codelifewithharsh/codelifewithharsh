import "server-only";
import { z } from "zod";
import { weddingDb } from "./db";
import type { Wedding, WeddingEvent, WeddingLead, WeddingMedia } from "./types";

export type WeddingSummary = Wedding & { mainDate: string | null; families: number; replied: number };

const isUuid = (v: string) => z.uuid().safeParse(v).success;

export async function listWeddings(): Promise<WeddingSummary[]> {
  const db = weddingDb();
  const { data, error } = await db
    .from("wed_weddings")
    .select("*, wed_events(starts_at, is_main)")
    .order("created_at", { ascending: false })
    .returns<(Wedding & { wed_events: Pick<WeddingEvent, "starts_at" | "is_main">[] })[]>();
  if (error) throw new Error(`Weddings lookup failed: ${error.message}`);

  return Promise.all(
    data.map(async ({ wed_events, ...wedding }) => {
      const guests = () => db.from("wed_guests").select("id", { count: "exact", head: true }).eq("wedding_id", wedding.id);
      const [all, replied] = await Promise.all([guests(), guests().not("responded_at", "is", null)]);
      const dates = wed_events.sort((a, b) => a.starts_at.localeCompare(b.starts_at));
      return { ...wedding, mainDate: (dates.find((e) => e.is_main) ?? dates[0])?.starts_at ?? null, families: all.count ?? 0, replied: replied.count ?? 0 };
    })
  );
}

export type WeddingDetails = { wedding: Wedding; events: WeddingEvent[]; media: WeddingMedia[]; families: number };

export async function getWeddingDetails(id: string): Promise<WeddingDetails | null> {
  if (!isUuid(id)) return null;
  const db = weddingDb();
  const [row, guests] = await Promise.all([
    db.from("wed_weddings").select("*, wed_events(*), wed_media(*)").eq("id", id).maybeSingle<Wedding & { wed_events: WeddingEvent[]; wed_media: WeddingMedia[] }>(),
    db.from("wed_guests").select("id", { count: "exact", head: true }).eq("wedding_id", id),
  ]);
  if (row.error) throw new Error(`Wedding lookup failed: ${row.error.message}`);
  if (!row.data) return null;
  const { wed_events, wed_media, ...wedding } = row.data;
  return {
    wedding,
    events: wed_events.sort((a, b) => a.starts_at.localeCompare(b.starts_at)),
    media: wed_media.sort((a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at)),
    families: guests.count ?? 0,
  };
}

export async function listLeads(): Promise<WeddingLead[]> {
  const { data, error } = await weddingDb().from("wed_leads").select("*").order("created_at", { ascending: false }).limit(500).returns<WeddingLead[]>();
  if (error) throw new Error(`Enquiries lookup failed: ${error.message}`);
  return data;
}
