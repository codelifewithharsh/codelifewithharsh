"use client";

import { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { FadeUp, SlideLeft, SlideRight, StaggerGrid, StaggerItem } from "@/components/AnimatedSection";
import {
  whatsappLink,
  hero,
  whyThisWhyNow,
  transformation,
  journey,
  outcomes,
  guarantee,
  instructor,
  details,
  faqs,
  finalCta,
  otherCourses,
} from "@/data/masterclass-pm";

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#2997ff] mb-3">
      {children}
    </p>
  );
}

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b border-white/[0.08]">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-4 py-5 text-left"
      >
        <span className="text-[16px] sm:text-[17px] font-medium text-white">{q}</span>
        <span
          className={`flex-shrink-0 text-white/40 text-xl leading-none transition-transform duration-200 ${
            open ? "rotate-45" : ""
          }`}
          aria-hidden="true"
        >
          +
        </span>
      </button>
      <div
        className={`grid transition-all duration-300 ease-out ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <p className="pb-5 text-white/60 leading-relaxed text-[15px]">{a}</p>
        </div>
      </div>
    </div>
  );
}

function SocialIcon({ label }: { label: string }) {
  if (label === "Instagram") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" />
      </svg>
    );
  }
  if (label === "LinkedIn") {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
      <path d="M7 17 17 7" />
      <path d="M7 7h10v10" />
    </svg>
  );
}

const journeyEase = [0.21, 0.47, 0.32, 0.98] as const;

function JourneyStop({
  stop,
  isLast,
  index,
}: {
  stop: (typeof journey.stops)[number];
  isLast: boolean;
  index: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px 0px" });
  const mainEvent = "mainEvent" in stop && stop.mainEvent;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: -32 }}
      animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: -32 }}
      transition={{ duration: 0.55, delay: index * 0.08, ease: journeyEase }}
      className="flex gap-5 items-start"
    >
      {/* Line + dot */}
      <div className="flex flex-col items-center flex-shrink-0">
        <div
          className={`rounded-full bg-[#272729] border flex items-center justify-center flex-shrink-0 ${
            mainEvent
              ? "w-12 h-12 border-[#2997ff] shadow-[0_0_16px_rgba(41,151,255,0.35)]"
              : "w-10 h-10 border-white/15"
          }`}
        >
          <span className={`rounded-full bg-[#2997ff] ${mainEvent ? "w-3.5 h-3.5" : "w-2 h-2"}`} />
        </div>
        {!isLast && (
          <div className="w-px flex-1 min-h-[40px] bg-gradient-to-b from-white/15 to-transparent mt-1" />
        )}
      </div>

      {/* Content */}
      <div className={`pt-1.5 ${isLast ? "pb-1" : "pb-8"} flex-1`}>
        {mainEvent && "tag" in stop && (
          <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#2997ff] mb-2">
            {stop.tag}
          </p>
        )}
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3
            className={`font-semibold tracking-tight ${
              mainEvent ? "text-2xl sm:text-3xl text-white" : "text-[15px] text-white"
            }`}
          >
            {stop.title}
          </h3>
          <span
            className={`flex-shrink-0 text-xs font-medium px-2.5 py-1 rounded-full ${
              mainEvent ? "bg-[#2997ff]/15 text-[#2997ff]" : "bg-white/[0.06] text-white/45"
            }`}
          >
            {stop.duration}
          </span>
        </div>
        <p
          className={`mt-2 leading-relaxed max-w-xl ${
            mainEvent ? "text-[16px] text-white/80" : "text-sm text-white/55"
          }`}
        >
          {stop.body}
        </p>
      </div>
    </motion.div>
  );
}

