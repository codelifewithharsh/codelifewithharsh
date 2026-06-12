import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Account Deletion Request — Nourish",
  description:
    "Request deletion of your Nourish account and all associated data.",
};

export default function NourishDeleteAccountPage() {
  return (
    <main className="min-h-screen bg-[#1d1d1f] text-[#f5f5f7]">
      <div className="mx-auto max-w-3xl px-6 pt-32 pb-24">
        <nav className="mb-10 text-sm text-white/50">
          <Link href="/" className="hover:text-white transition-colors">
            ← Home
          </Link>
          <span className="mx-2">/</span>
          <Link
            href="/nourish-privacy"
            className="hover:text-white transition-colors"
          >
            Nourish Privacy
          </Link>
          <span className="mx-2">/</span>
          <span className="text-white/70">Delete Account</span>
        </nav>

        <header className="mb-12">
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight">
            Nourish — Account Deletion Request
          </h1>
          <p className="mt-6 text-white/70 text-[17px] leading-relaxed">
            We respect your right to control your data. To request deletion of
            your Nourish account and all associated data, follow the steps below.
          </p>
        </header>

        <div className="space-y-6 text-white/80 leading-relaxed text-[17px]">
          <Section title="How to request deletion">
            <p>
              Send an email to{" "}
              <a
                href="mailto:harshgoyal1415@gmail.com?subject=Nourish%20Account%20Deletion%20Request"
                className="text-[#2997ff] hover:text-[#0071e3] transition-colors"
              >
                harshgoyal1415@gmail.com
              </a>{" "}
              with the subject line{" "}
              <span className="px-1.5 py-0.5 rounded bg-white/10 text-sm font-mono">
                Nourish Account Deletion Request
              </span>
              .
            </p>
            <a
              href="mailto:harshgoyal1415@gmail.com?subject=Nourish%20Account%20Deletion%20Request"
              className="inline-block mt-2 px-5 py-2.5 rounded-full bg-[#0066cc] hover:bg-[#0071e3] text-white text-sm font-medium transition-colors"
            >
              Send deletion request →
            </a>
          </Section>

          <Section title="What to include in your email">
            <ul className="list-disc pl-6 space-y-1.5">
              <li>
                The Gmail address you used to sign in to Nourish
              </li>
            </ul>
          </Section>

          <Section title="What gets deleted">
            <ul className="list-disc pl-6 space-y-1.5">
              <li>Profile info (name, email, age, weight, height, goal, dietary preferences)</li>
              <li>Meal plans</li>
              <li>Daily food and water logs</li>
              <li>Your account from our authentication system</li>
            </ul>
          </Section>

          <Section title="What we retain">
            <p>
              Nothing. All data is permanently deleted.
            </p>
          </Section>

          <Section title="Timeline">
            <p>We will process your request within 7 days.</p>
          </Section>

          <div className="pt-6 border-t border-white/10">
            <Link
              href="/nourish-privacy"
              className="text-[#2997ff] hover:text-[#0071e3] transition-colors text-sm"
            >
              ← Back to Privacy Policy
            </Link>
          </div>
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
