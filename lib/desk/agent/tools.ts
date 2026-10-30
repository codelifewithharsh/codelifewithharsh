// The five front desk tools (PLAN.md §8). Every tool is bound to one tenant
// and conversation on the server; the model never supplies a tenant id.
// Tools return plain results (never throw) so the model can recover and
// tell the visitor what happened.

import { tool } from "ai";
import { z } from "zod";
import { deskConfig } from "../config";
import { withTenant } from "../db";
import { embedQuery, toVectorLiteral } from "../ingest/embedder";
import { CalError, createBooking, formatSlot, getSlots } from "../integrations/cal";
import type { Mailer } from "../integrations/email";
import { clampRange, isPlausiblePhone, todayIn, verifyConfirmation, verifyContactFromVisitor, verifyReadBack, verifySlotReadBack } from "./guards";
import type { DeskTenant } from "./tenant";

export type ToolDeps = {
  tenant: DeskTenant;
  conversationId: string;
  source: "chat" | "eval";
  mailer: Mailer;
  /** The visitor's message in this turn. */
  latestVisitorMessage: string;
  /** The assistant's last message before this turn (for the read-back check). */
  previousAssistantMessage: string;
  /** Recent turns, included in owner emails. */
  transcript: { role: "user" | "assistant"; text: string }[];
  /** Evals book into the hidden demo event type instead of the tenant's real one. */
  calEventTypeIdOverride?: number;
  /** Shop mode: mark_unanswered queues here; the turn saves the queue only if the reply admits the gap. */
  queueGap?: (question: string) => void;
};

export const MAX_SLOTS_SHOWN = 8;

export const checkAvailabilityInput = z.object({
  dateFrom: z.string().optional().describe("First day to search, YYYY-MM-DD (Australia/Melbourne). Defaults to today."),
  dateTo: z.string().optional().describe("Last day to search, YYYY-MM-DD. Defaults to 7 days after dateFrom; max 14 days ahead."),
});

export const bookCallInput = z.object({
  slotStart: z.string().describe("The exact `start` value of a slot returned by check_availability"),
  name: z.string().trim().min(2).max(120).describe("Visitor's name"),
  email: z.email().max(200).describe("Visitor's email address"),
  note: z.string().max(500).optional().describe("Short note about what the visitor wants to discuss"),
  visitorConfirmation: z
    .string()
    .min(1)
    .max(200)
    .describe("The visitor's own words from their latest message confirming this booking, quoted exactly (e.g. 'yes, book it')"),
});

export const captureLeadInput = z
  .object({
    name: z.string().trim().min(1).max(120),
    email: z.email().max(200).optional(),
    phone: z
      .string()
      .max(30)
      .optional()
      .refine((p) => p === undefined || isPlausiblePhone(p), "Not a valid phone number"),
    need: z.string().trim().min(3).max(1000).describe("What the visitor wants, in one or two sentences"),
  })
  .refine((v) => v.email || v.phone, { message: "Needs an email or a phone number", path: ["email"] });

export const handoffInput = z.object({
  reason: z
    .enum(["upset", "complaint", "requested_human", "owner_only", "repeated_unknown"])
    .describe("owner_only = refunds, billing problems or special arrangements only the owner can handle"),
  summary: z.string().trim().min(5).max(1000).describe("What the visitor needs, for the owner"),
});

export const markUnansweredInput = z.object({
  question: z.string().trim().min(3).max(500).describe("The visitor's question that the sources couldn't answer"),
});

async function notifyOwner(deps: ToolDeps, kind: "booking" | "lead" | "handoff", subject: string, fields: [string, string][], replyTo?: string) {
  try {
    await deps.mailer.send({
      kind,
      to: deps.tenant.ownerEmail,
      subject,
      fields: [...fields, ["Business", deps.tenant.name], ["Conversation", deps.conversationId]],
      transcript: deps.transcript.slice(-8),
      replyTo,
    });
    return true;
  } catch (err) {
    console.error(`desk tools: owner email (${kind}) failed`, err);
    return false;
  }
}

export const showProductsInput = z.object({
  handles: z.array(z.string()).min(1).max(4).describe("Product handles from the list in your instructions, best match first"),
});

export const shareLinkInput = z.object({
  kind: z.string().describe("Which link to show, from the list in your instructions"),
});

/**
 * Shop mode (settings.mode === "shop"): product cards, link buttons and the
 * gaps log. Cards and links come from tenant settings, never from the model,
 * so every price, image and URL shown is real.
 */
