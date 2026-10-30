// One conversation in the read-only showcase (see ../../page.tsx).

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { deskConfig } from "@/lib/desk/config";
import { loadConversation } from "@/lib/desk/dashboard";
import { showcaseTenant } from "@/lib/desk/showcase";
import TranscriptView from "../../../_components/TranscriptView";


export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Demo dashboard · Conversation", robots: { index: false, follow: false } };

const UUID_RE = /^[0-9a-f-]{36}$/i;

export default async function ShowcaseConversationPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ key?: string }>;
}) {
  const [{ id }, { key }] = await Promise.all([params, searchParams]);
  const found = UUID_RE.test(id) ? await showcaseTenant(key) : null;
  if (!found) notFound();
  const data = await loadConversation(found.tenant.id, id);
  // Eval conversations stay hidden here, as on the showcase dashboard.
  if (!data || data.conversation.visitorId.startsWith("eval:")) notFound();

  return (
    <TranscriptView
      data={data}
      backHref={`/desk/showcase?${new URLSearchParams({ key: key! })}`}
      backLabel="Dashboard"
      timeZone={found.tenant.settings.timezone ?? deskConfig.timezone}
      redact
      theme={found.tenant.settings.mode === "shop" ? found.tenant.settings.theme : undefined}
    />
  );
}
