// Read-only dashboard for demo tenants, no sign-in: /desk/showcase?key=<site key>.
// Only tenants with settings.showcaseDashboard = true; the site key is already
// public (it's in the widget's script tag). Eval traffic is never shown and
// emails and phone numbers are hidden.

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { deskConfig } from "@/lib/desk/config";
import { loadDashboard, loadShopInsights } from "@/lib/desk/dashboard";
import { showcaseTenant } from "@/lib/desk/showcase";
import DashboardView from "../_components/DashboardView";
import ShopDashboard from "../_components/ShopDashboard";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Demo dashboard", robots: { index: false, follow: false } };

export default async function ShowcasePage({ searchParams }: { searchParams: Promise<{ key?: string }> }) {
  const { key } = await searchParams;
  const found = await showcaseTenant(key);
  if (!found) notFound();
  const { tenant, demoSite } = found;
  const shopMode = tenant.settings.mode === "shop";
  const [d, insights] = await Promise.all([loadDashboard(tenant.id), shopMode ? loadShopInsights(tenant.id) : null]);
  const name = tenant.name.replace(/\s*\((concept )?demo\)$/i, "");
  const props = {
    tenantName: name,
    kicker: `${tenant.settings.assistantName ?? "AI assistant"} · owner dashboard (live demo)`,
    note: "Last 30 days · read-only view · contact details hidden",
    data: d,
    conversationHref: (id: string) => `/desk/showcase/conversations/${id}?${new URLSearchParams({ key: key! })}`,
    timeZone: tenant.settings.timezone ?? deskConfig.timezone,
    redact: true,
    controls: demoSite && (
      <a href={demoSite} className="rounded-full bg-white/10 px-4 py-2 text-white/80 hover:bg-white/15 hover:text-white">
        ← Back to the demo site
      </a>
    ),
  };

  if (insights) return <ShopDashboard {...props} insights={insights} settings={tenant.settings} />;
  return <DashboardView {...props} />;
}
