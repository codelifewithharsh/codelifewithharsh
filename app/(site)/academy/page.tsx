import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Plus } from "@/components/icons";
import { TestimonialCard } from "@/components/Testimonials";
import {
  academyBottomCta,
  academyHeader,
  academyInstructor,
  courses,
  statusLabel,
  type Course,
} from "@/content/courses";
import { workshopTestimonials } from "@/content/testimonials";
import { breadcrumbs, JsonLd } from "@/lib/jsonld";
import { getSiteSettings } from "@/lib/settings";

export const revalidate = 300;

const title = "AI Academy: Live AI Workshops | Harsh Goyal";
const description =
  "Live workshops on using AI properly at work, for product managers, working professionals, graduates and students aged 12–15. Private team workshops available.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/academy" },
  openGraph: { title, description, type: "website", locale: "en_AU", url: "/academy" },
  twitter: { card: "summary_large_image", title, description },
};

function mailto(email: string, subject: string) {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}`;
}

function CourseSection({ course, email }: { course: Course; email: string }) {
  const testimonials = course.id === "ai-pm-workshop" ? workshopTestimonials : [];

  return (
    <article id={course.id} aria-labelledby={`${course.id}-title`} className="grid gap-x-16 gap-y-7 border-b border-line py-14 last:border-0 lg:grid-cols-[1.2fr_1fr] lg:py-20">
      <div>
        <h2 id={`${course.id}-title`} className="display h2">{course.title}</h2>
        <p className="mt-3 text-[17px] font-semibold text-cobalt">{statusLabel[course.status]}</p>
        <p className="mt-4 max-w-[36em] text-[18px] leading-relaxed">{course.summary}</p>
        <details className="group mt-6 border-y border-line">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[18px] font-bold [&::-webkit-details-marker]:hidden">
            {course.id === "ai-unlocked" ? "The six projects" : "What it covers"}
            <Plus className="h-5 w-5 shrink-0 transition-transform group-open:rotate-45" />
          </summary>
          <ul className="flex list-disc flex-col gap-2.5 pb-6 pl-5 text-[17px] leading-relaxed marker:text-cobalt">
            {course.curriculum.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </details>
      </div>
      <div className="lg:pt-2">
        <dl className="border-t border-line text-[17px]">
          {[["For", course.audience], ["Format", course.format], ["Length", course.duration]].map(([k, v]) => (
            <div key={k} className="flex gap-4 border-b border-line py-3.5">
              <dt className="w-20 shrink-0 text-ink-2">{k}</dt>
              <dd className="font-semibold leading-snug">{v}</dd>
            </div>
          ))}
        </dl>
        {course.callout && <p className="mt-5 text-[17px] leading-relaxed">{course.callout}</p>}
        <p className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <a href={mailto(email, course.cta.mailSubject)} className="btn btn-line">{course.cta.label}</a>
          {course.links.attendeesReel && (
            <a href={course.links.attendeesReel} target="_blank" rel="noopener noreferrer" className="link text-[17px]">Watch what attendees said</a>
          )}
        </p>
      </div>
      {testimonials.map((t) => (
        <div key={t.name} className="lg:col-span-2"><TestimonialCard t={t} /></div>
      ))}
    </article>
  );
}

export default async function AcademyPage() {
  const settings = await getSiteSettings();

  return (
    <main>
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: "Academy", path: "/academy" }])} />
      <section className="pt-[60px]">
        <div className="wrap pb-16 pt-14 lg:pb-20 lg:pt-20">
          <h1 className="display h1">{academyHeader.title}</h1>
          <p className="lead mt-6 max-w-[38em]">{academyHeader.sub}</p>
          <div role="note" className="mt-9 flex max-w-[54em] flex-wrap items-center justify-between gap-x-8 gap-y-4 rounded-[14px] bg-amber p-5 sm:px-7">
            <p className="max-w-[30em] text-[17px] leading-relaxed"><strong>{academyHeader.statusTitle}</strong> {academyHeader.statusBody}</p>
            <Link href="/contact" className="btn btn-line">Get in touch</Link>
          </div>
        </div>
      </section>

      <section aria-label="Workshops" className="bg-surface">
        <div className="wrap">{courses.map((c) => <CourseSection key={c.id} course={c} email={settings.email} />)}</div>
      </section>

      <section aria-labelledby="instructor-heading" className="py-20 lg:py-28">
        <div className="wrap grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <Image
            src="/site/tech-conclave.webp"
            alt="Harsh on stage at Zeta's Tech Conclave, holding a microphone beside the event lectern"
            width={1600}
            height={1200}
            sizes="(min-width: 1024px) 560px, 100vw"
            className="h-auto w-full rounded-[20px]"
          />
          <div>
            <h2 id="instructor-heading" className="display h2">Who teaches it</h2>
            <p className="mt-5 max-w-[34em] text-[18px] leading-[1.7]">{academyInstructor}</p>
            <Link href="/about" className="link mt-4 inline-block text-[17px]">More about me</Link>
          </div>
        </div>
      </section>

      <section className="on-dark bg-ink py-20 text-white">
        <div className="wrap flex flex-wrap items-end justify-between gap-8">
          <div>
            <h2 className="display h2">{academyBottomCta.heading}</h2>
            <p className="mt-4 text-[18px] text-white/85">{academyBottomCta.body}</p>
          </div>
          <Link href="/contact" className="btn btn-white">Plan a workshop</Link>
        </div>
      </section>
    </main>
  );
}
