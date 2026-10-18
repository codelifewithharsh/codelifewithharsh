// Langfuse tracing via OpenTelemetry. Off unless LANGFUSE_PUBLIC_KEY and
// LANGFUSE_SECRET_KEY are set, so local runs and CI work without an account.
//
// One trace per visitor message: session = conversation id, tags = tenant and
// environment, version = prompt version. Retrieval is its own observation with
// chunk ids and scores. Inputs, outputs and metadata pass through redactPII.

import { LangfuseSpanProcessor } from "@langfuse/otel";
import { propagateAttributes, startObservation } from "@langfuse/tracing";
import { LangfuseVercelAiSdkIntegration } from "@langfuse/vercel-ai-sdk";
import { NodeSDK } from "@opentelemetry/sdk-node";
import { registerTelemetry } from "ai";
import type { RetrievalResult } from "../retrieval/search";
import { redactDeep, redactPII } from "./redact";

const state = globalThis as unknown as { __deskTracing?: { processor: LangfuseSpanProcessor } };

export const tracingConfigured = () => Boolean(process.env.LANGFUSE_PUBLIC_KEY && process.env.LANGFUSE_SECRET_KEY);
const active = () => Boolean(state.__deskTracing);

/** Idempotent. Called from instrumentation.ts (Next.js) and the eval runner. */
export function initTracing(): boolean {
  if (state.__deskTracing) return true;
  if (!tracingConfigured()) return false;
  const processor = new LangfuseSpanProcessor({
    baseUrl: process.env.LANGFUSE_BASE_URL ?? process.env.LANGFUSE_BASEURL,
    mask: ({ data }) => redactDeep(data),
  });
  new NodeSDK({ spanProcessors: [processor] }).start();
  registerTelemetry(new LangfuseVercelAiSdkIntegration());
  state.__deskTracing = { processor };
  return true;
}

/** Serverless functions can freeze after the response; flush before that. */
export async function flushTracing(): Promise<void> {
  await state.__deskTracing?.processor.forceFlush();
}

export type DeskTraceAttributes = {
  conversationId: string;
  tenant: string;
  environment: string;
  promptVersion: string;
  traceName?: string;
  extraTags?: string[];
};

export function withDeskTrace<T>(attrs: DeskTraceAttributes, fn: () => T): T {
  if (!active()) return fn();
  return propagateAttributes(
    {
      traceName: attrs.traceName ?? "desk-chat",
      sessionId: attrs.conversationId,
      tags: [`tenant:${attrs.tenant}`, `env:${attrs.environment}`, ...(attrs.extraTags ?? [])],
      version: attrs.promptVersion,
      // Langfuse environments must be lowercase [a-z0-9_-], <= 40 chars.
      environment: attrs.environment.toLowerCase().replace(/[^a-z0-9_-]/g, "-").slice(0, 40),
      metadata: { tenant: attrs.tenant },
    },
    fn
  );
}

/** Records retrieval as a `retriever` observation in the current trace. */
export function recordRetrieval(r: RetrievalResult): void {
  if (!active()) return;
  startObservation(
    "retrieval",
    {
      input: { query: redactPII(r.query) },
      output: r.chunks.map((c) => ({
        chunkId: c.chunkId,
        url: c.url,
        similarity: +c.similarity.toFixed(4),
        vectorRank: c.vectorRank,
        textRank: c.textRank,
        rrfScore: +c.rrfScore.toFixed(5),
      })),
      metadata: {
        bestSimilarity: +r.bestSimilarity.toFixed(4),
        weakRetrieval: r.weak,
        embeddingTokens: r.embeddingTokens,
      },
    },
    { asType: "retriever" }
  ).end();
}
