// One chat turn, shared by the API route (streamed) and the eval runner
// (consumed in full), so evals measure exactly what visitors get.

import { openai } from "@ai-sdk/openai";
import { streamText, type ModelMessage, type StreamTextOnEndCallback } from "ai";
import { deskConfig } from "../config";
import { numberSources, type Source } from "../retrieval/citations";
import { buildRetrievalQuery } from "../retrieval/query";
import { retrieve, type RetrievalResult } from "../retrieval/search";
import { buildInstructions, PROMPT_VERSION } from "./prompt";
import type { DeskTenant } from "./tenant";

export type ChatTurn = { role: "user" | "assistant"; text: string };

export type PreparedTurn = {
  retrieval: RetrievalResult;
  sources: Source[];
  /** The `<source>` blocks given to the model (also what the eval judge sees). */
  sourcesBlock: string;
  instructions: string;
  promptVersion: string;
};

/** Model context: the last few turns only. Retrieval context comes from `instructions`. */
const CONTEXT_TURNS = 10;

export async function prepareTurn(tenant: DeskTenant, history: ChatTurn[]): Promise<PreparedTurn> {
  const query = buildRetrievalQuery(history.filter((t) => t.role === "user").map((t) => t.text));
  const retrieval = await retrieve(tenant.id, query);
  const { sources, promptBlock } = numberSources(retrieval.chunks);
  return {
    retrieval,
    sources,
    sourcesBlock: promptBlock,
    instructions: buildInstructions(tenant, { sourcesBlock: promptBlock, weak: retrieval.weak }),
    promptVersion: PROMPT_VERSION,
  };
}

export type TraceContext = {
  conversationId: string;
  environment: string;
  /** Eval experiments override this; production uses the config default. */
  reasoningEffort?: typeof deskConfig.models.chatReasoningEffort;
};

export const DESK_TRACE_KEYS = [
  "sessionId",
  "tenant",
  "environment",
  "promptVersion",
  "bestSimilarity",
  "weakRetrieval",
] as const;

export type DeskTraceContext = Record<(typeof DESK_TRACE_KEYS)[number], string | number | boolean>;

export function deskTraceContext(tenant: DeskTenant, prepared: PreparedTurn, trace: TraceContext): DeskTraceContext {
  const { retrieval } = prepared;
  return {
    sessionId: trace.conversationId,
    tenant: tenant.slug,
    environment: trace.environment,
    promptVersion: prepared.promptVersion,
    bestSimilarity: +retrieval.bestSimilarity.toFixed(4),
    weakRetrieval: retrieval.weak,
  };
}

export function streamAnswer(
  tenant: DeskTenant,
  prepared: PreparedTurn,
  history: ChatTurn[],
  trace: TraceContext,
  onEnd?: StreamTextOnEndCallback
) {
  const messages: ModelMessage[] = history.slice(-CONTEXT_TURNS).map((t) => ({ role: t.role, content: t.text }));
  return streamText({
    model: openai(deskConfig.models.chat),
    instructions: prepared.instructions,
    messages,
    maxOutputTokens: 600,
    providerOptions: { openai: { reasoningEffort: trace.reasoningEffort ?? deskConfig.models.chatReasoningEffort } },
    // Only the keys listed in includeRuntimeContext reach telemetry. Retrieval
    // details are recorded as their own observation (observability/langfuse.ts).
    runtimeContext: deskTraceContext(tenant, prepared, trace),
    telemetry: {
      functionId: "desk-chat",
      includeRuntimeContext: Object.fromEntries(DESK_TRACE_KEYS.map((k) => [k, true])),
    },
    onEnd,
  });
}
