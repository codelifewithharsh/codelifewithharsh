import type { Metadata } from "next";
import "@/components/wedding/admin/admin.css";
import "@/components/wedding/invite/invite.css";
import "@/components/wedding/marketing/marketing.css";
import EnquiryForm from "@/components/wedding/marketing/EnquiryForm";
import LiveScene from "@/components/wedding/marketing/LiveScene";
import MusicSampler from "@/components/wedding/marketing/MusicSampler";
import TryIt from "@/components/wedding/marketing/TryIt";
import Divider from "@/components/wedding/ornaments/Divider";
import MandalaCorner from "@/components/wedding/ornaments/MandalaCorner";
import { EventScene, TitleScene } from "@/components/wedding/scenery/scenes";
import { WEDDING_PRODUCT } from "@/lib/wedding/config";
import { whatsAppUrl } from "@/lib/wedding/whatsapp";

const title = `${WEDDING_PRODUCT.name}: Indian wedding invitations with live RSVP`;
const description = "A personal film invitation for every family, sent on WhatsApp, with live replies and a headcount for every function. Try it with your own names.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/weddings" },
  openGraph: { title, description, type: "website", url: "/weddings", siteName: WEDDING_PRODUCT.name },
  twitter: { card: "summary_large_image", title, description },
};

const SCENES = [
  ["haldi", "Haldi"],
  ["mehndi", "Mehndi"],
  ["sangeet", "Sangeet"],
  ["wedding", "Wedding"],
  ["reception", "Reception"],
] as const;

const GUEST_GETS = [
  ["Their own name on the doors", "“For Sharma Ji & Family”, not a forwarded PDF."],
  ["Only their functions", "Close family see the Haldi. Papa's office sees the reception."],
  ["Everything in one place", "Date, time, venue map, dress code and a calendar button for each function."],
  ["One-minute RSVP", "Yes or no for each function, how many are coming, and a note for the couple."],
];

const YOU_GET = [
  ["A headcount for every function", "Confirmed people, not guesses. It updates as families reply."],
  ["Who has seen it", "Every family shows as Sent, Opened or Replied."],
  ["One-tap WhatsApp", "The message is written for you, with that family's name and link."],
  ["Gentle reminders", "Filter to families who haven't replied and remind them in a tap."],
  ["Your whole list at once", "Paste it from Excel. Set how many each family can bring."],
  ["A file for the caterer", "Download replies and totals for Excel."],
];

const STEPS = [
  ["Tell us about your wedding", "Names, functions, venues and a few photos. We set up the invitation for you."],
  ["Get your private dashboard", "Check the invitation, choose the music and paste in your guest list."],
  ["Tap to send", "Each family gets its own link on WhatsApp, from your own number."],
  ["Watch the replies arrive", "Then hand the caterer a final number."],
];

const FAQ = [
  ["Do our guests need an app?", "No. The invitation opens in the browser from a WhatsApp message, on any phone."],
  ["Who sends the messages?", "You do, from your own WhatsApp, so guests see a name they know. The dashboard opens each chat with the message already written."],
  ["Is our guest list private?", "Yes. Only people with your dashboard link can see it. Guest details are used only to run your invitations, are never shared or sold, and are deleted when you ask."],
  ["Can a family bring extra people?", "You set the most each family can bring, and they can't reply with more."],
  ["What about relatives who won't reply online?", "When they ring you, enter their answer on the dashboard yourself. The headcount still adds up."],
  ["Can we use Hindi or Punjabi?", "Function names, your message and the opening line can be in any language. The buttons on the invitation are in English for now."],
  ["We're printing cards too. Does this still help?", "Yes. Many families send the link along with the card, and use the dashboard for replies."],
  ["Can we use our own song?", "Yes, if you have the rights to use it. Otherwise choose from our tracks, which are made for these invitations."],
  ["What does it cost?", "It depends on your functions and how much you'd like us to set up. Send an enquiry and you'll get a fixed price before anything starts."],
];

