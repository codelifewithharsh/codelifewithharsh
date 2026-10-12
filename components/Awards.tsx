import { awards, awardsHeading } from "@/content/awards";

export default function Awards() {
  return (
    <section id="awards" aria-labelledby="awards-heading" className="bg-[#272729] py-16 px-6 scroll-mt-[52px]">
      <div className="max-w-[1200px] mx-auto">
        <h2 id="awards-heading" className="text-[24px] md:text-[28px] font-semibold text-white tracking-tight mb-8">
          {awardsHeading}
        </h2>
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {awards.map((a) => (
            <li key={a.title} className="bg-[#1d1d1f] rounded-[16px] p-5 border border-white/[0.06] flex flex-col gap-1.5">
              <p className="text-[15px] font-semibold text-white leading-snug">
                <span aria-hidden="true">🏆 </span>
                {a.title}
                {a.count && a.count > 1 && <span className="text-white/60 font-normal"> (×{a.count})</span>}
              </p>
              {a.forWhat && <p className="text-[13px] text-white/60 leading-snug">For {a.forWhat}</p>}
              {a.certificateUrl && (
                <a
                  href={a.certificateUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto pt-2 text-[13px] text-[#2997ff] hover:text-white transition-colors"
                >
                  View certificate ↗
                </a>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
