// Heading-aware markdown chunker.
//
// 1. Split the page into sections at headings, tracking the heading path.
// 2. Pack consecutive sections into chunks of up to `maxTokens`.
// 3. A section larger than `maxTokens` is split at block boundaries (then
//    sentences, then hard token windows), carrying ~`overlapTokens` forward.
// Every chunk is prefixed with "Page title > Heading path" so it embeds and
// reads with its context.

import { countTokens, decode, encode } from "gpt-tokenizer";
import { deskConfig } from "../config";

export type Chunk = {
  index: number;
  headingPath: string;
  /** Prefix + text. This is what gets embedded and shown to the model. */
  content: string;
  tokenCount: number;
};

export type ChunkOptions = {
  maxTokens: number;
  overlapTokens: number;
};

const DEFAULTS: ChunkOptions = {
  maxTokens: deskConfig.chunking.targetMaxTokens,
  overlapTokens: deskConfig.chunking.overlapTokens,
};

type Section = { path: string[]; heading: string | null; blocks: string[] };

const HEADING_RE = /^(#{1,6})\s+(.+?)\s*#*\s*$/;

export function splitSections(body: string): Section[] {
  const sections: Section[] = [];
  const stack: string[] = [];
  let current: Section = { path: [], heading: null, blocks: [] };
  let block: string[] = [];
  let inFence = false;

  const flushBlock = () => {
    const text = block.join("\n").trim();
    if (text) current.blocks.push(text);
    block = [];
  };

  for (const line of body.split("\n")) {
    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
    const heading = !inFence && HEADING_RE.exec(line);
    if (heading) {
      flushBlock();
      if (current.blocks.length) sections.push(current);
      const level = heading[1].length;
      stack.length = Math.min(stack.length, level - 1);
      stack[level - 1] = heading[2].trim();
      current = { path: stack.filter(Boolean), heading: line.trim(), blocks: [] };
    } else if (!inFence && line.trim() === "") {
      flushBlock();
    } else {
      block.push(line);
    }
  }
  flushBlock();
  if (current.blocks.length) sections.push(current);
  return sections;
}

function splitOversizedBlock(block: string, max: number): string[] {
  const sentences = block.split(/(?<=[.!?])\s+(?=[A-Z0-9*_(])/);
  if (sentences.length > 1 && sentences.every((s) => countTokens(s) <= max)) return sentences;
  const tokens = encode(block);
  const pieces: string[] = [];
  for (let i = 0; i < tokens.length; i += max) pieces.push(decode(tokens.slice(i, i + max)));
  return pieces;
}

/** Windows of whole blocks, each <= budget, carrying trailing blocks forward as overlap. */
function windowBlocks(blocks: string[], budget: number, overlap: number): string[][] {
  const units = blocks.flatMap((b) => (countTokens(b) > budget ? splitOversizedBlock(b, budget) : [b]));
  const windows: string[][] = [];
  let win: string[] = [];
  let winTokens = 0;

  for (const unit of units) {
    const t = countTokens(unit);
    if (win.length && winTokens + t > budget) {
      windows.push(win);
      // Carry trailing units forward up to the overlap budget.
      const carry: string[] = [];
      let carryTokens = 0;
      for (let i = win.length - 1; i >= 0; i--) {
        const ct = countTokens(win[i]);
        if (carryTokens + ct > overlap || carryTokens + ct + t > budget) break;
        carry.unshift(win[i]);
        carryTokens += ct;
      }
      // Last block alone is bigger than the overlap: carry its token tail instead.
      if (!carry.length && overlap > 0) {
        const tailTokens = Math.min(overlap, budget - t);
        if (tailTokens > 0) {
          const tail = decode(encode(win[win.length - 1]).slice(-tailTokens)).trim();
          if (tail) {
            carry.push(tail);
            carryTokens = countTokens(tail);
          }
        }
      }
      win = carry;
      winTokens = carryTokens;
    }
    win.push(unit);
    winTokens += t;
  }
  if (win.length) windows.push(win);
  return windows;
}

export function chunkDocument(title: string, body: string, opts: Partial<ChunkOptions> = {}): Chunk[] {
  const { maxTokens, overlapTokens } = { ...DEFAULTS, ...opts };
  const prefixFor = (paths: string[]) => (paths.length ? `${title} > ${paths.join(" | ")}` : title);
  const out: { paths: string[]; text: string }[] = [];

  let pending: { paths: string[]; texts: string[]; tokens: number } | null = null;
  const flush = () => {
    if (pending) out.push({ paths: pending.paths, text: pending.texts.join("\n\n") });
    pending = null;
  };

  for (const section of splitSections(body)) {
    const path = section.path.join(" > ");
    // Keep the heading inline so merged sections (e.g. FAQ questions) stay
    // attached to their own text, not just listed in the prefix.
    const blocks = section.heading ? [section.heading, ...section.blocks] : section.blocks;
    const text = blocks.join("\n\n");
    const tokens = countTokens(text);
    const prefixBudget = countTokens(prefixFor([path])) + 2;

    if (tokens + prefixBudget > maxTokens) {
      flush();
      for (const win of windowBlocks(blocks, maxTokens - prefixBudget, overlapTokens)) {
        out.push({ paths: [path], text: win.join("\n\n") });
      }
      continue;
    }

    const nextPaths = pending ? [...pending.paths, path] : [path];
    const projected = (pending?.tokens ?? 0) + tokens + countTokens(prefixFor(nextPaths)) + 2;
    if (pending && projected > maxTokens) flush();

    if (!pending) pending = { paths: [path], texts: [text], tokens };
    else {
      pending.paths.push(path);
      pending.texts.push(text);
      pending.tokens += tokens;
    }
  }
  flush();

  return out.map((c, index) => {
    const paths = c.paths.filter(Boolean);
    const content = `${prefixFor(paths)}\n\n${c.text}`;
    return { index, headingPath: paths.join(" | "), content, tokenCount: countTokens(content) };
  });
}
