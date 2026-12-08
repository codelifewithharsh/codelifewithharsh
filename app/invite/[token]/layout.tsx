import type { Metadata, Viewport } from "next";
import PrivateWeddingRoot from "@/components/wedding/PrivateWeddingRoot";
import "@/components/wedding/invite/invite.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export const viewport: Viewport = { themeColor: "#1f0510" };

export default function InviteLayout({ children }: { children: React.ReactNode }) {
  return <PrivateWeddingRoot backdrop="#1f0510">{children}</PrivateWeddingRoot>;
}
