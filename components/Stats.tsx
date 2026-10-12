"use client";

import { useRef } from "react";
import { useInView } from "framer-motion";
import { useCountUp, FadeUp } from "@/components/AnimatedSection";
import { proofStrip } from "@/content/site";

type Stat = (typeof proofStrip)[number];

function StatItem({ value, decimals, suffix, label, delay }: Stat & { delay: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px 0px" });
  const count = useCountUp(value, inView, 1800, decimals);

  return (
    <div ref={ref} className="flex flex-col items-center text-center px-4 sm:px-6 py-8">
      <FadeUp delay={delay}>
        <p className="text-[40px] md:text-[52px] font-semibold text-[#1d1d1f] leading-none tracking-[-0.03em] mb-2 tabular-nums">
          {count.toFixed(decimals)}
          {suffix}
        </p>
        <p className="text-[14px] text-[#1d1d1f]/65 leading-snug max-w-[220px] mx-auto">{label}</p>
      </FadeUp>
    </div>
  );
}

// Proof strip — numbers render in the server HTML; the count-up is an enhancement.
export default function Stats() {
  return (
    <section aria-label="Proof" className="bg-[#f5f5f7] border-b border-black/[0.06]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-black/[0.06]">
          {proofStrip.map((s, i) => (
            <StatItem key={s.label} {...s} delay={i * 0.08} />
          ))}
        </div>
      </div>
    </section>
  );
}
