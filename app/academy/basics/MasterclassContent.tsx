"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FadeUp, SlideLeft, SlideRight, StaggerGrid, StaggerItem } from "@/components/AnimatedSection";
import {
  whatsappLink,
  hero,
  stats,
  statsBody,
  audience,
  sessions,
  included,
  guarantee,
  instructor,
  pricing,
  faqs,
  finalCta,
  kidsCard,
  studentsCard,
} from "@/data/masterclass-basics";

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

export default function MasterclassContent() {
  return (
    <div className="min-h-screen bg-[#1d1d1f] text-white overflow-x-hidden">
      {/* ══════════════════════════════════════════
          HERO
      ══════════════════════════════════════════ */}
      <section className="relative pt-32 md:pt-40 pb-20 px-6">
        <div className="max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-14 items-center">
          <div>
            <FadeUp>
              <p className="text-sm text-white/50 mb-6">{hero.meta}</p>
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

            <FadeUp delay={0.24}>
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
                  href="#syllabus"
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
          THE PROBLEM - STATS
      ══════════════════════════════════════════ */}
      <FadeUp>
        <section className="border-y border-white/[0.08] bg-white/[0.02]">
          <div className="max-w-5xl mx-auto px-6 py-16">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-10 sm:gap-6 sm:divide-x divide-white/[0.08]">
              {stats.map((s) => (
                <div key={s.label} className="text-center sm:px-6">
                  <p className="text-5xl sm:text-6xl font-semibold text-[#2997ff] tracking-tight">
                    {s.value}
                  </p>
                  <p className="mt-3 text-sm text-white/55 leading-snug max-w-[220px] mx-auto">
                    {s.label}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-14 text-center text-lg text-white/75 max-w-2xl mx-auto leading-relaxed">
              {statsBody}
            </p>
          </div>
        </section>
      </FadeUp>

      {/* ══════════════════════════════════════════
          WHO THIS IS FOR / NOT FOR
      ══════════════════════════════════════════ */}
      <section className="max-w-5xl mx-auto px-6 py-24">
        <FadeUp className="mb-12 text-center">
          <SectionLabel>Is this for you?</SectionLabel>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight">
            Built for a specific person
          </h2>
        </FadeUp>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <SlideLeft>
            <div className="h-full rounded-2xl border border-white/[0.08] bg-white/[0.02] p-8">
              <h3 className="text-lg font-semibold text-white mb-5">This is for you if:</h3>
              <ul className="space-y-4">
                {audience.forYou.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-white/70 text-[15px] leading-relaxed">
                    <span className="mt-1 flex-shrink-0 text-[#2997ff]">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </SlideLeft>

          <SlideRight>
            <div className="h-full rounded-2xl border border-white/[0.08] bg-white/[0.02] p-8">
              <h3 className="text-lg font-semibold text-white mb-5">This is not for you if:</h3>
              <ul className="space-y-4">
                {audience.notForYou.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-white/50 text-[15px] leading-relaxed">
                    <span className="mt-1 flex-shrink-0 text-white/30">✕</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </SlideRight>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          SYLLABUS
      ══════════════════════════════════════════ */}
      <section id="syllabus" className="max-w-5xl mx-auto px-6 py-24 scroll-mt-20">
        <FadeUp className="mb-14 text-center">
          <SectionLabel>The syllabus</SectionLabel>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight">
            What you&apos;ll actually learn
          </h2>
          <p className="mt-4 text-white/55 max-w-xl mx-auto">
            No hidden curriculum. This is the full detail - for both sessions.
          </p>
        </FadeUp>

        <div className="space-y-6">
          {sessions.map((s, i) => (
            <FadeUp key={s.n} delay={i * 0.1}>
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-8 md:p-10">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-6">
                  <h3 className="text-xl md:text-2xl font-semibold text-white">
                    Session {s.n} - {s.title}
                  </h3>
                  <span className="text-sm font-medium text-[#2997ff]">{s.duration}</span>
                </div>
                <ul className="space-y-3">
                  {s.items.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-white/65 text-[15px] leading-relaxed">
                      <span className="mt-2 flex-shrink-0 w-1 h-1 rounded-full bg-white/30" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </FadeUp>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════
          WHAT YOU GET
      ══════════════════════════════════════════ */}
      <section className="max-w-5xl mx-auto px-6 py-24">
        <FadeUp className="mb-12 text-center">
          <SectionLabel>What you get</SectionLabel>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight">
            Everything included
          </h2>
        </FadeUp>

        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {included.map((item) => (
            <StaggerItem key={item}>
              <div className="h-full flex items-start gap-3 rounded-xl border border-white/[0.08] bg-white/[0.02] p-5">
                <span className="mt-0.5 flex-shrink-0 text-[#2997ff]">✓</span>
                <span className="text-white/75 text-[15px] leading-relaxed">{item}</span>
              </div>
            </StaggerItem>
          ))}
        </StaggerGrid>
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
        <div className="grid grid-cols-1 md:grid-cols-[0.85fr_1.15fr] gap-10 md:gap-14 items-center">
          <SlideLeft>
            <div className="relative mx-auto md:mx-0 max-w-[300px] aspect-[3/4] rounded-[24px] overflow-hidden ring-1 ring-white/[0.08]">
              <Image
                src="/mic.png"
                alt="Harsh Goyal teaching"
                fill
                sizes="(min-width: 768px) 300px, 70vw"
                className="object-cover"
              />
            </div>
          </SlideLeft>

          <SlideRight>
            <SectionLabel>Who&apos;s teaching</SectionLabel>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight mb-6 leading-tight">
              {instructor.heading}
            </h2>
            <div className="space-y-4 mb-6">
              {instructor.paragraphs.map((p) => (
                <p key={p} className="text-white/65 text-[16px] leading-relaxed">
                  {p}
                </p>
              ))}
            </div>
            <p className="text-sm text-white/40">{instructor.credentialLine}</p>
          </SlideRight>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          PRICING
      ══════════════════════════════════════════ */}
      <section id="pricing" className="max-w-5xl mx-auto px-6 py-24 scroll-mt-20">
        <FadeUp className="mb-12 text-center">
          <SectionLabel>Pricing</SectionLabel>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight">
            Simple, one-time pricing
          </h2>
        </FadeUp>

        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {pricing.tiers.map((tier) => (
            <StaggerItem key={tier.label}>
              <div className="h-full rounded-2xl border border-white/[0.08] bg-white/[0.02] p-7 text-center">
                <p className="text-3xl font-semibold text-white tracking-tight">{tier.price}</p>
                <p className="mt-2 text-sm font-medium text-white/80">{tier.label}</p>
                <p className="mt-1 text-xs text-white/40">{tier.note}</p>
              </div>
            </StaggerItem>
          ))}
        </StaggerGrid>

        <FadeUp delay={0.1} className="text-center">
          <p className="text-sm text-white/50 max-w-md mx-auto mb-8">{pricing.footnote}</p>
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#0066cc] hover:bg-[#0071e3] text-white font-semibold rounded-full transition-all duration-200 active:scale-95"
          >
            {pricing.cta}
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
        <section className="max-w-5xl mx-auto px-6 pb-24">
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
          RELATED COURSES FOOTNOTE
      ══════════════════════════════════════════ */}
      <FadeUp>
        <section className="max-w-3xl mx-auto px-6 pb-24 space-y-3">
          <Link
            href={studentsCard.href}
            className="block rounded-xl border border-white/[0.06] bg-white/[0.015] px-6 py-4 text-center text-sm text-white/40 hover:text-white/65 hover:border-white/[0.12] transition-colors"
          >
            {studentsCard.text}
          </Link>
          <Link
            href={kidsCard.href}
            className="block rounded-xl border border-white/[0.06] bg-white/[0.015] px-6 py-4 text-center text-sm text-white/40 hover:text-white/65 hover:border-white/[0.12] transition-colors"
          >
            {kidsCard.text}
          </Link>
        </section>
      </FadeUp>
    </div>
  );
}
