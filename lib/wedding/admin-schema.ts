// Validation for the admin forms. Pure, so it can be tested.

import { isSupportedCountry } from "libphonenumber-js";
import { z } from "zod";
import { isTimezone, wallClockToUtc } from "./dates";
import { isLibraryTrack } from "./music";
import { SLUG_PATTERN } from "./slug";

const required = (label: string, max = 120) => z.string().trim().min(1, `${label} is required.`).max(max, `${label} is too long.`);
const optional = (label: string, max: number) =>
  z
    .string()
    .trim()
    .max(max, `${label} is too long.`)
    .transform((v) => v || null);
const isHttpsUrl = (v: string) => /^https:\/\//i.test(v) && URL.canParse(v);
const optionalUrl = (label: string) =>
  optional(label, 1000).refine((v) => v === null || isHttpsUrl(v), `${label} must be a full link starting with https://`);

export const weddingSchema = z
  .object({
    bride_name: required("Bride's name", 60),
    groom_name: required("Groom's name", 60),
    slug: z.string().trim().regex(SLUG_PATTERN, "Short name can use small letters, numbers and hyphens (3 to 60)."),
    hosted_by: optional("Hosted by", 200),
    invite_line: optional("Invitation line", 600),
    motif: z.enum(["none", "ganesh", "ik_onkar", "custom"]),
    motif_text: optional("Opening line", 120),
    story: optional("Story", 3000),
    music_url: optional("Music link", 1000).refine((v) => v === null || isLibraryTrack(v) || isHttpsUrl(v), "Music link must be a full link starting with https://"),
    timezone: z.string().refine(isTimezone, "Choose a timezone."),
    default_country: z.string().refine(isSupportedCountry, "Choose a country."),
    /** yyyy-mm-dd or "" */
    rsvp_deadline: z.union([z.literal(""), z.iso.date("Choose a valid reply-by date.")]),
    whatsapp_template: optional("Invitation message", 2000),
    reminder_template: optional("Reminder message", 2000),
  })
  .superRefine((v, ctx) => {
    if (v.motif === "custom" && !v.motif_text) ctx.addIssue({ code: "custom", message: "Write the opening line, or choose another option.", path: ["motif_text"] });
    for (const key of ["whatsapp_template", "reminder_template"] as const) {
      if (v[key] && !v[key].includes("{link}")) ctx.addIssue({ code: "custom", message: "WhatsApp messages must include {link}.", path: [key] });
    }
  })
  // Guests can reply until the end of that day, where the wedding is.
  .transform((v) => ({ ...v, rsvp_deadline: v.rsvp_deadline ? wallClockToUtc(`${v.rsvp_deadline}T23:59`, v.timezone) : null }));

export type WeddingValues = z.output<typeof weddingSchema>;

/** Times arrive as wall-clock values in the wedding's timezone. */
export const eventSchema = (timezone: string) =>
  z
    .object({
      name: required("Function name", 80),
      local_name: optional("Name in Hindi or Punjabi", 80),
      starts_at: z.string(),
      ends_at: z.string(),
      venue_name: optional("Venue", 160),
      venue_address: optional("Address", 300),
      map_url: optionalUrl("Map link"),
      dress_code: optional("Dress code", 120),
      notes: optional("Notes", 600),
      is_main: z.boolean(),
    })
    .transform((v, ctx) => {
      const starts_at = wallClockToUtc(v.starts_at, timezone);
      const ends_at = v.ends_at ? wallClockToUtc(v.ends_at, timezone) : null;
      if (!starts_at) {
        ctx.addIssue({ code: "custom", message: "Choose a start date and time.", path: ["starts_at"] });
        return z.NEVER;
      }
      if (v.ends_at && (!ends_at || ends_at <= starts_at)) {
        ctx.addIssue({ code: "custom", message: "The end time must be after the start.", path: ["ends_at"] });
        return z.NEVER;
      }
      return { ...v, starts_at, ends_at };
    });
