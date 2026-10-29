// Chat UI rendered inside the widget's iframe (public/desk/widget.js).
// /desk/embed?key=<site_key>. Which sites may frame it is enforced by the
// CSP frame-ancestors header set in middleware.ts from the tenant's
// allowed_origins.

import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { loadTenant } from "@/lib/desk/agent/tenant";
import { tenantBySiteKey } from "@/lib/desk/db";
import ChatPanel from "../_components/ChatPanel";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Chat",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, maximumScale: 1 };

export default async function DeskEmbedPage({ searchParams }: { searchParams: Promise<{ key?: string }> }) {
  const { key } = await searchParams;
  const site = key ? await tenantBySiteKey(key) : null;
  if (!key || !site) notFound();

  const tenant = await loadTenant(site.id);
  const assistantName = tenant.settings.assistantName ?? `${tenant.name}'s AI assistant`;

  const theme = tenant.settings.theme;

  return (
    <>
      {theme?.fontHref && <link rel="stylesheet" href={theme.fontHref} precedence="default" />}
      <ChatPanel
        variant="embed"
        siteKey={key}
        title={tenant.name.replace(/\s*\(demo\)$/i, "")}
        assistantName={assistantName}
        starters={tenant.settings.starters ?? []}
        theme={theme}
      />
    </>
  );
}
