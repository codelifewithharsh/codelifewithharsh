// Tenant-scoped database access for every desk request path.
//
// Connects as `desk_app` (no BYPASSRLS) over Supabase's transaction pooler.
// Each call opens a transaction, sets `app.tenant_id` for that transaction only,
// runs the callback and commits. RLS does the isolation; this file just makes the
// right thing the only easy thing.

import postgres from "postgres";
import { deskConfig } from "./config";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

let client: postgres.Sql | undefined;

function sql(): postgres.Sql {
  if (!client) {
    const url = process.env.DESK_DATABASE_URL;
    if (!url) throw new Error("DESK_DATABASE_URL is not set");
    client = postgres(url, {
      // Transaction pooler: prepared statements aren't shared across backends.
      prepare: false,
      max: 5,
      idle_timeout: 20,
      connect_timeout: 10,
    });
  }
  return client;
}

export type TenantTx = postgres.TransactionSql;

export async function withTenant<T>(tenantId: string, fn: (tx: TenantTx) => Promise<T>): Promise<T> {
  if (!UUID_RE.test(tenantId)) throw new Error("withTenant: tenantId must be a UUID");
  const result = await sql().begin(async (tx) => {
    // set_config(..., true) == SET LOCAL, but parameterisable. One round trip
    // sets the tenant and lets HNSW keep scanning when RLS filters rows out
    // (Supabase won't allow that setting on the function itself; BUILD_LOG).
    await tx`
      select set_config('app.tenant_id', ${tenantId}, true),
             set_config('hnsw.iterative_scan', 'relaxed_order', true)
    `;
    return fn(tx);
  });
  return result as T;
}

/** Widget path: tenant id if `siteKey` exists and `origin` is allowed, else null (caller returns 403). */
export async function resolveTenant(siteKey: string, origin: string | null): Promise<string | null> {
  if (!siteKey || !origin) return null;
  const rows = await sql()<{ id: string | null }[]>`
    select desk.resolve_tenant(${siteKey}, ${origin}) as id
  `;
  return rows[0]?.id ?? null;
}

export type PurgeResult = {
  tenants: { tenantSlug: string; retentionDays: number; conversationsDeleted: number; questionsDeleted: number }[];
  rateLimitRowsDeleted: number;
};

/**
 * Daily retention job (app/api/desk/cron/retention). desk_app can't delete
 * anything itself; these security-definer functions remove only expired data
 * (supabase/migrations/*_desk_retention.sql).
 */
export async function purgeExpired(defaultDays: number = deskConfig.retention.defaultDays): Promise<PurgeResult> {
  const tenants = await sql()<PurgeResult["tenants"]>`
    select tenant_slug as "tenantSlug", retention_days as "retentionDays",
           conversations_deleted as "conversationsDeleted", questions_deleted as "questionsDeleted"
    from desk.purge_expired(${defaultDays}::int)
  `;
  const [{ n }] = await sql()<{ n: number }[]>`select desk.purge_rate_limits() as n`;
  return { tenants: [...tenants], rateLimitRowsDeleted: n };
}

export async function closeDeskDb(): Promise<void> {
  await client?.end({ timeout: 5 });
  client = undefined;
}

type SiteKeyInfo = { id: string; allowedOrigins: string[] };
const siteKeyCache = new Map<string, { at: number; value: SiteKeyInfo | null }>();
const SITE_KEY_TTL_MS = 60_000;

/** Tenant id + allowed origins for a public site key (cached for a minute). */
export async function tenantBySiteKey(siteKey: string): Promise<SiteKeyInfo | null> {
  if (!siteKey || siteKey.length > 100) return null;
  const hit = siteKeyCache.get(siteKey);
  if (hit && Date.now() - hit.at < SITE_KEY_TTL_MS) return hit.value;
  const rows = await sql()<{ id: string; allowed_origins: string[] }[]>`
    select id, allowed_origins from desk.tenant_by_site_key(${siteKey})
  `;
  const value = rows[0] ? { id: rows[0].id, allowedOrigins: rows[0].allowed_origins } : null;
  siteKeyCache.set(siteKey, { at: Date.now(), value });
  return value;
}

/** Tenants an authenticated dashboard user is a member of. */
export async function tenantsForUser(userId: string): Promise<{ id: string; slug: string; name: string }[]> {
  if (!UUID_RE.test(userId)) return [];
  return sql()<{ id: string; slug: string; name: string }[]>`select id, slug, name from desk.tenants_for_user(${userId})`;
}
