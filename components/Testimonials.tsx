import type { WorkshopTestimonial } from "@/content/testimonials";

// Workshop attendees, not clients. Quotes are used exactly as given.
export function TestimonialCard({ t }: { t: WorkshopTestimonial }) {
  return (
    <figure className="rounded-[20px] bg-amber p-7 text-ink sm:p-10">
      <blockquote className="text-[clamp(1.15rem,1rem+0.7vw,1.5rem)] font-medium leading-[1.45] tracking-[-0.01em]">
        &ldquo;{t.quote}&rdquo;
      </blockquote>
      <figcaption className="mt-6 text-[17px]">
        <span className="font-bold">{t.name}</span>, {t.role}
        {t.course && <span className="block">Attended the {t.course}</span>}
      </figcaption>
      <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[16px] font-bold">
        {t.outcome && (
          <a href={t.outcome.url} target="_blank" rel="noopener noreferrer" className="underline decoration-2 underline-offset-4">
            See what {t.name.split(" ")[0]} built
          </a>
        )}
        {t.videoUrl && (
          <a href={t.videoUrl} target="_blank" rel="noopener noreferrer" className="underline decoration-2 underline-offset-4">
            Watch the video
          </a>
        )}
      </p>
    </figure>
  );
}
