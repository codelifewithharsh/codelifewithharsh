"use client";

import { useEffect, useRef, useState } from "react";
import { contactTopics } from "@/content/contact";

const label = "mb-1.5 block text-[16px] font-semibold";

/** Fired by the services estimator to put its summary into the message box. */
export const PREFILL_EVENT = "contact:prefill";

export default function ContactForm({ email, defaultTopic }: { email: string; defaultTopic?: string }) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const message = useRef<HTMLTextAreaElement>(null);
  const done = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPrefill = (e: Event) => {
      const el = message.current;
      if (!el) return;
      el.value = (e as CustomEvent<string>).detail;
      el.focus({ preventScroll: true });
      el.setSelectionRange(el.value.length, el.value.length);
    };
    window.addEventListener(PREFILL_EVENT, onPrefill);
    return () => window.removeEventListener(PREFILL_EVENT, onPrefill);
  }, []);

  useEffect(() => {
    if (status === "sent") done.current?.focus();
  }, [status]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("sending");
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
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

  if (status === "sent") {
    return (
      <div ref={done} role="status" tabIndex={-1} className="rounded-[14px] bg-leaf-light p-7 outline-none">
        <p className="display h3">Message sent</p>
        <p className="mt-2 text-[17px]">I&apos;ll reply within one business day, Melbourne time.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="relative flex flex-col gap-5">
      {/* Honeypot: hidden from people and screen readers */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className={label}>Your name</label>
          <input id="contact-name" name="name" type="text" required maxLength={120} autoComplete="name" className="field" />
        </div>
        <div>
          <label htmlFor="contact-email" className={label}>Your email</label>
          <input id="contact-email" name="email" type="email" required maxLength={200} autoComplete="email" className="field" />
        </div>
      </div>

      <div>
        <label htmlFor="contact-topic" className={label}>What&apos;s it about?</label>
        <select id="contact-topic" name="topic" required defaultValue={defaultTopic ?? ""} className="field">
          <option value="" disabled>Choose one</option>
          {contactTopics.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      <div>
        <label htmlFor="contact-message" className={label}>Your message</label>
        <textarea ref={message} id="contact-message" name="message" required maxLength={5000} rows={6} className="field resize-y" />
      </div>

      {status === "error" && (
        <p role="alert" className="rounded-[10px] bg-[#ffe3de] p-4 text-[16px] text-[#8a1c0b]">
          Your message didn&apos;t send. Try again, or email me at{" "}
          <a href={`mailto:${email}`} className="font-bold underline">{email}</a>.
        </p>
      )}

      <button type="submit" disabled={status === "sending"} className="btn btn-primary self-start disabled:cursor-progress disabled:opacity-70">
        {status === "sending" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
