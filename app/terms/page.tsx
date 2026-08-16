import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service | codelifewithharsh",
  description: "Terms of service for codelifewithharsh products and courses.",
};

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[#1d1d1f] text-white">
      <div className="mx-auto max-w-3xl px-6 pt-32 pb-24">
        <nav className="mb-10 text-sm text-white/50">
          <Link href="/" className="hover:text-white transition-colors">
            ← Home
          </Link>
          <span className="mx-2">/</span>
          <span className="text-white/70">Terms of Service</span>
        </nav>

        <header className="mb-12">
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight">
            Terms of Service
          </h1>
          <p className="mt-4 text-white/50 text-sm">Last updated: August 15, 2026</p>
        </header>

        <div className="space-y-6 text-white/70 leading-relaxed text-[17px]">
          <p>
            These Terms of Service govern your purchase and use of courses, masterclasses,
            and other products offered by Harsh Goyal (&quot;codelifewithharsh,&quot; &quot;we,&quot; &quot;us&quot;).
            By registering for or attending a session, you agree to these terms.
          </p>

          <Section title="1. What we offer">
            <p>
              We run paid live sessions and self-paced courses on AI tools and workflows,
              including the AI masterclass for professionals and AI Unlocked for kids aged
              12–15. Session dates, formats, and pricing are listed on the relevant page at
              the time of purchase.
            </p>
          </Section>

          <Section title="2. Payment and access">
            <p>
              Payment is collected before a session via the payment method shared at the
              time of registration. Access details (Zoom link, recording, materials) are
              sent to the contact information you provide.
            </p>
          </Section>

          <Section title="3. Refunds">
            <p>
              Refund terms vary by product and are described on the relevant sales page and
              in our{" "}
              <Link href="/refund-policy" className="text-[#2997ff] hover:text-[#0071e3] transition-colors">
                Refund Policy
              </Link>
              .
            </p>
          </Section>

          <Section title="4. Acceptable use">
            <p>
              Session recordings and materials are for your personal use. Please don&apos;t
              redistribute, resell, or publicly re-share paid content without permission.
            </p>
          </Section>

          <Section title="5. Changes">
            <p>
              We may update these terms from time to time. Continued use of our products
              after a change means you accept the updated terms.
            </p>
          </Section>

          <Section title="6. Contact">
            <p>
              Questions about these terms? Reach out via our{" "}
              <Link href="/contact" className="text-[#2997ff] hover:text-[#0071e3] transition-colors">
                Contact page
              </Link>
              .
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
