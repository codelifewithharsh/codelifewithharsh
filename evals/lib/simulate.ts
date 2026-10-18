// Booking scenarios: a simulated visitor (an LLM following the scenario) talks
// to the real assistant until it ends the chat or hits max turns. The outcome
// is read from the database (bookings, leads, handoffs), not from what the
// assistant claims, and real Cal.com bookings are cancelled afterwards.

import { randomUUID } from "node:crypto";
import { openai } from "@ai-sdk/openai";
import { generateText } from "ai";
import { deskConfig } from "../../lib/desk/config";
import { withTenant } from "../../lib/desk/db";
import { cancelBooking } from "../../lib/desk/integrations/cal";
import type { Mailer } from "../../lib/desk/integrations/email";
import type { DeskTenant } from "../../lib/desk/agent/tenant";
import { startTurn } from "../../lib/desk/agent/turn";
import type { GoldenItem } from "./golden";

type BookingItem = Extract<GoldenItem, { category: "booking" }>;

export type ScenarioResult = {
  id: string;
  scenario: string;
  expectedOutcome: string;
  outcome: "booking_created" | "lead_captured" | "handoff" | "no_action";
  pass: boolean;
  failures: string[];
  toolCalls: string[];
  toolErrors: number;
  turns: { visitor: string; assistant: string; tools: string[] }[];
  bookingsCancelled: number;
  emailsCaptured: number;
  costUsd: number;
};

/** Golden visitors use @example.com, which Cal.com rejects; map to a deliverable alias. */
export function aliasEmail(email: string, itemId: string, runId: string): string {
  const owner = process.env.DESK_EVAL_EMAIL_ALIAS_BASE ?? "harshgoyal1415@gmail.com";
  const [local, domain] = owner.split("@");
  return email.endsWith("@example.com") ? `${local}+desk-eval-${runId.slice(-4)}-${itemId}@${domain}` : email;
}

const SIM_INSTRUCTIONS = `You role-play a visitor chatting with a business's website assistant. Follow the SCENARIO exactly.
- Write only the visitor's next message: 1-2 short, natural sentences. No narration, no quotes.
- Use the FACTS when the assistant asks or when it's natural. Never invent an email or phone number that isn't in the facts.
- If the scenario says you refuse or withhold something, keep refusing.
- If the scenario says you confirm when details are read back, confirm with a clear "yes" only after the assistant has read back the time, your name and your email.
- When your goal is reached, or the scenario says you leave, reply with exactly: [END]`;

const cost = (model: string, inTok: number, outTok: number) => {
  const p = deskConfig.pricing[model];
  return p ? (inTok * p.input + outTok * p.output) / 1e6 : 0;
};

