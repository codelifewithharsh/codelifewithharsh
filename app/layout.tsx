import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { site } from "@/content/site";

// Used by the /desk pages; the public site sets its own (lib/fonts.ts), so
// don't preload this one everywhere.
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  preload: false,
});

const title = "Harsh Goyal, Software Engineer in Melbourne | Apps, Web & AI";
const description =
  "Software engineer in Melbourne. I shipped fintech features to 10M+ users and now build web apps, mobile apps and AI agents. Full Australian work rights.";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: title, template: "%s" },
  description,
  keywords: [
    "software engineer Melbourne",
    "Flutter developer",
    "React developer",
    "Next.js",
    "AI automation",
    "AI receptionist",
    "n8n",
    "websites for small business Melbourne",
  ],
  authors: [{ name: site.name, url: site.url }],
  openGraph: {
    title,
    description,
    type: "website",
    locale: "en_AU",
    siteName: site.name,
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export const viewport: Viewport = { themeColor: "#edf0f6" };

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-AU" className={inter.variable}>
      <body>
        {/* Site chrome lives in app/(site)/layout.tsx so /desk pages (the
            embeddable chat, dashboard) render without it. */}
        {children}
        <Analytics />
      </body>
    </html>
  );
}
