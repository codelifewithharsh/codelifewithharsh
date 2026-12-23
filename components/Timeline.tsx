import { experience, site } from "@/content/site";

export default function Timeline({ detailed = false }: { detailed?: boolean }) {
  return (
    <ol className="border-t-2 border-ink">
      {experience.map((job) => (
        <li key={job.role} className={`grid gap-x-8 gap-y-2 border-b border-line py-6 ${detailed ? "md:grid-cols-[13rem_1fr]" : ""}`}>
          <p className="text-[16px] text-ink-2">
            {job.dates}
            {detailed && <><br className="hidden md:block" /><span className="md:hidden">, </span>{job.place}</>}
          </p>
          <div>
            <h3 className="text-[20px] font-bold leading-snug tracking-[-0.015em]">{job.role}, {job.company}</h3>
            {(job.note || job.companyLine) && (
              <p className="mt-1 text-[16px] text-ink-2">{[job.note, job.companyLine].filter(Boolean).join(". ")}</p>
            )}
            {detailed ? (
              <ul className="mt-4 flex list-disc flex-col gap-2 pl-5 text-[17px] leading-relaxed marker:text-cobalt">
                {job.points.map((p) => <li key={p}>{p}</li>)}
              </ul>
            ) : (
              <p className="mt-2 text-[17px] leading-relaxed">{job.summary}</p>
            )}
          </div>
        </li>
      ))}
      <li className={`grid gap-x-8 gap-y-2 border-b border-line py-6 ${detailed ? "md:grid-cols-[13rem_1fr]" : ""}`}>
        <p className="text-[16px] text-ink-2">Graduated {site.education.year}</p>
        <h3 className="text-[20px] font-bold leading-snug tracking-[-0.015em]">
          {site.education.degree}, {site.education.school}
        </h3>
      </li>
    </ol>
  );
}
