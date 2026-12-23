"use client";

import { useState } from "react";
import { PREFILL_EVENT } from "@/components/ContactForm";
import { services } from "@/content/services";
import { aud, estimate, estimateMessage, type Selection } from "@/lib/estimate";

const MAX = 10;

export default function Estimator() {
  const [picked, setPicked] = useState<Selection>({ websites: 1 });
  const result = estimate(picked);
  const set = (id: string, n: number) => setPicked((p) => ({ ...p, [id]: Math.max(0, Math.min(MAX, n)) }));

  const send = () => {
    window.dispatchEvent(new CustomEvent(PREFILL_EVENT, { detail: estimateMessage(result) }));
    document.getElementById("contact-name")?.scrollIntoView({ block: "center" });
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
      <fieldset>
        <legend className="mb-4 text-[18px] font-bold">What do you need?</legend>
        <ul className="flex flex-col gap-3">
          {services.map((s) => {
            const n = picked[s.id] ?? 0;
            const unit = s.estimate.countable;
            return (
              <li key={s.id} className={`flex flex-wrap items-center justify-between gap-x-4 rounded-[14px] border-2 bg-surface transition-colors ${n ? "border-cobalt" : "border-transparent"}`}>
                <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-4 p-4 sm:p-5">
                  <input
                    type="checkbox"
                    id={`estimate-${s.id}`}
                    checked={n > 0}
                    onChange={(e) => set(s.id, e.target.checked ? 1 : 0)}
                    className="h-6 w-6 shrink-0 accent-cobalt"
                  />
                  <span>
                    <span className="block text-[18px] font-bold leading-snug">{s.shortTitle}</span>
                    <span className="block text-[16px] text-ink-2">
                      from {aud(s.estimate.setup)}
                      {unit ? ` per ${unit}` : s.estimate.monthly ? `, then ${aud(s.estimate.monthly)} a month` : ""}
                    </span>
                  </span>
                </label>
                {unit && n > 0 && (
                  <div className="flex items-center gap-1 px-4 pb-4 sm:pb-0" role="group" aria-label={`Number of ${unit}s`}>
                    <button type="button" onClick={() => set(s.id, n - 1)} aria-label={`One fewer ${unit}`} className="h-11 w-11 rounded-[10px] bg-paper text-[22px] font-bold hover:bg-line">−</button>
                    <output className="w-9 text-center text-[18px] font-bold tabular-nums" aria-live="polite">{n}</output>
                    <button type="button" onClick={() => set(s.id, n + 1)} disabled={n >= MAX} aria-label={`One more ${unit}`} className="h-11 w-11 rounded-[10px] bg-paper text-[22px] font-bold hover:bg-line disabled:opacity-40">+</button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </fieldset>

      <div className="on-dark self-start rounded-[20px] bg-ink p-6 text-white sm:p-8 lg:sticky lg:top-24">
        <h3 className="text-[18px] font-bold">Your estimate</h3>
        {result.lines.length === 0 ? (
          <p className="mt-4 text-[17px] text-white/85">Pick at least one service to see a starting price.</p>
        ) : (
          <>
            <ul className="mt-4">
              {result.lines.map((l) => (
                <li key={l.service.id} className="flex justify-between gap-4 border-b border-white/25 py-3 text-[16px]">
                  <span>
                    {l.service.shortTitle}
                    {l.quantity > 1 && ` × ${l.quantity}`}
                    {l.freeSetup && <span className="block text-white/80">Free setup with a website</span>}
                  </span>
                  <span className="shrink-0 text-right font-semibold tabular-nums">
                    {aud(l.setup)}
                    {l.monthly > 0 && <span className="block font-normal text-white/80">+ {aud(l.monthly)}/month</span>}
                  </span>
                </li>
              ))}
            </ul>
            <div aria-live="polite" className="mt-6">
              <p className="display text-[clamp(2.4rem,2rem+2vw,3.4rem)] tabular-nums">
                <span className="mr-2 text-[0.4em] font-semibold tracking-normal">from</span>{aud(result.setup)}
              </p>
              {result.monthly > 0 && <p className="mt-2 text-[18px]">then from {aud(result.monthly)} a month</p>}
            </div>
            <button type="button" onClick={send} className="btn btn-white mt-6 w-full">Send this to Harsh</button>
            <p className="mt-4 text-[15px] leading-relaxed text-white/85">
              These are starting prices. You&apos;ll get a fixed quote within 48 hours of our call, before any work starts.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
