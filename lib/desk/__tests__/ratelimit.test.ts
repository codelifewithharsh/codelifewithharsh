// Rate limiting against the real database (skipped without credentials).

import { randomUUID } from "node:crypto";
import postgres from "postgres";
import { afterAll, describe, expect, it } from "vitest";
import { deskConfig } from "../config";
import { checkLimits, closeRateLimitDb, dayStart, hit, visitorKey, windowStart } from "../ratelimit";

const ADMIN_URL = process.env.DESK_ADMIN_DATABASE_URL;
const APP_URL = process.env.DESK_DATABASE_URL;

describe("window helpers", () => {
  it("windowStart floors to the window", () => {
    expect(windowStart(new Date("2026-10-18T10:07:31Z"), 10).toISOString()).toBe("2026-10-18T10:00:00.000Z");
  });
  it("dayStart keys by the Melbourne calendar day", () => {
    expect(dayStart(new Date("2026-10-18T14:00:00Z"), "Australia/Melbourne").toISOString().slice(0, 10)).toBe("2026-10-19");
  });
  it("visitorKey hashes the IP", () => {
    expect(visitorKey("203.0.113.7")).toMatch(/^ip:[0-9a-f]{32}$/);
    expect(visitorKey("203.0.113.7")).not.toContain("203.0.113.7");
  });
});

describe.skipIf(!ADMIN_URL || !APP_URL)("rate limits (database)", () => {
  const ip = `test-${randomUUID()}`;
  const tenantId = randomUUID();
  const now = new Date("2030-01-01T00:01:00Z"); // isolated window

  afterAll(async () => {
    const admin = postgres(ADMIN_URL!, { prepare: false, max: 1 });
    await admin`delete from desk.rate_limits where key in (${visitorKey(ip)}, ${`tenant:${tenantId}`})`;
    await admin.end();
    await closeRateLimitDb();
  });

  it("counts atomically under concurrency", async () => {
    const key = `test:${randomUUID()}`;
    const counts = await Promise.all(Array.from({ length: 10 }, () => hit(key, now)));
    expect([...counts].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    const admin = postgres(ADMIN_URL!, { prepare: false, max: 1 });
    await admin`delete from desk.rate_limits where key = ${key}`;
    await admin.end();
  });

  it(`blocks a visitor after ${deskConfig.limits.visitorMessagesPerWindow} messages in a window`, async () => {
    const n = deskConfig.limits.visitorMessagesPerWindow;
    for (let i = 0; i < n; i++) expect((await checkLimits({ ip, tenantId, dailyCap: 1000, now })).ok).toBe(true);
    const blocked = await checkLimits({ ip, tenantId, dailyCap: 1000, now });
    expect(blocked).toMatchObject({ ok: false, scope: "visitor" });
    // Next window starts fresh.
    const later = new Date(now.getTime() + deskConfig.limits.visitorWindowMinutes * 60_000);
    expect((await checkLimits({ ip, tenantId, dailyCap: 1000, now: later })).ok).toBe(true);
  });

  it("blocks a tenant after its daily cap", async () => {
    const t = randomUUID();
    const r1 = await checkLimits({ ip: `a-${t}`, tenantId: t, dailyCap: 2, now });
    const r2 = await checkLimits({ ip: `b-${t}`, tenantId: t, dailyCap: 2, now });
    const r3 = await checkLimits({ ip: `c-${t}`, tenantId: t, dailyCap: 2, now });
    expect([r1.ok, r2.ok, r3.ok]).toEqual([true, true, false]);
    expect(r3).toMatchObject({ scope: "tenant" });
    const admin = postgres(ADMIN_URL!, { prepare: false, max: 1 });
    await admin`delete from desk.rate_limits where key like ${`%${t}%`} or key in (${visitorKey(`a-${t}`)}, ${visitorKey(`b-${t}`)}, ${visitorKey(`c-${t}`)})`;
    await admin.end();
  });
});
