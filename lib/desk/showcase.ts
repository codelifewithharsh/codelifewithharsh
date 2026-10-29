// Read-only showcase dashboard (/desk/showcase?key=<site key>) for demo tenants.
// Opt-in per tenant (settings.showcaseDashboard); the site key is already
// public, since it ships in the widget's script tag.

import { loadTenant } from "./agent/tenant";
import { tenantBySiteKey } from "./db";

export async function showcaseTenant(key: string | undefined) {
  const site = key ? await tenantBySiteKey(key) : null;
  if (!site) return null;
  const tenant = await loadTenant(site.id);
  if (!tenant.settings.showcaseDashboard) return null;
  return { tenant, demoSite: site.allowedOrigins.find((o) => o.startsWith("https://")) };
}
