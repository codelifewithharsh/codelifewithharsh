// Retention job (Phase 4): runs desk.purge_expired() as desk_app against the
// real database, with two throwaway tenants removed (cascade) afterwards.
// Note: the purge applies to every tenant, exactly as the daily cron does, so
// any real data past its retention period is removed too. Needs
// DESK_ADMIN_DATABASE_URL and DESK_DATABASE_URL in .env.local; skipped otherwise.

import postgres from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { closeDeskDb, purgeExpired, type PurgeResult } from "../db";
import { isCronAuthorized } from "../origin";

const ADMIN_URL = process.env.DESK_ADMIN_DATABASE_URL;
const APP_URL = process.env.DESK_DATABASE_URL;

describe("isCronAuthorized", () => {
  it("accepts only the exact bearer secret", () => {
    expect(isCronAuthorized("Bearer s3cret-value", "s3cret-value")).toBe(true);
    expect(isCronAuthorized("Bearer wrong-value", "s3cret-value")).toBe(false);
    expect(isCronAuthorized("s3cret-value", "s3cret-value")).toBe(false);
    expect(isCronAuthorized(null, "s3cret-value")).toBe(false);
    expect(isCronAuthorized("Bearer ", "")).toBe(false);
  });
});

type Fixture = { id: string; slug: string; oldConv: string; newConv: string; leadId: string };

async function createTenant(admin: postgres.Sql, label: string, settings: Record<string, unknown>): Promise<Fixture> {
  const run = `${label}-${Date.now().toString(36)}`;
  return admin.begin(async (tx) => {
    const [{ id, slug }] = await tx<{ id: string; slug: string }[]>`
      insert into desk.tenants (slug, name, site_key, owner_email, settings)
      values (${`test-ret-${run}`}, ${`Retention test ${label}`}, ${`pk_test_ret_${run.replace(/-/g, "_")}`}, 'ret-test@example.com', ${tx.json(settings as never)})
      returning id, slug
    `;
    // One conversation last active 30 days ago, one today.
    const [old] = await tx<{ id: string }[]>`
      insert into desk.conversations (tenant_id, visitor_id, started_at, last_message_at)
      values (${id}, 'visitor-old', now() - interval '30 days', now() - interval '30 days') returning id
    `;
    const [fresh] = await tx<{ id: string }[]>`insert into desk.conversations (tenant_id, visitor_id) values (${id}, 'visitor-new') returning id`;
    await tx`insert into desk.messages (tenant_id, conversation_id, role, content) values (${id}, ${old.id}, 'user', 'old message')`;
    await tx`insert into desk.messages (tenant_id, conversation_id, role, content) values (${id}, ${fresh.id}, 'user', 'new message')`;
    const [lead] = await tx<{ id: string }[]>`
      insert into desk.leads (tenant_id, conversation_id, name, email, need) values (${id}, ${old.id}, 'Lead', 'lead@example.com', 'need') returning id
    `;
    await tx`
      insert into desk.unanswered_questions (tenant_id, conversation_id, question, created_at)
      values (${id}, ${old.id}, 'old question', now() - interval '30 days'), (${id}, ${fresh.id}, 'new question', now())
    `;
    return { id, slug, oldConv: old.id, newConv: fresh.id, leadId: lead.id };
  });
}

describe.skipIf(!ADMIN_URL || !APP_URL)("desk retention purge", () => {
  let admin: postgres.Sql;
  let short: Fixture; // retentionDays: 7 → the 30-day-old conversation expires
  let standard: Fixture; // default 90 days → nothing expires
  let result: PurgeResult;

  beforeAll(async () => {
    admin = postgres(ADMIN_URL!, { prepare: false, max: 1 });
    short = await createTenant(admin, "short", { retentionDays: 7 });
    standard = await createTenant(admin, "standard", {});
    result = await purgeExpired(); // as desk_app, like the cron route
  }, 60_000);

  afterAll(async () => {
    const ids = [short?.id, standard?.id].filter(Boolean) as string[];
    if (ids.length) await admin`delete from desk.tenants where id in ${admin(ids)}`;
    await closeDeskDb();
    await admin?.end();
  });

  const count = async (table: string, tenantId: string) =>
    (await admin<{ n: number }[]>`select count(*)::int as n from ${admin("desk." + table)} where tenant_id = ${tenantId}`)[0].n;

  it("reports each tenant with its retention period", () => {
    const s = result.tenants.find((t) => t.tenantSlug === short.slug);
    const d = result.tenants.find((t) => t.tenantSlug === standard.slug);
    expect(s).toMatchObject({ retentionDays: 7, conversationsDeleted: 1, questionsDeleted: 1 });
    expect(d).toMatchObject({ retentionDays: 90, conversationsDeleted: 0, questionsDeleted: 0 });
  });

  it("deletes the expired conversation, its messages and its old question", async () => {
    const [{ n }] = await admin<{ n: number }[]>`select count(*)::int as n from desk.conversations where id = ${short.oldConv}`;
    expect(n).toBe(0);
    expect(await count("messages", short.id)).toBe(1);
    expect(await count("unanswered_questions", short.id)).toBe(1);
  });

  it("keeps the lead as a business record, unlinked from the deleted chat", async () => {
    const [lead] = await admin<{ conversation_id: string | null }[]>`select conversation_id from desk.leads where id = ${short.leadId}`;
    expect(lead).toBeDefined();
    expect(lead.conversation_id).toBeNull();
  });

  it("leaves a tenant with the default 90 days untouched", async () => {
    expect(await count("conversations", standard.id)).toBe(2);
    expect(await count("messages", standard.id)).toBe(2);
    expect(await count("unanswered_questions", standard.id)).toBe(2);
  });

  it("desk_app still can't delete anything directly", async () => {
    const app = postgres(APP_URL!, { prepare: false, max: 1 });
    try {
      await expect(app`delete from desk.messages where tenant_id = ${standard.id}`).rejects.toThrow(/permission denied/);
    } finally {
      await app.end();
    }
  });
});
