import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "@/components/wedding/admin/admin.css";
import "@/components/wedding/host/host.css";
import HostDashboard from "@/components/wedding/host/HostDashboard";
import { WEDDING_PRODUCT } from "@/lib/wedding/config";
import { getDashboard } from "@/lib/wedding/host-queries";
import { weddingOrigin } from "@/lib/wedding/site-url";

export const metadata: Metadata = { title: `Your guest list · ${WEDDING_PRODUCT.name}` };

export default async function HostPage({ params }: { params: Promise<{ hostToken: string }> }) {
  const { hostToken } = await params;
  const dashboard = await getDashboard(hostToken);
  if (!dashboard) notFound();
  return <HostDashboard hostToken={hostToken} initial={dashboard.data} isDemo={dashboard.isDemo} origin={await weddingOrigin()} now={Date.now()} />;
}
