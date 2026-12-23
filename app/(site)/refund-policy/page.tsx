import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Refund Policy | codelifewithharsh",
  description: "Refund policy for codelifewithharsh courses and masterclasses.",
};

export default function RefundPolicyPage() {
  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-3xl px-6 pt-32 pb-24">
        <nav className="mb-8 text-[16px] text-ink-2">
          <Link href="/" className="underline underline-offset-4 hover:text-cobalt">
            Home
          </Link>
          <span className="mx-2">/</span>
          <span className="text-ink-2">Refund Policy</span>
        </nav>

        <header className="mb-12">
          <h1 className="display h1">
            Refund Policy
          </h1>
          <p className="mt-4 text-ink-2 text-[16px]">Last updated: 12 Oct 2026</p>
        </header>

        <div className="space-y-6 leading-relaxed text-[17px]">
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
              Email us or use our{" "}
              <Link href="/contact" className="link">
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
      <h2 className="display h3 mb-4">
        {title}
      </h2>
      <div className="space-y-4">{children}</div>
    </section>
  );
}
