import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { loadTenant } from "@/lib/desk/agent/tenant";
import { getDashboardAccess } from "@/lib/desk/auth";
import { deskConfig } from "@/lib/desk/config";
import { loadConversation } from "@/lib/desk/dashboard";
import TranscriptView from "../../../_components/TranscriptView";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Front desk · Conversation", robots: { index: false, follow: false } };

const UUID_RE = /^[0-9a-f-]{36}$/i;

export default async function ConversationPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ t?: string; eval?: string }>;
}) {
  const [{ id }, { t, eval: evalParam }] = await Promise.all([params, searchParams]);
  const access = await getDashboardAccess(t);
  if (!access) redirect("/desk/login");
  if (!access.current || !UUID_RE.test(id)) notFound();

  // RLS: a conversation from another tenant simply isn't found.
  const [data, tenant] = await Promise.all([loadConversation(access.current.id, id), loadTenant(access.current.id)]);
  if (!data) notFound();
  const back = `/desk/dashboard?${new URLSearchParams({ t: access.current.slug, ...(evalParam === "1" ? { eval: "1" } : {}) })}`;

  return (
    <TranscriptView
      data={data}
      backHref={back}
      backLabel={access.current.name}
      timeZone={tenant.settings.timezone ?? deskConfig.timezone}
      theme={tenant.settings.mode === "shop" ? tenant.settings.theme : undefined}
    />
  );
}