export default function PMMasterclassContent() {
  return (
    <div className="min-h-screen bg-[#1d1d1f] text-white overflow-x-hidden">
      {/* ══════════════════════════════════════════
          HERO
      ══════════════════════════════════════════ */}
      <section className="relative pt-32 md:pt-40 pb-20 px-6">
        <div className="max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-14 items-center">
          <div>
            <FadeUp>
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#2997ff] mb-5">
                {hero.eyebrow}
              </p>
            </FadeUp>

            <FadeUp delay={0.08}>
              <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-semibold tracking-tight leading-[1.1]">
                {hero.headline}
              </h1>
            </FadeUp>

            <FadeUp delay={0.16}>
              <p className="mt-6 text-lg text-white/60 max-w-xl leading-relaxed">
                {hero.subheadline}
              </p>
            </FadeUp>

            <FadeUp delay={0.22}>
              <p className="mt-5 text-sm text-white/45">{hero.meta}</p>
            </FadeUp>

            <FadeUp delay={0.3}>
              <div className="mt-9 flex flex-wrap items-center gap-6">
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#0066cc] hover:bg-[#0071e3] text-white font-semibold rounded-full transition-all duration-200 active:scale-95"
                >
                  {hero.primaryCta}
                </a>
                <a
                  href="#breakdown"
                  className="text-sm font-medium text-white/70 hover:text-white transition-colors"
                >
                  {hero.secondaryCta}
                </a>
              </div>
            </FadeUp>
          </div>

          <FadeUp delay={0.15} className="relative">
            <div className="relative mx-auto max-w-[340px] aspect-[3/4] rounded-[28px] overflow-hidden ring-1 ring-white/[0.08]">
              <Image
                src="/mic.png"
                alt="Harsh Goyal speaking with a microphone"
                fill
                priority
                sizes="(min-width: 1024px) 340px, 80vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
            </div>
          </FadeUp>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          WHY THIS, WHY NOW
      ══════════════════════════════════════════ */}
      <section className="max-w-5xl mx-auto px-6 py-24">
        {/* Header, left-aligned */}
        <FadeUp className="mb-12 max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#2997ff] mb-4">
            {whyThisWhyNow.eyebrow}
          </p>
          <h2 className="text-3xl sm:text-4xl md:text-[2.75rem] font-semibold tracking-tight leading-[1.15]">
            {whyThisWhyNow.headlinePrefix}{" "}
            <span className="whitespace-nowrap">{whyThisWhyNow.headlineFigure}</span>{" "}
            {whyThisWhyNow.headlineSuffix}
          </h2>
          <p className="mt-4 text-white/55 text-lg">{whyThisWhyNow.subheadline}</p>
        </FadeUp>

        {/* Three numbers, equal size, one baseline, no dividers */}
        <FadeUp delay={0.05} className="mb-16">
          <div className="grid grid-cols-3 gap-6 sm:gap-10 max-w-2xl">
            {whyThisWhyNow.numbers.map((n) => (
              <div key={n.label}>
                <p className="text-[22px] sm:text-[40px] md:text-[44px] font-semibold text-[#2997ff] leading-none tracking-[-0.02em] whitespace-nowrap">
                  {n.value}
                </p>
                <p className="mt-2 sm:mt-3 text-[11px] sm:text-sm text-white/55 leading-snug">
                  {n.label}
                </p>
              </div>
            ))}
          </div>
        </FadeUp>

        {/* Recognition list + the turn, two columns on desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
          <FadeUp delay={0.1}>
            <h3 className="text-lg md:text-xl font-medium text-white mb-5">
              {whyThisWhyNow.recognitionHeading}
            </h3>
            <ul className="space-y-3">
              {whyThisWhyNow.recognitionList.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-white/75 text-[16px] leading-relaxed"
                >
                  <span className="mt-2.5 flex-shrink-0 w-1 h-1 rounded-full bg-white/30" />
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-white/45">{whyThisWhyNow.recognitionSupport}</p>
          </FadeUp>

          <FadeUp delay={0.15}>
            <p className="max-w-[380px] text-xl md:text-2xl font-medium text-[#2997ff] leading-snug">
              {whyThisWhyNow.turn}
            </p>
            <p className="mt-8 text-xs text-white/35">{whyThisWhyNow.footnote}</p>
          </FadeUp>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          THE TRANSFORMATION
      ══════════════════════════════════════════ */}
      <section className="max-w-5xl mx-auto px-6 py-24">
        <FadeUp className="mb-12 text-center">
          <SectionLabel>{transformation.eyebrow}</SectionLabel>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight">
            {transformation.headline}
          </h2>
          <p className="mt-4 text-white/55 text-lg">{transformation.subheadline}</p>
        </FadeUp>

        {/* Column headers — desktop only */}
        <div className="hidden md:grid grid-cols-[1fr_auto_1fr] gap-6 mb-4 px-1">
          <p className="text-xs font-semibold tracking-[0.14em] uppercase text-white/35">
            {transformation.columnLabels.before}
          </p>
          <span className="w-6" aria-hidden="true" />
          <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#2997ff]">
            {transformation.columnLabels.after}
          </p>
        </div>

        {/* Rows */}
        <FadeUp>
          <div className="divide-y divide-white/[0.06] border-t border-white/[0.06]">
            {transformation.rows.map((row) => (
              <div key={row.before} className="py-5 md:py-6">
                {/* Desktop: paired row */}
                <div className="hidden md:grid grid-cols-[1fr_auto_1fr] gap-6 items-center">
                  <p className="text-white/45 text-[15px] leading-relaxed">{row.before}</p>
                  <span className="text-white/25 text-lg" aria-hidden="true">→</span>
                  <p className="text-white text-[15px] leading-relaxed">{row.after}</p>
                </div>

                {/* Mobile: stacked pair */}
                <div className="md:hidden">
                  <p className="text-white/45 text-[15px] leading-relaxed">{row.before}</p>
                  <span className="block text-white/25 text-lg my-2" aria-hidden="true">↓</span>
                  <p className="text-white text-[15px] leading-relaxed">{row.after}</p>
                </div>
              </div>
            ))}
          </div>
        </FadeUp>

        <FadeUp delay={0.05}>
          <p className="mt-10 text-center text-sm text-white/40">{transformation.footnote}</p>
        </FadeUp>
      </section>

      {/* ══════════════════════════════════════════
          VIDEO EMBED PLACEHOLDER
          Uncomment after the first session and drop in the recording/highlight reel.
      ══════════════════════════════════════════ */}
      {/*
      <section className="max-w-4xl mx-auto px-6 py-16">
        <FadeUp>
          <div className="aspect-video w-full rounded-2xl border border-white/[0.08] bg-black overflow-hidden">
            <iframe
              className="w-full h-full"
              src="ADD_VIDEO_EMBED_URL"
              title="AI Masterclass for Product Managers - preview"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </FadeUp>
      </section>
      */}

      {/* ══════════════════════════════════════════
          THE JOURNEY
      ══════════════════════════════════════════ */}
      <section id="breakdown" className="max-w-4xl mx-auto px-6 py-24 scroll-mt-20">
        <FadeUp className="mb-16 text-center">
          <SectionLabel>{journey.eyebrow}</SectionLabel>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight">
            {journey.headline}
          </h2>
          <p className="mt-4 text-white/55 max-w-xl mx-auto">{journey.subheadline}</p>
        </FadeUp>

        <div>
          {journey.stops.map((stop, i) => (
            <JourneyStop key={stop.title} stop={stop} isLast={i === journey.stops.length - 1} index={i} />
          ))}
        </div>

        <FadeUp delay={0.1}>
          <p className="mt-12 text-center text-sm text-white/40">{journey.footer}</p>
        </FadeUp>
      </section>

      {/* ══════════════════════════════════════════
          WHAT YOU'LL LEAVE KNOWING
      ══════════════════════════════════════════ */}
      <section className="max-w-5xl mx-auto px-6 py-24">
        <FadeUp className="mb-12 text-center">
          <SectionLabel>The outcome</SectionLabel>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight">
            What you&apos;ll leave knowing how to do
          </h2>
        </FadeUp>

        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {outcomes.items.map((item) => (
            <StaggerItem key={item}>
              <div className="h-full flex items-start gap-3 rounded-xl border border-white/[0.08] bg-white/[0.02] p-5">
                <span className="mt-0.5 flex-shrink-0 text-[#2997ff]">✓</span>
                <span className="text-white/75 text-[15px] leading-relaxed">{item}</span>
              </div>
            </StaggerItem>
          ))}
        </StaggerGrid>

        <FadeUp delay={0.1}>
          <p className="text-center text-white/50 text-sm max-w-xl mx-auto">{outcomes.footnote}</p>
        </FadeUp>
      </section>

      {/* ══════════════════════════════════════════
          GUARANTEE
      ══════════════════════════════════════════ */}
      <FadeUp>
        <section className="max-w-5xl mx-auto px-6 py-10">
          <div className="rounded-3xl border border-[#2997ff]/25 bg-[#2997ff]/[0.06] px-8 py-16 md:py-20 text-center">
            <p className="text-sm font-semibold tracking-widest uppercase text-[#2997ff] mb-5">
              The guarantee
            </p>
            <h2 className="text-3xl sm:text-4xl md:text-[2.6rem] font-semibold tracking-tight leading-tight max-w-3xl mx-auto">
              {guarantee.heading}
            </h2>
            <p className="mt-6 text-white/65 text-lg max-w-2xl mx-auto leading-relaxed">
              {guarantee.body}
            </p>
          </div>
        </section>
      </FadeUp>

      {/* ══════════════════════════════════════════
          INSTRUCTOR
      ══════════════════════════════════════════ */}
      <section className="max-w-5xl mx-auto px-6 py-24">
        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,340px)_1fr] gap-10 md:gap-16">
          <SlideLeft>
            <div className="w-[200px] sm:w-[340px]">
              <div className="relative w-[200px] h-[200px] sm:w-[340px] sm:h-[340px] rounded-3xl overflow-hidden ring-1 ring-white/[0.1]">
                <Image
                  src="/profile_pic.png"
                  alt="Harsh Goyal"
                  width={340}
                  height={340}
                  sizes="(min-width: 640px) 340px, 200px"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex flex-wrap gap-2 mt-5">
                {instructor.links.map((link) => {
                  const content = (
                    <>
                      <SocialIcon label={link.label} />
                      {link.label}
                    </>
                  );
                  const className =
                    "inline-flex items-center gap-1.5 text-xs font-medium text-white/60 border border-white/[0.14] rounded-full px-3 py-1.5 hover:text-[#2997ff] hover:border-[#2997ff]/40 hover:bg-[#2997ff]/[0.07] transition-all duration-200";

                  return link.href.startsWith("/") ? (
                    <Link key={link.label} href={link.href} className={className}>
                      {content}
                    </Link>
                  ) : (
                    <a
                      key={link.label}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={className}
                    >
                      {content}
                    </a>
                  );
                })}
              </div>

              <div className="mt-6 pt-6 border-t border-white/[0.08] space-y-2">
                {instructor.credentials.map((c) => (
                  <p key={c} className="text-sm text-white/50 flex items-center gap-2">
                    <span className="w-1 h-1 rounded-full bg-white/30 flex-shrink-0" />
                    {c}
                  </p>
                ))}
              </div>
            </div>
          </SlideLeft>

          <SlideRight className="max-w-[60ch]">
            <SectionLabel>Who&apos;s teaching</SectionLabel>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight mb-6 leading-tight">
              {instructor.heading}
            </h2>

            <p className="text-white/65 text-[16px] leading-relaxed mb-8">
              {instructor.opening}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 mb-8">
              {instructor.proofPoints.map((p) => (
                <div key={p.lead}>
                  <p className="text-white font-semibold text-[17px] tracking-tight">{p.lead}</p>
                  <p className="text-white/50 text-sm mt-0.5">{p.support}</p>
                </div>
              ))}
            </div>

            <p className="text-white/65 text-[16px] leading-relaxed">
              {instructor.closing}
            </p>
          </SlideRight>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          TESTIMONIALS PLACEHOLDER
          Uncomment once the first cohort has feedback to show.
      ══════════════════════════════════════════ */}
      {/*
      <section className="max-w-5xl mx-auto px-6 py-24">
        <FadeUp className="mb-12 text-center">
          <SectionLabel>What people said</SectionLabel>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight">In their words</h2>
        </FadeUp>
        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[].map((t) => (
            <StaggerItem key={t.name}>
              <div className="h-full rounded-2xl border border-white/[0.08] bg-white/[0.02] p-6">
                <p className="text-white/75 text-[15px] leading-relaxed mb-4">&ldquo;{t.quote}&rdquo;</p>
                <p className="text-sm font-medium text-white">{t.name}</p>
                <p className="text-xs text-white/40">{t.role}</p>
              </div>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>
      */}

      {/* ══════════════════════════════════════════
          DETAILS
      ══════════════════════════════════════════ */}
      <section className="max-w-4xl mx-auto px-6 py-24">
        <FadeUp className="mb-10 text-center">
          <SectionLabel>Details</SectionLabel>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight">
            Everything you need to know
          </h2>
        </FadeUp>

        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
          {details.items.map((d) => (
            <StaggerItem key={d.label}>
              <div className="h-full rounded-xl border border-white/[0.08] bg-white/[0.02] p-5">
                <p className="text-xs text-white/40 mb-1.5 uppercase tracking-wide">{d.label}</p>
                <p className="text-white/85 text-[15px] font-medium">{d.value}</p>
              </div>
            </StaggerItem>
          ))}
        </StaggerGrid>

        <FadeUp delay={0.1} className="text-center">
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#0066cc] hover:bg-[#0071e3] text-white font-semibold rounded-full transition-all duration-200 active:scale-95"
          >
            {details.cta}
          </a>
        </FadeUp>
      </section>

      {/* ══════════════════════════════════════════
          FAQ
      ══════════════════════════════════════════ */}
      <section className="max-w-3xl mx-auto px-6 py-24">
        <FadeUp className="mb-10 text-center">
          <SectionLabel>FAQ</SectionLabel>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight">
            Questions, answered
          </h2>
        </FadeUp>

        <FadeUp delay={0.1}>
          <div>
            {faqs.map((f) => (
              <FaqItem key={f.q} q={f.q} a={f.a} />
            ))}
          </div>
        </FadeUp>
      </section>

      {/* ══════════════════════════════════════════
          FINAL CTA
      ══════════════════════════════════════════ */}
      <FadeUp>
        <section className="max-w-5xl mx-auto px-6 pb-16">
          <div className="rounded-3xl border border-white/[0.08] bg-white/[0.02] px-8 py-16 md:py-20 text-center">
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight mb-4">
              {finalCta.heading}
            </h2>
            <p className="text-white/60 max-w-md mx-auto mb-9 leading-relaxed">
              {finalCta.body}
            </p>
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-8 py-4 bg-[#0066cc] hover:bg-[#0071e3] text-white font-semibold rounded-full transition-all duration-200 active:scale-95 text-base"
            >
              {finalCta.button}
            </a>
          </div>
        </section>
      </FadeUp>

      {/* ══════════════════════════════════════════
          OTHER COURSES FOOTNOTE
      ══════════════════════════════════════════ */}
      <FadeUp>
        <section className="max-w-3xl mx-auto px-6 pb-24 space-y-3">
          {otherCourses.map((course) => (
            <Link
              key={course.href}
              href={course.href}
              className="block rounded-xl border border-white/[0.06] bg-white/[0.015] px-6 py-4 text-center text-sm text-white/40 hover:text-white/65 hover:border-white/[0.12] transition-colors"
            >
              {course.text}
            </Link>
          ))}
        </section>
      </FadeUp>
    </div>
  );
}
