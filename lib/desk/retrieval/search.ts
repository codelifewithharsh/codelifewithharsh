import { deskConfig } from "../config";
import { withTenant, type TenantTx } from "../db";
import { embedQuery, toVectorLiteral } from "../ingest/embedder";

export type RetrievedChunk = {
  chunkId: string;
  documentId: string;
  url: string;
  title: string;
  headingPath: string;
  content: string;
  similarity: number;
  textScore: number | null;
  vectorRank: number | null;
  textRank: number | null;
  rrfScore: number;
};

export type RetrievalResult = {
  query: string;
  chunks: RetrievedChunk[];
  bestSimilarity: number;
  /** Best cosine similarity below `minSimilarity`: the model is told context is weak. */
  weak: boolean;
  embeddingTokens: number;
};

type Row = {
  chunk_id: string;
  document_id: string;
  url: string;
  title: string;
  heading_path: string;
  content: string;
  similarity: number;
  text_score: number | null;
  vector_rank: number | null;
  text_rank: number | null;
  rrf_score: number;
};

export type MatchOptions = { matchCount?: number; candidateCount?: number; rrfK?: number };

/** Runs `desk.match_chunks` inside an existing tenant transaction. */
export async function matchChunks(
  tx: TenantTx,
  embedding: number[],
  queryText: string,
  opts: MatchOptions = {}
): Promise<RetrievedChunk[]> {
  const { topK, candidatesPerMethod, rrfK } = deskConfig.retrieval;
  // hnsw.iterative_scan is set per transaction by withTenant().
  const rows = await tx<Row[]>`
    select * from desk.match_chunks(
      ${toVectorLiteral(embedding)}::extensions.vector,
      ${queryText},
      ${opts.matchCount ?? topK},
      ${opts.candidateCount ?? candidatesPerMethod},
      ${opts.rrfK ?? rrfK}
    )
  `;
  return rows.map((r) => ({
    chunkId: r.chunk_id,
    documentId: r.document_id,
    url: r.url,
    title: r.title,
    headingPath: r.heading_path,
    content: r.content,
    similarity: Number(r.similarity),
    textScore: r.text_score === null ? null : Number(r.text_score),
    vectorRank: r.vector_rank,
    textRank: r.text_rank,
    rrfScore: Number(r.rrf_score),
  }));
}

export async function retrieve(tenantId: string, query: string, opts: MatchOptions = {}): Promise<RetrievalResult> {
  const { embedding, tokens } = await embedQuery(query);
  const chunks = await withTenant(tenantId, (tx) => matchChunks(tx, embedding, query, opts));
  const bestSimilarity = chunks.reduce((m, c) => Math.max(m, c.similarity), 0);
  return {
    query,
    chunks,
    bestSimilarity,
    weak: bestSimilarity < deskConfig.retrieval.minSimilarity,
    embeddingTokens: tokens,
  };
}
