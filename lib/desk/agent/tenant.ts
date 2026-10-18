import { z } from "zod";
import { withTenant } from "../db";

const settingsSchema = z
  .object({
    assistantName: z.string().optional(),
    businessSummary: z.string().optional(),
    bookingLabel: z.string().optional(),
    /** Length of the Cal.com event, used to fit slots inside booking windows. */
    bookingLengthMinutes: z.number().int().positive().optional(),
    /** Business hours for bookings (tenant timezone). Omit to offer every Cal.com slot. */
    bookingWindows: z
      .array(z.object({ days: z.array(z.number().int().min(0).max(6)), start: z.string(), end: z.string() }))
      .optional(),
    starters: z.array(z.string()).optional(),
    noOutcomePromises: z.array(z.string()).optional(),
    noAdviceTopics: z.array(z.string()).optional(),
    dailyMessageCap: z.number().optional(),
    retentionDays: z.number().optional(),
  })
  .loose();

export type TenantSettings = z.infer<typeof settingsSchema>;

export type DeskTenant = {
  id: string;
  slug: string;
  name: string;
  ownerEmail: string;
  calEventTypeId: number | null;
  settings: TenantSettings;
};

/** Loads the tenant row through RLS: only works for the tenant being scoped to. */
export async function loadTenant(tenantId: string): Promise<DeskTenant> {
  const [row] = await withTenant(tenantId, (tx) =>
    tx<{ id: string; slug: string; name: string; owner_email: string; cal_event_type_id: string | null; settings: unknown }[]>`
      select id, slug, name, owner_email, cal_event_type_id, settings from desk.tenants
    `
  );
  if (!row) throw new Error("Tenant not found");
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    ownerEmail: row.owner_email,
    calEventTypeId: row.cal_event_type_id === null ? null : Number(row.cal_event_type_id),
    settings: settingsSchema.parse(row.settings ?? {}),
  };
}
