import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { loadTenant } from "@/lib/desk/agent/tenant";
import { getDashboardAccess } from "@/lib/desk/auth";
import { deskConfig } from "@/lib/desk/config";
import { loadDashboard, loadShopInsights } from "@/lib/desk/dashboard";
import DashboardView from "../_components/DashboardView";
import ShopDashboard from "../_components/ShopDashboard";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Front desk · Dashboard", robots: { index: false, follow: false } };

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ t?: string; eval?: string }> }) {
  const { t, eval: evalParam } = await searchParams;
  const access = await getDashboardAccess(t);
  if (!access) redirect("/desk/login");
  if (!access.current) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-white/70">
        Signed in as {access.user.email}, but this account doesn&apos;t manage any business yet.
      </main>
    );
  }

  const includeEval = evalParam === "1";
  const tenant = access.current;
  const settings = (await loadTenant(tenant.id)).settings;
  const shopMode = settings.mode === "shop";
  const [d, insights] = await Promise.all([
    loadDashboard(tenant.id, { includeEval }),
    shopMode ? loadShopInsights(tenant.id, { includeEval }) : null,
  ]);
  const q = (extra: Record<string, string>) => new URLSearchParams({ t: tenant.slug, ...(includeEval ? { eval: "1" } : {}), ...extra }).toString();

  const controls = (
    <>
      {access.tenants.length > 1 && (
        <nav className="flex gap-1 rounded-xl bg-white/5 p-1" aria-label="Business">
          {access.tenants.map((x) => (
            <Link
              key={x.id}
              href={`/desk/dashboard?${new URLSearchParams({ t: x.slug, ...(includeEval ? { eval: "1" } : {}) })}`}
              className={`rounded-lg px-3 py-1.5 ${x.id === tenant.id ? "bg-white/15 text-white" : "text-white/60 hover:text-white"}`}
            >
              {x.name}
            </Link>
          ))}
        </nav>
      )}
      <Link
        href={`/desk/dashboard?${new URLSearchParams({ t: tenant.slug, ...(includeEval ? {} : { eval: "1" }) })}`}
        className="text-white/60 hover:text-white"
      >
        {includeEval ? "Hide test data" : "Show test data"}
      </Link>
      <form action="/desk/auth/signout" method="post">
        <button className="text-white/60 hover:text-white">Sign out</button>
      </form>
    </>
  );
  const props = {
    tenantName: tenant.name,
    note: `Last 30 days${includeEval ? " · including eval/test traffic" : ""}`,
    data: d,
    conversationHref: (id: string) => `/desk/dashboard/conversations/${id}?${q({})}`,
    timeZone: settings.timezone ?? deskConfig.timezone,
    controls,
  };

  if (insights) return <ShopDashboard {...props} kicker={`${settings.assistantName ?? "AI assistant"} · owner dashboard`} insights={insights} settings={settings} />;
  return <DashboardView {...props} kicker="AI front desk" />;
}
