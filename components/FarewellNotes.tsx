import type { FarewellNote } from "@/content/testimonials";

// Verbatim farewell messages. They are "notes", never reviews or testimonials.
function capitaliseFirst(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export default function FarewellNotes({ notes }: { notes: FarewellNote[] }) {
  const featured = notes.find((n) => n.featured && n.pullQuote);
  const rest = notes.filter((n) => n !== featured);

  return (
    <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[1.35fr_1fr]">
      {featured && (
        <figure>
          <blockquote className="display h2">&ldquo;{capitaliseFirst(featured.pullQuote!)}&rdquo;</blockquote>
          <figcaption className="mt-6 text-[17px]">
            <span className="font-bold">{featured.name}</span>
            <span className="mt-0.5 block text-ink-2">{featured.role}</span>
          </figcaption>
        </figure>
      )}
      <ul className="flex flex-col gap-7">
        {rest.map((n) => (
          <li key={n.name}>
            <figure>
              <blockquote className="text-[18px] leading-relaxed">&ldquo;{n.note ?? n.noteBubbles?.join(" ")}&rdquo;</blockquote>
              <figcaption className="mt-2 text-[16px]"><span className="font-bold">{n.name}</span>, <span className="text-ink-2">{n.role}</span></figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </div>
  );
}
