import type { Metadata, Viewport } from "next";
import PrivateWeddingRoot from "@/components/wedding/PrivateWeddingRoot";

// Admin and host dashboards, without the site header and footer.
// The public /weddings page is in app/(site)/weddings.

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export const viewport: Viewport = { themeColor: "#fff8ec" };

export default function PrivateWeddingsLayout({ children }: { children: React.ReactNode }) {
  return <PrivateWeddingRoot>{children}</PrivateWeddingRoot>;
}
