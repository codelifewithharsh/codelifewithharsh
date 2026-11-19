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
    /** IANA timezone for dates on the dashboard. Defaults to deskConfig.timezone. */
    timezone: z.string().optional(),
    /** Read-only dashboard at /desk/showcase?key=<site key>, no sign-in (demo tenants only). */
    showcaseDashboard: z.boolean().optional(),
    /** "shop" = product assistant: no booking, leads or handoffs; product cards and link buttons instead. */
    mode: z.enum(["front-desk", "shop"]).optional(),
    /** Shop mode: one-line personality for the prompt. */
    persona: z.string().optional(),
    /** Shop mode: the only links the assistant may share (as buttons), by kind. */
    links: z.record(z.string(), z.object({ label: z.string(), url: z.url(), when: z.string() })).optional(),
    /** Shop mode: products the assistant may show as cards. `image` is a path on this app (public/). */
    catalog: z
      .array(
        z.object({
          handle: z.string(),
          name: z.string(),
          tagline: z.string(),
          kind: z.enum(["single", "combo"]),
          price: z.number(),
          compareAt: z.number().nullable(),
          url: z.url(),
          image: z.string(),
        })
      )
      .optional(),
    /** Chat look. Omit for the default dark theme. */
    theme: z
      .object({
        background: z.string(),
        surface: z.string(),
        text: z.string(),
        muted: z.string(),
        accent: z.string(),
        accentText: z.string(),
        border: z.string(),
        fontFamily: z.string(),
        headingFamily: z.string().optional(),
        /** Google Fonts stylesheet for the families above. */
        fontHref: z.string().optional(),
        /** Avatar shown in the header and next to replies (path on this app). */
        avatar: z.string().optional(),
        greeting: z.string().optional(),
        subtitle: z.string().optional(),
        /** White-label: hide the "Powered by" credit under the input. */
        hidePoweredBy: z.boolean().optional(),
      })
      .optional(),
  })
  .loose();

export type TenantSettings = z.infer<typeof settingsSchema>;
export type CatalogProduct = NonNullable<TenantSettings["catalog"]>[number];
export type ChatTheme = NonNullable<TenantSettings["theme"]>;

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
