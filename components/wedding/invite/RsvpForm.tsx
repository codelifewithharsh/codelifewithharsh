"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { submitRsvp } from "@/lib/wedding/actions/guest";
import { recordDemoActivity } from "@/lib/wedding/demo";
import type { Rsvp } from "@/lib/wedding/types";
import Petal from "../ornaments/Petal";
import { Diya } from "../scenery/parts";

type EventAnswer = { id: string; name: string; when: string; rsvp: Rsvp; pax: number };

const people = (n: number) => `${n} ${n === 1 ? "guest" : "guests"}`;

export default function RsvpForm({ token, demoId, guestName, maxPax, events, message: savedMessage, responded, deadline, closed }: {
  token: string; demoId?: string; guestName: string; maxPax: number; events: EventAnswer[]; message: string; responded: boolean;
  /** "10 Jan", or null */ deadline: string | null; closed: boolean;
}) {
  const [answers, setAnswers] = useState(events);
  const [message, setMessage] = useState(savedMessage);
  const [done, setDone] = useState(responded);
  const [error, setError] = useState<string | null>(null);
  const [burst, setBurst] = useState<{ id: string; n: number } | null>(null);
  const [pending, startTransition] = useTransition();
  const thanks = useRef<HTMLHeadingElement>(null);
  const justSent = useRef(false);

  useEffect(() => {
    if (done && justSent.current) thanks.current?.focus();
  }, [done]);

  const update = (id: string, change: Partial<EventAnswer>) => {
    setError(null);
    setAnswers((all) => all.map((a) => (a.id === id ? { ...a, ...change } : a)));
  };

  if (done) {
    const coming = answers.some((a) => a.rsvp === "yes");
    return (
      <div className="wd-card wd-thanks">
        <svg viewBox="-40 -60 80 66" className="wd-thanks-diya" aria-hidden="true">
          <Diya s={1.3} />
        </svg>
        <h3 ref={thanks} tabIndex={-1} className="wd-heading text-3xl">
          {coming ? `We can't wait to celebrate with you, ${guestName}.` : `We'll miss you, ${guestName}.`}
        </h3>
        {!coming && <p className="mt-2">Thank you for letting us know. You&apos;ll be in our hearts.</p>}
        <ul className="wd-answers">
          {answers.map((a) => (
            <li key={a.id}>
              <span>{a.name}</span>
              <span className="font-medium">{a.rsvp === "yes" ? people(a.pax) : a.rsvp === "no" ? "Can't make it" : "Not answered"}</span>
            </li>
          ))}
        </ul>
        {!closed && (
          <button type="button" className="wd-btn wd-btn-outline mt-6" onClick={() => setDone(false)}>
            Change my response
          </button>
        )}
        {demoId && (
          <p className="wd-muted text-sm mt-4">This is a demo. Your reply has only gone to the demo dashboard in this browser.</p>
        )}
      </div>
    );
  }

  if (closed) {
    return <p className="wd-card wd-closed p-7">Replies have now closed. Please contact the family directly and they&apos;ll be happy to help.</p>;
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const missing = answers.find((a) => a.rsvp === "pending");
        if (missing) {
          setError(`Please choose an answer for ${missing.name}.`);
          document.getElementById(`yes-${missing.id}`)?.focus();
          return;
        }
        if (demoId) {
          recordDemoActivity({ id: demoId, type: "reply", at: new Date().toISOString(), message: message.trim(), answers: Object.fromEntries(answers.map((a) => [a.id, { rsvp: a.rsvp, pax: a.rsvp === "yes" ? a.pax : 0 }])) });
          justSent.current = true;
          setDone(true);
          return;
        }
        startTransition(async () => {
          try {
            const result = await submitRsvp({ token, message, answers: answers.map((a) => ({ eventId: a.id, rsvp: a.rsvp === "yes" ? "yes" : "no", pax: a.rsvp === "yes" ? a.pax : 0 })) });
            if (!result.ok) return setError(result.error);
            justSent.current = true;
            setDone(true);
          } catch {
            setError("We couldn't send your reply. Please check your connection and try again.");
          }
        });
      }}
    >
      <p className="mb-6">
        {maxPax > 1 && <>You&apos;re invited as up to {people(maxPax)}. </>}
        {deadline && <>Kindly respond by {deadline}.</>}
      </p>
      <div className="wd-rsvp-events">
      {answers.map((a) => (
        <fieldset key={a.id} className="wd-card wd-rsvp-event">
          <legend className="sr-only">{`${a.name}, ${a.when}`}</legend>
          <p className="wd-heading text-2xl" aria-hidden="true">{a.name}</p>
          <p className="wd-muted text-sm mb-4" aria-hidden="true">{a.when}</p>
          <div className="wd-choice">
            <label>
              <input
                id={`yes-${a.id}`}
                type="radio"
                name={a.id}
                checked={a.rsvp === "yes"}
                onChange={() => {
                  update(a.id, { rsvp: "yes", pax: a.pax || maxPax });
                  setBurst((b) => ({ id: a.id, n: (b?.n ?? 0) + 1 }));
                }}
              />
              <span>Joyfully attending</span>
              {burst?.id === a.id && (
                <i key={burst.n} className="wd-burst" aria-hidden="true">
                  {Array.from({ length: 12 }, (_, i) => (
                    <b key={i} style={{ "--a": `${i * 30 + 10}deg`, "--r": `${56 + (i % 3) * 22}px` } as React.CSSProperties}>
                      <Petal color={i % 2 ? "#f2a007" : "#d6274a"} />
                    </b>
                  ))}
                </i>
              )}
            </label>
            <label>
              <input type="radio" name={a.id} checked={a.rsvp === "no"} onChange={() => update(a.id, { rsvp: "no" })} />
              <span>Regretfully can&apos;t</span>
            </label>
          </div>
          {a.rsvp === "yes" && maxPax > 1 && (
            <div className="wd-stepper" role="group" aria-label={`Number of guests for ${a.name}`}>
              <button type="button" aria-label="One fewer guest" disabled={a.pax <= 1} onClick={() => update(a.id, { pax: a.pax - 1 })}>
                −
              </button>
              <output aria-live="polite">{people(a.pax)}</output>
              <button type="button" aria-label="One more guest" disabled={a.pax >= maxPax} onClick={() => update(a.id, { pax: a.pax + 1 })}>
                +
              </button>
            </div>
          )}
        </fieldset>
      ))}
      </div>
      <div className="wd-rsvp-foot">
      <label className="block text-left mt-6">
        <span className="font-medium">A note or blessing for the couple (optional)</span>
        <textarea className="wd-input mt-2" rows={3} maxLength={1000} value={message} onChange={(e) => setMessage(e.target.value)} />
      </label>
      {error && (
        <p role="alert" className="wd-error">
          {error}
        </p>
      )}
      <button type="submit" className="wd-btn wd-btn-primary w-full mt-6" disabled={pending}>
        {pending ? "Sending…" : "Send our reply"}
      </button>
      </div>
    </form>
  );
}
