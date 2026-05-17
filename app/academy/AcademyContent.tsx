"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import {
  FadeUp,
  SlideLeft,
  SlideRight,
  StaggerGrid,
  StaggerItem,
} from "@/components/AnimatedSection";

const ease = [0.21, 0.47, 0.32, 0.98] as const;

const projects = [
  { emoji: "🤖", title: "Personal AI Chatbot", desc: "Built from scratch, shareable link" },
  { emoji: "🎵", title: "AI-Generated Song", desc: "Their own lyrics, real produced track" },
  { emoji: "🧠", title: "Trained ML Model", desc: "Image recognition they trained themselves" },
  { emoji: "🎙️", title: "Study Podcast", desc: "Their textbook turned into audio" },
  { emoji: "🎨", title: "AI Avatar & Resume", desc: "Professional creative profile" },
  { emoji: "📊", title: "AI Presentation", desc: "Built in 60 seconds using Gamma" },
];

const sessions = [
  { n: "01", title: "What is AI, really?", desc: "Demos, basics, first AI song" },
  { n: "02", title: "Talk to AI Like a Pro", desc: "Prompt engineering + competitions" },
  { n: "03", title: "Your AI Toolbox", desc: "8+ tools for school & creativity" },
  { n: "04", title: "Train Your Own AI", desc: "Build real image recognition" },
  { n: "05", title: "Build, Create, Graduate", desc: "Personal AI agent + showcase" },
];

const details = [
  { icon: "👥", label: "Seats", value: "Limited seats" },
  { icon: "🎂", label: "Age", value: "12–15 yrs • Class 7–10" },
  { icon: "💻", label: "Mode", value: "Live on Google Meet" },
  { icon: "📅", label: "Schedule", value: "Weekends, June 2026" },
  { icon: "🛜", label: "Requires", value: "Laptop + Internet" },
  { icon: "🗣️", label: "Language", value: "Hinglish" },
];

const whatsappLink =
  "https://wa.me/917717418723?text=Hi%20Harsh%2C%20I%E2%80%99m%20interested%20in%20AI%20Unlocked%20for%20my%20child.%20Please%20share%20the%20course%20details%2C%20schedule%2C%20fees%2C%20and%20next%20batch%20availability.";

/* ─── Reusable section label ─── */
function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#a855f7] mb-3">
      {children}
    </p>
  );
}

/* ─── Timeline item ─── */
function SessionItem({ session, index }: { session: typeof sessions[0]; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px 0px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: -32 }}
      animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: -32 }}
      transition={{ duration: 0.55, delay: index * 0.1, ease }}
      className="flex gap-5 items-start group"
    >
      {/* Line + dot */}
      <div className="flex flex-col items-center flex-shrink-0">
        <div className="w-10 h-10 rounded-full bg-[#272729] border border-[#7C3AED]/50 group-hover:border-[#7C3AED] group-hover:bg-[#7C3AED]/10 transition-all duration-300 flex items-center justify-center">
          <span className="text-[11px] font-bold text-[#a855f7]">{session.n}</span>
        </div>
        {index < sessions.length - 1 && (
          <div className="w-px flex-1 min-h-[40px] bg-gradient-to-b from-[#7C3AED]/30 to-transparent mt-1" />
        )}
      </div>

      {/* Content */}
      <div className="pb-8 pt-1.5">
        <p className="font-semibold text-white text-[15px] leading-snug">{session.title}</p>
        <p className="text-sm text-gray-400 mt-1">{session.desc}</p>
      </div>
    </motion.div>
  );
}

