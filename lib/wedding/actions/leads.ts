"use server";

import { Resend } from "resend";
import { z } from "zod";
import { getSiteSettings } from "@/lib/settings";
import { WEDDING_PRODUCT } from "../config";
import { weddingDb } from "../db";
import { formatPhone, toE164 } from "../phone";

const text = (max: number) => z.string().trim().max(max);
const schema = z.object({
  name: text(120).min(1, "Please enter your name."),
  phone: text(40).min(1, "Please enter your WhatsApp number."),
  email: z.union([z.literal(""), z.email("That email address doesn't look right.")]),
  weddingDate: z.union([z.literal(""), z.iso.date("Please choose a valid date.")]),
  city: text(120),
  guests: text(10).regex(/^\d{0,5}$/, "Please enter the number of guests as a number."),
  message: text(3000),
  /** Honeypot: people never see it. */
  website: z.string().max(500),
  /** Milliseconds from seeing the form to sending it. */
  elapsed: z.number(),
});

export type LeadInput = z.input<typeof schema>;

export async function submitLead(input: LeadInput): Promise<{ ok: true } | { ok: false; error: string }> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the form." };
  const v = parsed.data;
  // Look successful to a bot, so it doesn't try again differently.
  if (v.website || v.elapsed < 3000) return { ok: true };
  const phone = toE164(v.phone);
  if (!phone) return { ok: false, error: "That number isn't valid. Include the country code if it's outside India, such as +61." };

  const lead = { name: v.name, phone, email: v.email || null, wedding_date: v.weddingDate || null, city: v.city || null, guest_estimate: v.guests ? Number(v.guests) : null, message: v.message || null };
  const [saved, emailed] = await Promise.allSettled([
    weddingDb().from("wed_leads").insert(lead).then(({ error }) => {
      if (error) throw error;
    }),
    notify(lead),
  ]);
  if (saved.status === "rejected") console.error("Wedding enquiry wasn't saved:", saved.reason);
  if (emailed.status === "rejected") console.error("Wedding enquiry email failed:", emailed.reason);
  // Either one reaches Harsh.
  if (saved.status === "rejected" && emailed.status === "rejected") return { ok: false, error: "We couldn't send that. Please message us on WhatsApp instead." };
  return { ok: true };
}

async function notify(lead: { name: string; phone: string; email: string | null; wedding_date: string | null; city: string | null; guest_estimate: number | null; message: string | null }) {
  const { email: to } = await getSiteSettings();
  const lines = [
    `Name: ${lead.name}`,
    `WhatsApp: ${formatPhone(lead.phone)} (https://wa.me/${lead.phone.slice(1)})`,
    lead.email && `Email: ${lead.email}`,
    lead.wedding_date && `Wedding date: ${lead.wedding_date}`,
    lead.city && `City: ${lead.city}`,
    lead.guest_estimate !== null && `Guests: about ${lead.guest_estimate}`,
    lead.message && `\n${lead.message}`,
  ].filter(Boolean);
  const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
    from: `${WEDDING_PRODUCT.name} <onboarding@resend.dev>`,
    to,
    ...(lead.email ? { replyTo: lead.email } : {}),
    subject: `New wedding enquiry from ${lead.name.replace(/[\r\n]+/g, " ")}`,
    text: lines.join("\n"),
  });
  if (error) throw new Error(error.message);
}
