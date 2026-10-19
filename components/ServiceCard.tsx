import type { Service } from "@/content/services";

export function formatPrice(s: Service): string | null {
  if (!s.priceFrom) return null;
  const main = `From ${s.priceFrom}${s.priceUnit ? ` ${s.priceUnit}` : ""}`;
  return s.priceExtra ? `${main} ${s.priceExtra}` : main;
}

export default function ServiceCard({ service, bookHref }: { service: Service; bookHref: string }) {
  const price = formatPrice(service);
  const external = bookHref.startsWith("http");

  return (
    <article
      id={service.id}
      className="scroll-mt-[72px] bg-white rounded-[22px] p-7 md:p-8 flex flex-col gap-5 h-full border border-black/[0.07] shadow-sm"
    >
      <h3 className="text-[22px] font-semibold text-[#1d1d1f] tracking-[-0.02em] leading-[1.2]">
        {service.title}
      </h3>

      {price && (
        <div>
          <p className="text-[26px] font-semibold text-[#0066cc] tracking-tight leading-tight">{price}</p>
          {service.scopeNote && (
            <p className="mt-2 text-[14px] text-[#1d1d1f]/65 leading-[1.6]">{service.scopeNote}</p>
          )}
        </div>
      )}

      <ul className="flex flex-col gap-2.5 flex-1">
        {service.bullets.map((b) => (
          <li key={b} className="text-[15px] text-[#1d1d1f]/75 leading-[1.55] flex gap-2.5">
            <span className="text-[#0066cc] flex-shrink-0" aria-hidden="true">✓</span>
            {b}
          </li>
        ))}
      </ul>

      {service.tryNow && process.env.NEXT_PUBLIC_DESK_WIDGET_KEY && (
        <p className="text-[14px] font-medium text-[#1d1d1f]">
          <span aria-hidden="true">💬 </span>
          {service.tryNow}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-black/[0.05]">
        <a
          href={bookHref}
          target={external ? "_blank" : undefined}
          rel={external ? "noopener noreferrer" : undefined}
          className="inline-flex items-center bg-[#0066cc] hover:bg-[#0071e3] text-white text-[14px] font-medium px-4 py-2 rounded-full transition-colors"
        >
          Get a fixed quote
        </a>
        {service.proof &&
          (service.proof.href.startsWith("http") ? (
            <a
              href={service.proof.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[14px] font-medium text-[#0066cc] hover:underline underline-offset-2"
            >
              {service.proof.label} ↗
            </a>
          ) : (
            <a href={service.proof.href} className="text-[14px] font-medium text-[#0066cc] hover:underline underline-offset-2">
              {service.proof.label} ↓
            </a>
          ))}
      </div>
    </article>
  );
}
