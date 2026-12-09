// The public demo. Nothing a visitor does is sent to the server: their names
// travel in the demo link, and the dashboard's changes live in their browser.

import { isLibraryTrack, musicPath } from "./music";
import type { Dashboard, DashGuest } from "./dashboard";

/** The visitor's own family on the demo guest list. */
export const YOU = "you";

// ── Names in the link ────────────────────────────────────

export type DemoParams = {
  to?: string;
  bride?: string;
  groom?: string;
  music?: string | null;
  /** Positions of the invited functions in date order, from 1. */
  functions?: number[];
  max?: number;
  id?: string;
};

/** Letters in any script and simple punctuation: a name, never a link or a number. */
export function cleanName(value: unknown, max = 40): string | undefined {
  if (typeof value !== "string") return undefined;
  const name = value.normalize("NFC").replace(/[^\p{L}\p{M}\s&.'’()\-]/gu, "").replace(/\.(?=\S)/g, ". ").replace(/\s+/g, " ").trim();
  return [...name].slice(0, max).join("").trim() || undefined;
}

export function parseDemoParams(query: Record<string, string | string[] | undefined>): DemoParams {
  const functions = typeof query.f === "string" ? [...new Set([...query.f].map(Number).filter((n) => n >= 1 && n <= 9))].sort() : [];
  const max = Number(query.max);
  const music = typeof query.music === "string" ? query.music : undefined;
  return {
    to: cleanName(query.to),
    bride: cleanName(query.bride, 24),
    groom: cleanName(query.groom, 24),
    music: music === "none" ? null : music && isLibraryTrack(musicPath(music)) ? musicPath(music) : undefined,
    functions: functions.length ? functions : undefined,
    max: Number.isInteger(max) && max >= 1 && max <= 50 ? max : undefined,
    id: typeof query.id === "string" && /^[\w-]{1,64}$/.test(query.id) ? query.id : undefined,
  };
}

export function demoInvitePath(p: DemoParams): string {
  const q = new URLSearchParams();
  if (p.to) q.set("to", p.to);
  if (p.bride) q.set("bride", p.bride);
  if (p.groom) q.set("groom", p.groom);
  if (p.music !== undefined) q.set("music", p.music ? p.music.replace(/^.*\/|\.mp3$/g, "") : "none");
  if (p.functions) q.set("f", p.functions.join(""));
  if (p.max) q.set("max", String(p.max));
  if (p.id) q.set("id", p.id);
  const query = q.toString();
  return `/invite/demo${query ? `?${query}` : ""}`;
}

export function demoGuestPath(data: Dashboard, g: DashGuest): string {
  return demoInvitePath({
    to: g.name,
    bride: data.bride,
    groom: data.groom,
    music: data.musicUrl && !isLibraryTrack(data.musicUrl) ? undefined : data.musicUrl,
    functions: data.events.flatMap((e, i) => (g.answers[e.id] ? [i + 1] : [])),
    max: g.maxPax,
    id: g.token,
  });
}

// ── In the visitor's browser ─────────────────────────────
// Tabs and frames on this site hear about each other's writes through the
// browser's "storage" event, which is how a reply on the demo invite shows up
// on the demo dashboard beside it.

export const DEMO_KEYS = { visitor: "wd-demo-visitor", dashboard: "wd-demo-dashboard", activity: "wd-demo-activity" } as const;

export type DemoVisitor = { bride: string; groom: string; family: string; music: string | null };
export type DemoActivity = { id: string; at: string } & ({ type: "opened" } | { type: "reply"; answers: DashGuest["answers"]; message: string });

export function readDemo<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") as T | null;
  } catch {
    return null;
  }
}

export function writeDemo(key: string, value: unknown): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {} // Private windows: the demo still works, it just forgets.
}

export function recordDemoActivity(activity: DemoActivity): void {
  writeDemo(DEMO_KEYS.activity, [...(readDemo<DemoActivity[]>(DEMO_KEYS.activity) ?? []).slice(-50), activity]);
}

/** Puts the visitor's couple and family on the demo guest list. */
export function withVisitor(data: Dashboard, visitor: DemoVisitor, now: string): Dashboard {
  const sample = data.guests.find((g) => g.id === YOU);
  const you: DashGuest = {
    id: YOU,
    token: YOU,
    name: visitor.family,
    phone: null,
    side: "both",
    group: "That's you",
    maxPax: 4,
    sentAt: now,
    remindedAt: null,
    firstOpenedAt: null,
    lastOpenedAt: null,
    openCount: 0,
    respondedAt: null,
    message: null,
    answers: Object.fromEntries(data.events.map((e) => [e.id, { rsvp: "pending" as const, pax: 0 }])),
  };
  return {
    ...data,
    bride: visitor.bride,
    groom: visitor.groom,
    hostedBy: null,
    musicUrl: visitor.music,
    guests: [sample ? { ...sample, name: visitor.family } : you, ...data.guests.filter((g) => g.id !== YOU)],
  };
}

export function applyActivity(data: Dashboard, activity: DemoActivity[]): Dashboard {
  return activity.reduce((current, a) => {
    const guests = current.guests.map((g): DashGuest => {
      if (g.token !== a.id) return g;
      const opened = { ...g, sentAt: g.sentAt ?? a.at, firstOpenedAt: g.firstOpenedAt ?? a.at, lastOpenedAt: a.at };
      if (a.type === "opened") return { ...opened, openCount: g.openCount + 1 };
      const answers = Object.fromEntries(Object.entries(g.answers).map(([e, old]) => [e, a.answers[e] ?? old]));
      return { ...opened, openCount: Math.max(1, g.openCount), respondedAt: a.at, message: a.message || null, answers };
    });
    return { ...current, guests };
  }, data);
}

/** Days to move the demo's dates, so it always looks freshly set up. Whole weeks keep the weekdays. */
export function demoShiftDays(createdAt: string, now = Date.now()): number {
  return Math.max(0, Math.floor((now - new Date(createdAt).getTime()) / (7 * 86_400_000)) * 7);
}

export function shiftIso<T extends string | null>(iso: T, days: number): T {
  return (iso && days ? new Date(new Date(iso).getTime() + days * 86_400_000).toISOString() : iso) as T;
}
