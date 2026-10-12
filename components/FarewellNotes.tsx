"use client";

import { useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import type { FarewellNote } from "@/content/testimonials";
import { initials } from "@/components/Testimonials";

const ease = [0.21, 0.47, 0.32, 0.98] as const;

// Pinned-to-a-board tilt for the small cards; applied by .note-pin in globals.css
// (desktop only, and never with prefers-reduced-motion).
const tilts = ["-1.5deg", "1deg", "-0.5deg"];
const gridCols = ["md:grid-cols-1", "md:grid-cols-1", "md:grid-cols-2", "md:grid-cols-3"];

// Grouped chat bubbles: tighten the corners where consecutive messages meet.
function bubbleCorners(i: number, count: number) {
  if (count === 1) return "rounded-tl-[6px]";
  if (i === 0) return "rounded-bl-[6px]";
  if (i === count - 1) return "rounded-tl-[6px]";
  return "rounded-l-[6px]";
}

function capitaliseFirst(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function Avatar({ name, size = "w-9 h-9" }: { name: string; size?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`${size} rounded-full bg-[#0066cc] text-white text-[12px] font-semibold flex items-center justify-center flex-shrink-0`}
    >
      {initials(name)}
    </span>
  );
}

function ContextChip({ label }: { label: string }) {
  return (
    <span className="inline-block text-[11px] font-medium text-[#0066cc] bg-[#0066cc]/10 rounded-full px-2.5 py-0.5">
      {label}
    </span>
  );
}

function FeaturedNote({ note }: { note: FarewellNote }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px 0px" });
  const reduce = useReducedMotion();
  const bubbles = note.noteBubbles ?? (note.note ? [note.note] : []);

  return (
    <figure className="h-full bg-white rounded-[22px] p-6 sm:p-8 md:p-10 border border-black/[0.07] shadow-sm flex flex-col md:grid md:grid-cols-2 gap-8 md:gap-12 md:items-center">
      {note.pullQuote && (
        <div>
          <blockquote className="text-[24px] sm:text-[28px] md:text-[34px] font-semibold text-[#1d1d1f] tracking-[-0.02em] leading-[1.2]">
            <p>&ldquo;{capitaliseFirst(note.pullQuote)}&rdquo;</p>
          </blockquote>
          <figcaption className="mt-5 text-[15px] text-[#1d1d1f]/70">
            — {note.name}
            {note.attribution && <>, {note.attribution}</>}
          </figcaption>
        </div>
      )}

      <div ref={ref}>
        <div className="flex items-baseline flex-wrap gap-x-2 gap-y-1 mb-3 pl-12">
          <p className="text-[14px] font-semibold text-[#1d1d1f]">{note.name}</p>
          <p className="text-[12px] text-[#1d1d1f]/70">{note.role}</p>
        </div>
        <div className="flex items-start gap-3">
          <Avatar name={note.name} />
          <ul className="flex flex-col items-start gap-1 min-w-0" aria-label={`Messages from ${note.name}`}>
            {bubbles.map((text, i) => (
              <motion.li
                key={i}
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={reduce || inView ? { opacity: 1, y: 0 } : undefined}
                transition={{ duration: 0.4, delay: reduce ? 0 : i * 0.25, ease }}
                className={`bg-[#e9e9eb] text-[#1d1d1f] text-[15px] leading-[1.45] px-4 py-2.5 rounded-[18px] ${bubbleCorners(
                  i,
                  bubbles.length
                )}`}
              >
                {text}
              </motion.li>
            ))}
          </ul>
        </div>
        {note.context && (
          <div className="mt-4 pl-12">
            <ContextChip label={note.context} />
          </div>
        )}
      </div>
    </figure>
  );
}

function SmallNote({ note, index }: { note: FarewellNote; index: number }) {
  const bubbles = note.noteBubbles ?? (note.note ? [note.note] : []);
  return (
    <figure
      style={{ ["--tilt" as string]: tilts[index % tilts.length] }}
      className="note-pin h-full bg-white rounded-[22px] p-6 border border-black/[0.07] shadow-sm flex flex-col gap-5"
    >
      {note.context && (
        <div className="-mb-2">
          <ContextChip label={note.context} />
        </div>
      )}
      <blockquote className="flex flex-col items-start gap-1">
        {bubbles.map((text, i) => (
          <p
            key={i}
            className={`bg-[#e9e9eb] text-[#1d1d1f] text-[15px] leading-[1.5] px-4 py-2.5 rounded-[18px] ${
              i === bubbles.length - 1 ? "rounded-bl-[6px]" : ""
            }`}
          >
            {text}
          </p>
        ))}
      </blockquote>
      <figcaption className="mt-auto flex items-center gap-3">
        <Avatar name={note.name} />
        <span className="min-w-0">
          <span className="block text-[14px] font-semibold text-[#1d1d1f]">{note.name}</span>
          <span className="block text-[12px] text-[#1d1d1f]/70">{note.role}</span>
        </span>
      </figcaption>
    </figure>
  );
}

export default function FarewellNotes({ notes }: { notes: FarewellNote[] }) {
  const scrollerRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);

  const featured = notes.find((n) => n.featured);
  const small = notes.filter((n) => n !== featured);
  const ordered = featured ? [featured, ...small] : small;

  const onScroll = () => {
    const el = scrollerRef.current;
    if (!el) return;
    setActive(Math.round(el.scrollLeft / el.clientWidth));
  };

  const goTo = (i: number) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };

  return (
    <>
      {/* One list: a scroll-snap carousel on mobile, a pinned board on desktop. */}
      <ul
        ref={scrollerRef}
        onScroll={onScroll}
        className={`flex overflow-x-auto snap-x snap-mandatory -mx-6 px-6 gap-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:px-0 md:pb-0 md:overflow-visible md:grid ${
          gridCols[Math.min(small.length, 3)]
        } md:gap-6`}
      >
        {ordered.map((note, i) => (
          <li
            key={note.name}
            className={`snap-center flex-shrink-0 w-full md:w-auto ${note === featured ? "md:col-span-full md:mb-4" : ""}`}
          >
            {note === featured ? (
              <FeaturedNote note={note} />
            ) : (
              <SmallNote note={note} index={featured ? i - 1 : i} />
            )}
          </li>
        ))}
      </ul>

      {ordered.length > 1 && (
        <div className="md:hidden flex justify-center gap-2 mt-5">
          {ordered.map((note, i) => (
            <button
              key={note.name}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Show note ${i + 1} of ${ordered.length}`}
              aria-current={active === i ? "true" : undefined}
              className="p-1.5"
            >
              <span
                className={`block h-2 rounded-full transition-all ${
                  active === i ? "w-5 bg-[#0066cc]" : "w-2 bg-[#1d1d1f]/25"
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </>
  );
}
