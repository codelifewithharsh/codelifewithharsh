// The family dashboard's data and every change that can be made to it. Pure and
// shared: the server checks changes with it, the browser applies them instantly,
// and the public demo runs on it alone.

import { z } from "zod";
import { toCsv, type CsvCell } from "./csv";
import { DEFAULT_INVITE_TEMPLATE, DEFAULT_REMINDER_TEMPLATE, MAX_PAX_LIMIT } from "./config";
import { deadlineSentence, utcToWallClock } from "./dates";
import { isLibraryTrack } from "./music";
import { guestStatus } from "./status";
import type { GuestStatus, Rsvp, Side, WeddingStatus } from "./types";
import { renderTemplate } from "./whatsapp";

export type DashGuest = {
  id: string;
  token: string;
  name: string;
  phone: string | null;
  side: Side;
  group: string | null;
  maxPax: number;
  sentAt: string | null;
  remindedAt: string | null;
  firstOpenedAt: string | null;
  lastOpenedAt: string | null;
  openCount: number;
  respondedAt: string | null;
  message: string | null;
  /** By function id: only the functions this family is invited to. */
  answers: Record<string, { rsvp: Rsvp; pax: number }>;
};

export type DashEvent = { id: string; name: string; startsAt: string; isMain: boolean };

export type Dashboard = {
  bride: string;
  groom: string;
  hostedBy: string | null;
  timezone: string;
  country: string;
  deadline: string | null;
  inviteTemplate: string | null;
  reminderTemplate: string | null;
  musicUrl: string | null;
  status: WeddingStatus;
  events: DashEvent[];
  guests: DashGuest[];
};

// ── Changes ──────────────────────────────────────────────

const template = z
  .string()
  .trim()
  .max(2000, "That message is too long.")
  .refine((v) => !v || v.includes("{link}"), "Your message must include {link}, which becomes each family's own invitation.")
  .transform((v) => v || null);

export const guestInput = z.object({
  name: z.string().trim().min(1, "Please enter a name.").max(120, "That name is too long."),
  /** E.164 */
  phone: z.string().regex(/^\+\d{6,15}$/, "That phone number isn't valid.").nullable(),
  side: z.enum(["bride", "groom", "both"]),
  group: z.string().trim().max(80, "That group name is too long.").nullable(),
  maxPax: z.number().int().min(1, "Allow at least 1 guest.").max(MAX_PAX_LIMIT, `The most you can allow is ${MAX_PAX_LIMIT}.`),
  eventIds: z.array(z.string().min(1).max(64)).min(1, "Choose at least one function.").max(30),
});

const id = z.string().min(1).max(64);

export const changeSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("sent"), id, sent: z.boolean() }),
  z.object({ type: z.literal("reminded"), id }),
  z.object({ type: z.literal("add"), guests: z.array(guestInput).min(1).max(1000, "Please add up to 1,000 families at a time.") }),
  z.object({ type: z.literal("edit"), id, guest: guestInput }),
  z.object({ type: z.literal("delete"), id }),
  z.object({ type: z.literal("reply"), id, answers: z.record(z.string(), z.object({ rsvp: z.enum(["pending", "yes", "no"]), pax: z.number().int().min(0).max(MAX_PAX_LIMIT) })), message: z.string().trim().max(1000).optional() }),
  z.object({ type: z.literal("messages"), invite: template, reminder: template }),
  z.object({ type: z.literal("music"), url: z.string().refine(isLibraryTrack, "Choose one of the tracks.").nullable() }),
]);

export type Change = z.output<typeof changeSchema>;
export type GuestInput = z.output<typeof guestInput>;

/** Keeps existing answers for functions the family is still invited to. */
export function answersFor(eventIds: string[], maxPax: number, current: DashGuest["answers"] = {}): DashGuest["answers"] {
  return Object.fromEntries(
    eventIds.map((e) => {
      const a = current[e] ?? { rsvp: "pending", pax: 0 };
      return [e, { ...a, pax: Math.min(a.pax, maxPax) }];
    })
  );
}

const fields = ({ name, phone, side, group, maxPax }: GuestInput) => ({ name, phone, side, group, maxPax });

