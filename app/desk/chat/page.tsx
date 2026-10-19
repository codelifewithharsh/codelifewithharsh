// Plain full-page chat for testing the front desk (Phase 1).
// /desk/chat?key=<site_key>. Hidden in production builds unless DESK_TEST_PAGE=1.

import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { loadTenant } from "@/lib/desk/agent/tenant";
import { resolveTenant } from "@/lib/desk/db";
import ChatPanel from "../_components/ChatPanel";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Front desk test chat",
  robots: { index: false, follow: false },
};

export default async function DeskChatPage({ searchParams }: { searchParams: Promise<{ key?: string }> }) {
  if (process.env.NODE_ENV === "production" && process.env.DESK_TEST_PAGE !== "1") notFound();

  const { key } = await searchParams;
  if (!key) notFound();

  // Same check the widget gets: the key must be allowed on this page's origin.
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? (host?.startsWith("localhost") ? "http" : "https");
  const tenantId = host ? await resolveTenant(key, `${proto}://${host}`) : null;
  if (!tenantId) notFound();

  const tenant = await loadTenant(tenantId);
  const assistantName = tenant.settings.assistantName ?? `${tenant.name}'s AI assistant`;

  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-2xl flex-col px-4 pb-6 pt-10">
      <p className="text-xs uppercase tracking-[0.18em] text-white/40">Front desk · test page</p>
      <h1 className="mt-2 text-2xl font-semibold text-white">{tenant.name}</h1>
      <ChatPanel
        siteKey={key}
        assistantName={assistantName}
        starters={tenant.settings.starters ?? []}
      />
    </main>
  );
}