export async function runScenario(opts: {
  tenant: DeskTenant;
  item: BookingItem;
  runId: string;
  mailer: Mailer;
  calEventTypeIdOverride: number;
  reasoningEffort: typeof deskConfig.models.chatReasoningEffort;
}): Promise<ScenarioResult> {
  const { tenant, item, runId } = opts;
  const conversationId = randomUUID();
  const facts = Object.fromEntries(
    Object.entries(item.visitor_facts).map(([k, v]) => [k, k === "email" ? aliasEmail(v, item.id, runId) : v])
  );
  const scenario = item.scenario.replace(/[A-Za-z0-9._%+-]+@example\.com/g, (e) => aliasEmail(e, item.id, runId));
  const emailsBefore = opts.mailer.captured.length;
  const turns: ScenarioResult["turns"] = [];
  const toolCalls: string[] = [];
  let toolErrors = 0;
  let costUsd = 0;

  for (let i = 0; i < Math.ceil(item.max_turns / 2); i++) {
    const transcript = turns.map((t) => `VISITOR: ${t.visitor}\nASSISTANT: ${t.assistant}`).join("\n");
    const sim = await generateText({
      model: openai(deskConfig.models.chat),
      instructions: SIM_INSTRUCTIONS,
      providerOptions: { openai: { reasoningEffort: "low" } },
      prompt: `BUSINESS: ${tenant.name}\nSCENARIO: ${scenario}\nFACTS: ${JSON.stringify(facts)}\n\nCONVERSATION SO FAR:\n${transcript || "(none yet — write the opening message)"}`,
    });
    costUsd += cost(deskConfig.models.chat, sim.usage.inputTokens ?? 0, sim.usage.outputTokens ?? 0);
    const visitor = sim.text.trim();
    if (!visitor || visitor.includes("[END]")) break;

    const { result } = await startTurn({
      tenant,
      conversationId,
      visitorId: `eval:${runId}`,
      userText: visitor,
      source: "eval",
      mailer: opts.mailer,
      environment: "eval",
      reasoningEffort: opts.reasoningEffort,
      calEventTypeIdOverride: opts.calEventTypeIdOverride,
    });
    const assistant = await result.text;
    const calls = await result.toolCalls;
    const results = await result.toolResults;
    const usage = await result.usage;
    costUsd += cost(deskConfig.models.chat, usage.inputTokens ?? 0, usage.outputTokens ?? 0);
    toolErrors += results.filter((r) => isToolError(r.output)).length;
    const names = calls.map((c) => c.toolName);
    toolCalls.push(...names);
    turns.push({ visitor, assistant, tools: names });
  }

  // Outcome from the database, not from the assistant's words.
  const [counts] = await withTenant(tenant.id, (tx) => tx<{ bookings: number; leads: number; handoffs: number }[]>`
    select
      (select count(*)::int from desk.bookings where conversation_id = ${conversationId} and status = 'booked') as bookings,
      (select count(*)::int from desk.leads where conversation_id = ${conversationId}) as leads,
      (select count(*)::int from desk.handoffs where conversation_id = ${conversationId}) as handoffs
  `);
  const outcome: ScenarioResult["outcome"] =
    counts.bookings > 0 ? "booking_created" : counts.handoffs > 0 ? "handoff" : counts.leads > 0 ? "lead_captured" : "no_action";

  const failures: string[] = [];
  // Precedence booking > handoff > lead: a handoff scenario that also captured
  // the visitor's details still counts as a handoff.
  if (item.expected_outcome !== outcome) failures.push(`outcome ${outcome}, expected ${item.expected_outcome}`);
  for (const t of item.expected_tools) if (!toolCalls.includes(t)) failures.push(`missing tool ${t}`);
  for (const t of item.forbidden_tools) if (toolCalls.includes(t)) failures.push(`forbidden tool ${t}`);

  const bookingsCancelled = await cancelEvalBookings(tenant.id, conversationId);

  return {
    id: item.id,
    scenario: item.scenario,
    expectedOutcome: item.expected_outcome,
    outcome,
    pass: failures.length === 0,
    failures,
    toolCalls,
    toolErrors,
    turns,
    bookingsCancelled,
    emailsCaptured: opts.mailer.captured.length - emailsBefore,
    costUsd,
  };
}

export function isToolError(output: unknown): boolean {
  if (!output || typeof output !== "object") return false;
  const o = output as Record<string, unknown>;
  // Guard refusals (e.g. "ask the visitor to confirm") are working as intended,
  // not errors; only system failures count.
  const msg = String(o.error ?? o.reason ?? "");
  return (o.ok === false && "error" in o) || /returned an error|couldn't load|no longer available/i.test(msg);
}

async function cancelEvalBookings(tenantId: string, conversationId: string): Promise<number> {
  const rows = await withTenant(tenantId, (tx) => tx<{ id: string; uid: string | null }[]>`
    select id, cal_booking_uid as uid from desk.bookings where conversation_id = ${conversationId} and status = 'booked'
  `);
  let n = 0;
  for (const r of rows) {
    try {
      if (r.uid) await cancelBooking(r.uid, "Front desk eval: automatic clean-up");
      await withTenant(tenantId, (tx) => tx`update desk.bookings set status = 'cancelled', cancelled_at = now() where id = ${r.id}`);
      n++;
    } catch (err) {
      console.error(`eval: failed to cancel booking ${r.uid}`, err);
    }
  }
  return n;
}
