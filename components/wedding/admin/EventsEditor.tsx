"use client";

import { useState } from "react";
import { deleteEvent, saveEvent, type EventInput } from "@/lib/wedding/actions/admin";
import { formatLongDate, formatTimeRange, utcToWallClock } from "@/lib/wedding/dates";
import type { WeddingEvent } from "@/lib/wedding/types";
import { Field, FormStatus } from "./Field";
import { useAction } from "./useAction";

const COMMON: [string, string][] = [
  ["Haldi", "हल्दी"],
  ["Mehndi", "मेहंदी"],
  ["Sangeet", "संगीत"],
  ["Wedding", "शुभ विवाह"],
  ["Anand Karaj", "ਅਨੰਦ ਕਾਰਜ"],
  ["Reception", "स्वागत समारोह"],
];

function EventForm({ weddingId, timezone, event, isFirst, onClose }: { weddingId: string; timezone: string; event: WeddingEvent | null; isFirst: boolean; onClose: () => void }) {
  const local = (iso: string | null | undefined) => (iso ? utcToWallClock(iso, timezone) : "");
  const [values, setValues] = useState<EventInput>({
    name: event?.name ?? "",
    local_name: event?.local_name ?? "",
    starts_at: local(event?.starts_at),
    ends_at: local(event?.ends_at),
    venue_name: event?.venue_name ?? "",
    venue_address: event?.venue_address ?? "",
    map_url: event?.map_url ?? "",
    dress_code: event?.dress_code ?? "",
    notes: event?.notes ?? "",
    is_main: event?.is_main ?? isFirst,
  });
  const { run, pending, error } = useAction();
  const bind = (name: Exclude<keyof EventInput, "is_main">) => ({
    name,
    className: "wd-control",
    value: values[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setValues((v) => ({ ...v, [name]: e.target.value })),
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        run(() => saveEvent(weddingId, event?.id ?? null, values), onClose);
      }}
    >
      {!event && (
        <p className="wd-actions mt-3" role="group" aria-label="Fill in a common function">
          {COMMON.map(([name, local_name]) => (
            <button key={name} type="button" className="wd-textlink" onClick={() => setValues((v) => ({ ...v, name, local_name }))}>
              {name}
            </button>
          ))}
        </p>
      )}
      <div className="wd-fields">
        <Field label="Function name">
          <input {...bind("name")} required maxLength={80} autoFocus />
        </Field>
        <Field label="Name in Hindi or Punjabi (optional)">
          <input {...bind("local_name")} maxLength={80} />
        </Field>
        <Field label="Starts" hint="Local time at the venue.">
          <input type="datetime-local" {...bind("starts_at")} required />
        </Field>
        <Field label="Ends (optional)" hint="Local time at the venue.">
          <input type="datetime-local" {...bind("ends_at")} />
        </Field>
        <Field label="Venue">
          <input {...bind("venue_name")} maxLength={160} />
        </Field>
        <Field label="Address">
          <input {...bind("venue_address")} maxLength={300} />
        </Field>
        <Field label="Google Maps link (optional)" hint="Without one, the Maps button searches for the venue and address." wide>
          <input type="url" {...bind("map_url")} maxLength={1000} />
        </Field>
        <Field label="Dress code (optional)">
          <input {...bind("dress_code")} maxLength={120} />
        </Field>
        <Field label="Note for guests (optional)">
          <input {...bind("notes")} maxLength={600} />
        </Field>
        <label className="wd-check wd-wide">
          <input type="checkbox" checked={values.is_main} onChange={(e) => setValues((v) => ({ ...v, is_main: e.target.checked }))} />
          This is the main function (used for the countdown)
        </label>
      </div>
      <div className="wd-form-foot">
        <button type="submit" className="wd-btn wd-btn-primary wd-btn-small" disabled={pending}>
          {pending ? "Saving…" : event ? "Save function" : "Add function"}
        </button>
        <button type="button" className="wd-textlink" onClick={onClose}>
          Cancel
        </button>
        <FormStatus error={error} saved={false} />
      </div>
    </form>
  );
}

/** Functions always show in date order, as they do on the invite. */
export default function EventsEditor({ weddingId, timezone, events, families }: { weddingId: string; timezone: string; events: WeddingEvent[]; families: number }) {
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const { run, pending, error } = useAction();

  return (
    <>
      <ul className="wd-rows">
        {events.map((e) => (
          <li key={e.id}>
            {editing === e.id ? (
              <EventForm weddingId={weddingId} timezone={timezone} event={e} isFirst={false} onClose={() => setEditing(null)} />
            ) : (
              <>
                <p className="wd-heading text-2xl">
                  {e.name} {e.is_main && <span className="wd-pill align-middle">Main</span>}
                </p>
                <p>
                  {formatLongDate(e.starts_at, timezone)}, {formatTimeRange(e.starts_at, e.ends_at, timezone)}
                </p>
                <p className="wd-muted">{[e.venue_name, e.venue_address].filter(Boolean).join(", ") || "No venue yet"}</p>
                <p className="wd-actions">
                  <button type="button" className="wd-textlink" onClick={() => setEditing(e.id)} aria-label={`Edit ${e.name}`}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="wd-textlink wd-danger"
                    disabled={pending}
                    aria-label={`Delete ${e.name}`}
                    onClick={() => {
                      if (window.confirm(`Delete ${e.name}?${families ? " Every family's reply for it will be deleted too." : ""}`)) run(() => deleteEvent(weddingId, e.id));
                    }}
                  >
                    Delete
                  </button>
                </p>
              </>
            )}
          </li>
        ))}
      </ul>
      {error && <p role="alert" className="wd-problem">{error}</p>}
      {editing === "new" ? (
        <EventForm weddingId={weddingId} timezone={timezone} event={null} isFirst={events.length === 0} onClose={() => setEditing(null)} />
      ) : (
        <button type="button" className="wd-btn wd-btn-outline wd-btn-small mt-3" onClick={() => setEditing("new")}>
          Add a function
        </button>
      )}
    </>
  );
}
