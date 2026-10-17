// npm run desk:role-password
// Sets the `desk_app` login password from DESK_APP_PASSWORD (in .env.local).
// Kept out of the migration so the password is never committed.

import { adminDb, requireEnv } from "./lib/admin-db";

async function main() {
  const sql = adminDb();
  const password = requireEnv("DESK_APP_PASSWORD");

  if (password.length < 24 || !/^[A-Za-z0-9]+$/.test(password)) {
    console.error("DESK_APP_PASSWORD must be 24+ letters/digits only (it goes into a URL).");
    process.exit(1);
  }

  try {
    const [{ stmt }] = await sql<{ stmt: string }[]>`
      select format('alter role desk_app with password %L', ${password}::text) as stmt
    `;
    await sql.unsafe(stmt);
    console.log("desk_app password set.");
  } finally {
    await sql.end();
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
