// npm run desk:revoke-owner -- --email owner@example.com --tenant harsh[,demo-tutoring]
// npm run desk:revoke-owner -- --email owner@example.com --tenant all [--delete-login]
//
// Removes dashboard access (desk.memberships rows). The login itself stays,
// so they can still sign in but see no business, unless --delete-login is
// passed, which deletes the Supabase Auth user too (their memberships go with it).
// Local-only: uses the service-role key and the admin DB connection.

import { createClient } from "@supabase/supabase-js";
import { adminDb, requireEnv } from "./lib/admin-db";

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

async function main() {
  const email = arg("email")?.trim().toLowerCase();
  const tenantArg = arg("tenant")?.trim();
  const deleteLogin = process.argv.includes("--delete-login");
  if (!email || (!tenantArg && !deleteLogin)) {
    throw new Error("Usage: npm run desk:revoke-owner -- --email <email> --tenant <slug>[,<slug>] | all [--delete-login]");
  }

  const sql = adminDb();
  try {
    const [user] = await sql<{ id: string }[]>`select id from auth.users where lower(email) = ${email}`;
    if (!user) {
      console.log(`No login exists for ${email}; nothing to revoke.`);
      return;
    }

    if (tenantArg && tenantArg !== "all") {
      for (const slug of tenantArg.split(",").map((s) => s.trim()).filter(Boolean)) {
        const [tenant] = await sql<{ id: string; name: string }[]>`select id, name from desk.tenants where slug = ${slug}`;
        if (!tenant) throw new Error(`Unknown tenant "${slug}"`);
        const removed = await sql`delete from desk.memberships where user_id = ${user.id} and tenant_id = ${tenant.id}`;
        console.log(removed.count ? `${email} → no longer owner of ${tenant.name}` : `${email} wasn't an owner of ${tenant.name}`);
      }
    } else if (tenantArg === "all") {
      const removed = await sql<{ name: string }[]>`
        delete from desk.memberships m using desk.tenants t
        where m.tenant_id = t.id and m.user_id = ${user.id}
        returning t.name
      `;
      console.log(removed.length ? `${email} → removed from: ${removed.map((r) => r.name).join(", ")}` : `${email} had no dashboard access`);
    }

    if (deleteLogin) {
      const supabase = createClient(requireEnv("NEXT_PUBLIC_SUPABASE_URL"), requireEnv("SUPABASE_SERVICE_ROLE_KEY"), {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { error } = await supabase.auth.admin.deleteUser(user.id);
      if (error) throw new Error(`Could not delete login: ${error.message}`);
      console.log(`Deleted the login for ${email} (they can no longer sign in)`);
    }

    const [left] = await sql<{ n: number }[]>`select count(*)::int as n from desk.memberships where user_id = ${user.id}`;
    if (!deleteLogin) console.log(`${email} now owns ${left.n} business${left.n === 1 ? "" : "es"}.`);
  } finally {
    await sql.end();
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
