import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import FluidCursor from "@/components/FluidCursor";
import ScrollProgressBar from "@/components/ScrollProgressBar";
import PageTransition from "@/components/PageTransition";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { site } from "@/content/site";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const title = "Harsh Goyal — Software Engineer in Melbourne | Apps, Web & AI Automation";
const description =
  "Melbourne-based software engineer. Shipped fintech features to 10M+ users; now building web apps, mobile apps and AI automation. Full Australian work rights.";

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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-AU" className={inter.variable}>
      <body>
        <FluidCursor />
        <SiteHeader />
        <ScrollProgressBar />
        <PageTransition>{children}</PageTransition>
        <SiteFooter />
        <Analytics />
      </body>
    </html>
  );
}
