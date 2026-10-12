"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { contactTopics } from "@/content/contact";

const ease = [0.21, 0.47, 0.32, 0.98] as const;

const fieldClass =
  "w-full bg-[#f5f5f7] text-[#1d1d1f] text-[16px] rounded-[11px] px-4 py-3 outline-none border border-transparent focus:border-[#0071e3] focus:bg-white placeholder:text-[#1d1d1f]/40 transition-all duration-200";
const labelClass = "block text-[12px] font-semibold text-[#1d1d1f]/65 tracking-tight mb-1.5 uppercase";

export default function ContactForm({ email, defaultTopic }: { email: string; defaultTopic?: string }) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("sending");

    const form = new FormData(e.currentTarget);
    const data = Object.fromEntries(form.entries());

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      setStatus(res.ok ? "sent" : "error");
    } catch {
      setStatus("error");
    }
  };

  return (
    <AnimatePresence mode="wait">
      {status === "sent" ? (
        <motion.div
          key="success"
          role="status"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease }}
          className="flex flex-col items-center justify-center h-full text-center py-16"
        >
          <div className="w-14 h-14 bg-[#0066cc]/10 rounded-full flex items-center justify-center mx-auto mb-5">
            <svg viewBox="0 0 24 24" fill="none" stroke="#0066cc" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-7 h-7" aria-hidden="true">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h3 className="text-[22px] font-semibold text-[#1d1d1f] mb-2">Message sent.</h3>
          <p className="text-[15px] text-[#1d1d1f]/65">I&apos;ll reply within one business day (AEST).</p>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          onSubmit={handleSubmit}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="flex flex-col gap-4"
        >
          {/* Honeypot — hidden from people and screen readers */}
          <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
            <label htmlFor="contact-website">Website</label>
            <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="contact-name" className={labelClass}>Name</label>
              <input id="contact-name" name="name" type="text" required autoComplete="name" placeholder="Your name" className={fieldClass} />
            </div>
            <div>
              <label htmlFor="contact-email" className={labelClass}>Email</label>
              <input id="contact-email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" className={fieldClass} />
            </div>
          </div>

          <div>
            <label htmlFor="contact-topic" className={labelClass}>I&apos;m getting in touch about…</label>
            <select
              id="contact-topic"
              name="topic"
              required
              defaultValue={defaultTopic ?? ""}
              className={`${fieldClass} appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 20 20%22 fill=%22%231d1d1f%22><path d=%22M5.3 7.3a1 1 0 011.4 0L10 10.6l3.3-3.3a1 1 0 111.4 1.4l-4 4a1 1 0 01-1.4 0l-4-4a1 1 0 010-1.4z%22/></svg>')] bg-no-repeat bg-[length:18px] bg-[right_14px_center] pr-10`}
            >
              <option value="" disabled>Choose one</option>
              {contactTopics.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="contact-message" className={labelClass}>Message</label>
            <textarea
              id="contact-message"
              name="message"
              required
              rows={5}
              placeholder="A few lines about the role or the project"
              className={`${fieldClass} resize-none`}
            />
          </div>

          {status === "error" && (
            <p role="alert" className="text-red-600 text-[14px] text-center -mb-1">
              Something went wrong. Please email me at{" "}
              <a href={`mailto:${email}`} className="underline">{email}</a>.
            </p>
          )}

          <button
            type="submit"
            disabled={status === "sending"}
            className="w-full bg-[#0066cc] hover:bg-[#0071e3] disabled:opacity-60 disabled:cursor-not-allowed text-white text-[17px] font-normal py-[13px] rounded-full transition-colors duration-200 mt-1 active:scale-[0.98]"
          >
            {status === "sending" ? "Sending…" : "Send message →"}
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
