"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MAX_PAX_LIMIT } from "@/lib/wedding/config";
import type { Dashboard, DashGuest, GuestInput } from "@/lib/wedding/dashboard";
import { parseGuests } from "@/lib/wedding/parse-guests";
import { formatPhone, toE164 } from "@/lib/wedding/phone";
import type { Rsvp, Side } from "@/lib/wedding/types";
import { Field } from "../admin/Field";
import type { Run } from "./useDashboard";

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      className="wd-sheet"
      aria-label={title}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) ref.current?.close();
      }}
    >
      <div>
        <header>
          <h2 className="wd-heading">{title}</h2>
          <button type="button" className="wd-sheet-close" onClick={() => ref.current?.close()} aria-label="Close">
            ×
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}

function FunctionChecks({ data, value, onChange }: { data: Dashboard; value: string[]; onChange: (ids: string[]) => void }) {
  return (
    <fieldset className="wd-wide">
      <legend className="font-medium">Invited to</legend>
      <div className="wd-checks">
        {data.events.map((e) => (
          <label key={e.id} className="wd-check">
            <input type="checkbox" checked={value.includes(e.id)} onChange={(ev) => onChange(ev.target.checked ? [...value, e.id] : value.filter((v) => v !== e.id))} />
            {e.name}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const SIDES: [Side, string][] = [
  ["bride", "Bride's side"],
  ["groom", "Groom's side"],
  ["both", "Both"],
];

/** Add one family, or edit one. */
export function GuestSheet({ data, guest, run, onClose }: { data: Dashboard; guest: DashGuest | null; run: Run; onClose: () => void }) {
  const [v, setV] = useState({
    name: guest?.name ?? "",
    phone: guest?.phone ? formatPhone(guest.phone) : "",
    side: guest?.side ?? ("both" as Side),
    group: guest?.group ?? "",
    maxPax: String(guest?.maxPax ?? 2),
    eventIds: guest ? Object.keys(guest.answers) : data.events.map((e) => e.id),
  });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const groups = [...new Set(data.guests.flatMap((g) => g.group ?? []))].sort();
  const set = (change: Partial<typeof v>) => {
    setError(null);
    setV((old) => ({ ...old, ...change }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const phone = v.phone.trim() ? toE164(v.phone, data.country) : null;
    if (v.phone.trim() && !phone) return setError("That phone number isn't valid. Include the country code if it's overseas, such as +61.");
    const other = phone && data.guests.find((g) => g.phone === phone && g.id !== guest?.id);
    if (other) return setError(`That phone number already belongs to ${other.name}.`);
    if (!v.eventIds.length) return setError("Choose at least one function.");
    const input: GuestInput = { name: v.name.trim(), phone, side: v.side, group: v.group.trim() || null, maxPax: Number(v.maxPax), eventIds: v.eventIds };
    setSaving(true);
    const problem = await run(guest ? { type: "edit", id: guest.id, guest: input } : { type: "add", guests: [input] }, guest ? "Saved" : `${input.name} added`);
    setSaving(false);
    if (problem) setError(problem);
    else onClose();
  };

  return (
    <Sheet title={guest ? "Edit family" : "Add a family"} onClose={onClose}>
      <form onSubmit={submit}>
        <div className="wd-fields">
          <Field label="Name on the invitation" hint="Exactly as they'll see it, such as “Sharma Ji & Family”." wide>
            <input className="wd-control" value={v.name} onChange={(e) => set({ name: e.target.value })} required maxLength={120} />
          </Field>
          <Field label="WhatsApp number" hint="Optional. Without it, you pick the contact in WhatsApp.">
            <input className="wd-control" type="tel" value={v.phone} onChange={(e) => set({ phone: e.target.value })} maxLength={30} />
          </Field>
          <Field label="How many can come?" hint="The most people this family can bring.">
            <input className="wd-control" type="number" inputMode="numeric" min={1} max={MAX_PAX_LIMIT} required value={v.maxPax} onChange={(e) => set({ maxPax: e.target.value })} />
          </Field>
          <Field label="Side">
            <select className="wd-control" value={v.side} onChange={(e) => set({ side: e.target.value as Side })}>
              {SIDES.map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </Field>
          <Field label="Group (optional)">
            <input className="wd-control" list="wd-groups" value={v.group} onChange={(e) => set({ group: e.target.value })} maxLength={80} placeholder="Papa's office" />
          </Field>
          <datalist id="wd-groups">
            {groups.map((g) => (
              <option key={g} value={g} />
            ))}
          </datalist>
          <FunctionChecks data={data} value={v.eventIds} onChange={(eventIds) => set({ eventIds })} />
        </div>
        {error && <p role="alert" className="wd-problem mt-4">{error}</p>}
        <button type="submit" className="wd-btn wd-btn-primary w-full mt-6" disabled={saving}>
          {saving ? "Saving…" : guest ? "Save changes" : "Add to guest list"}
        </button>
      </form>
    </Sheet>
  );
}

const EXAMPLE = "Name, Phone, Side, Max guests, Group\nGupta Ji & Family, , groom, 4, Papa's office\nMeenakshi Iyer, , bride, 2, College friends";

/** Paste from Excel or WhatsApp, or choose a CSV file. */
export function ImportSheet({ data, run, onClose }: { data: Dashboard; run: Run; onClose: () => void }) {
  const [text, setText] = useState("");
  const [eventIds, setEventIds] = useState(() => data.events.map((e) => e.id));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const rows = useMemo(() => parseGuests(text, { defaultCountry: data.country, existingPhones: data.guests.flatMap((g) => g.phone ?? []) }), [text, data.country, data.guests]);
  const good = rows.filter((r) => !r.errors.length);

  const submit = async () => {
    if (!eventIds.length) return setError("Choose at least one function.");
    if (good.length > 1000) return setError("Please add up to 1,000 families at a time.");
    setSaving(true);
    const problem = await run({ type: "add", guests: good.map((r) => ({ name: r.name, phone: r.phone, side: r.side, group: r.group, maxPax: r.maxPax, eventIds })) }, `${good.length} ${good.length === 1 ? "family" : "families"} added`);
    setSaving(false);
    if (problem) setError(problem);
    else onClose();
  };

  return (
    <Sheet title="Add your whole list" onClose={onClose}>
      <p className="mt-2">
        Copy the rows from Excel or Google Sheets and paste them here, one family per line. Only the name is needed. The columns are name, phone, side, max guests and group.
      </p>
      <label className="block mt-4">
        <span className="sr-only">Guest list</span>
        <textarea className="wd-control" rows={6} value={text} onChange={(e) => setText(e.target.value)} placeholder={EXAMPLE} />
      </label>
      <div className="flex flex-wrap gap-x-6">
        <label className="wd-textlink wd-file">
          Choose a CSV file
          <input
            type="file"
            accept=".csv,.txt,text/csv,text/plain"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (file) setText(await file.text());
              e.target.value = "";
            }}
          />
        </label>
        {!text && (
          <button type="button" className="wd-textlink" onClick={() => setText(EXAMPLE)}>
            Try an example
          </button>
        )}
      </div>
      {rows.length > 0 && (
        <>
          <FunctionChecks data={data} value={eventIds} onChange={setEventIds} />
          <div className="wd-scroll mt-4">
            <table className="wd-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Side</th>
                  <th>Max</th>
                  <th>Group</th>
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, 200).map((r) => (
                  <tr key={r.row} data-bad={r.errors.length > 0 || undefined}>
                    <td>
                      {r.name || "—"}
                      {r.errors.length > 0 && <span className="wd-problem block text-sm">{r.errors.join(". ")}</span>}
                    </td>
                    <td className="whitespace-nowrap">{r.phone ? formatPhone(r.phone) : r.phoneInput || "—"}</td>
                    <td className="capitalize">{r.side}</td>
                    <td>{r.maxPax}</td>
                    <td>{r.group ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {rows.length > 200 && <p className="wd-muted text-sm mt-2">Showing the first 200 of {rows.length} rows.</p>}
          {good.length < rows.length && <p className="mt-3">{rows.length - good.length} {rows.length - good.length === 1 ? "row needs" : "rows need"} fixing and won&apos;t be added.</p>}
        </>
      )}
      {error && <p role="alert" className="wd-problem mt-4">{error}</p>}
      <button type="button" className="wd-btn wd-btn-primary w-full mt-6" disabled={saving || !good.length} onClick={submit}>
        {saving ? "Adding…" : good.length ? `Add ${good.length} ${good.length === 1 ? "family" : "families"}` : "Add families"}
      </button>
    </Sheet>
  );
}

/** For relatives who ring instead of replying. */
export function ReplySheet({ data, guest, run, onClose }: { data: Dashboard; guest: DashGuest; run: Run; onClose: () => void }) {
  const [answers, setAnswers] = useState(guest.answers);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const set = (id: string, rsvp: Rsvp, pax: number) => setAnswers((a) => ({ ...a, [id]: { rsvp, pax } }));
  return (
    <Sheet title={`Reply for ${guest.name}`} onClose={onClose}>
      <p className="mt-2">Did they tell you on the phone? Enter it here and the headcount updates.</p>
      <ul className="wd-rows mt-3">
        {data.events
          .filter((e) => answers[e.id])
          .map((e) => {
            const a = answers[e.id];
            return (
              <li key={e.id} className="wd-reply-row">
                <strong>{e.name}</strong>
                <select
                  aria-label={`${e.name} reply`}
                  className="wd-control"
                  value={a.rsvp === "yes" ? String(a.pax) : a.rsvp}
                  onChange={(ev) => (ev.target.value === "no" || ev.target.value === "pending" ? set(e.id, ev.target.value, 0) : set(e.id, "yes", Number(ev.target.value)))}
                >
                  <option value="pending">No answer yet</option>
                  <option value="no">Not coming</option>
                  {Array.from({ length: guest.maxPax }, (_, i) => (
                    <option key={i} value={i + 1}>{`${i + 1} coming`}</option>
                  ))}
                </select>
              </li>
            );
          })}
      </ul>
      {error && <p role="alert" className="wd-problem mt-4">{error}</p>}
      <button
        type="button"
        className="wd-btn wd-btn-primary w-full mt-4"
        disabled={saving}
        onClick={async () => {
          setSaving(true);
          const problem = await run({ type: "reply", id: guest.id, answers }, "Reply saved");
          setSaving(false);
          if (problem) setError(problem);
          else onClose();
        }}
      >
        {saving ? "Saving…" : "Save reply"}
      </button>
    </Sheet>
  );
}
