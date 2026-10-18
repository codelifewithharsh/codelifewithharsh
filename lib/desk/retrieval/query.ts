// Builds the retrieval query from the conversation (PLAN.md §7): the last user
// message, plus the previous user message when the last one is short or reads
// like a follow-up ("and for Year 10?", "what about Saturdays?").

const FOLLOW_UP_RE =
  /^(and|also|what about|how about|and what|so|then|ok(ay)?|is that|does that|do they|what if|same for|for (year|yr|the))\b|\b(it|that|this|those|these|they|them)\b/i;

const wordCount = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

export function isFollowUp(text: string): boolean {
  return wordCount(text) < 6 || FOLLOW_UP_RE.test(text.trim());
}

/** `userTurns` in chronological order, user messages only. */
export function buildRetrievalQuery(userTurns: string[]): string {
  const turns = userTurns.map((t) => t.trim()).filter(Boolean);
  const last = turns.at(-1) ?? "";
  const previous = turns.at(-2);
  return previous && isFollowUp(last) ? `${previous}\n${last}` : last;
}
