import type { Metadata } from "next";
import WorkGrid from "./WorkGrid";
import { getSiteSettings } from "@/lib/settings";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Work — Projects and Case Studies | Harsh Goyal",
  description:
    "Fintech work at Zeta (PayZapp, Pluxee), AI products like Nourish, n8n automations and websites — built by Harsh Goyal, software engineer in Melbourne.",
  alternates: { canonical: "/work" },
};

export default async function WorkPage() {
  const settings = await getSiteSettings();

  return (
    <main className="bg-[#f5f5f7] min-h-screen pt-[52px]">
      <div className="max-w-[1200px] mx-auto px-6 py-20">
        <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#0066cc] mb-4">Work</p>
        <h1 className="text-[40px] md:text-[56px] font-semibold text-[#1d1d1f] tracking-[-0.025em] leading-[1.05] mb-4">
          Everything I&apos;ve built
        </h1>
        <p className="text-[17px] text-[#1d1d1f]/65 leading-[1.6] max-w-[640px] mb-10">
          Professional work at Zeta, products I&apos;ve shipped solo, AI automations and websites.
        </p>
        <WorkGrid installs={settings.nourishInstalls} />
      </div>
    </main>
  );
}
