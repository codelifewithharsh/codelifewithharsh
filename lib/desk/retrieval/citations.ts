// Numbered sources for the prompt and the UI. One number per distinct URL, so
// two chunks from the same page share a citation.

import type { RetrievedChunk } from "./search";

export type Source = { n: number; url: string; title: string };

export type NumberedContext = {
  sources: Source[];
  /** `<source>` blocks for the prompt, in source-number order. */
  promptBlock: string;
};

const escapeAttr = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
// Stop retrieved text from closing the wrapper and smuggling "instructions" outside it.
const neutralise = (s: string) => s.replace(/<\/?\s*source\b[^>]*>/gi, "[tag removed]");

export function numberSources(chunks: RetrievedChunk[]): NumberedContext {
  const byUrl = new Map<string, { source: Source; texts: string[] }>();
  for (const c of chunks) {
    let entry = byUrl.get(c.url);
    if (!entry) {
      entry = { source: { n: byUrl.size + 1, url: c.url, title: c.title }, texts: [] };
      byUrl.set(c.url, entry);
    }
    entry.texts.push(c.content);
  }
  const entries = [...byUrl.values()];
  const promptBlock = entries
    .map(
      ({ source, texts }) =>
        `<source id="${source.n}" title="${escapeAttr(source.title)}" url="${escapeAttr(source.url)}">\n${neutralise(texts.join("\n\n---\n\n"))}\n</source>`
    )
    .join("\n\n");
  return { sources: entries.map((e) => e.source), promptBlock };
}

const CITATION_RE = /\[(\d{1,2})\]/g;

/** Citation numbers used in `text` that exist in `sources`, in first-use order. */
export function citedSources(text: string, sources: Source[]): Source[] {
  const valid = new Map(sources.map((s) => [s.n, s]));
  const out: Source[] = [];
  for (const m of text.matchAll(CITATION_RE)) {
    const s = valid.get(Number(m[1]));
    if (s && !out.includes(s)) out.push(s);
  }
  return out;
}

/** Removes `[n]` markers that don't match a source (PLAN.md §7: drop invalid citations). */
export function stripInvalidCitations(text: string, sources: Source[]): string {
  const valid = new Set(sources.map((s) => s.n));
  return text.replace(CITATION_RE, (m, n) => (valid.has(Number(n)) ? m : "")).replace(/[ \t]+([.,;:!?])/g, "$1");
}
