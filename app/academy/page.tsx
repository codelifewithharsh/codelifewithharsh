import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FadeUp } from "@/components/AnimatedSection";
import { InstagramIcon } from "@/components/SocialIcons";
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
import { getSiteSettings } from "@/lib/settings";

export const revalidate = 300;

const title = "AI Academy — Live AI Workshops | Harsh Goyal";
const description =
  "Live workshops on using AI properly at work — for product managers, working professionals, graduates and students aged 12–15. Private team workshops available.";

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

function CourseCard({ course, email }: { course: Course; email: string }) {
  const completed = course.status === "completed";
  const testimonials = course.id === "ai-pm-workshop" ? workshopTestimonials : [];

  return (
    <article
      id={course.id}
      aria-labelledby={`${course.id}-title`}
      className="scroll-mt-[72px] bg-[#272729] rounded-[24px] p-6 sm:p-8 border border-white/[0.07]"
    >
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <span
          className={`text-[12px] font-medium rounded-full px-3 py-1 ${
            completed ? "bg-green-400/15 text-green-300" : "bg-white/[0.08] text-white/70"
          }`}
        >
          {statusLabel[course.status]}
        </span>
      </div>

      <h2 id={`${course.id}-title`} className="text-[26px] md:text-[30px] font-semibold text-white tracking-[-0.02em] leading-[1.15] mb-3">
        {course.title}
      </h2>
      <p className="text-[16px] text-white/70 leading-[1.65] mb-6 max-w-[720px]">{course.summary}</p>

      <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        {[
          ["Audience", course.audience],
          ["Format", course.format],
          ["Duration", course.duration],
        ].map(([k, v]) => (
          <div key={k} className="bg-[#1d1d1f] rounded-[14px] p-4 border border-white/[0.06]">
            <dt className="text-[11px] font-semibold tracking-[0.1em] uppercase text-white/50 mb-1">{k}</dt>
            <dd className="text-[14px] text-white/85 leading-snug">{v}</dd>
          </div>
        ))}
      </dl>

      <details className="group mb-6 border-y border-white/[0.08]">
        <summary className="flex items-center justify-between gap-4 py-4 cursor-pointer list-none text-[15px] font-medium text-white [&::-webkit-details-marker]:hidden">
          {course.id === "ai-unlocked" ? "The six projects" : "Curriculum"}
          <span className="text-white/50 text-xl leading-none transition-transform group-open:rotate-45" aria-hidden="true">+</span>
        </summary>
        <ul className="pb-5 flex flex-col gap-2.5">
          {course.curriculum.map((item) => (
            <li key={item} className="text-[15px] text-white/75 leading-[1.6] flex gap-2.5">
              <span className="text-[#2997ff] flex-shrink-0" aria-hidden="true">•</span>
              {item}
            </li>
          ))}
        </ul>
      </details>

      {course.callout && (
        <p className="mb-5 text-[15px] text-white/85 bg-[#0066cc]/15 border border-[#0066cc]/30 rounded-[14px] px-4 py-3">
          {course.callout}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <a
          href={mailto(email, course.cta.mailSubject)}
          className="inline-flex items-center bg-[#0066cc] hover:bg-[#0071e3] text-white text-[15px] font-medium px-5 py-2.5 rounded-full transition-colors"
        >
          {course.cta.label}
        </a>
      </div>

      {course.links.attendeesReel && (
        <a
          href={course.links.attendeesReel}
          target="_blank"
          rel="noopener noreferrer"
          className="group mt-6 flex items-center gap-4 rounded-[18px] p-4 bg-[#1d1d1f] border border-white/[0.08] hover:border-white/[0.2] transition-colors"
        >
          <span
            aria-hidden="true"
            className="w-16 h-20 rounded-[12px] flex-shrink-0 flex items-center justify-center bg-gradient-to-br from-[#f58529] via-[#dd2a7b] to-[#515bd4]"
          >
            <svg viewBox="0 0 24 24" fill="white" className="w-6 h-6 ml-0.5"><path d="M8 5v14l11-7z" /></svg>
          </span>
          <span>
            <span className="block text-[16px] font-semibold text-white group-hover:text-[#2997ff] transition-colors">
              Watch what attendees said →
            </span>
            <span className="flex items-center gap-1.5 text-[13px] text-white/55 mt-1">
              <InstagramIcon className="w-3.5 h-3.5" /> Reel on Instagram
            </span>
          </span>
        </a>
      )}

      {testimonials.length > 0 && (
        <div className="mt-6 grid grid-cols-1 gap-4">
          {testimonials.map((t) => (
            <TestimonialCard key={t.name} t={t} tone="dark" />
          ))}
        </div>
      )}
    </article>
  );
}

export default async function AcademyPage() {
  const settings = await getSiteSettings();

  return (
    <main className="bg-[#1d1d1f] min-h-screen pt-[52px]">
      {/* Header */}
      <section className="px-6 pt-20 pb-12">
        <div className="max-w-[900px] mx-auto">
          <FadeUp>
            <h1 className="text-[44px] md:text-[64px] font-semibold text-white tracking-[-0.03em] leading-[1.02] mb-5">
              {academyHeader.title}
            </h1>
          </FadeUp>
          <FadeUp delay={0.05}>
            <p className="text-[18px] md:text-[20px] text-white/70 leading-[1.6] mb-8 max-w-[720px]">{academyHeader.sub}</p>
          </FadeUp>
          <FadeUp delay={0.1}>
            <div
              role="note"
              className="rounded-[18px] border border-amber-300/30 bg-amber-300/[0.08] px-5 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3"
            >
              <p className="text-[15px] text-white/90 leading-[1.6]">
                <strong className="font-semibold">{academyHeader.statusTitle}</strong>{" "}
                {academyHeader.statusBody}
              </p>
              <Link
                href="/#contact"
                className="self-start md:self-auto flex-shrink-0 whitespace-nowrap text-[14px] font-medium text-white bg-[#0066cc] hover:bg-[#0071e3] rounded-full px-4 py-2 transition-colors"
              >
                Get in touch →
              </Link>
            </div>
          </FadeUp>

          <nav aria-label="Courses" className="mt-8 flex flex-wrap gap-2">
            {courses.map((c) => (
              <a key={c.id} href={`#${c.id}`} className="text-[13px] text-white/75 hover:text-white bg-white/[0.06] hover:bg-white/[0.1] rounded-full px-3.5 py-1.5 transition-colors">
                {c.title}
              </a>
            ))}
          </nav>
        </div>
      </section>

      {/* Courses */}
      <section className="px-4 sm:px-6 pb-20">
        <div className="max-w-[900px] mx-auto flex flex-col gap-6">
          {courses.map((c) => (
            <CourseCard key={c.id} course={c} email={settings.email} />
          ))}
        </div>
      </section>

      {/* Instructor */}
      <section aria-labelledby="instructor-heading" className="px-6 pb-20">
        <div className="max-w-[900px] mx-auto flex flex-col sm:flex-row items-start sm:items-center gap-6 bg-[#272729] rounded-[24px] p-6 sm:p-8 border border-white/[0.07]">
          <Image
            src="/profile_pic.png"
            alt="Harsh Goyal"
            width={140}
            height={140}
            className="w-[120px] h-[120px] sm:w-[140px] sm:h-[140px] rounded-[20px] object-cover flex-shrink-0"
          />
          <div>
            <h2 id="instructor-heading" className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#2997ff] mb-2">
              Your instructor
            </h2>
            <p className="text-[17px] text-white/85 leading-[1.65]">{academyInstructor}</p>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="px-6 pb-[100px]">
        <div className="max-w-[900px] mx-auto text-center bg-[#0066cc] rounded-[28px] px-6 py-14">
          <h2 className="text-[30px] md:text-[40px] font-semibold text-white tracking-[-0.022em] leading-[1.1] mb-3">
            {academyBottomCta.heading}
          </h2>
          <p className="text-[17px] text-white mb-8">{academyBottomCta.body}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/#contact" className="bg-white text-[#0066cc] hover:bg-white/90 text-[15px] font-medium px-[22px] py-[11px] rounded-full transition-colors">
              Get in touch
            </Link>
            <Link href="/services" className="border border-white/50 hover:border-white text-white text-[15px] px-[22px] py-[11px] rounded-full transition-colors">
              See services
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
