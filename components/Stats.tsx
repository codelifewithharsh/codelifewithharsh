"use client";

import { useRef, useState, useEffect } from "react";
import { useInView } from "framer-motion";
import { useCountUp, FadeUp } from "@/components/AnimatedSection";
import { supabase } from "@/lib/supabase/client";

type Stat = { value: number; suffix: string; label: string; description: string };

const DEFAULT_STATS: Stat[] = [
  { value: 2, suffix: "+", label: "Years shipping apps", description: "used by 10M+ users" },
  { value: 5, suffix: "+", label: "Awards won", description: "at Zeta" },
  { value: 100, suffix: "+", label: "n8n templates", description: "open-sourced for the community" },
  { value: 16, suffix: "K+", label: "Views on Instagram", description: "and counting" },
];

function StatItem({ value, suffix, label, description, delay }: Stat & { delay: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px 0px" });
  const count = useCountUp(value, inView);

  return (
    <div
      ref={ref}
      className="flex flex-col items-center text-center px-6 py-8"
    >
      <FadeUp delay={delay}>
        <div>
          <p className="text-[44px] md:text-[52px] font-semibold text-[#1d1d1f] leading-none tracking-[-0.03em] mb-1 stat-hover">
            {count}{suffix}
          </p>
          <p className="text-[15px] font-semibold text-[#1d1d1f] tracking-tight mb-0.5">{label}</p>
          <p className="text-[13px] text-[#1d1d1f]/45">{description}</p>
        </div>
      </FadeUp>
    </div>
  );
}

export default function Stats() {
  const [stats, setStats] = useState<Stat[]>(DEFAULT_STATS);

  useEffect(() => {
    const fetchStats = async () => {
      const { data, error } = await supabase
        .from("stats")
        .select("*")
        .order("order", { ascending: true });

      if (error) {
        console.error("Failed to fetch stats:", error);
        return;
      }

      if (data) {
        setStats(data.map((s) => ({ value: s.value, suffix: s.suffix, label: s.label, description: s.description })));
      }
    };

    fetchStats();
  }, []);

  return (
    <section className="bg-[#f5f5f7] border-b border-black/[0.06]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-black/[0.06]">
          {stats.map((s, i) => (
            <StatItem key={s.label} {...s} delay={i * 0.08} />
          ))}
        </div>
      </div>
    </section>
  );
}
