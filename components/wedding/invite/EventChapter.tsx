import type { CSSProperties } from "react";
import { calendarEntry } from "@/lib/wedding/calendar";
import { formatLongDate, formatTimeRange } from "@/lib/wedding/dates";
import { eventTheme } from "@/lib/wedding/event-theme";
import { googleCalendarUrl } from "@/lib/wedding/ics";
import type { InvitedEvent } from "@/lib/wedding/queries";
import type { Wedding } from "@/lib/wedding/types";
import { EventScene } from "../scenery/scenes";
import EventIcon from "./EventIcon";
import LocalTime from "./LocalTime";

function mapsHref(event: InvitedEvent): string | null {
  if (event.map_url && /^https?:\/\//i.test(event.map_url)) return event.map_url;
  const place = [event.venue_name, event.venue_address].filter(Boolean).join(", ");
  return place ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}` : null;
}

/** One function on one screen: its scene, its name and everything a guest needs. */
export default function EventChapter({ event, wedding, link, flip }: { event: InvitedEvent; wedding: Wedding; link: string; flip: boolean }) {
  const { scene, accent } = eventTheme(event.name);
  const maps = mapsHref(event);
  const heading = `event-${event.id}`;

  return (
    <section className="wd-chapter wd-zari" data-scene={scene} data-flip={flip || undefined} data-stop="5200" aria-labelledby={heading} style={{ "--accent": accent } as CSSProperties}>
      <div className="wd-stage">
        <div className="wd-set">
          <div className="wd-camera">
            <EventScene scene={scene} />
          </div>
        </div>
      </div>
      <div className="wd-details">
      <div className="wd-slate">
        <h2 id={heading}>{event.name}</h2>
        {event.local_name && <p className="wd-indic">{event.local_name}</p>}
      </div>
      <div className="wd-chapter-body">
        <div className="wd-card wd-event">
          <p className="wd-heading wd-event-date">
            <span className="wd-event-icon">
              <EventIcon scene={scene} />
            </span>
            {formatLongDate(event.starts_at, wedding.timezone)}
          </p>
          <p className="font-medium">{formatTimeRange(event.starts_at, event.ends_at, wedding.timezone)}</p>
          <LocalTime iso={event.starts_at} timezone={wedding.timezone} />
          {(event.venue_name || event.venue_address) && (
            <p className="mt-2">
              {event.venue_name && <span className="block font-medium">{event.venue_name}</span>}
              {event.venue_address && <span className="wd-muted">{event.venue_address}</span>}
            </p>
          )}
          {event.dress_code && <p className="wd-chip">Dress code: {event.dress_code}</p>}
          {event.notes && <p className="mt-2">{event.notes}</p>}
          {maps && (
            <a className="wd-btn wd-btn-accent w-full mt-3" href={maps} target="_blank" rel="noopener noreferrer">
              Open in Maps
            </a>
          )}
          <p className="flex flex-wrap items-center justify-center text-[0.95rem]">
            <span className="wd-muted">Add to calendar:</span>
            <a className="wd-link" href={googleCalendarUrl(calendarEntry(event, wedding, link))} target="_blank" rel="noopener noreferrer" aria-label={`Add ${event.name} to Google Calendar`}>
              Google
            </a>
            <a className="wd-link" href={`${link}/calendar/${event.id}`} aria-label={`Add ${event.name} to Apple Calendar or Outlook`}>
              Apple
            </a>
          </p>
        </div>
      </div>
      </div>
    </section>
  );
}
