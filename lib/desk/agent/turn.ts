// One chat turn, shared by the API route (streamed) and the eval runner
// (consumed in full), so evals measure exactly what visitors get.
//
// The server is the source of truth for history: each turn saves the
// visitor's message and every model response message (text, tool calls,
// tool results) and rebuilds the model context from the database. Clients
// only send the new message, so they can't forge earlier turns or tool results.

import { openai } from "@ai-sdk/openai";
import { isStepCount, streamText, type ModelMessage } from "ai";
import { deskConfig } from "../config";
import { withTenant } from "../db";
import type { Mailer } from "../integrations/email";
import { citedSources, numberSources, type Source } from "../retrieval/citations";
import { buildRetrievalQuery, isFollowUp } from "../retrieval/query";
import { retrieve, type RetrievalResult } from "../retrieval/search";
import { replyAdmitsGap, shouldAutoLogUnanswered } from "./guards";
import { buildInstructions, buildShopInstructions, promptVersionFor } from "./prompt";
import type { DeskTenant } from "./tenant";
import { buildTools, logUnansweredQuestion } from "./tools";

export type ChatTurn = { role: "user" | "assistant"; text: string };

export type PreparedTurn = {
  retrieval: RetrievalResult;
  sources: Source[];
  /** The `<source>` blocks given to the model (also what the eval judge sees). */
  sourcesBlock: string;
  instructions: string;
  promptVersion: string;
};

/** Model context: messages from the last N visitor turns. */
const CONTEXT_USER_TURNS = 6;
const MAX_TOOL_STEPS = 5;

export class ConversationError extends Error {}
export class TurnLimitError extends Error {}

/**
 * Shop mode: a follow-up like "can I use it daily?" names no product, because
 * the product came from the assistant's reply. Add the catalogue names that
 * reply mentioned so retrieval finds that product's page.
 */
function withMentionedProducts(query: string, tenant: DeskTenant, transcript: ChatTurn[]): string {
  const catalog = tenant.settings.catalog;
  const lastUser = transcript.findLast((t) => t.role === "user")?.text ?? "";
  const lastReply = transcript.findLast((t) => t.role === "assistant")?.text.toLowerCase();
  if (tenant.settings.mode !== "shop" || !catalog || !lastReply || !isFollowUp(lastUser)) return query;
  // Short form as replies use it: "Morning Dew", "Repair & Defend Duo" → "repair &".
  const short = (name: string) => name.toLowerCase().replace(/^the /, "").split(" ").slice(0, 2).join(" ");
  const names = catalog.map((p) => p.name).filter((n) => lastReply.includes(short(n)));
  return names.length ? `${query}\n${names.join(", ")}` : query;
}

export async function prepareTurn(tenant: DeskTenant, transcript: ChatTurn[]): Promise<PreparedTurn> {
  const baseQuery = buildRetrievalQuery(transcript.filter((t) => t.role === "user").map((t) => t.text));
  const query = withMentionedProducts(baseQuery, tenant, transcript);
  const retrieval = await retrieve(tenant.id, query);
  const { sources, promptBlock } = numberSources(retrieval.chunks);
  return {
    retrieval,
    sources,
    sourcesBlock: promptBlock,
    instructions: (tenant.settings.mode === "shop" ? buildShopInstructions : buildInstructions)(tenant, {
      sourcesBlock: promptBlock,
      weak: retrieval.weak,
    }),
    promptVersion: promptVersionFor(tenant),
  };
}

type Row = { role: "user" | "assistant" | "tool"; content: string; model_message: ModelMessage | null };

/** Rebuilds model messages (from the last N visitor turns) and a plain transcript. */
async function loadHistory(tenantId: string, conversationId: string) {
  const rows = await withTenant(tenantId, (tx) => tx<Row[]>`
    select role, content, model_message from (
      select role, content, model_message, created_at, id
      from desk.messages
      where conversation_id = ${conversationId}
      order by created_at desc, id desc
      limit 80
    ) recent
    order by created_at, id
  `);
  // Start at a visitor message so no tool result is orphaned from its call.
  const userIdx = rows.flatMap((r, i) => (r.role === "user" ? [i] : []));
  const from = userIdx.at(-CONTEXT_USER_TURNS) ?? userIdx[0] ?? 0;
  const messages: ModelMessage[] = rows
    .slice(from)
    .map((r) => r.model_message ?? ({ role: r.role === "user" ? "user" : "assistant", content: r.content } as ModelMessage));
  const transcript: ChatTurn[] = rows
    .filter((r) => (r.role === "user" || r.role === "assistant") && r.content.trim())
    .map((r) => ({ role: r.role as ChatTurn["role"], text: r.content }));
  return { messages, transcript };
}

const textOf = (m: ModelMessage): string =>
  typeof m.content === "string"
    ? m.content
    : m.content
        .map((p) => (p.type === "text" ? p.text : ""))
        .join("")
        .trim();

const toolNamesIn = (messages: ModelMessage[]): string[] =>
  messages.flatMap((m) =>
    m.role === "assistant" && typeof m.content !== "string" ? m.content.flatMap((p) => (p.type === "tool-call" ? [p.toolName] : [])) : []
  );

/** What happened after the reply was saved (the eval runner reads this). */
export type TurnOutcome = { autoLoggedUnanswered: boolean };