export default function WeddingsPage() {
  const whatsapp = whatsAppUrl(WEDDING_PRODUCT.contactWhatsApp, `Hi Harsh, I'd like to know more about ${WEDDING_PRODUCT.name} for our wedding.`);
  return (
    <main className="wd-site">
      <section className="wd-hero">
        <LiveScene scene="title" className="wd-hero-scene">
          <TitleScene />
        </LiveScene>
        <div className="wd-hero-text">
          <p className="wd-hero-name">{WEDDING_PRODUCT.name}</p>
          <h1>Every family gets their own invitation. You get every answer.</h1>
          <p>A little film of your wedding, with each family&apos;s name on it. Send it on WhatsApp and see who&apos;s coming to what.</p>
          <div>
            <a className="wd-btn wd-btn-gold" href="#try">Try it with your names</a>
            <a className="wd-btn wd-btn-ghost" href={whatsapp} target="_blank" rel="noopener noreferrer">Ask us on WhatsApp</a>
          </div>
        </div>
      </section>

      <section id="try" className="wd-band wd-zari">
        <div className="wd-wrap">
          <h2 className="wd-heading">Try the whole thing now</h2>
          <p className="wd-lead">This is the real invitation and the real dashboard, not a video. The names you type are used only for this demo.</p>
          <TryIt />
        </div>
      </section>

      <section className="wd-band wd-band-dark wd-zari">
        <div className="wd-wrap">
          <h2 className="wd-heading">What your relatives and friends get</h2>
          <p className="wd-lead">Doors that open to music, then a scene for every function they&apos;re invited to.</p>
        </div>
        <ul className="wd-scenes">
          {SCENES.map(([scene, name]) => (
            <li key={scene}>
              <LiveScene scene={scene}>
                <EventScene scene={scene} />
              </LiveScene>
              <p className="wd-heading">{name}</p>
            </li>
          ))}
        </ul>
        <div className="wd-wrap">
          <dl className="wd-points wd-points-4">
            {GUEST_GETS.map(([t, d]) => (
              <div key={t}>
                <dt>{t}</dt>
                <dd>{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="wd-band wd-zari">
        <MandalaCorner className="wd-corner wd-corner-br" />
        <div className="wd-wrap">
          <h2 className="wd-heading">“Beta, how many are coming for the Sangeet?”</h2>
          <p className="wd-lead">Your dashboard always knows. It works on your phone, and you can share it with the family members who are helping.</p>
          <dl className="wd-points">
            {YOU_GET.map(([t, d]) => (
              <div key={t}>
                <dt>{t}</dt>
                <dd>{d}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-10">
            <a className="wd-btn wd-btn-primary" href="/weddings/host/demo" target="_blank" rel="noopener">Open the demo dashboard</a>
          </p>
        </div>
      </section>

      <section className="wd-band wd-band-cream wd-zari">
        <div className="wd-wrap wd-split">
          <div>
            <h2 className="wd-heading">Choose the music</h2>
            <p className="wd-lead">It begins when the doors open, and guests can mute it. You can change it from your dashboard at any time.</p>
          </div>
          <MusicSampler />
        </div>
      </section>

      <section className="wd-band wd-zari">
        <MandalaCorner className="wd-corner wd-corner-tl" />
        <div className="wd-wrap">
          <h2 className="wd-heading">We set it up, you tap send</h2>
          <ol className="wd-steps">
            {STEPS.map(([t, d]) => (
              <li key={t}>
                <h3>{t}</h3>
                <p>{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="wd-band wd-band-cream wd-zari">
        <div className="wd-wrap wd-narrow">
          <h2 className="wd-heading">Questions families ask</h2>
          <div className="wd-faq">
            {FAQ.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="enquire" className="wd-band wd-zari">
        <div className="wd-wrap wd-split">
          <div>
            <Divider className="w-[220px] mb-6" />
            <h2 className="wd-heading">Tell us about your wedding</h2>
            <p className="wd-lead">Harsh will WhatsApp you within 24 hours with a fixed price and what we need from you.</p>
            <p className="mt-6">
              <a className="wd-btn wd-btn-whatsapp" href={whatsapp} target="_blank" rel="noopener noreferrer">Message us on WhatsApp</a>
            </p>
          </div>
          <EnquiryForm />
        </div>
      </section>
    </main>
  );
}
