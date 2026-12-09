"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createWedding, updateWedding, type WeddingInput } from "@/lib/wedding/actions/admin";
import { DEFAULT_INVITE_TEMPLATE, DEFAULT_REMINDER_TEMPLATE, WEDDING_PRODUCT } from "@/lib/wedding/config";
import { utcToWallClock } from "@/lib/wedding/dates";
import { isLibraryTrack, MUSIC_TRACKS, musicPath } from "@/lib/wedding/music";
import { suggestSlug } from "@/lib/wedding/slug";
import type { Wedding } from "@/lib/wedding/types";
import MusicPicker from "../MusicPicker";
import { Field, FormStatus } from "./Field";
import { useAction } from "./useAction";

const TIMEZONES = [
  ["Asia/Kolkata", "India"],
  ["Australia/Melbourne", "Melbourne"],
  ["Australia/Sydney", "Sydney"],
  ["Australia/Brisbane", "Brisbane"],
  ["Australia/Adelaide", "Adelaide"],
  ["Australia/Perth", "Perth"],
  ["Pacific/Auckland", "New Zealand"],
  ["Asia/Dubai", "Dubai"],
  ["Asia/Singapore", "Singapore"],
  ["Asia/Bangkok", "Thailand"],
  ["Asia/Makassar", "Bali"],
  ["Europe/London", "United Kingdom"],
  ["America/Toronto", "Toronto"],
  ["America/Vancouver", "Vancouver"],
  ["America/New_York", "US East"],
  ["America/Chicago", "US Central"],
  ["America/Los_Angeles", "US West"],
];
const COUNTRIES = [
  ["IN", "India (+91)"],
  ["AU", "Australia (+61)"],
  ["NZ", "New Zealand (+64)"],
  ["AE", "UAE (+971)"],
  ["SG", "Singapore (+65)"],
  ["GB", "United Kingdom (+44)"],
  ["CA", "Canada (+1)"],
  ["US", "United States (+1)"],
];

function initial(w: Wedding | null): WeddingInput {
  return {
    bride_name: w?.bride_name ?? "",
    groom_name: w?.groom_name ?? "",
    slug: w?.slug ?? "",
    hosted_by: w?.hosted_by ?? "",
    invite_line: w?.invite_line ?? "",
    motif: w?.motif ?? "none",
    motif_text: w?.motif_text ?? "",
    story: w?.story ?? "",
    music_url: w ? w.music_url ?? "" : musicPath(MUSIC_TRACKS[0].id),
    timezone: w?.timezone ?? WEDDING_PRODUCT.defaultTimezone,
    default_country: w?.default_country ?? WEDDING_PRODUCT.defaultCountry,
    rsvp_deadline: w?.rsvp_deadline ? utcToWallClock(w.rsvp_deadline, w.timezone).slice(0, 10) : "",
    whatsapp_template: w?.whatsapp_template ?? "",
    reminder_template: w?.reminder_template ?? "",
  };
}