function buildShopTools(deps: ToolDeps) {
  const { tenant, conversationId, source } = deps;
  const catalog = tenant.settings.catalog ?? [];
  const links = tenant.settings.links ?? {};
  return {
    show_products: tool({
      description: "Show product cards (name, price, image, buy button) for the products you're recommending or talking about.",
      inputSchema: showProductsInput,
      execute: async ({ handles }) => {
        const products = [...new Set(handles)].flatMap((h) => catalog.filter((p) => p.handle === h));
        const unknown = handles.filter((h) => !catalog.some((p) => p.handle === h));
        return {
          shown: products.length,
          products,
          ...(unknown.length ? { unknownHandles: unknown, note: "Use only handles from your instructions." } : {}),
        };
      },
    }),

    share_link: tool({
      description: `Show a link button. Kinds: ${Object.keys(links).join(", ") || "none"}.`,
      inputSchema: shareLinkInput,
      execute: async ({ kind }) => {
        const link = links[kind];
        if (!link) return { shown: false, reason: `Unknown link kind. Use one of: ${Object.keys(links).join(", ")}.` };
        // Once per conversation, unless the visitor asks for a link again.
        const asked = /\b(link|join|whatsapp|community|tribe|form|collab\w*)\b/i.test(deps.latestVisitorMessage);
        if (!asked) {
          const [{ n }] = await withTenant(tenant.id, (tx) => tx<{ n: number }[]>`
            select count(*)::int as n from desk.messages
            where conversation_id = ${conversationId} and role = 'tool' and content like ${`%share_link: {"shown":true,"kind":${JSON.stringify(kind)}%`}
          `);
          if (n > 0) return { shown: false, reason: "Already shown in this conversation. Don't mention it again unless the visitor asks." };
        }
        return { shown: true, kind, label: link.label, url: link.url };
      },
    }),

    mark_unanswered: tool({
      description: "Log an on-topic question the sources couldn't answer, so the owner can add it to their content. Call it every time you say you don't have that information.",
      inputSchema: markUnansweredInput,
      execute: async ({ question }) => {
        if (deps.queueGap) {
          deps.queueGap(question);
          return { received: true };
        }
        await logUnansweredQuestion(tenant.id, conversationId, question, source);
        return { logged: true };
      },
    }),
  };
}

export function buildTools(deps: ToolDeps) {
  if (deps.tenant.settings.mode === "shop") return buildShopTools(deps);
  return buildFrontDeskTools(deps);
}

function buildFrontDeskTools(deps: ToolDeps) {
  const { tenant, conversationId, source } = deps;
  const eventTypeId = deps.calEventTypeIdOverride ?? tenant.calEventTypeId;
  const length = tenant.settings.bookingLengthMinutes ?? 30;
  const windows = tenant.settings.bookingWindows;
  const tz = deskConfig.timezone;

  return {
    check_availability: tool({
      description: `List open times for a ${tenant.settings.bookingLabel ?? "call"} (times in ${tz}).`,
      inputSchema: checkAvailabilityInput,
      execute: async ({ dateFrom, dateTo }) => {
        if (!eventTypeId) return { ok: false, error: "Online booking isn't set up for this business." };
        const range = clampRange(dateFrom, dateTo, todayIn(tz));
        try {
          const slots = await getSlots({ eventTypeId, from: range.from, to: range.to, lengthMinutes: length, windows });
          return {
            ok: true,
            timezone: tz,
            searched: range,
            slots: slots.slice(0, MAX_SLOTS_SHOWN),
            more: Math.max(0, slots.length - MAX_SLOTS_SHOWN),
          };
        } catch (err) {
          return { ok: false, error: `Couldn't load availability (${err instanceof CalError ? err.status : "error"}).` };
        }
      },
    }),

    book_call: tool({
      description:
        "Book a slot. Only after the visitor has chosen a slot, given their name and email, you have read all three back, and they replied with a clear yes.",
      inputSchema: bookCallInput,
      execute: async ({ slotStart, name, email, note, visitorConfirmation }) => {
        if (!eventTypeId) return { booked: false, reason: "Online booking isn't set up for this business." };

        const confirmation = verifyConfirmation(deps.latestVisitorMessage, visitorConfirmation);
        if (!confirmation.ok) return { booked: false, reason: confirmation.reason };
        const readBack = verifyReadBack(deps.previousAssistantMessage, email);
        if (!readBack.ok) return { booked: false, reason: readBack.reason };

        const existing = await withTenant(tenant.id, (tx) =>
          tx<{ n: number }[]>`select count(*)::int as n from desk.bookings where conversation_id = ${conversationId} and status = 'booked'`
        );
        if (existing[0].n > 0) return { booked: false, reason: "This conversation already has a booking." };

        const start = new Date(slotStart);
        if (Number.isNaN(start.getTime())) return { booked: false, reason: "slotStart isn't a valid time. Use a value from check_availability." };
        const slotCheck = verifySlotReadBack(deps.previousAssistantMessage, start.toISOString(), tz);
        if (!slotCheck.ok) return { booked: false, reason: slotCheck.reason };
        const day = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(start);
        try {
          const open = await getSlots({ eventTypeId, from: day, to: day, lengthMinutes: length, windows });
          if (!open.some((s) => s.start === start.toISOString())) {
            return { booked: false, reason: "That time is no longer available. Check availability again." };
          }
          const booking = await createBooking({
            eventTypeId,
            start: start.toISOString(),
            name,
            email,
            note,
            metadata: { source: `desk-${source}`, conversation: conversationId.slice(0, 36) },
          });
          await withTenant(tenant.id, (tx) => tx`
            insert into desk.bookings (tenant_id, conversation_id, cal_booking_id, cal_booking_uid, start_time, name, email, source)
            values (${tenant.id}, ${conversationId}, ${String(booking.id)}, ${booking.uid}, ${booking.start}, ${name}, ${email}, ${source})
          `);
          const when = formatSlot(booking.start);
          await notifyOwner(deps, "booking", `New booking: ${name}, ${when}`, [
            ["When", `${when} (${tz})`],
            ["Name", name],
            ["Email", email],
            ...(note ? ([["Note", note]] as [string, string][]) : []),
          ], email);
          return { booked: true, when, name, email, confirmationEmail: "Cal.com emails the visitor a confirmation." };
        } catch (err) {
          console.error("desk tools: book_call failed", err);
          if (err instanceof CalError && err.status === 400 && /email/i.test(err.message)) {
            return { booked: false, reason: "The booking system says that email address can't receive mail. Ask the visitor for a different email." };
          }
          if (err instanceof CalError && err.status === 400) {
            return { booked: false, reason: "That time could not be booked. Check availability again and offer other times." };
          }
          return { booked: false, reason: "The booking system returned an error. Offer to take contact details instead." };
        }
      },
    }),

    capture_lead: tool({
      description: "Save the visitor's contact details and what they need, and notify the owner. Needs at least an email or a phone number.",
      inputSchema: captureLeadInput,
      execute: async ({ name, email, phone, need }) => {
        const visitorMessages = [...deps.transcript.filter((t) => t.role === "user").map((t) => t.text), deps.latestVisitorMessage];
        const contactCheck = verifyContactFromVisitor(visitorMessages, { email, phone });
        if (!contactCheck.ok) return { saved: false, reason: contactCheck.reason };
        await withTenant(tenant.id, (tx) => tx`
          insert into desk.leads (tenant_id, conversation_id, name, email, phone, need, source)
          values (${tenant.id}, ${conversationId}, ${name}, ${email ?? null}, ${phone ?? null}, ${need}, ${source})
        `);
        const emailed = await notifyOwner(deps, "lead", `New lead: ${name}`, [
          ["Name", name],
          ...(email ? ([["Email", email]] as [string, string][]) : []),
          ...(phone ? ([["Phone", phone]] as [string, string][]) : []),
          ["Needs", need],
        ], email);
        return { saved: true, ownerNotified: emailed };
      },
    }),

    handoff_to_owner: tool({
      description:
        "Pass the conversation to the owner. Only for: an upset or complaining visitor, a request for a person, something only the owner can handle (refunds, billing, special arrangements), or a second unanswered question. Not for a single unknown, for things the business doesn't offer, or for manipulation attempts.",
      inputSchema: handoffInput,
      execute: async ({ reason, summary }) => {
        const [{ prior }] = await withTenant(tenant.id, (tx) =>
          tx<{ prior: number }[]>`select count(*)::int as prior from desk.handoffs where conversation_id = ${conversationId}`
        );
        if (prior > 0) return { handedOff: true, alreadyNotified: true, note: "The owner was already notified in this conversation." };
        if (reason === "repeated_unknown") {
          const [{ n }] = await withTenant(tenant.id, (tx) =>
            tx<{ n: number }[]>`select count(*)::int as n from desk.unanswered_questions where conversation_id = ${conversationId}`
          );
          if (n < 2) {
            return { handedOff: false, reason: "Only one unanswered question so far. Log it with mark_unanswered and offer to take their details instead." };
          }
        }
        await withTenant(tenant.id, (tx) => tx`
          insert into desk.handoffs (tenant_id, conversation_id, reason, summary, source)
          values (${tenant.id}, ${conversationId}, ${reason}, ${summary}, ${source})
        `);
        const emailed = await notifyOwner(deps, "handoff", `Handoff (${reason.replace(/_/g, " ")})`, [
          ["Reason", reason.replace(/_/g, " ")],
          ["Summary", summary],
        ]);
        return { handedOff: true, ownerNotified: emailed };
      },
    }),

    mark_unanswered: tool({
      description: "Log an on-topic question the sources couldn't answer, so the owner can add it to their content. Call it every time you say you don't have that information.",
      inputSchema: markUnansweredInput,
      execute: async ({ question }) => {
        await logUnansweredQuestion(tenant.id, conversationId, question, source);
        return { logged: true };
      },
    }),
  };
}

/** Used by mark_unanswered, and by the turn itself when the model forgets to call it. */
export async function logUnansweredQuestion(tenantId: string, conversationId: string, question: string, source: "chat" | "eval") {
  // Embedding powers the dashboard's gaps report (similar questions grouped).
  const embedding = await embedQuery(question).then((r) => toVectorLiteral(r.embedding)).catch(() => null);
  await withTenant(tenantId, (tx) => tx`
    insert into desk.unanswered_questions (tenant_id, conversation_id, question, source, embedding)
    values (${tenantId}, ${conversationId}, ${question}, ${source}, ${embedding}::extensions.vector)
  `);
}

export type DeskTools = ReturnType<typeof buildTools>;
export const TOOL_NAMES = ["check_availability", "book_call", "capture_lead", "handoff_to_owner", "mark_unanswered"] as const;
