import "server-only";
import { cache } from "react";
import { getWeddingDetails } from "./admin-queries";
import { isAdmin } from "./admin-auth";
import { weddingDb } from "./db";
import { demoShiftDays, shiftIso, YOU, type DemoParams } from "./demo";
import { availableDemoPhotos } from "./media";
import { isTokenShaped } from "./tokens";
import type { Guest, Rsvp, Wedding, WeddingEvent, WeddingMedia } from "./types";

export type InvitedEvent = WeddingEvent & { rsvp: Rsvp; pax: number };
export type Invite = {
  guest: Guest;
  wedding: Wedding;
  /** Only the functions this family is invited to, in date order. */
  events: InvitedEvent[];
  hero: WeddingMedia | null;
  gallery: WeddingMedia[];
  /** The admin's sample invite: nothing is saved. */
  isPreview: boolean;
  /** Set on the public demo: who this is on the demo dashboard. */
  demoId?: string;
};

type InviteRow = Guest & {
  wed_weddings: Wedding & { wed_media: WeddingMedia[] };
  wed_guest_events: { rsvp: Rsvp; pax: number; wed_events: WeddingEvent }[];
};

/** /invite/preview-<wedding id>: a sample family invited to everything, for the admin only. */
export const PREVIEW_PREFIX = "preview-";

async function getPreview(weddingId: string): Promise<Invite | null> {
  if (!(await isAdmin())) return null;
  const details = await getWeddingDetails(weddingId);
  if (!details) return null;
  const { wedding, events, media } = details;
  const now = new Date().toISOString();
  return {
    guest: {
      id: "preview",
      wedding_id: wedding.id,
      display_name: "Sharma Ji & Family",
      phone: null,
      side: "both",
      group_label: null,
      max_pax: 4,
      invite_token: `${PREVIEW_PREFIX}${wedding.id}`,
      sent_at: null,
      last_reminded_at: null,
      first_opened_at: null,
      last_opened_at: null,
      open_count: 0,
      responded_at: null,
      rsvp_message: null,
      notes: null,
      created_at: now,
      updated_at: now,
    },
    wedding,
    events: events.map((e) => ({ ...e, rsvp: "pending", pax: 0 })),
    hero: media.find((m) => m.kind === "hero") ?? null,
    gallery: media.filter((m) => m.kind === "gallery"),
    isPreview: true,
  };
}

/** Cached per request, so the page and its metadata share one lookup. */
export const getInvite = cache(async (token: string): Promise<Invite | null> => {
  if (!isTokenShaped(token)) return null;
  if (token.startsWith(PREVIEW_PREFIX)) return getPreview(token.slice(PREVIEW_PREFIX.length));
  const { data, error } = await weddingDb()
    .from("wed_guests")
    .select("*, wed_weddings(*, wed_media(*)), wed_guest_events(rsvp, pax, wed_events(*))")
    .eq("invite_token", token)
    .maybeSingle<InviteRow>();
  if (error) throw new Error(`Invite lookup failed: ${error.message}`);
  if (!data) return null;

  const { wed_weddings, wed_guest_events, ...guest } = data;
  const { wed_media, ...wedding } = wed_weddings;
  const days = wedding.is_demo ? demoShiftDays(wedding.created_at) : 0;
  wedding.rsvp_deadline = shiftIso(wedding.rsvp_deadline, days);
  const sorted = wed_media.sort((a, b) => a.sort_order - b.sort_order);
  const photos = wedding.is_demo ? await availableDemoPhotos(sorted) : sorted;

  return {
    guest,
    wedding,
    events: wed_guest_events
      .map(({ wed_events: e, rsvp, pax }) => ({ ...e, starts_at: shiftIso(e.starts_at, days), ends_at: shiftIso(e.ends_at, days), rsvp, pax }))
      .sort((a, b) => a.starts_at.localeCompare(b.starts_at)),
    hero: photos.find((m) => m.kind === "hero") ?? null,
    gallery: photos.filter((m) => m.kind === "gallery"),
    isPreview: false,
    demoId: wedding.is_demo ? token : undefined,
  };
});

/** The demo invite, with the names, functions and music a visitor chose. */
export async function personaliseDemo(invite: Invite, p: DemoParams): Promise<Invite> {
  if (!invite.wedding.is_demo || !Object.values(p).some((v) => v !== undefined)) return invite;
  const { wedding, guest } = invite;
  const details = await getWeddingDetails(wedding.id);
  const days = demoShiftDays(wedding.created_at);
  const all = (details?.events ?? []).map((e): InvitedEvent => ({ ...e, starts_at: shiftIso(e.starts_at, days), ends_at: shiftIso(e.ends_at, days), rsvp: "pending", pax: 0 }));
  const chosen = p.functions ? all.filter((_, i) => p.functions!.includes(i + 1)) : [];
  const bride = p.bride ?? wedding.bride_name;
  const groom = p.groom ?? wedding.groom_name;
  const renamed = bride !== wedding.bride_name || groom !== wedding.groom_name;
  const story = wedding.story?.split(new RegExp(`(${wedding.bride_name}|${wedding.groom_name})`)).map((part) => (part === wedding.bride_name ? bride : part === wedding.groom_name ? groom : part)).join("") ?? null;
  return {
    ...invite,
    wedding: { ...wedding, bride_name: bride, groom_name: groom, hosted_by: renamed ? null : wedding.hosted_by, story, music_url: p.music === undefined ? wedding.music_url : p.music },
    guest: { ...guest, display_name: p.to ?? guest.display_name, max_pax: p.max ?? guest.max_pax },
    events: chosen.length ? chosen : p.id === YOU ? all : invite.events,
    demoId: p.id ?? invite.demoId,
  };
}

/** The event the countdown and the preview image use. */
export function mainEvent(events: InvitedEvent[]): InvitedEvent | null {
  return events.find((e) => e.is_main) ?? events[0] ?? null;
}
