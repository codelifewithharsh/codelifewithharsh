// Everything is stored in UTC and shown in an explicit timezone. Never format
// with the server's own timezone (Vercel runs in UTC).

import { formatInTimeZone, fromZonedTime, toZonedTime } from "date-fns-tz";
import { differenceInCalendarDays } from "date-fns";

export function isTimezone(tz: string): boolean {
  try {
    new Intl.DateTimeFormat("en", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

/** A datetime-local value ("2027-02-13T19:00") in `tz` → UTC ISO string. */
export function wallClockToUtc(local: string, tz: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local) || !isTimezone(tz)) return null;
  const date = fromZonedTime(local, tz);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

/** UTC → the value a datetime-local input expects, in `tz`. */
export function utcToWallClock(iso: string, tz: string): string {
  return formatInTimeZone(iso, tz, "yyyy-MM-dd'T'HH:mm");
}

/** "IST", "AEDT"… Each locale only knows its own region's short names, so try a few. */
export function tzLabel(iso: string, tz: string): string {
  let label = "";
  for (const locale of ["en-IN", "en-AU", "en-GB", "en-US"]) {
    const parts = new Intl.DateTimeFormat(locale, { timeZone: tz, timeZoneName: "short" }).formatToParts(new Date(iso));
    label = parts.find((p) => p.type === "timeZoneName")?.value ?? "";
    if (label && !/^(GMT|UTC)[+-]/.test(label)) return label;
  }
  return label;
}

/** "Saturday, 13 February 2027" */
export const formatLongDate = (iso: string, tz: string) => formatInTimeZone(iso, tz, "EEEE, d MMMM yyyy");
/** "10 Jan" */
export const formatShortDate = (iso: string, tz: string) => formatInTimeZone(iso, tz, "d MMM");
/** "7:00 pm" */
export const formatTime = (iso: string, tz: string) => formatInTimeZone(iso, tz, "h:mm aaa");

/** "7:00 pm – 11:00 pm IST" */
export function formatTimeRange(startIso: string, endIso: string | null, tz: string): string {
  const end = endIso ? ` – ${formatTime(endIso, tz)}` : "";
  return `${formatTime(startIso, tz)}${end} ${tzLabel(startIso, tz)}`;
}

/** "Sat 13 Feb, 1:30 pm IST" in the guest's timezone, or null if their clock matches the venue's. */
export function guestLocalTime(iso: string, weddingTz: string, guestTz: string): string | null {
  if (!isTimezone(guestTz)) return null;
  if (utcToWallClock(iso, weddingTz) === utcToWallClock(iso, guestTz)) return null;
  return `${formatInTimeZone(iso, guestTz, "EEE d MMM, h:mm aaa")} ${tzLabel(iso, guestTz)}`;
}

/** Calendar days until the event, counted in the wedding's timezone. */
export function daysToGo(iso: string, tz: string, now: Date = new Date()): number {
  return differenceInCalendarDays(toZonedTime(iso, tz), toZonedTime(now, tz));
}

/** Sentence for the {deadline} placeholder; empty when there's no deadline. */
export function deadlineSentence(deadline: string | null, tz: string): string {
  return deadline ? `Kindly respond by ${formatShortDate(deadline, tz)}.` : "";
}

export function isPastDeadline(deadline: string | null, now: Date = new Date()): boolean {
  return deadline !== null && now.getTime() > new Date(deadline).getTime();
}
