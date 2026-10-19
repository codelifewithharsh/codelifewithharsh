// npm run desk:grant-owner -- --email owner@example.com --tenant harsh[,demo-tutoring]
//
// Invites a dashboard owner: creates the Supabase Auth user if needed (no
// password; they sign in by magic link) and adds desk.memberships rows.
// Local-only: uses the service-role key and the admin DB connection.

import { createClient } from "@supabase/supabase-js";
import { adminDb, requireEnv } from "./lib/admin-db";

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

async function main() {
  const email = arg("email")?.trim().toLowerCase();
  const slugs = arg("tenant")?.split(",").map((s) => s.trim()).filter(Boolean) ?? [];
  if (!email || !slugs.length) throw new Error("Usage: npm run desk:grant-owner -- --email <email> --tenant <slug>[,<slug>]");

  const sql = adminDb();
  try {
    const supabase = createClient(requireEnv("NEXT_PUBLIC_SUPABASE_URL"), requireEnv("SUPABASE_SERVICE_ROLE_KEY"), {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    let [user] = await sql<{ id: string }[]>`select id from auth.users where lower(email) = ${email}`;
    if (!user) {
      const { data, error } = await supabase.auth.admin.createUser({ email, email_confirm: true });
      if (error || !data.user) throw new Error(`Could not create user: ${error?.message}`);
      user = { id: data.user.id };
      console.log(`Created login for ${email}`);
    }

    for (const slug of slugs) {
      const [tenant] = await sql<{ id: string; name: string }[]>`select id, name from desk.tenants where slug = ${slug}`;
      if (!tenant) throw new Error(`Unknown tenant "${slug}"`);
      await sql`
        insert into desk.memberships (user_id, tenant_id) values (${user.id}, ${tenant.id})
        on conflict do nothing
      `;
      console.log(`${email} → owner of ${tenant.name}`);
    }
  } finally {
    await sql.end();
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