function toolSummary(m: ModelMessage): string {
  if (typeof m.content === "string") return m.content;
  return m.content
    .map((p) => (p.type === "tool-result" ? `${p.toolName}: ${JSON.stringify(p.output).slice(0, 300)}` : ""))
    .filter(Boolean)
    .join("\n");
}

export type TurnOptions = {
  tenant: DeskTenant;
  conversationId: string;
  visitorId: string;
  userText: string;
  source: "chat" | "eval";
  mailer: Mailer;
  environment: string;
  reasoningEffort?: typeof deskConfig.models.chatReasoningEffort;
  calEventTypeIdOverride?: number;
};

export async function startTurn(o: TurnOptions) {
  const { tenant, conversationId } = o;

  // Insert-or-touch the conversation and save the visitor's message. A
  // conversation id that belongs to another tenant fails RLS here.
  let tooLong = false;
  try {
    await withTenant(tenant.id, async (tx) => {
      const [{ n }] = await tx<{ n: number }[]>`
        select count(*)::int as n from desk.messages where conversation_id = ${conversationId} and role = 'user'
      `;
      if (n >= deskConfig.limits.maxTurnsPerConversation) {
        tooLong = true;
        return;
      }
      await tx`
        insert into desk.conversations (id, tenant_id, visitor_id)
        values (${conversationId}, ${tenant.id}, ${o.visitorId})
        on conflict (id) do update set last_message_at = now()
      `;
      await tx`
        insert into desk.messages (tenant_id, conversation_id, role, content, model_message, created_at)
        values (${tenant.id}, ${conversationId}, 'user', ${o.userText},
                ${tx.json({ role: "user", content: o.userText })}, clock_timestamp())
      `;
    });
  } catch (err) {
    throw new ConversationError(err instanceof Error ? err.message : String(err));
  }
  if (tooLong) throw new TurnLimitError();

  const history = await loadHistory(tenant.id, conversationId);
  const prepared = await prepareTurn(tenant, history.transcript);
  const previousAssistantMessage =
    [...history.transcript.slice(0, -1)].reverse().find((t) => t.role === "assistant")?.text ?? "";

  const queuedGaps: string[] = [];
  const tools = buildTools({
    tenant,
    conversationId,
    source: o.source,
    mailer: o.mailer,
    latestVisitorMessage: o.userText,
    previousAssistantMessage,
    transcript: history.transcript,
    calEventTypeIdOverride: o.calEventTypeIdOverride,
    queueGap: tenant.settings.mode === "shop" ? (q) => void queuedGaps.push(q) : undefined,
  });

  let finish!: (o: TurnOutcome) => void;
  const outcome = new Promise<TurnOutcome>((resolve) => (finish = resolve));

  const result = streamText({
    model: openai(deskConfig.models.chat),
    instructions: prepared.instructions,
    messages: history.messages,
    tools,
    stopWhen: isStepCount(MAX_TOOL_STEPS),
    maxOutputTokens: 600,
    providerOptions: {
      openai: {
        reasoningEffort: o.reasoningEffort ?? deskConfig.models.chatReasoningEffort,
        // One tool at a time, so each decision sees the previous tool's result
        // (parallel mark_unanswered + handoff led to claims of handoffs the guard had blocked).
        parallelToolCalls: false,
      },
    },
    // Only these keys reach telemetry; retrieval has its own observation.
    runtimeContext: {
      sessionId: conversationId,
      tenant: tenant.slug,
      environment: o.environment,
      promptVersion: prepared.promptVersion,
      bestSimilarity: +prepared.retrieval.bestSimilarity.toFixed(4),
      weakRetrieval: prepared.retrieval.weak,
    },
    telemetry: {
      functionId: "desk-chat",
      includeRuntimeContext: {
        sessionId: true,
        tenant: true,
        environment: true,
        promptVersion: true,
        bestSimilarity: true,
        weakRetrieval: true,
      },
    },
    onEnd: async ({ responseMessages, text }) => {
      try {
        const cited = citedSources(text, prepared.sources);
        await withTenant(tenant.id, async (tx) => {
          for (const [i, m] of responseMessages.entries()) {
            const isFinal = m.role === "assistant" && i === responseMessages.length - 1;
            await tx`
              insert into desk.messages (tenant_id, conversation_id, role, content, sources, model_message, created_at)
              values (${tenant.id}, ${conversationId}, ${m.role === "tool" ? "tool" : "assistant"},
                      ${m.role === "tool" ? toolSummary(m) : textOf(m)},
                      ${tx.json(isFinal ? cited : [])}, ${tx.json(m as never)}, clock_timestamp())
            `;
          }
        });
      } catch (err) {
        console.error("desk chat: saving response messages failed", err);
      }

      // Rule 14 safety net: said "I don't have that information" without logging it.
      let autoLoggedUnanswered = false;
      try {
        const replyText = responseMessages.filter((m) => m.role === "assistant").map(textOf).join(" ");
        if (shouldAutoLogUnanswered(replyText, toolNamesIn(responseMessages))) {
          await logUnansweredQuestion(tenant.id, conversationId, o.userText, o.source);
          autoLoggedUnanswered = true;
        }
        if (queuedGaps.length && replyAdmitsGap(replyText)) {
          for (const q of queuedGaps) await logUnansweredQuestion(tenant.id, conversationId, q, o.source);
        }
      } catch (err) {
        console.error("desk chat: auto-logging an unanswered question failed", err);
      }
      finish({ autoLoggedUnanswered });
    },
  });

  return { result, prepared, outcome };
}
