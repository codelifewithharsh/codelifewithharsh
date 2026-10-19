import Link from "next/link";
import { StaggerGrid, StaggerItem } from "@/components/AnimatedSection";
import SectionHeader from "@/components/SectionHeader";
import { services } from "@/content/services";
import { formatPrice } from "@/components/ServiceCard";

export default function ServicesTeaser() {
  return (
    <section id="services" className="bg-[#f5f5f7] py-[100px] px-6 scroll-mt-[52px]">
      <div className="max-w-[1200px] mx-auto">
        <SectionHeader eyebrow="Services" title="Need something built?" tone="light" />

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {services.map((s) => (
            <StaggerItem key={s.id}>
              <Link
                href={`/services#${s.id}`}
                className="card-lift block h-full bg-white rounded-[20px] p-6 border border-black/[0.07] shadow-sm"
              >
                <h3 className="text-[18px] font-semibold text-[#1d1d1f] tracking-tight leading-snug mb-2">
                  {s.title}
                </h3>
                {formatPrice(s) && (
                  <p className="text-[14px] text-[#0066cc] font-medium">{formatPrice(s)}</p>
                )}
              </Link>
            </StaggerItem>
          ))}
        </StaggerGrid>

        <div className="mt-10">
          <Link
            href="/services"
            className="inline-flex items-center gap-2 bg-[#0066cc] hover:bg-[#0071e3] text-white text-[15px] px-[22px] py-[11px] rounded-full transition-colors"
          >
            See services &amp; pricing →
          </Link>
        </div>
      </div>
    </section>
  );
}
