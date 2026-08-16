import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Refund Policy | codelifewithharsh",
  description: "Refund policy for codelifewithharsh courses and masterclasses.",
};

export default function RefundPolicyPage() {
  return (
    <main className="min-h-screen bg-[#1d1d1f] text-white">
      <div className="mx-auto max-w-3xl px-6 pt-32 pb-24">
        <nav className="mb-10 text-sm text-white/50">
          <Link href="/" className="hover:text-white transition-colors">
            ← Home
          </Link>
          <span className="mx-2">/</span>
          <span className="text-white/70">Refund Policy</span>
        </nav>

        <header className="mb-12">
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight">
            Refund Policy
          </h1>
          <p className="mt-4 text-white/50 text-sm">Last updated: August 15, 2026</p>
        </header>

        <div className="space-y-6 text-white/70 leading-relaxed text-[17px]">
          <Section title="AI Masterclass for professionals">
            <p>
              Attend session 1. If you don&apos;t think it&apos;s worth the price you paid,
              message us before session 2 and we&apos;ll refund you in full — no form, no
              questions, no conditions. You keep the recording either way.
            </p>
          </Section>

          <Section title="Other courses">
            <p>
              Refund terms for other courses (including AI Unlocked for kids) are listed on
              the relevant course page. If nothing is listed, message us and we&apos;ll work
              it out directly.
            </p>
          </Section>

          <Section title="How to request a refund">
            <p>
              Message us on WhatsApp or via our{" "}
              <Link href="/contact" className="text-[#2997ff] hover:text-[#0071e3] transition-colors">
                Contact page
              </Link>{" "}
              with your name and the email or phone number used to register. Refunds are
              processed back to the original payment method within a few business days.
            </p>
          </Section>
        </div>
      </div>
    </main>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="pt-6">
      <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-white mb-4">
        {title}
      </h2>
      <div className="space-y-4">{children}</div>
    </section>
  );
}
