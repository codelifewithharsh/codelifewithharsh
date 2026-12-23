import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowOut } from "@/components/icons";
import LiteYouTube from "@/components/LiteYouTube";
import Timeline from "@/components/Timeline";
import { awards, awardsHeading } from "@/content/awards";
import { about, contentLine, fintechLine, site, skills, socials, speaking } from "@/content/site";
import { breadcrumbs, JsonLd, person } from "@/lib/jsonld";
import { getSiteSettings } from "@/lib/settings";

export const revalidate = 300;

const title = "About Harsh Goyal, Software Engineer in Melbourne";
const description =
  "Ex-SDE-2 at Zeta, where I shipped Flutter and iOS features to 10M+ PayZapp users. BITS Pilani graduate, now in Melbourne with full Australian work rights.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/about" },
  openGraph: { title, description, type: "profile", locale: "en_AU", url: "/about" },
  twitter: { card: "summary_large_image", title, description },
};

export default async function AboutPage() {
  const settings = await getSiteSettings();

  return (
    <main>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ProfilePage", mainEntity: person }} />
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: "About", path: "/about" }])} />

      <section className="pt-[60px]">
        <div className="wrap grid items-start gap-12 pb-20 pt-14 lg:grid-cols-[1.4fr_1fr] lg:gap-20 lg:pb-28 lg:pt-20">
          <div>
            <h1 className="display h1">Hi, I&apos;m Harsh</h1>
            <div className="mt-7 flex max-w-[38em] flex-col gap-5 text-[18px] leading-[1.7]">
              {about.paragraphs.map((p) => <p key={p}>{p}</p>)}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="/resume" target="_blank" rel="noopener noreferrer" className="btn btn-primary">View my resume</a>
              <Link href="/contact" className="btn btn-line">Get in touch</Link>
            </div>
          </div>
          <div>
            <Image
              src="/site/harsh-portrait.webp"
              alt="Portrait of Harsh Goyal, smiling, in a dark blazer and white shirt"
              width={800}
              height={800}
              priority
              sizes="(min-width: 1024px) 440px, 100vw"
              className="aspect-[4/3] w-full rounded-[20px] object-cover object-[50%_25%] lg:aspect-square"
            />
            <dl className="mt-6 border-t border-line text-[17px]">
              {[
                ["Based in", site.location],
                ["Work rights", site.visaLine],
                ...(settings.availability ? [["Availability", settings.availability]] : []),
              ].map(([k, v]) => (
                <div key={k} className="flex gap-4 border-b border-line py-3">
                  <dt className="w-28 shrink-0 text-ink-2">{k}</dt>
                  <dd className="font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section id="experience" aria-labelledby="experience-heading" className="bg-surface py-20 lg:py-28">
        <div className="wrap">
          <h2 id="experience-heading" className="display h2 mb-10">Where I&apos;ve worked</h2>
          <Timeline detailed />
        </div>
      </section>

      <section id="skills" aria-labelledby="skills-heading" className="py-20 lg:py-28">
        <div className="wrap">
          <h2 id="skills-heading" className="display h2">What I work with</h2>
          <p className="lead mt-4">{fintechLine}</p>
          <dl className="mt-10 border-t-2 border-ink">
            {skills.map((g) => (
              <div key={g.title} className="grid gap-x-8 gap-y-1 border-b border-line py-5 md:grid-cols-[13rem_1fr]">
                <dt className="text-[18px] font-bold">{g.title}</dt>
                <dd className="text-[18px] leading-relaxed">{g.items.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="awards" aria-labelledby="awards-heading" className="bg-amber py-20 lg:py-28">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
          <h2 id="awards-heading" className="display h2">{awardsHeading}</h2>
          <ul className="border-t-2 border-ink">
            {awards.map((a) => (
              <li key={a.title} className="flex flex-col gap-x-8 gap-y-1 border-b border-ink/30 sm:flex-row sm:items-baseline sm:justify-between py-5">
                <div className="max-w-[34em]">
                  <h3 className="text-[20px] font-bold tracking-[-0.015em]">{a.title}{a.count && a.count > 1 ? ", twice" : ""}</h3>
                  {a.forWhat && <p className="mt-1 text-[17px] leading-relaxed">{a.forWhat}</p>}
                </div>
                {a.certificateUrl && (
                  <a href={a.certificateUrl} target="_blank" rel="noopener noreferrer" aria-label={`${a.title} certificate`} className="inline-flex w-fit shrink-0 items-center gap-1.5 text-[17px] font-bold underline decoration-2 underline-offset-4">
                    Certificate <ArrowOut className="h-3.5 w-3.5" />
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="speaking" aria-labelledby="speaking-heading" className="py-20 lg:py-28">
        <div className="wrap grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 id="speaking-heading" className="display h2">I teach what I build</h2>
            <p className="lead mt-4">{contentLine} My posts on Instagram have had over a million views.</p>
            <ul className="mt-8 border-t-2 border-ink">
              {speaking.map((s) => (
                <li key={s.title} className="border-b border-line py-5">
                  <h3 className="text-[20px] font-bold tracking-[-0.015em]">{s.title}</h3>
                  <p className="mt-1 text-[16px] text-ink-2">{s.meta.split(" · ").join(", ")}</p>
                  <p className="mt-2 text-[17px] leading-relaxed">{s.body}</p>
                  {s.href && <Link href={s.href} className="link mt-2 inline-block text-[17px]">See the workshops</Link>}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-8">
            <Image
              src="/site/tech-conclave.webp"
              alt="Harsh on stage at Zeta's Tech Conclave, holding a microphone beside the event lectern"
              width={1600}
              height={1200}
              sizes="(min-width: 1024px) 560px, 100vw"
              className="h-auto w-full rounded-[20px]"
            />
            <div>
              <LiteYouTube id={site.introVideoId} title="Harsh Goyal, 1-minute intro" />
              <p className="mt-3 text-[16px] text-ink-2">
                My one-minute intro. There&apos;s more on{" "}
                <a href={socials.youtube} target="_blank" rel="noopener noreferrer" className="link">YouTube</a> and{" "}
                <a href={socials.instagram} target="_blank" rel="noopener noreferrer" className="link">Instagram</a>.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
