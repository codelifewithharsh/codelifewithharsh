"use client";

import Link from "next/link";
import Image from "next/image";
import { socialLinks } from "@/components/SocialIcons";
import { site } from "@/content/site";
import { useRef } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useScroll,
  useTransform,
} from "framer-motion";

const ease = [0.21, 0.47, 0.32, 0.98] as const;

function fadeUp(delay: number) {
  return {
    initial: { opacity: 0, y: 28 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay, ease },
  };
}

/* ─── Hero visual with mouse-follow glow ─── */
function HeroVisual() {
  const containerRef = useRef<HTMLDivElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const glowX = useSpring(rawX, { stiffness: 60, damping: 20 });
  const glowY = useSpring(rawY, { stiffness: 60, damping: 20 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    rawX.set((e.clientX - rect.left - rect.width / 2) * 0.2);
    rawY.set((e.clientY - rect.top - rect.height / 2) * 0.2);
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full h-[420px] md:h-[490px] flex items-end justify-center select-none"
    >
      {/* Mouse-follow glow */}
      <motion.div
        style={{ x: glowX, y: glowY }}
        className="absolute top-[30%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[70%] h-[55%] bg-[#0066cc]/15 blur-[80px] rounded-full pointer-events-none"
      />

      {/* Hero photo */}
      <div className="relative z-10 w-full max-w-[390px] mx-auto">
        <Image
          src="/hero.png"
          alt="Harsh Goyal, software engineer in Melbourne"
          width={390}
          height={460}
          priority
          className="w-full h-auto object-contain drop-shadow-[3px_5px_30px_rgba(0,0,0,0.22)]"
        />
      </div>

      {/* Floating chip - 10M+ Users (top-left) */}
      <div className="float-a absolute top-[8%] left-0 z-20 bg-[#272729]/90 backdrop-blur-sm rounded-[14px] p-2 md:p-3.5 border border-white/[0.08] shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
        <div className="md:hidden flex flex-row items-start gap-2">
          <div className="w-6 h-6 rounded-full bg-[#0066cc]/20 flex-shrink-0 flex items-center justify-center mt-0.5">
            <svg viewBox="0 0 24 24" fill="none" stroke="#2997ff" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <div className="flex flex-col">
            <p className="text-[18px] font-bold text-white leading-none tracking-tight">10M+</p>
            <p className="text-[9px] text-white/60 leading-tight">people use PayZapp,</p>
            <p className="text-[9px] text-white/60 leading-tight">where I shipped features</p>
          </div>
        </div>
        <div className="hidden md:flex items-start gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#0066cc]/20 flex items-center justify-center flex-shrink-0 mt-0.5">
            <svg viewBox="0 0 24 24" fill="none" stroke="#2997ff" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <div>
            <p className="text-[22px] font-bold text-white leading-none tracking-tight">10M+</p>
            <p className="text-[10px] text-white/60 mt-1 leading-tight">Shipped features in PayZapp,<br />used by 10M+ people</p>
            <div className="flex items-center gap-1.5 mt-2">
              <span className="text-[9px] font-medium bg-[#0066cc]/20 text-[#2997ff] px-2 py-0.5 rounded-full">ex-Zeta</span>
              <span className="text-[9px] font-medium bg-white/[0.06] text-white/60 px-2 py-0.5 rounded-full">SDE-2</span>
            </div>
          </div>
        </div>
      </div>

      {/* Floating chip - @codelifewithharsh (top-right) */}
      <div className="float-b absolute top-[18%] right-0 z-20 bg-[#0066cc] rounded-[12px] px-1.5 md:px-3 py-1.5 md:py-2.5 shadow-[0_4px_16px_rgba(0,102,204,0.45)]">
        <div className="flex items-center gap-1 md:gap-2 mb-1 md:mb-2">
          <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-2.5 h-2.5 md:w-3.5 md:h-3.5 flex-shrink-0">
            <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.5" cy="6.5" r="0.5" fill="white" stroke="none" />
          </svg>
          <p className="text-[8px] md:text-[11px] font-bold text-white">@codelifewithharsh</p>
        </div>
        <div className="flex items-center gap-0.5 md:gap-1.5 flex-wrap">
          {[
            { label: "AI", color: "bg-white/15 text-white" },
            { label: "Automation", color: "bg-white/15 text-white" },
            { label: "Tech", color: "bg-white/15 text-white" },
          ].map(({ label, color }) => (
            <span key={label} className={`text-[6px] md:text-[8px] font-medium px-0.5 md:px-1.5 py-0.5 rounded-full ${color}`}>
              {label}
            </span>
          ))}
        </div>
      </div>

      {/* Floating chip - Quick Facts (bottom-right) */}
      <div className="float-c absolute bottom-[12%] right-0 z-20 bg-[#1d1d1f]/90 backdrop-blur-sm rounded-[14px] p-2 md:p-3.5 border border-white/[0.08] shadow-[0_4px_20px_rgba(0,0,0,0.35)]">
        <p className="text-[8px] md:text-[9px] font-semibold tracking-[0.1em] uppercase text-white/50 mb-1.5 md:mb-2.5">Quick facts</p>
        <div className="flex flex-col gap-1.5 md:gap-2">
          {[
            { emoji: "🎓", text: "BITS Pilani '24" },
            { emoji: "🎤", text: "Tech Conclave speaker" },
            { emoji: "🏆", text: "6 awards at Zeta" },
          ].map(({ emoji, text }) => (
            <div key={text} className="flex items-center gap-1.5 md:gap-2">
              <span className="text-[10px] md:text-[12px] leading-none" aria-hidden="true">{emoji}</span>
              <span className="text-[9px] md:text-[11px] text-white/70 font-medium">{text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Hero({ availability }: { availability: string | null }) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const textY = useTransform(scrollYProgress, [0, 1], ["0px", "-40px"]);
  const imageY = useTransform(scrollYProgress, [0, 1], ["0px", "-70px"]);

  return (
    <section ref={sectionRef} className="min-h-screen bg-[#1d1d1f] flex items-center pt-[52px] overflow-hidden">
      <div className="max-w-[1200px] mx-auto px-6 w-full py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8 items-center">

          {/* ── Left: Text content ── */}
          <motion.div style={{ y: textY }} className="max-w-[580px]">
            <motion.p
              {...fadeUp(0.05)}
              className="text-[22px] md:text-[26px] font-semibold text-white tracking-tight mb-2"
            >
              {site.name}
            </motion.p>

            <motion.p
              {...fadeUp(0.1)}
              className="text-[11px] md:text-[12px] font-medium tracking-[0.12em] uppercase text-white/55 mb-6"
            >
              {site.title} · {site.location}
            </motion.p>

            <h1 className="text-[40px] sm:text-[52px] md:text-[60px] font-semibold leading-[1.05] tracking-[-0.03em] text-white mb-6">
              {["I", "build", "software", "that", "holds", "up", "in", "production."].map((word, i) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.15 + i * 0.05, ease }}
                  className={`inline-block mr-[0.24em] last:mr-0 ${i >= 4 ? "text-white/55" : ""}`}
                >
                  {word}
                </motion.span>
              ))}
            </h1>

            <motion.p
              {...fadeUp(0.35)}
              className="text-[16px] md:text-[17px] text-white/65 leading-[1.7] mb-10 max-w-[520px]"
            >
              Two years shipping Flutter and iOS features to 10M+ users at a fintech. Now building
              web apps, mobile apps and AI automation — for teams that need an engineer, and
              businesses that need it done.
            </motion.p>

            {/* CTAs */}
            <motion.div {...fadeUp(0.45)} className="flex flex-wrap items-center gap-3 mb-5">
              <a
                href="/resume"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#0066cc] hover:bg-[#0071e3] text-white text-[15px] font-normal px-[22px] py-[11px] rounded-full transition-all duration-200 active:scale-95"
              >
                View resume
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" aria-hidden="true">
                  <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
              </a>
              <Link
                href="/services"
                className="inline-flex items-center border border-white/25 hover:border-white/50 text-white/85 hover:text-white text-[15px] font-normal px-[22px] py-[11px] rounded-full transition-all duration-200 active:scale-95"
              >
                Work with me
              </Link>
              <a
                href="#work"
                className="text-[15px] text-[#2997ff] hover:text-white transition-colors px-2 py-[11px]"
              >
                See my work ↓
              </a>
            </motion.div>

            {/* Trust line */}
            <motion.p
              {...fadeUp(0.5)}
              className="text-[13px] text-white/55 leading-relaxed mb-10 flex items-start gap-2"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 pulse-dot flex-shrink-0 mt-[7px]" aria-hidden="true" />
              <span>
                {site.visaLine}
                {availability && <> · {availability}</>}
              </span>
            </motion.p>

            {/* Social icons */}
            <motion.div {...fadeUp(0.55)} className="flex items-center gap-5">
              <span className="text-[12px] text-white/50 tracking-tight">Find me on</span>
              <div className="flex items-center gap-2">
                {socialLinks.map(({ label, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="p-1.5 text-white/55 hover:text-white transition-colors duration-200"
                  >
                    <Icon className="w-[18px] h-[18px]" />
                  </a>
                ))}
              </div>
            </motion.div>
          </motion.div>

          {/* ── Right: Visual with deeper parallax ── */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.3, ease }}
            style={{ y: imageY }}
          >
            <HeroVisual />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
