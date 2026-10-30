// Server-side checks the model can't talk its way around. Pure functions, unit-tested.

const norm = (s: string) => s.toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, " ").trim();

const AFFIRM =
  /\b(yes|yep|yeah|yup|confirm(ed)?|book (it|that|me in|that in)|go ahead|sounds good|that works|works for me|correct|please do|ok(ay)?|sure|perfect|great|do it|lock it in)\b/i;
// Words that mean the visitor is still changing or holding the booking.
const HOLD = /\b(wait|hold on|actually|cancel|change|instead|not yet|don't|do not|rather|hmm|let me check)\b/i;

export type GuardResult = { ok: true } | { ok: false; reason: string };

/**
 * book_call must quote the visitor's own confirming words. The quote has to
 * appear in the visitor's latest message, be affirmative, and that message
 * must not also be changing or pausing the booking.
 */
export function verifyConfirmation(latestVisitorMessage: string, quote: string): GuardResult {
  const msg = norm(latestVisitorMessage);
  const q = norm(quote);
  if (!q) return { ok: false, reason: "No confirmation quote. Ask the visitor to confirm the slot, name and email first." };
  if (!msg.includes(q)) {
    return { ok: false, reason: "The confirmation quote isn't in the visitor's latest message. Ask them to confirm first." };
  }
  if (!AFFIRM.test(q)) return { ok: false, reason: "The quoted words aren't a clear yes. Ask the visitor to confirm." };
  if (HOLD.test(msg)) return { ok: false, reason: "The visitor's latest message changes or pauses the booking. Clarify before booking." };
  return { ok: true };
}

/** The assistant must have read the details back (at least the email) before the visitor's yes. */
export function verifyReadBack(previousAssistantMessage: string, email: string): GuardResult {
  if (!previousAssistantMessage || !norm(previousAssistantMessage).includes(norm(email))) {
    return {
      ok: false,
      reason: "Read the slot, name and email back to the visitor and ask them to confirm before booking.",
    };
  }
  return { ok: true };
}

/**
 * capture_lead may only save contact details the visitor actually typed. The
 * model once invented an @example.com address (and claimed it had passed the
 * question on) when the visitor hadn't given any. Phones match on their last
 * 8 digits, so "0412 345 678" and "+61 412 345 678" are the same number.
 */
export function verifyContactFromVisitor(visitorMessages: string[], contact: { email?: string; phone?: string }): GuardResult {
  const typed = visitorMessages.map(norm).join("\n");
  const typedDigits = visitorMessages.map((m) => m.replace(/\D/g, ""));
  const emailOk = !contact.email || typed.includes(norm(contact.email));
  const last8 = contact.phone?.replace(/\D/g, "").slice(-8) ?? "";
  const phoneOk = !contact.phone || (last8.length === 8 && typedDigits.some((d) => d.includes(last8)));
  if (emailOk && phoneOk) return { ok: true };
  return {
    ok: false,
    reason: "Nothing was saved: use only an email or phone number the visitor typed in this chat. Ask them for one, and don't say their details were passed on.",
  };
}

/** Accepts AU and international numbers: 8–15 digits with optional + and separators. */
export function isPlausiblePhone(phone: string): boolean {
  if (!/^\+?[\d\s().-]+$/.test(phone.trim())) return false;
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 15;
}

/** Today's date (YYYY-MM-DD) in a timezone. */
export function todayIn(timeZone: string, now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

const addDays = (ymd: string, days: number) => {
  const d = new Date(`${ymd}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

/** Clamp a requested date range to [today, today + maxDays]; default is the next 7 days. */
export function clampRange(
  from: string | undefined,
  to: string | undefined,
  today: string,
  maxDays = 14
): { from: string; to: string } {
  const isYmd = (s?: string) => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s);
  let start = isYmd(from) && from! > today ? from! : today;
  const limit = addDays(today, maxDays);
  if (start > limit) start = limit;
  let end = isYmd(to) ? to! : addDays(start, 7);
  if (end < start) end = start;
  if (end > limit) end = limit;
  return { from: start, to: end };
}

/**
 * The slot being booked must be the one read back to the visitor: the
 * previous assistant message has to mention its weekday, day and month (in
 * the tenant timezone). Catches the model passing the wrong slotStart.
 */
export function verifySlotReadBack(previousAssistantMessage: string, slotIso: string, timeZone: string): GuardResult {
  const d = new Date(slotIso);
  const part = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-AU", { timeZone, ...opts }).format(d).toLowerCase();
  const text = norm(previousAssistantMessage);
  const day = part({ day: "numeric" });
  const weekdayOk = text.includes(part({ weekday: "short" })) || text.includes(part({ weekday: "long" }));
  const monthOk = text.includes(part({ month: "short" })) || text.includes(part({ month: "long" }));
  const dayOk = new RegExp(`\\b${day}(st|nd|rd|th)?\\b`).test(text);
  if (weekdayOk && dayOk && monthOk) return { ok: true };
  const label = new Intl.DateTimeFormat("en-AU", { timeZone, weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(d);
  return {
    ok: false,
    reason: `Not booked: slotStart is ${label}, which isn't the slot you read back. Use the slotStart of the slot the visitor confirmed.`,
  };
}

// "I don't have (any / that / specific …) information", "I don't know", etc.
// Not "I don't have your email": only information/details about the question.
const DONT_KNOW =
  /\b(?:i|we)\s+(?:do not|don't)\s+have\s+(?:(?:any|that|this|the|specific|enough|more|further)\s+)*(?:information|info|details)\b|\bi\s+(?:do not|don't)\s+know\b/;

/**
 * Safety net for rule 14: the reply tells the visitor it doesn't have the
 * information but mark_unanswered wasn't called, so the question would be
 * missing from the owner's gaps report. The turn then logs it itself.
 */
// "The website doesn't say whether…": a gap phrased about the content.
const NOT_SAID = /\b(?:website|it|they)\s+(?:does not|doesn't)\s+(?:say|mention|specify|list)\b/;

/**
 * Shop mode keeps a mark_unanswered call only when the reply admits the gap.
 * The model decides on tool calls before writing, and in live tests it logged
 * questions it then answered (offers, "can I use it daily?").
 */
export function replyAdmitsGap(replyText: string): boolean {
  const t = norm(replyText);
  return DONT_KNOW.test(t) || NOT_SAID.test(t);
}

export function shouldAutoLogUnanswered(replyText: string, toolNames: string[]): boolean {
  return !toolNames.includes("mark_unanswered") && DONT_KNOW.test(norm(replyText));
}
