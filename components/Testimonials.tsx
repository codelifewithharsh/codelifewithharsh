import type { WorkshopTestimonial } from "@/content/testimonials";

export function initials(name: string) {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function sourceLinkLabel(url: string) {
  if (url.includes("linkedin.com")) return "View on LinkedIn ↗";
  if (url.includes("instagram.com")) return "View on Instagram ↗";
  return "View original ↗";
}

export function TestimonialCard({ t, tone = "light" }: { t: WorkshopTestimonial; tone?: "light" | "dark" }) {
  const dark = tone === "dark";
  return (
    <figure
      className={`rounded-[22px] p-7 flex flex-col gap-5 h-full border ${
        dark ? "bg-[#272729] border-white/[0.08]" : "bg-white border-black/[0.07] shadow-sm"
      }`}
    >
      <blockquote className={`text-[16px] leading-[1.7] ${dark ? "text-white/80" : "text-[#1d1d1f]/80"}`}>
        <p>&ldquo;{t.quote}&rdquo;</p>
      </blockquote>

      {t.outcome && (
        <p className="text-[13px]">
          <span className={dark ? "text-white/55" : "text-[#1d1d1f]/70"}>{t.outcome.label} → </span>
          <a
            href={t.outcome.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`font-medium underline underline-offset-2 ${dark ? "text-[#2997ff]" : "text-[#0066cc]"}`}
          >
            {t.outcome.url.replace(/^https?:\/\//, "").replace(/\/$/, "")}
          </a>
        </p>
      )}

      <figcaption className="flex items-center gap-3 mt-auto">
        {t.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={t.avatarUrl} alt="" className="w-10 h-10 rounded-full object-cover" />
        ) : (
          <span
            aria-hidden="true"
            className="w-10 h-10 rounded-full bg-[#0066cc] text-white text-[13px] font-semibold flex items-center justify-center flex-shrink-0"
          >
            {initials(t.name)}
          </span>
        )}
        <div className="min-w-0">
          <p className={`text-[14px] font-semibold ${dark ? "text-white" : "text-[#1d1d1f]"}`}>{t.name}</p>
          <p className={`text-[12px] ${dark ? "text-white/55" : "text-[#1d1d1f]/70"}`}>
            {t.role}
            {t.course && <> · {t.course}</>}
          </p>
          <p className={`text-[12px] mt-0.5 ${dark ? "text-white/55" : "text-[#1d1d1f]/70"}`}>
            {t.sourceUrl ? (
              <a href={t.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                {sourceLinkLabel(t.sourceUrl)}
              </a>
            ) : (
              t.sourceLabel
            )}
          </p>
        </div>
      </figcaption>

      {t.videoUrl && (
        <a
          href={t.videoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`text-[13px] font-medium ${dark ? "text-[#2997ff]" : "text-[#0066cc]"}`}
        >
          Watch {t.name.split(" ")[0]}&apos;s video ↗
        </a>
      )}
    </figure>
  );
}
