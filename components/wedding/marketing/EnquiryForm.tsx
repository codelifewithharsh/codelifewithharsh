"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { submitLead, type LeadInput } from "@/lib/wedding/actions/leads";
import { Field } from "../admin/Field";

const EMPTY = { name: "", phone: "", email: "", weddingDate: "", city: "", guests: "", message: "", website: "" };

export default function EnquiryForm() {
  const [v, setV] = useState<Omit<LeadInput, "elapsed">>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, start] = useTransition();
  const shownAt = useRef(0);
  const thanks = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    shownAt.current = Date.now();
  }, []);
  useEffect(() => {
    if (done) thanks.current?.focus();
  }, [done]);

  const bind = (name: keyof typeof EMPTY) => ({
    name,
    className: "wd-control",
    value: v[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setError(null);
      setV({ ...v, [name]: e.target.value });
    },
  });

  if (done) {
    return (
      <div className="wd-card wd-panel text-center">
        <h3 ref={thanks} tabIndex={-1} className="wd-heading text-3xl">Thank you, {v.name}!</h3>
        <p className="mt-2">Harsh will WhatsApp you within 24 hours.</p>
      </div>
    );
  }

  return (
    <form
      className="wd-card wd-panel"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          try {
            const result = await submitLead({ ...v, elapsed: Date.now() - shownAt.current });
            if (result.ok) setDone(true);
            else setError(result.error);
          } catch {
            setError("We couldn't send that. Please check your connection, or message us on WhatsApp.");
          }
        });
      }}
    >
      <div className="wd-fields wd-fields-first">
        <Field label="Your name">
          <input {...bind("name")} required maxLength={120} autoComplete="name" />
        </Field>
        <Field label="WhatsApp number">
          <input {...bind("phone")} type="tel" required maxLength={40} autoComplete="tel" />
        </Field>
        <Field label="Wedding date (optional)">
          <input {...bind("weddingDate")} type="date" />
        </Field>
        <Field label="City (optional)">
          <input {...bind("city")} maxLength={120} />
        </Field>
        <Field label="Roughly how many guests? (optional)">
          <input {...bind("guests")} inputMode="numeric" maxLength={5} />
        </Field>
        <Field label="Email (optional)">
          <input {...bind("email")} type="email" maxLength={200} autoComplete="email" />
        </Field>
        <Field label="Anything else? (optional)" wide>
          <textarea {...bind("message")} rows={3} maxLength={3000} />
        </Field>
      </div>
      <label className="wd-hp" aria-hidden="true">
        Website
        <input {...bind("website")} tabIndex={-1} autoComplete="off" />
      </label>
      {error && <p role="alert" className="wd-problem mt-4">{error}</p>}
      <button type="submit" className="wd-btn wd-btn-primary w-full mt-6" disabled={pending}>
        {pending ? "Sending…" : "Send enquiry"}
      </button>
    </form>
  );
}
