import type { InvitedEvent } from "./queries";
import type { Wedding } from "./types";
import type { CalendarEntry } from "./ics";

export function calendarEntry(event: InvitedEvent, wedding: Wedding, link: string): CalendarEntry {
  return {
    uid: `${event.id}@nimantran`,
    title: `${event.name}: ${wedding.bride_name} & ${wedding.groom_name}`,
    startsAt: event.starts_at,
    endsAt: event.ends_at,
    location: [event.venue_name, event.venue_address].filter(Boolean).join(", "),
    description: [event.dress_code && `Dress code: ${event.dress_code}`, event.notes, `Your invitation: ${link}`].filter(Boolean).join("\n"),
  };
}
