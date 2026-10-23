// Origin rules for the widget, kept pure so they're unit-tested.

/**
 * API requests are accepted from the tenant's own site(s), or from this app's
 * origin (the widget iframe at /desk/embed and the test page). Which sites may
 * show that iframe is enforced by the browser via frameAncestors() below.
 */
export function isAllowedOrigin(origin: string | null, selfOrigin: string, allowedOrigins: string[]): boolean {
  if (!origin) return false;
  return origin === selfOrigin || allowedOrigins.includes(origin);
}

/** CSP frame-ancestors value for /desk/embed. Unknown site keys can't be framed anywhere. */
export function frameAncestors(allowedOrigins: string[] | null): string {
  if (!allowedOrigins) return "frame-ancestors 'none'";
  const safe = allowedOrigins.filter((o) => /^https?:\/\/[a-z0-9.-]+(:\d+)?$/i.test(o));
  return `frame-ancestors ${["'self'", ...safe].join(" ")}`;
}

/** Vercel Cron sends `Authorization: Bearer <CRON_SECRET>`. Constant-time compare. */
export function isCronAuthorized(header: string | null, secret: string): boolean {
  if (!secret || !header) return false;
  const expected = `Bearer ${secret}`;
  if (header.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= header.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}
