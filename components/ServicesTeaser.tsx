import Link from "next/link";
import { Arrow } from "@/components/icons";
import { services } from "@/content/services";
import { formatPrice } from "@/lib/price";

export default function ServicesTeaser() {
  return (
    <section id="services" aria-labelledby="services-heading" className="bg-surface py-20 lg:py-28">
      <div className="wrap">
        <h2 id="services-heading" className="display h2 max-w-[16em]">Run a business? Here&apos;s what I can build, and what it costs</h2>
        <ul className="mt-10 border-t-2 border-ink">
          {services.map((s) => (
            <li key={s.id} className="border-b border-line">
              <Link href={`/services#${s.id}`} className="group grid items-center gap-x-8 gap-y-1 py-6 transition-colors hover:text-cobalt md:grid-cols-[1.5fr_1fr_auto]">
                <span className="display h3">{s.title}</span>
                <span className="text-[17px] font-medium">{formatPrice(s)}</span>
                <Arrow className="hidden h-6 w-6 transition-transform group-hover:translate-x-1 md:block" />
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href="/services#estimate" className="btn btn-primary">Estimate my cost</Link>
          <p className="text-[17px] text-ink-2">You get a fixed quote before any work starts.</p>
        </div>
      </div>
    </section>
  );
}
