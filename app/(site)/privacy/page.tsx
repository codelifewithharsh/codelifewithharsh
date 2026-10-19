import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy | codelifewithharsh",
  description: "Privacy policy for codelifewithharsh products and courses.",
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#1d1d1f] text-white">
      <div className="mx-auto max-w-3xl px-6 pt-32 pb-24">
        <nav className="mb-10 text-sm text-white/50">
          <Link href="/" className="hover:text-white transition-colors">
            ← Home
          </Link>
          <span className="mx-2">/</span>
          <span className="text-white/70">Privacy Policy</span>
        </nav>

        <header className="mb-12">
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight">
            Privacy Policy
          </h1>
          <p className="mt-4 text-white/50 text-sm">Last updated: 12 Oct 2026</p>
        </header>

        <div className="space-y-6 text-white/70 leading-relaxed text-[17px]">
          <p>
            This Privacy Policy explains what information we collect when you register for
            or attend a codelifewithharsh course or masterclass, how we use it, and the
            choices you have.
          </p>

          <Section title="1. Information we collect">
            <p>When you register for a session, we collect:</p>
            <ul className="list-disc pl-6 space-y-1.5">
              <li>Your name, email, and phone number (if you choose to share it)</li>
              <li>Payment confirmation details</li>
              <li>Any questions or messages you send us</li>
            </ul>
            <p>
              When you use the contact form on this site, we collect your name, email, the
              topic you pick and your message, and use them only to reply to you.
            </p>
            <p>
              This site uses privacy-friendly, cookie-free analytics (Vercel Analytics) to
              count page views. It does not identify you personally.
            </p>
          </Section>

          <Section title="2. How we use your information">
            <p>We use this information to:</p>
            <ul className="list-disc pl-6 space-y-1.5">
              <li>Send you session details, Zoom links, and recordings</li>
              <li>Respond to your questions</li>
              <li>Improve future sessions based on feedback</li>
            </ul>
            <p>
              We do <strong className="text-white">not</strong> sell or rent your data to
              anyone.
            </p>
          </Section>

          <Section title="3. Payment data">
            <p>
              Payments are made by bank transfer or through a third-party payment
              provider. We do not store your card or bank details.
            </p>
          </Section>

          <Section title="4. Your choices">
            <p>
              You can request a copy of your data or ask us to delete it at any time via
              our{" "}
              <Link href="/contact" className="text-[#2997ff] hover:text-[#0071e3] transition-colors">
                Contact page
              </Link>
              .
            </p>
          </Section>

          <Section title="5. Children's privacy">
            <p>
              Our kids&apos; course (AI Unlocked) is intended for use by a parent or guardian
              registering on behalf of a child aged 12–15. We do not knowingly collect
              personal information directly from children.
            </p>
          </Section>

          <Section title="6. Changes">
            <p>
              We may update this policy from time to time. The date at the top of this page
              reflects the latest revision.
            </p>
          </Section>

          <Section title="7. Contact">
            <p>
              Questions? Reach out via our{" "}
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
