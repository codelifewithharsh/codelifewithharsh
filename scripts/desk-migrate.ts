// npm run desk:migrate [-- --dry-run | --yes]
// Applies supabase/migrations/* to the project with the Supabase CLI, which
// records what ran in `supabase_migrations.schema_migrations`.

import { spawnSync } from "node:child_process";
import { loadLocalEnv, requireEnv } from "./lib/admin-db";

loadLocalEnv();
const url = requireEnv("DESK_ADMIN_DATABASE_URL");
const extra = ["--dry-run", "--yes"].filter((flag) => process.argv.includes(flag));

const result = spawnSync("supabase", ["db", "push", "--db-url", url, ...extra], { stdio: "inherit" });
process.exit(result.status ?? 1);
