// Local-only admin connection (the `postgres` role) for migrations, seeding and
// ingest. Never imported by app code and never configured on Vercel.

import postgres from "postgres";

export function loadLocalEnv(): void {
  try {
    process.loadEnvFile(".env.local");
  } catch {
    // CI or a shell that already exports the variables.
  }
}

export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    console.error(`${name} is not set. Add it to .env.local (see docs/front-desk/BUILD_LOG.md).`);
    process.exit(1);
  }
  return value;
}

export function adminDb(): postgres.Sql {
  loadLocalEnv();
  return postgres(requireEnv("DESK_ADMIN_DATABASE_URL"), { prepare: false, max: 1 });
}