export default function AcademyContent() {
  return (
    <div className="min-h-screen bg-[#1d1d1f] text-white overflow-x-hidden">

      {/* ══════════════════════════════════════════
          HERO
      ══════════════════════════════════════════ */}
      <section className="relative min-h-[calc(100vh-52px)] flex items-center pt-24 pb-16 px-6 overflow-hidden">

        {/* Ambient glows */}
        <div className="absolute -top-32 -left-32 w-[500px] h-[500px] bg-[#7C3AED] opacity-[0.12] rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute -top-16 right-0 w-[400px] h-[400px] bg-[#EC4899] opacity-[0.08] rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

          {/* Left */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#7C3AED]/40 bg-[#7C3AED]/10 mb-6"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#a855f7] pulse-dot" />
              <span className="text-xs font-medium text-[#c084fc]">Now enrolling — June 2026</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1, ease }}
              className="text-5xl sm:text-6xl lg:text-7xl font-semibold tracking-tight leading-[1.05]"
            >
              The AI skills
              <br />
              <span className="bg-gradient-to-r from-[#a855f7] via-[#c084fc] to-[#EC4899] bg-clip-text text-transparent">
                school won&apos;t
              </span>
              <br />
              teach.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.22, ease }}
              className="mt-5 text-lg text-gray-400 max-w-md leading-relaxed"
            >
              5 live sessions. 6 real projects. Your child goes from AI user to AI builder.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.33, ease }}
              className="mt-8 flex flex-wrap gap-3"
            >
              <a
                href="#courses"
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#7C3AED] to-[#EC4899] hover:opacity-90 text-white font-semibold rounded-full transition-all duration-200 active:scale-95 shadow-lg shadow-[#7C3AED]/25"
              >
                Explore the course ↓
              </a>
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 border border-white/[0.15] hover:border-white/30 text-white font-medium rounded-full transition-all duration-200 active:scale-95"
              >
                Enrol via WhatsApp
              </a>
            </motion.div>

            {/* Social proof */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.5, ease }}
              className="mt-10 flex items-center gap-4"
            >
              <div className="flex -space-x-2">
                {["#7C3AED","#EC4899","#0071e3","#10b981"].map((c, i) => (
                  <div key={i} className="w-8 h-8 rounded-full border-2 border-[#0F172A]" style={{ backgroundColor: c }} />
                ))}
              </div>
              <p className="text-sm text-gray-400">
                <span className="text-white font-medium">Limited seats</span> for each batch
              </p>
            </motion.div>
          </div>

          {/* Right — hero image */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease }}
            className="relative min-h-[430px] md:min-h-[540px] flex items-end justify-center select-none"
          >
            {/* Glow behind image */}
            <div className="absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[76%] h-[56%] bg-[#7C3AED]/20 blur-[90px] rounded-full pointer-events-none" />
            <div className="absolute bottom-[12%] right-[8%] w-[46%] h-[32%] bg-[#EC4899]/14 blur-[80px] rounded-full pointer-events-none" />

            {/* Academy hero image */}
            <div className="relative z-10 w-full max-w-[390px] mx-auto">
              <Image
                src="/academy_hero.png"
                alt="AI Academy hero visual"
                width={390}
                height={586}
                priority
                sizes="(min-width: 1024px) 384px, 90vw"
                className="w-full h-auto object-contain drop-shadow-[3px_5px_30px_rgba(0,0,0,0.28)]"
              />
            </div>

            {/* Floating badge chips */}
            <div className="float-a absolute top-[7%] left-0 z-20 w-[154px] md:w-[190px] bg-[#272729]/90 backdrop-blur-sm rounded-[14px] p-2.5 md:p-3.5 border border-white/[0.08] shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#7C3AED]/20 flex items-center justify-center flex-shrink-0">
                  <svg viewBox="0 0 24 24" fill="none" stroke="#c084fc" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                    <rect x="3" y="4" width="18" height="12" rx="2" />
                    <path d="M8 20h8" />
                    <path d="M12 16v4" />
                  </svg>
                </div>
                <div>
                  <p className="text-[15px] md:text-[18px] font-bold text-white leading-none tracking-tight">
                    Live Online
                  </p>
                  <p className="text-[10px] md:text-[11px] text-white/50 mt-1 leading-tight">
                    Weekend sessions · Hinglish
                  </p>
                </div>
              </div>
            </div>

            <div className="float-b absolute top-[20%] right-0 z-20 w-[142px] md:w-[180px] bg-gradient-to-r from-[#7C3AED] to-[#EC4899] rounded-[14px] p-2.5 md:p-3.5 shadow-[0_8px_28px_rgba(124,58,237,0.4)]">
              <div className="flex items-center gap-2 mb-2">
                <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 flex-shrink-0">
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
                  <path d="m3.3 7 8.7 5 8.7-5" />
                  <path d="M12 22V12" />
                </svg>
                <p className="text-[15px] md:text-[18px] font-bold text-white leading-none">
                  6 Builds
                </p>
              </div>
              <div className="flex flex-wrap gap-1">
                {["Chatbot", "Song", "ML"].map((label) => (
                  <span key={label} className="text-[8px] md:text-[9px] font-medium bg-white/15 text-white rounded-full px-1.5 py-0.5">
                    {label}
                  </span>
                ))}
              </div>
            </div>

            <div className="float-c absolute bottom-[11%] right-0 z-20 w-[162px] md:w-[205px] bg-[#1d1d1f]/90 backdrop-blur-sm rounded-[14px] p-2.5 md:p-3.5 border border-white/[0.08] shadow-[0_4px_20px_rgba(0,0,0,0.35)]">
              <p className="text-[8px] md:text-[9px] font-semibold tracking-[0.1em] uppercase text-white/30 mb-2">
                Course promise
              </p>
              <div className="flex flex-col gap-1.5 md:gap-2">
                {[
                  { icon: "✦", text: "Limited seats" },
                  { icon: "✓", text: "Hands-on projects" },
                  { icon: "↗", text: "Shareable outputs" },
                ].map(({ icon, text }) => (
                  <div key={text} className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full bg-[#EC4899]/15 text-[#f472b6] text-[10px] leading-none flex items-center justify-center flex-shrink-0">
                      {icon}
                    </span>
                    <span className="text-[10px] md:text-[11px] text-white/70 font-medium">
                      {text}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          STATS STRIP
      ══════════════════════════════════════════ */}
      <FadeUp>
        <div className="border-y border-white/[0.06] bg-white/[0.02]">
          <div className="max-w-6xl mx-auto px-6 py-8 grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-0 md:divide-x divide-white/[0.08]">
            {[
              { value: "5", label: "Live sessions" },
              { value: "6", label: "Real projects built" },
              { value: "Limited", label: "Seats available" },
              { value: "100%", label: "Hands-on learning" },
            ].map((s, i) => (
              <div key={i} className="text-center md:px-8">
                <p className="text-3xl font-semibold bg-gradient-to-r from-[#a855f7] to-[#EC4899] bg-clip-text text-transparent">{s.value}</p>
                <p className="text-sm text-gray-400 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </FadeUp>

      {/* ══════════════════════════════════════════
          WHAT THEY'LL BUILD
      ══════════════════════════════════════════ */}
      <section id="outcomes" className="max-w-6xl mx-auto px-6 py-24 scroll-mt-24">
        <FadeUp className="text-center mb-14">
          <SectionLabel>The hook</SectionLabel>
          <h2 className="text-4xl sm:text-5xl font-semibold tracking-tight">
            What your child walks away with
          </h2>
          <p className="mt-4 text-gray-400 max-w-xl mx-auto">
            Not theory. Not slides. Six things they can actually show off.
          </p>
        </FadeUp>

        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((p) => (
            <StaggerItem key={p.title}>
              <div className="group h-full bg-[#272729]/60 border border-white/[0.07] hover:border-[#7C3AED]/40 rounded-2xl p-6 transition-all duration-300 hover:bg-[#272729] hover:-translate-y-1">
                <div className="w-12 h-12 rounded-xl bg-[#7C3AED]/10 border border-[#7C3AED]/20 flex items-center justify-center text-2xl mb-4 group-hover:bg-[#7C3AED]/20 transition-colors">
                  {p.emoji}
                </div>
                <h3 className="font-semibold text-white mb-1">{p.title}</h3>
                <p className="text-sm text-gray-400">{p.desc}</p>
              </div>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* ══════════════════════════════════════════
          COURSE CARD
      ══════════════════════════════════════════ */}
      <section id="courses" className="max-w-6xl mx-auto px-6 pb-24 scroll-mt-24">
        <FadeUp className="mb-10">
          <SectionLabel>The course</SectionLabel>
          <h2 className="text-4xl sm:text-5xl font-semibold tracking-tight">AI Unlocked</h2>
        </FadeUp>

        <FadeUp delay={0.1}>
          <div className="relative rounded-3xl overflow-hidden border border-[#7C3AED]/30 bg-gradient-to-br from-[#1e1b4b]/80 to-[#272729]">
            {/* Top accent line */}
            <div className="h-1 w-full bg-gradient-to-r from-[#7C3AED] via-[#a855f7] to-[#EC4899]" />

            <div className="p-8 md:p-12">
              <div className="flex flex-wrap items-center gap-3 mb-6">
                <span className="text-xs font-bold px-3 py-1.5 bg-[#EC4899] text-white rounded-full tracking-wide">
                  NOW ENROLLING
                </span>
                <span className="text-xs font-medium px-3 py-1.5 bg-white/[0.07] text-gray-300 rounded-full">
                  June 2026
                </span>
              </div>

              <p className="text-2xl sm:text-3xl font-semibold text-white mb-2">
                From AI user to AI builder.
              </p>
              <p className="text-xl text-gray-400 mb-8">In 5 sessions.</p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-10">
                {[
                  { label: "Age Group", value: "12–15 years" },
                  { label: "Format", value: "Live Online • Weekends" },
                  { label: "Duration", value: "5 Sessions • 1.5 hrs" },
                ].map((d) => (
                  <div key={d.label} className="bg-black/20 rounded-xl p-4">
                    <p className="text-xs text-gray-500 mb-1">{d.label}</p>
                    <p className="text-sm font-medium text-white">{d.value}</p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-3">
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#7C3AED] to-[#EC4899] hover:opacity-90 text-white font-semibold rounded-full transition-all active:scale-95 shadow-lg shadow-[#7C3AED]/25"
                >
                  Enrol via WhatsApp →
                </a>
                <a
                  href="https://www.instagram.com/codelifewithharsh?igsh=OWtpcHRhMWJlaW1h"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 border border-white/[0.15] hover:border-white/30 text-white font-medium rounded-full transition-all active:scale-95"
                >
                  DM on Instagram
                </a>
              </div>
            </div>
          </div>
        </FadeUp>

        {/* Coming soon card */}
        <FadeUp delay={0.15} className="mt-4">
          <div className="rounded-2xl border border-white/[0.05] bg-white/[0.02] p-6 text-center">
            <p className="text-gray-500 text-sm">
              More courses coming soon.{" "}
              <a
                href="https://www.instagram.com/codelifewithharsh?igsh=OWtpcHRhMWJlaW1h"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#a855f7] hover:underline"
              >
                Follow @codelifewithharsh
              </a>{" "}
              for updates.
            </p>
          </div>
        </FadeUp>
      </section>

      {/* ══════════════════════════════════════════
          5-SESSION JOURNEY
      ══════════════════════════════════════════ */}
      <section id="journey" className="max-w-6xl mx-auto px-6 pb-24 scroll-mt-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          <SlideLeft>
            <SectionLabel>The journey</SectionLabel>
            <h2 className="text-4xl sm:text-5xl font-semibold tracking-tight mb-4">
              5-Session Roadmap
            </h2>
            <p className="text-gray-400">
              Every session is a new level. By the end, your child has built real things with AI — not just watched videos about it.
            </p>
          </SlideLeft>

          <div>
            {sessions.map((s, i) => (
              <SessionItem key={s.n} session={s} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          QUICK DETAILS
      ══════════════════════════════════════════ */}
      <section id="details" className="max-w-6xl mx-auto px-6 pb-24 scroll-mt-24">
        <FadeUp className="mb-10 text-center">
          <SectionLabel>Details</SectionLabel>
          <h2 className="text-4xl font-semibold tracking-tight">Everything you need to know</h2>
        </FadeUp>

        <StaggerGrid className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {details.map((d) => (
            <StaggerItem key={d.label}>
              <div className="bg-[#272729]/60 border border-white/[0.07] hover:border-[#7C3AED]/30 rounded-2xl p-5 transition-all duration-300 hover:-translate-y-0.5">
                <span className="text-2xl">{d.icon}</span>
                <p className="text-xs text-gray-500 mt-3 mb-1">{d.label}</p>
                <p className="font-medium text-white text-sm">{d.value}</p>
              </div>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* ══════════════════════════════════════════
          MEET HARSH
      ══════════════════════════════════════════ */}
      <section id="instructor" className="max-w-6xl mx-auto px-6 pb-24 scroll-mt-24">
        <div className="rounded-3xl bg-gradient-to-br from-[#272729] to-[#1a1a2e] border border-white/[0.07] overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-0">

            {/* Image — Harsh with mic */}
            <SlideLeft className="relative">
              <div className="relative h-72 md:h-full min-h-[320px] bg-gradient-to-br from-[#1e1b4b] to-[#272729] flex items-center justify-center overflow-hidden">
                {/* Replace with actual mic/tech talk photo */}
                <Image
                  src="/talk.jpg"
                  alt="Harsh giving a tech talk"
                  fill
                  className="object-cover object-top opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#272729] hidden md:block" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#272729] to-transparent md:hidden" />

                {/* Badge overlay */}
                <div className="absolute bottom-4 left-4 bg-black/70 backdrop-blur-sm border border-white/10 rounded-xl px-3 py-2">
                  <p className="text-xs text-gray-400">Tech Talk @ Zeta</p>
                  <p className="text-sm font-semibold text-white">500+ attendees</p>
                </div>
              </div>
            </SlideLeft>

            {/* Text */}
            <SlideRight className="p-8 md:p-12 flex flex-col justify-center">
              <SectionLabel>Your instructor</SectionLabel>
              <h2 className="text-3xl sm:text-4xl font-semibold mb-4">Harsh Goyal</h2>

              <div className="space-y-3 mb-8">
                {[
                  { icon: "🏛️", text: "BITS Pilani '24" },
                  { icon: "⚡", text: "Software Engineer at Zeta" },
                  { icon: "📱", text: "Teaching AI to thousands on Instagram" },
                ].map((f) => (
                  <div key={f.text} className="flex items-center gap-3">
                    <span className="text-lg">{f.icon}</span>
                    <span className="text-gray-300 text-sm">{f.text}</span>
                  </div>
                ))}
              </div>

              <p className="text-gray-400 text-sm mb-8 italic border-l-2 border-[#7C3AED]/50 pl-4">
                &ldquo;Teaching AI to thousands on Instagram. Now teaching it to your kids.&rdquo;
              </p>

              <div className="flex flex-wrap gap-3">
                <a
                  href="https://www.instagram.com/codelifewithharsh?igsh=OWtpcHRhMWJlaW1h"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#a855f7] hover:text-[#c084fc] transition-colors"
                >
                  @codelifewithharsh ↗
                </a>
                <span className="text-gray-600">·</span>
                <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-gray-400 hover:text-white transition-colors">
                  View portfolio ↗
                </Link>
              </div>
            </SlideRight>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          ENROL CTA
      ══════════════════════════════════════════ */}
      <FadeUp>
        <section id="enrol" className="max-w-6xl mx-auto px-6 pb-24 scroll-mt-24">
          <div className="relative rounded-3xl overflow-hidden text-center px-8 py-16 md:py-20">
            {/* Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#7C3AED]/20 via-[#1e1b4b] to-[#EC4899]/10" />
            <div className="absolute inset-0 border border-[#7C3AED]/20 rounded-3xl" />

            {/* Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-48 bg-[#7C3AED] opacity-10 blur-[80px]" />

            <div className="relative">
              <p className="text-sm font-semibold text-[#a855f7] tracking-widest uppercase mb-4">Limited seats</p>
              <h2 className="text-4xl sm:text-5xl font-semibold tracking-tight mb-4">
                Next batch starts
                <br />
                <span className="bg-gradient-to-r from-[#a855f7] to-[#EC4899] bg-clip-text text-transparent">
                  June 2026
                </span>
              </h2>
              <p className="text-gray-400 mb-10 max-w-md mx-auto">
                One message and your child is on the list. I&apos;ll reply within 24 hours.
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-[#7C3AED] to-[#EC4899] hover:opacity-90 text-white font-bold rounded-full transition-all active:scale-95 shadow-xl shadow-[#7C3AED]/30 text-base"
                >
                  Enrol via WhatsApp →
                </a>
                <a
                  href="https://www.instagram.com/codelifewithharsh?igsh=OWtpcHRhMWJlaW1h"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-8 py-4 border border-white/20 hover:border-white/40 text-white font-medium rounded-full transition-all active:scale-95 text-base"
                >
                  DM on Instagram
                </a>
              </div>
            </div>
          </div>
        </section>
      </FadeUp>

      {/* ══════════════════════════════════════════
          ACADEMY FOOTER
      ══════════════════════════════════════════ */}
      <footer className="border-t border-white/[0.06] bg-black/30">
        <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-white text-sm">AI Academy</p>
            <p className="text-xs text-gray-500 mt-0.5">by @codelifewithharsh · © 2026</p>
          </div>
          <div className="flex items-center gap-6">
            <a
              href="https://www.instagram.com/codelifewithharsh?igsh=OWtpcHRhMWJlaW1h"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-gray-400 hover:text-white transition-colors"
            >
              Instagram
            </a>
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-gray-400 hover:text-white transition-colors"
            >
              WhatsApp
            </a>
            <Link href="/" className="text-sm text-gray-400 hover:text-white transition-colors">
              Portfolio
            </Link>
          </div>
        </div>
      </footer>

    </div>
  );
}
