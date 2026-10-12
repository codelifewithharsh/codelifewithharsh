import { FadeUp } from "@/components/AnimatedSection";
import SectionHeader from "@/components/SectionHeader";
import { experience, site } from "@/content/site";

export default function Experience() {
  return (
    <section id="experience" className="bg-[#1d1d1f] py-[100px] px-6 scroll-mt-[52px]">
      <div className="max-w-[1200px] mx-auto">
        <SectionHeader eyebrow="Experience" title="Where I've worked" />

        <ol className="relative border-l border-white/[0.1] ml-2 flex flex-col gap-10">
          {experience.map((job, i) => (
            <li key={job.role} className="pl-8 relative">
              <span
                aria-hidden="true"
                className="absolute -left-[6px] top-2 w-[11px] h-[11px] rounded-full bg-[#0066cc] ring-4 ring-[#1d1d1f]"
              />
              <FadeUp delay={i * 0.08}>
                <p className="text-[13px] text-white/55 mb-1">
                  {job.dates} · {job.place}
                </p>
                <h3 className="text-[19px] md:text-[21px] font-semibold text-white tracking-tight leading-snug">
                  {job.role}
                </h3>
                <p className="text-[15px] text-[#2997ff] mb-2">{job.company}</p>
                <p className="text-[15px] text-white/65 leading-[1.65] max-w-[720px]">{job.summary}</p>
              </FadeUp>
            </li>
          ))}
        </ol>

        <FadeUp delay={0.15}>
          <p className="mt-12 text-[15px] text-white/70">
            <span className="text-white font-semibold">{site.education.degree}</span>, {site.education.school} — {site.education.year}
          </p>
        </FadeUp>
      </div>
    </section>
  );
}