/** `year` is only for suggesting the short name. */
export default function WeddingForm({ wedding, year, hasEvents = false }: { wedding: Wedding | null; year: number; hasEvents?: boolean }) {
  const router = useRouter();
  const [values, setValues] = useState(() => initial(wedding));
  const [slugEdited, setSlugEdited] = useState(wedding !== null);
  const { run, pending, error, saved, clearSaved } = useAction();

  const set = (change: Partial<WeddingInput>) => {
    clearSaved();
    setValues((current) => {
      const next = { ...current, ...change };
      if (!slugEdited && !("slug" in change) && (next.bride_name || next.groom_name)) next.slug = suggestSlug(next.bride_name, next.groom_name, Number(next.rsvp_deadline.slice(0, 4)) || year);
      return next;
    });
  };
  const bind = (name: Exclude<keyof WeddingInput, "motif">) => ({
    name,
    className: "wd-control",
    value: values[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => set({ [name]: e.target.value }),
  });
  const withCurrent = (options: string[][], current: string) => (options.some(([v]) => v === current) ? options : [...options, [current, current]]);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (wedding) run(() => updateWedding(wedding.id, values));
        else run(() => createWedding(values), (id) => router.push(`/weddings/admin/${id}`));
      }}
    >
      <div className="wd-fields">
        <Field label="Bride's name">
          <input {...bind("bride_name")} required maxLength={60} />
        </Field>
        <Field label="Groom's name">
          <input {...bind("groom_name")} required maxLength={60} />
        </Field>
        <Field label="Hosted by" hint="Shown as the hosts, such as “Mr & Mrs Rajesh Sharma”." wide>
          <input {...bind("hosted_by")} maxLength={200} />
        </Field>
        <Field label="Where is the wedding?" hint={hasEvents ? "Function times stay as written: 7 pm stays 7 pm." : "Sets the time zone for every function."}>
          <select {...bind("timezone")}>
            {withCurrent(TIMEZONES, values.timezone).map(([v, label]) => (
              <option key={v} value={v}>{label}</option>
            ))}
          </select>
        </Field>
        <Field label="Most guests' phones are from" hint="Used for numbers typed without a country code.">
          <select {...bind("default_country")}>
            {withCurrent(COUNTRIES, values.default_country).map(([v, label]) => (
              <option key={v} value={v}>{label}</option>
            ))}
          </select>
        </Field>
        <Field label="Reply by" hint="Guests can reply until the end of this day. Leave empty for no deadline.">
          <input type="date" {...bind("rsvp_deadline")} />
        </Field>
        <Field label="Opening line" hint="Ask the family which they'd like.">
          <select className="wd-control" name="motif" value={values.motif} onChange={(e) => set({ motif: e.target.value as WeddingInput["motif"] })}>
            <option value="none">None</option>
            <option value="ganesh">॥ श्री गणेशाय नमः ॥</option>
            <option value="ik_onkar">ੴ</option>
            <option value="custom">Write your own</option>
          </select>
        </Field>
        {values.motif === "custom" && (
          <Field label="Your opening line" wide>
            <input {...bind("motif_text")} maxLength={120} />
          </Field>
        )}
        <Field label="Their story" hint="A few sentences about the couple. Optional." wide>
          <textarea {...bind("story")} rows={5} maxLength={3000} />
        </Field>
      </div>

      <details className="wd-more mt-4">
        <summary>More options: invitation wording, music, WhatsApp messages</summary>
        <div className="wd-fields">
          <Field label="Invitation line" hint="Replaces “With the blessings of our elders…”. Leave empty for the usual wording." wide>
            <textarea {...bind("invite_line")} rows={3} maxLength={600} />
          </Field>
          <div className="wd-wide">
            <p className="font-medium mb-2">Music</p>
            <MusicPicker value={values.music_url || null} onChange={(url) => set({ music_url: url ?? "" })} />
          </div>
          <Field label="Or the family's own track" hint="A direct https:// link to an MP3 they have the rights to use." wide>
            <input type="url" {...bind("music_url")} value={isLibraryTrack(values.music_url) ? "" : values.music_url} maxLength={1000} />
          </Field>
          <Field label="WhatsApp invitation" hint="You can use {guest} {bride} {groom} {hosted_by} {link} {deadline}. Leave empty for the usual message." wide>
            <textarea {...bind("whatsapp_template")} rows={7} maxLength={2000} placeholder={DEFAULT_INVITE_TEMPLATE} />
          </Field>
          <Field label="WhatsApp reminder" wide>
            <textarea {...bind("reminder_template")} rows={4} maxLength={2000} placeholder={DEFAULT_REMINDER_TEMPLATE} />
          </Field>
          <Field label="Short name" hint="For your reference, and to confirm if you ever delete this wedding." wide>
            <input
              {...bind("slug")}
              required
              maxLength={60}
              onChange={(e) => {
                setSlugEdited(true);
                set({ slug: e.target.value });
              }}
            />
          </Field>
        </div>
      </details>

      <div className="wd-form-foot">
        <button type="submit" className="wd-btn wd-btn-primary" disabled={pending}>
          {pending ? "Saving…" : wedding ? "Save details" : "Create wedding"}
        </button>
        <FormStatus error={error} saved={saved} />
      </div>
    </form>
  );
}
