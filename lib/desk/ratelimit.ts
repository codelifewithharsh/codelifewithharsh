// Fixed-window rate limits in Postgres (desk.rate_limits), one atomic upsert
// per check. No extra vendor needed at this scale.
//
//   per visitor/IP: deskConfig.limits.visitorMessagesPerWindow per visitorWindowMinutes
//   per tenant:     settings.dailyMessageCap per day (Australia/Melbourne)

import { createHash } from "node:crypto";
import postgres from "postgres";
import { deskConfig } from "./config";

let client: postgres.Sql | undefined;
const sql = () =>
  (client ??= postgres(process.env.DESK_DATABASE_URL!, { prepare: false, max: 3, idle_timeout: 20 }));

/** Increments the counter for (key, window) and returns the new count. */
export async function hit(key: string, windowStart: Date): Promise<number> {
  const [row] = await sql()<{ count: number }[]>`
    insert into desk.rate_limits (key, window_start, count)
    values (${key}, ${windowStart}, 1)
    on conflict (key, window_start) do update set count = desk.rate_limits.count + 1
    returning count
  `;
  return row.count;
}

export function windowStart(now: Date, minutes: number): Date {
  const ms = minutes * 60_000;
  return new Date(Math.floor(now.getTime() / ms) * ms);
}

/** Start of the tenant's calendar day, as an instant. */
export function dayStart(now: Date, timeZone: string): Date {
  const ymd = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  return new Date(`${ymd}T00:00:00Z`); // a stable per-day key; exact offset doesn't matter
}

/** Hash so raw IPs are never stored. */
export const visitorKey = (ip: string) =>
  `ip:${createHash("sha256").update(`${process.env.DESK_RATE_LIMIT_SALT ?? "desk"}:${ip}`).digest("hex").slice(0, 32)}`;

export type LimitResult = { ok: true } | { ok: false; scope: "visitor" | "tenant"; retryAfterSeconds: number };

export async function checkLimits(opts: { ip: string; tenantId: string; dailyCap?: number; now?: Date }): Promise<LimitResult> {
  const now = opts.now ?? new Date();
  const { visitorMessagesPerWindow, visitorWindowMinutes, defaultTenantDailyMessageCap } = deskConfig.limits;

  const vw = windowStart(now, visitorWindowMinutes);
  const visitorCount = await hit(visitorKey(opts.ip), vw);
  if (visitorCount > visitorMessagesPerWindow) {
    const retry = Math.ceil((vw.getTime() + visitorWindowMinutes * 60_000 - now.getTime()) / 1000);
    return { ok: false, scope: "visitor", retryAfterSeconds: retry };
  }

  const cap = opts.dailyCap ?? defaultTenantDailyMessageCap;
  const tenantCount = await hit(`tenant:${opts.tenantId}`, dayStart(now, deskConfig.timezone));
  if (tenantCount > cap) return { ok: false, scope: "tenant", retryAfterSeconds: 3600 };

  return { ok: true };
}

export async function closeRateLimitDb() {
  await client?.end({ timeout: 5 });
  client = undefined;
}
