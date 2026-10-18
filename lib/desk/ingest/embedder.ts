import { openai } from "@ai-sdk/openai";
import { embed, embedMany } from "ai";
import { deskConfig } from "../config";

const model = () => openai.embeddingModel(deskConfig.embeddings.model);

export async function embedTexts(texts: string[]): Promise<{ embeddings: number[][]; tokens: number }> {
  const embeddings: number[][] = [];
  let tokens = 0;
  for (let i = 0; i < texts.length; i += deskConfig.embeddings.batchSize) {
    const batch = texts.slice(i, i + deskConfig.embeddings.batchSize);
    const result = await embedMany({ model: model(), values: batch, maxParallelCalls: 2 });
    embeddings.push(...result.embeddings);
    tokens += result.usage?.tokens ?? 0;
  }
  assertDims(embeddings);
  return { embeddings, tokens };
}

export async function embedQuery(text: string): Promise<{ embedding: number[]; tokens: number }> {
  const result = await embed({ model: model(), value: text });
  assertDims([result.embedding]);
  return { embedding: result.embedding, tokens: result.usage?.tokens ?? 0 };
}

function assertDims(vectors: number[][]) {
  const want = deskConfig.embeddings.dimensions;
  const bad = vectors.find((v) => v.length !== want);
  if (bad) throw new Error(`Embedding has ${bad.length} dims; config and schema expect ${want}`);
}

/** pgvector text literal. */
export function toVectorLiteral(v: number[]): string {
  return `[${v.join(",")}]`;
}
