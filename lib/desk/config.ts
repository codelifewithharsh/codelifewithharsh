// Single source of truth for the front desk: model IDs, thresholds and limits.
// Any change here that affects behaviour gets a BUILD_LOG.md entry.

export const deskConfig = {
  models: {
    // Confirmed on developers.openai.com/api/docs/models/gpt-6-luna (2026-10-15).
    chat: "gpt-6-luna",
    // Luna is a reasoning model (default effort "medium"). For grounded Q&A,
    // "none" gave identical answers ~2x faster in a spot check (BUILD_LOG).
    chatReasoningEffort: "none" as "none" | "low" | "medium" | "high",
    // Eval judge: must be stronger than the chat model. GPT-6.1 Sol is positioned
    // as "near-Astra performance at a lower cost".
    judge: "gpt-6.1-sol",
  },
  // US$ per 1M tokens, OpenAI standard tier (model pages, 2026-10-17). Used
  // for cost estimates in eval reports; Langfuse computes its own.
  pricing: {
    "gpt-6-luna": { input: 0.1, cachedInput: 0.01, output: 0.5 },
    "gpt-6.1-sol": { input: 2, cachedInput: 0.1, output: 10 },
    "text-embedding-3-small": { input: 0.02, cachedInput: 0.02, output: 0 },
  } as Record<string, { input: number; cachedInput: number; output: number }>,
  embeddings: {
    // Confirmed on developers.openai.com/api/docs/guides/embeddings (2026-10-15).
    model: "text-embedding-3-small",
    // Must match `vector(1536)` in supabase/migrations/*_desk_schema.sql.
    dimensions: 1536,
    batchSize: 100,
  },
  chunking: {
    targetMinTokens: 300,
    targetMaxTokens: 500,
    overlapTokens: 50,
  },
  retrieval: {
    candidatesPerMethod: 20,
    rrfK: 60,
    topK: 5,
    // Below this best cosine similarity, the model is told the context is weak.
    minSimilarity: 0.3,
  },
  limits: {
    maxMessageChars: 1000,
    maxTurnsPerConversation: 30,
    visitorMessagesPerWindow: 20,
    visitorWindowMinutes: 10,
    defaultTenantDailyMessageCap: 500,
  },
  retention: {
    defaultDays: 90,
  },
  timezone: "Australia/Melbourne",
} as const;

export type DeskConfig = typeof deskConfig;
