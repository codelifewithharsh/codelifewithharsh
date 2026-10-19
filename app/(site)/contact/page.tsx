import type { Metadata } from "next";
import Link from "next/link";
import { getSiteSettings, telHref } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Contact | Harsh Goyal",
  description: "Get in touch with Harsh Goyal, a software engineer in Melbourne, VIC.",
};

export default async function ContactPage() {
  const settings = await getSiteSettings();

  return (
    <main className="min-h-screen bg-[#1d1d1f] text-white">
      <div className="mx-auto max-w-3xl px-6 pt-32 pb-24">
        <nav className="mb-10 text-sm text-white/50">
          <Link href="/" className="hover:text-white transition-colors">
            ← Home
          </Link>
          <span className="mx-2">/</span>
          <span className="text-white/70">Contact</span>
        </nav>

        <header className="mb-12">
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight">
            Get in touch
          </h1>
          <p className="mt-4 text-white/60 text-lg leading-relaxed max-w-xl">
            Hiring for a role, have a project in mind, or a question about a workshop?
            I reply within one business day (AEST).
          </p>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-14">
          <Link
            href="/#contact"
            className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 hover:border-white/[0.16] transition-colors"
          >
            <p className="text-xs text-white/50 mb-1.5 uppercase tracking-wide">Contact form</p>
            <p className="text-lg font-medium text-[#2997ff]">Send a message →</p>
          </Link>

          <a
            href={`mailto:${settings.email}`}
            className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 hover:border-white/[0.16] transition-colors"
          >
            <p className="text-xs text-white/50 mb-1.5 uppercase tracking-wide">Email</p>
            <p className="text-lg font-medium text-[#2997ff] break-all">{settings.email}</p>
          </a>

          {settings.phone && (
            <a
              href={telHref(settings.phone)}
              className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 hover:border-white/[0.16] transition-colors"
            >
              <p className="text-xs text-white/50 mb-1.5 uppercase tracking-wide">Phone</p>
              <p className="text-lg font-medium text-[#2997ff]">{settings.phone}</p>
            </a>
          )}
        </div>

        <p className="text-sm text-white/50">
          Looking for something else? See the{" "}
          <Link href="/terms" className="text-white/70 hover:text-white transition-colors">
            Terms
          </Link>
          ,{" "}
          <Link href="/privacy" className="text-white/70 hover:text-white transition-colors">
            Privacy Policy
          </Link>
          , or{" "}
          <Link href="/refund-policy" className="text-white/70 hover:text-white transition-colors">
            Refund Policy
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
