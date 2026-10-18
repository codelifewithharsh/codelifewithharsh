// Cal.com API v2 client: free slots, create and cancel bookings.
// Slots are filtered to the tenant's own booking windows (business hours),
// because a Cal.com account's availability can be wider than the business's.

import { deskConfig } from "../config";

const BASE = "https://api.cal.com/v2";
const SLOTS_VERSION = "2024-09-04";
const BOOKINGS_VERSION = "2026-02-25";

/** Days are 0 = Sunday … 6 = Saturday; times are HH:MM in the tenant timezone. */
export type BookingWindow = { days: number[]; start: string; end: string };

export type Slot = { start: string; label: string };

export class CalError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

async function cal<T>(path: string, version: string, init: RequestInit = {}): Promise<T> {
  const key = process.env.CAL_API_KEY;
  if (!key) throw new CalError("CAL_API_KEY is not set", 500);
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${key}`,
      "cal-api-version": version,
      "Content-Type": "application/json",
      ...init.headers,
    },
    signal: init.signal ?? AbortSignal.timeout(10_000),
  });
  const body = (await res.json().catch(() => ({}))) as { status?: string; data?: unknown; error?: { message?: string } };
  if (!res.ok || body.status === "error") {
    throw new CalError(body.error?.message ?? `Cal.com HTTP ${res.status}`, res.status);
  }
  return body.data as T;
}

const TZ = deskConfig.timezone;

/** Local wall-clock parts of an instant in the tenant timezone. */
function localParts(iso: string): { weekday: number; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-AU", {
    timeZone: TZ,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(iso));
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  return { weekday, minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/** True if a slot of `lengthMinutes` starting at `iso` fits inside a window. */
export function inWindows(iso: string, lengthMinutes: number, windows: BookingWindow[] | undefined): boolean {
  if (!windows?.length) return true;
  const { weekday, minutes } = localParts(iso);
  return windows.some((w) => w.days.includes(weekday) && minutes >= toMinutes(w.start) && minutes + lengthMinutes <= toMinutes(w.end));
}

/** Minutes the timezone is ahead of UTC at a given instant (e.g. +660 for AEDT). */
function tzOffsetMinutes(instant: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(instant));
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return Math.round((asUtc - instant) / 60_000);
}

/** UTC instant of local midnight at the start of `ymd` in `timeZone`. */
export function zonedMidnight(ymd: string, timeZone: string): Date {
  const [y, m, d] = ymd.split("-").map(Number);
  const guess = Date.UTC(y, m - 1, d);
  // Two passes handle a DST change between the guess and the real instant.
  let t = guess - tzOffsetMinutes(guess, timeZone) * 60_000;
  t = guess - tzOffsetMinutes(t, timeZone) * 60_000;
  return new Date(t);
}

/**
 * Cal.com reads date-only start/end as UTC days, which drops morning slots
 * east of UTC (9 am Monday in Melbourne is Sunday in UTC). Send exact instants
 * for the local days instead.
 */
export function localDaysToUtcRange(from: string, to: string, timeZone: string): { start: string; end: string } {
  const start = zonedMidnight(from, timeZone);
  const next = new Date(`${to}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + 1);
  const end = new Date(zonedMidnight(next.toISOString().slice(0, 10), timeZone).getTime() - 1);
  return { start: start.toISOString(), end: end.toISOString() };
}

export function formatSlot(iso: string): string {
  return new Intl.DateTimeFormat("en-AU", {
    timeZone: TZ,
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

export async function getSlots(opts: {
  eventTypeId: number;
  from: string; // YYYY-MM-DD, local day in the tenant timezone
  to: string; // YYYY-MM-DD, local day (inclusive)
  lengthMinutes: number;
  windows?: BookingWindow[];
}): Promise<Slot[]> {
  const range = localDaysToUtcRange(opts.from, opts.to, TZ);
  const q = new URLSearchParams({
    eventTypeId: String(opts.eventTypeId),
    start: range.start,
    end: range.end,
    timeZone: TZ,
  });
  const data = await cal<Record<string, { start: string }[]>>(`/slots?${q}`, SLOTS_VERSION);
  return Object.values(data ?? {})
    .flat()
    .map((s) => new Date(s.start).toISOString())
    .filter((iso) => new Date(iso).getTime() > Date.now() && inWindows(iso, opts.lengthMinutes, opts.windows))
    .sort()
    .map((start) => ({ start, label: formatSlot(start) }));
}

export type CalBooking = { id: number; uid: string; start: string; end: string; status: string };

export async function createBooking(opts: {
  eventTypeId: number;
  start: string; // ISO, UTC
  name: string;
  email: string;
  note?: string;
  metadata?: Record<string, string>;
}): Promise<CalBooking> {
  return cal<CalBooking>("/bookings", BOOKINGS_VERSION, {
    method: "POST",
    body: JSON.stringify({
      start: opts.start,
      eventTypeId: opts.eventTypeId,
      attendee: { name: opts.name, email: opts.email, timeZone: TZ, language: "en" },
      ...(opts.note ? { bookingFieldsResponses: { notes: opts.note } } : {}),
      metadata: opts.metadata ?? {},
    }),
  });
}

export async function cancelBooking(uid: string, reason: string): Promise<void> {
  await cal(`/bookings/${encodeURIComponent(uid)}/cancel`, BOOKINGS_VERSION, {
    method: "POST",
    body: JSON.stringify({ cancellationReason: reason }),
  });
}
