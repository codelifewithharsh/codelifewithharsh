import type { Metadata } from "next";
import Link from "next/link";

const whatsappLink =
  "https://wa.me/917717418723?text=Hi%20Harsh%2C%20I%20have%20a%20question.";

export const metadata: Metadata = {
  title: "Contact | codelifewithharsh",
  description: "Get in touch with Harsh Goyal — codelifewithharsh.",
};

export default function ContactPage() {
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
            Questions about a course, a masterclass seat, a refund, or anything else —
            reach out directly. I reply within 24 hours.
          </p>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-14">
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 hover:border-white/[0.16] transition-colors"
          >
            <p className="text-xs text-white/40 mb-1.5 uppercase tracking-wide">WhatsApp</p>
            <p className="text-lg font-medium text-[#2997ff]">Message on WhatsApp →</p>
          </a>

          <a
            href="mailto:codelifewithharsh@gmail.com"
            className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6 hover:border-white/[0.16] transition-colors"
          >
            <p className="text-xs text-white/40 mb-1.5 uppercase tracking-wide">Email</p>
            <p className="text-lg font-medium text-[#2997ff]">codelifewithharsh@gmail.com</p>
          </a>
        </div>

        <p className="text-sm text-white/40">
          Looking for something else? See our{" "}
          <Link href="/terms" className="text-white/60 hover:text-white transition-colors">
            Terms
          </Link>
          ,{" "}
          <Link href="/privacy" className="text-white/60 hover:text-white transition-colors">
            Privacy Policy
          </Link>
          , or{" "}
          <Link href="/refund-policy" className="text-white/60 hover:text-white transition-colors">
            Refund Policy
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
