// Calendar links for one function: an .ics file (RFC 5545) and Google Calendar.

const DEFAULT_DURATION_MS = 4 * 60 * 60 * 1000;

export type CalendarEntry = {
  uid: string;
  title: string;
  startsAt: string;
  endsAt: string | null;
  location: string;
  description: string;
};

/** ISO → "20270213T133000Z" */
function stamp(date: Date): string {
  return date.toISOString().replace(/[-:]|\.\d{3}/g, "");
}

function range(e: CalendarEntry): [string, string] {
  const start = new Date(e.startsAt);
  const end = e.endsAt ? new Date(e.endsAt) : new Date(start.getTime() + DEFAULT_DURATION_MS);
  return [stamp(start), stamp(end)];
}

function escapeText(value: string): string {
  return value.replace(/([\;,])/g, "\\$1").replace(/\r\n|\r|\n/g, "\\n");
}

/** Lines may be at most 75 bytes; continuations start with a space. Never splits a character. */
function fold(line: string): string {
  const encoder = new TextEncoder();
  let out = "";
  let bytes = 0;
  for (const char of line) {
    const size = encoder.encode(char).length;
    if (bytes + size > 75) {
      out += "\r\n ";
      bytes = 1;
    }
    out += char;
    bytes += size;
  }
  return out;
}

export function buildIcs(e: CalendarEntry, now: Date = new Date()): string {
  const [start, end] = range(e);
  return (
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Nimantran//Wedding Invitation//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      `UID:${escapeText(e.uid)}`,
      `DTSTAMP:${stamp(now)}`,
      `DTSTART:${start}`,
      `DTEND:${end}`,
      `SUMMARY:${escapeText(e.title)}`,
      `LOCATION:${escapeText(e.location)}`,
      `DESCRIPTION:${escapeText(e.description)}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ]
      .map(fold)
      .join("\r\n") + "\r\n"
  );
}

export function googleCalendarUrl(e: CalendarEntry): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: e.title,
    dates: range(e).join("/"),
    location: e.location,
    details: e.description,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}