export function applyChange(data: Dashboard, change: Change, now = new Date().toISOString(), newId: () => string = () => crypto.randomUUID()): Dashboard {
  const edit = (guestId: string, update: (g: DashGuest) => Partial<DashGuest>) => ({ ...data, guests: data.guests.map((g) => (g.id === guestId ? { ...g, ...update(g) } : g)) });
  switch (change.type) {
    case "sent":
      return edit(change.id, () => ({ sentAt: change.sent ? now : null }));
    case "reminded":
      return edit(change.id, () => ({ remindedAt: now }));
    case "add": {
      const added = change.guests.map((g): DashGuest => {
        const guestId = newId();
        return { id: guestId, token: guestId, ...fields(g), sentAt: null, remindedAt: null, firstOpenedAt: null, lastOpenedAt: null, openCount: 0, respondedAt: null, message: null, answers: answersFor(g.eventIds, g.maxPax) };
      });
      return { ...data, guests: [...added, ...data.guests] };
    }
    case "edit":
      return edit(change.id, (g) => ({ ...fields(change.guest), answers: answersFor(change.guest.eventIds, change.guest.maxPax, g.answers) }));
    case "delete":
      return { ...data, guests: data.guests.filter((g) => g.id !== change.id) };
    case "reply":
      return edit(change.id, (g) => {
        const answers = Object.fromEntries(Object.entries(g.answers).map(([e, a]) => [e, change.answers[e] ?? a]));
        const answered = Object.values(answers).some((a) => a.rsvp !== "pending");
        return { answers, respondedAt: answered ? now : null, message: change.message === undefined ? g.message : change.message || null };
      });
    case "messages":
      return { ...data, inviteTemplate: change.invite, reminderTemplate: change.reminder };
    case "music":
      return { ...data, musicUrl: change.url };
  }
}

// ── Views ────────────────────────────────────────────────

export const statusOf = (g: DashGuest): GuestStatus => guestStatus({ responded_at: g.respondedAt, first_opened_at: g.firstOpenedAt, sent_at: g.sentAt });

export const STATUS_LABEL: Record<GuestStatus, string> = { not_sent: "Not sent", sent: "Sent", opened: "Opened", replied: "Replied" };

export function messageFor(data: Dashboard, guest: Pick<DashGuest, "name">, link: string, kind: "invite" | "reminder", override?: string): string {
  const saved = kind === "invite" ? data.inviteTemplate || DEFAULT_INVITE_TEMPLATE : data.reminderTemplate || DEFAULT_REMINDER_TEMPLATE;
  return renderTemplate(override || saved, {
    guest: guest.name,
    bride: data.bride,
    groom: data.groom,
    hosted_by: data.hostedBy || "our families",
    link,
    deadline: deadlineSentence(data.deadline, data.timezone),
  });
}

export function headcounts(data: Dashboard) {
  return data.events.map((event) => {
    const count = { event, families: 0, people: 0, yes: 0, no: 0, pending: 0, possible: 0 };
    for (const g of data.guests) {
      const a = g.answers[event.id];
      if (!a) continue;
      count.families += 1;
      count.possible += g.maxPax;
      if (a.rsvp === "yes") {
        count.yes += 1;
        count.people += a.pax;
      } else count[a.rsvp] += 1;
    }
    return count;
  });
}

export function guestListCsv(data: Dashboard): string {
  const when = (iso: string | null) => (iso ? utcToWallClock(iso, data.timezone).replace("T", " ") : "");
  const counts = headcounts(data);
  const rows: CsvCell[][] = [
    ["Name", "Side", "Group", "Phone", "Max guests", "Status", "Sent", "First opened", "Replied", ...data.events.flatMap((e) => [`${e.name} reply`, `${e.name} people`]), "Note"],
    ...data.guests.map((g) => [
      g.name,
      { bride: "Bride", groom: "Groom", both: "Both" }[g.side],
      g.group,
      g.phone,
      g.maxPax,
      STATUS_LABEL[statusOf(g)],
      when(g.sentAt),
      when(g.firstOpenedAt),
      when(g.respondedAt),
      ...data.events.flatMap((e) => {
        const a = g.answers[e.id];
        return a ? [{ yes: "Yes", no: "No", pending: "Waiting" }[a.rsvp], a.rsvp === "yes" ? a.pax : 0] : ["Not invited", ""];
      }),
      g.message,
    ]),
    [],
    ["Totals", "People coming", "Families coming", "Families not coming", "Families yet to reply", "Most possible"],
    ...counts.map((c) => [c.event.name, c.people, c.yes, c.no, c.pending, c.possible]),
  ];
  return toCsv(rows);
}
