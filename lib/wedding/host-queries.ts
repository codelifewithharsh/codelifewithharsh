import "server-only";
import { demoShiftDays, shiftIso } from "./demo";
import { weddingDb } from "./db";
import type { Dashboard, DashGuest } from "./dashboard";
import { isTokenShaped } from "./tokens";
import type { Guest, Rsvp, Wedding, WeddingEvent } from "./types";

type GuestRow = Guest & { wed_guest_events: { event_id: string; rsvp: Rsvp; pax: number }[] };
const PAGE = 500;

async function allGuests(weddingId: string): Promise<GuestRow[]> {
  const rows: GuestRow[] = [];
  for (;;) {
    const { data, error } = await weddingDb()
      .from("wed_guests")
      .select("*, wed_guest_events(event_id, rsvp, pax)")
      .eq("wedding_id", weddingId)
      .order("created_at", { ascending: false })
      .order("id")
      .range(rows.length, rows.length + PAGE - 1)
      .returns<GuestRow[]>();
    if (error) throw new Error(`Guest list failed: ${error.message}`);
    rows.push(...data);
    if (data.length < PAGE) return rows;
  }
}

export async function findHostWedding(hostToken: unknown): Promise<Wedding | null> {
  if (!isTokenShaped(hostToken)) return null;
  const { data, error } = await weddingDb().from("wed_weddings").select("*").eq("host_token", hostToken).maybeSingle<Wedding>();
  if (error) throw new Error(`Dashboard lookup failed: ${error.message}`);
  return data;
}

export async function getDashboard(hostToken: string): Promise<{ data: Dashboard; isDemo: boolean; slug: string } | null> {
  const w = await findHostWedding(hostToken);
  if (!w) return null;
  const [guests, events] = await Promise.all([
    allGuests(w.id),
    weddingDb().from("wed_events").select("*").eq("wedding_id", w.id).order("starts_at").returns<WeddingEvent[]>(),
  ]);
  if (events.error) throw new Error(`Functions failed: ${events.error.message}`);
  const days = w.is_demo ? demoShiftDays(w.created_at) : 0;
  return {
    isDemo: w.is_demo,
    slug: w.slug,
    data: {
      bride: w.bride_name,
      groom: w.groom_name,
      hostedBy: w.hosted_by,
      timezone: w.timezone,
      country: w.default_country,
      deadline: shiftIso(w.rsvp_deadline, days),
      inviteTemplate: w.whatsapp_template,
      reminderTemplate: w.reminder_template,
      musicUrl: w.music_url,
      status: w.status,
      events: events.data.map((e) => ({ id: e.id, name: e.name, startsAt: shiftIso(e.starts_at, days), isMain: e.is_main })),
      guests: guests.map(
        (g): DashGuest => ({
          id: g.id,
          token: g.invite_token,
          name: g.display_name,
          phone: g.phone,
          side: g.side,
          group: g.group_label,
          maxPax: g.max_pax,
          sentAt: shiftIso(g.sent_at, days),
          remindedAt: shiftIso(g.last_reminded_at, days),
          firstOpenedAt: shiftIso(g.first_opened_at, days),
          lastOpenedAt: shiftIso(g.last_opened_at, days),
          openCount: g.open_count,
          respondedAt: shiftIso(g.responded_at, days),
          message: g.rsvp_message,
          answers: Object.fromEntries(g.wed_guest_events.map((a) => [a.event_id, { rsvp: a.rsvp, pax: a.pax }])),
        })
      ),
    },
  };
}
