// Required test (PLAN.md §6): with `desk_app` set to tenant A, tenant B's rows
// are invisible and unwritable in every tenant-scoped table.
//
// Runs against the real database. Fixtures are two throwaway tenants created by
// the admin role and removed (cascade) afterwards. Needs DESK_ADMIN_DATABASE_URL
// and DESK_DATABASE_URL in .env.local; skipped otherwise.

import postgres from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { deskConfig } from "../config";
import { closeDeskDb, resolveTenant, withTenant } from "../db";

const ADMIN_URL = process.env.DESK_ADMIN_DATABASE_URL;
const APP_URL = process.env.DESK_DATABASE_URL;

const TENANT_TABLES = [
  "documents",
  "chunks",
  "conversations",
  "messages",
  "leads",
  "bookings",
  "handoffs",
  "unanswered_questions",
] as const;

type Fixture = { id: string; siteKey: string; origin: string; conversationId: string };

function unitVector(): string {
  const v = new Array<number>(deskConfig.embeddings.dimensions).fill(0);
  v[0] = 1;
  return `[${v.join(",")}]`;
}

async function createTenant(admin: postgres.Sql, label: string): Promise<Fixture> {
  const run = `${label}-${Date.now().toString(36)}`;
  const origin = `https://${run}.test`;
  const siteKey = `pk_test_${run.replace(/-/g, "_")}`;

  return admin.begin(async (tx) => {
    const [{ id }] = await tx<{ id: string }[]>`
      insert into desk.tenants (slug, name, site_key, allowed_origins, owner_email)
      values (${`test-rls-${run}`}, ${`RLS test ${label}`}, ${siteKey}, ${[origin]}, 'rls-test@example.com')
      returning id
    `;
    const [doc] = await tx<{ id: string }[]>`
      insert into desk.documents (tenant_id, url, title, content_hash)
      values (${id}, ${`${origin}/page`}, 'Page', 'hash') returning id
    `;
    await tx`
      insert into desk.chunks (tenant_id, document_id, chunk_index, content, heading_path, embedding, token_count)
      values (${id}, ${doc.id}, 0, ${`secret content for ${label}`}, 'Page', ${unitVector()}::vector, 5)
    `;
    const [conv] = await tx<{ id: string }[]>`
      insert into desk.conversations (tenant_id, visitor_id) values (${id}, 'visitor') returning id
    `;
    await tx`insert into desk.messages (tenant_id, conversation_id, role, content) values (${id}, ${conv.id}, 'user', 'hi')`;
    await tx`insert into desk.leads (tenant_id, conversation_id, name, email, need) values (${id}, ${conv.id}, 'Lead', 'lead@example.com', 'need')`;
    await tx`insert into desk.bookings (tenant_id, conversation_id, cal_booking_id, start_time, name, email) values (${id}, ${conv.id}, ${`cal-${run}`}, now(), 'B', 'b@example.com')`;
    await tx`insert into desk.handoffs (tenant_id, conversation_id, reason) values (${id}, ${conv.id}, 'test')`;
    await tx`insert into desk.unanswered_questions (tenant_id, conversation_id, question) values (${id}, ${conv.id}, 'q?')`;
    return { id, siteKey, origin, conversationId: conv.id };
  }) as Promise<Fixture>;
}

describe.skipIf(!ADMIN_URL || !APP_URL)("desk RLS tenant isolation", () => {
  let admin: postgres.Sql;
  let app: postgres.Sql;
  let a: Fixture;
  let b: Fixture;

  beforeAll(async () => {
    admin = postgres(ADMIN_URL!, { prepare: false, max: 1 });
    app = postgres(APP_URL!, { prepare: false, max: 1 });
    a = await createTenant(admin, "a");
    b = await createTenant(admin, "b");
  });

  afterAll(async () => {
    if (a && b) await admin`delete from desk.tenants where id in (${a.id}, ${b.id})`;
    await closeDeskDb();
    await app?.end();
    await admin?.end();
  });

  it("connects as desk_app, which cannot bypass RLS", async () => {
    const [role] = await app<{ rolname: string; rolbypassrls: boolean; rolsuper: boolean }[]>`
      select rolname, rolbypassrls, rolsuper from pg_roles where rolname = current_user
    `;
    expect(role).toEqual({ rolname: "desk_app", rolbypassrls: false, rolsuper: false });
  });

  it.each(TENANT_TABLES)("%s: tenant A sees its own rows and none of tenant B's", async (table) => {
    const counts = await withTenant(a.id, async (tx) => {
      const [own] = await tx<{ n: number }[]>`select count(*)::int as n from ${tx("desk." + table)} where tenant_id = ${a.id}`;
      const [other] = await tx<{ n: number }[]>`select count(*)::int as n from ${tx("desk." + table)} where tenant_id = ${b.id}`;
      const [all] = await tx<{ n: number }[]>`select count(*)::int as n from ${tx("desk." + table)}`;
      return { own: own.n, other: other.n, all: all.n };
    });
    expect(counts.own).toBeGreaterThan(0); // proves the test isn't vacuous
    expect(counts.other).toBe(0);
    expect(counts.all).toBe(counts.own);
  });

  it("tenants: tenant A can read only its own tenant row", async () => {
    const ids = await withTenant(a.id, (tx) => tx<{ id: string }[]>`select id from desk.tenants`);
    expect(ids.map((r) => r.id)).toEqual([a.id]);
  });

  it.each([...TENANT_TABLES, "tenants"])("%s: no rows at all when no tenant is set", async (table) => {
    const [{ n }] = await app<{ n: number }[]>`select count(*)::int as n from ${app("desk." + table)}`;
    expect(n).toBe(0);
  });

  it("rejects writing a row for tenant B while scoped to tenant A", async () => {
    await expect(
      withTenant(a.id, (tx) => tx`
        insert into desk.unanswered_questions (tenant_id, question) values (${b.id}, 'cross-tenant write')
      `)
    ).rejects.toThrow(/row-level security/i);
  });

  it("cannot update tenant B's conversation while scoped to tenant A", async () => {
    const updated = await withTenant(a.id, (tx) => tx`
      update desk.conversations set visitor_id = 'hijacked' where id = ${b.conversationId}
    `);
    expect(updated.count).toBe(0);
  });

  it("cannot attach a row to tenant B's conversation (composite FK)", async () => {
    await expect(
      withTenant(a.id, (tx) => tx`
        insert into desk.messages (tenant_id, conversation_id, role, content)
        values (${a.id}, ${b.conversationId}, 'user', 'smuggled')
      `)
    ).rejects.toThrow();
  });

  it("has no write access to tenants and no access to the public schema", async () => {
    await expect(
      withTenant(a.id, (tx) => tx`update desk.tenants set name = 'x' where id = ${a.id}`)
    ).rejects.toThrow(/permission denied/i);
    await expect(app`select count(*) from public.contact_messages`).rejects.toThrow(/permission denied/i);
  });

  it("resolve_tenant needs both the site key and an allowed origin", async () => {
    expect(await resolveTenant(a.siteKey, a.origin)).toBe(a.id);
    expect(await resolveTenant(a.siteKey, b.origin)).toBeNull();
    expect(await resolveTenant(a.siteKey, null)).toBeNull();
    expect(await resolveTenant("pk_does_not_exist", a.origin)).toBeNull();
  });
});
