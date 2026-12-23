import Image from "next/image";
import { getCaseStudy } from "@/content/case-studies";

/** Three drawn payment cards. Not a screenshot: PayZapp's screens are the bank's. */
export function CardsArt() {
  const cards = [
    { bg: "bg-periwinkle", pos: "left-[4%] top-[8%] -rotate-[9deg]" },
    { bg: "bg-coral", pos: "left-[20%] top-[24%] -rotate-[3deg]" },
    { bg: "bg-white", pos: "left-[34%] top-[43%] rotate-[4deg]" },
  ];
  return (
    <div aria-hidden="true" className="relative mx-auto aspect-[16/11] w-full max-w-[480px]">
      {cards.map((c) => (
        <div key={c.bg} className={`absolute aspect-[85.6/54] w-[62%] rounded-[16px] p-[6%] shadow-[0_14px_30px_rgb(0_0_0/0.35)] ${c.bg} ${c.pos}`}>
          <svg viewBox="0 0 44 32" className="w-[17%]" fill="none" stroke="#0d1433" strokeWidth={2}>
            <rect x="1" y="1" width="42" height="30" rx="6" />
            <path d="M1 11h13v10H1M43 11H30v10h13M14 1v30M30 1v30" />
          </svg>
          <div className="absolute inset-x-[8%] bottom-[14%] flex justify-between">
            {[0, 1, 2, 3].map((g) => (
              <span key={g} className="flex gap-[2px] sm:gap-[3px]">
                {[0, 1, 2, 3].map((d) => <span key={d} className="h-[5px] w-[5px] sm:h-[7px] sm:w-[7px] rounded-full bg-ink" />)}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function Phones({ className = "" }: { className?: string }) {
  const shots = getCaseStudy("nourish")!.screenshots!;
  return (
    <div className={`flex items-start justify-center gap-3 sm:gap-5 ${className}`}>
      {shots.map((s, i) => (
        <Image
          key={s.src}
          src={s.src}
          alt={s.alt}
          width={534}
          height={1152}
          sizes="(min-width: 1024px) 220px, 32vw"
          className={`h-auto w-[31%] max-w-[230px] rounded-[clamp(14px,3.2vw,34px)] border-[clamp(3px,0.7vw,7px)] border-ink ${i === 1 ? "" : "mt-[7%]"}`}
        />
      ))}
    </div>
  );
}

/** A real sequence, so the steps are numbered. */
export function Flow({ steps, dark = false }: { steps: { title: string; body: string }[]; dark?: boolean }) {
  return (
    <ol className={`grid gap-x-6 gap-y-7 sm:grid-cols-2 ${steps.length === 4 ? "lg:grid-cols-4" : ""}`}>
      {steps.map((s, i) => (
        <li key={s.title} className={`border-t-2 pt-4 ${dark ? "border-white" : "border-current"}`}>
          <p className="display text-[19px] tracking-[-0.02em]">{i + 1}. {s.title}</p>
          <p className="mt-2 text-[16px] leading-relaxed">{s.body}</p>
        </li>
      ))}
    </ol>
  );
}
