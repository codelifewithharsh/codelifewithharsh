import { z } from "zod";
import { withTenant } from "../db";

const settingsSchema = z
  .object({
    assistantName: z.string().optional(),
    businessSummary: z.string().optional(),
    bookingLabel: z.string().optional(),
    starters: z.array(z.string()).optional(),
    noOutcomePromises: z.array(z.string()).optional(),
    noAdviceTopics: z.array(z.string()).optional(),
    dailyMessageCap: z.number().optional(),
    retentionDays: z.number().optional(),
  })
  .loose();

export type TenantSettings = z.infer<typeof settingsSchema>;

export type DeskTenant = { id: string; slug: string; name: string; settings: TenantSettings };

/** Loads the tenant row through RLS: only works for the tenant being scoped to. */
export async function loadTenant(tenantId: string): Promise<DeskTenant> {
  const [row] = await withTenant(tenantId, (tx) =>
    tx<{ id: string; slug: string; name: string; settings: unknown }[]>`
      select id, slug, name, settings from desk.tenants
    `
  );
  if (!row) throw new Error("Tenant not found");
  return { id: row.id, slug: row.slug, name: row.name, settings: settingsSchema.parse(row.settings ?? {}) };
}
