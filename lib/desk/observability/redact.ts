// PII redaction for anything sent to tracing (PLAN.md §8: emails and phone
// numbers never reach Langfuse). Applied to inputs, outputs and metadata.

const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
// AU mobiles/landlines and international numbers: 8+ digits with optional
// +, spaces, dots, dashes or brackets. Requires 8 digits so years, prices and
// times ("2027", "$450", "4:00pm") survive.
const PHONE_RE = /(?<![\w$])\+?\(?\d[\d\s().-]{6,}\d(?![\w%])/g;

export function redactPII(text: string): string {
  return text.replace(EMAIL_RE, "[email]").replace(PHONE_RE, (m) => (m.replace(/\D/g, "").length >= 8 ? "[phone]" : m));
}

/** Deep-redacts strings inside JSON-like values. */
export function redactDeep<T>(value: T): T {
  if (typeof value === "string") return redactPII(value) as T;
  if (Array.isArray(value)) return value.map(redactDeep) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, redactDeep(v)])) as T;
  }
  return value;
}
