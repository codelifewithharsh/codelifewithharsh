import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy | codelifewithharsh",
  description: "Privacy policy for codelifewithharsh products and courses.",
};

// The AI chat section shows only when the front desk bubble is switched on.
const chatEnabled = Boolean(process.env.NEXT_PUBLIC_DESK_WIDGET_KEY);

export default function PrivacyPage() {
  let n = 0;
  const num = (title: string) => `${++n}. ${title}`;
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
          <p className="mt-4 text-white/50 text-sm">Last updated: 23 Oct 2026</p>
        </header>

        <div className="space-y-6 text-white/70 leading-relaxed text-[17px]">
          <p>
            This Privacy Policy explains what information we collect when you register for
            or attend a codelifewithharsh course or masterclass, or use the contact form
            {chatEnabled ? " or the AI chat assistant" : ""} on this site, how we use it,
            and the choices you have.
          </p>

          <Section title={num("Information we collect")}>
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

          <Section title={num("How we use your information")}>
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

          <Section title={num("Payment data")}>
            <p>
              Payments are made by bank transfer or through a third-party payment
              provider. We do not store your card or bank details.
            </p>
          </Section>

          {chatEnabled && <ChatSection title={num("AI chat assistant")} />}

          <Section title={num("Your choices")}>
            <p>
              You can request a copy of your data or ask us to delete it at any time via
              our{" "}
              <Link href="/contact" className="text-[#2997ff] hover:text-[#0071e3] transition-colors">
                Contact page
              </Link>
              .
            </p>
          </Section>

          <Section title={num("Children's privacy")}>
            <p>
              Our kids&apos; course (AI Unlocked) is intended for use by a parent or guardian
              registering on behalf of a child aged 12–15. We do not knowingly collect
              personal information directly from children.
            </p>
          </Section>

          <Section title={num("Changes")}>
            <p>
              We may update this policy from time to time. The date at the top of this page
              reflects the latest revision.
            </p>
          </Section>

          <Section title={num("Contact")}>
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

const providers: [string, string, string][] = [
  ["OpenAI", "Generates the assistant's replies", "United States"],
  ["Supabase", "Stores chats, enquiries and bookings", "Singapore"],
  ["Vercel", "Runs this website and the chat", "Singapore"],
  ["Cal.com", "Calendar bookings, only if you book a call", "See Cal.com's privacy policy"],
  ["Resend", "Sends notification emails to me", "Japan"],
  ["Langfuse", "Records how each reply was produced, for troubleshooting (emails and phone numbers removed first)", "Japan"],
];

function ChatSection({ title }: { title: string }) {
  return (
    <Section title={title}>
      <p>
        This site has a chat assistant powered by artificial intelligence (AI). It answers
        questions using only the information on this website, and it can book a call or
        pass your details to me if you ask.
      </p>
      <p className="text-white">What it collects</p>
      <ul className="list-disc pl-6 space-y-1.5">
        <li>The messages you type in the chat.</li>
        <li>
          Your name, email or phone number, only if you choose to give them (for example, to
          book a call or ask me to contact you).
        </li>
        <li>
          A random identifier stored in your browser, so a conversation can continue if you
          reload the page. It doesn&apos;t identify you, and the chat uses no cookies.
        </li>
        <li>
          A scrambled (hashed) version of your IP address, used only to stop the chat being
          flooded with messages. It&apos;s deleted after 2 days.
        </li>
      </ul>
      <p className="text-white">How it&apos;s used</p>
      <p>
        To answer your questions; to book a call or pass your enquiry to me when you ask; to
        show me which questions the assistant couldn&apos;t answer, so I can improve this
        site; and to find and fix problems with the assistant.
      </p>
      <p className="text-white">Who processes it, and where</p>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-[15px]">
          <thead className="text-white/50">
            <tr>
              <th className="py-2 pr-4 font-medium">Provider</th>
              <th className="py-2 pr-4 font-medium">What for</th>
              <th className="py-2 font-medium">Where</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {providers.map(([name, what, where]) => (
              <tr key={name}>
                <td className="py-2 pr-4 text-white">{name}</td>
                <td className="py-2 pr-4">{what}</td>
                <td className="py-2">{where}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>Under OpenAI&apos;s API terms, chat content isn&apos;t used to train OpenAI&apos;s models by default.</p>
      <p className="text-white">How long it&apos;s kept</p>
      <ul className="list-disc pl-6 space-y-1.5">
        <li>
          Chat conversations, and questions the assistant couldn&apos;t answer, are deleted
          automatically after <strong className="text-white">90 days</strong>.
        </li>
        <li>Enquiries and bookings you choose to make are kept until you ask me to delete them.</li>
        <li>The hashed IP data is deleted after 2 days.</li>
      </ul>
      <p className="text-white">Automated decisions</p>
      <p>
        The assistant doesn&apos;t make decisions about you that have legal or similarly
        significant effects. It answers questions from this website, and books calls or
        passes on your details only when you ask. Any decision about my services is made by
        me.
      </p>
      <p>Please don&apos;t share sensitive information in the chat. You don&apos;t have to use it, or give your contact details.</p>
    </Section>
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
