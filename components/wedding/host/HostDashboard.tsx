"use client";

import { useEffect, useState } from "react";
import { DEFAULT_INVITE_TEMPLATE, DEFAULT_REMINDER_TEMPLATE, WEDDING_PRODUCT } from "@/lib/wedding/config";
import { changeSchema, guestListCsv, headcounts, messageFor, statusOf, type Dashboard } from "@/lib/wedding/dashboard";
import { daysToGo, formatShortDate } from "@/lib/wedding/dates";
import { demoGuestPath } from "@/lib/wedding/demo";
import { eventTheme } from "@/lib/wedding/event-theme";
import { trackName, isLibraryTrack } from "@/lib/wedding/music";
import { Field } from "../admin/Field";
import MusicPicker from "../MusicPicker";
import GuestList from "./GuestList";
import { useDashboard, type Run } from "./useDashboard";

const TABS = [
  ["guests", "Guest list"],
  ["wishes", "Wishes"],
  ["settings", "Message and music"],
] as const;

export default function HostDashboard({ hostToken, initial, isDemo, origin, now: serverNow }: { hostToken: string; initial: Dashboard; isDemo: boolean; origin: string; now: number }) {
  const { data, run, notice, resetDemo, refresh } = useDashboard(hostToken, initial, isDemo);
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("guests");
  const [now, setNow] = useState(serverNow);
  useEffect(() => setNow(Date.now()), [data]);

  const statuses = data.guests.map(statusOf);
  const total = statuses.length;
  const replied = statuses.filter((s) => s === "replied").length;
  const opened = statuses.filter((s) => s === "opened").length + replied;
  const sent = total - statuses.filter((s) => s === "not_sent").length;
  const wishes = data.guests.filter((g) => g.message);
  const main = data.events.find((e) => e.isMain) ?? data.events[0];
  const days = main ? daysToGo(main.startsAt, data.timezone, new Date(now)) : null;

  const links = isDemo
    ? { share: (g: Dashboard["guests"][number]) => origin + demoGuestPath(data, g), preview: (g: Dashboard["guests"][number]) => demoGuestPath(data, g) }
    : { share: (g: Dashboard["guests"][number]) => `${origin}${WEDDING_PRODUCT.invitePath}/${g.token}`, preview: (g: Dashboard["guests"][number]) => `${WEDDING_PRODUCT.invitePath}/${g.token}?preview=1` };

  const download = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([guestListCsv(data)], { type: "text/csv;charset=utf-8" }));
    a.download = "guest-list.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  return (
    <div className="wd-app wd-host">
      {isDemo && (
        <div className="wd-demo-bar">
          <p>
            <strong>This is a live demo.</strong> Change anything you like: it stays in your browser.
          </p>
          <button type="button" className="wd-textlink" onClick={resetDemo}>
            Start again
          </button>
        </div>
      )}
      <header className="wd-host-head">
        <div>
          <h1 className="wd-names">
            {data.bride} &amp; {data.groom}
          </h1>
          {main && days !== null && <p>{days > 1 ? `${days} days to go` : days === 1 ? "The wedding is tomorrow" : days === 0 ? "It's today!" : "Congratulations to the happy couple"}</p>}
        </div>
        <div className="wd-actions">
          {isDemo ? (
            <button type="button" className="wd-textlink" onClick={download}>Download for Excel</button>
          ) : (
            <>
              <a className="wd-textlink" href={`/weddings/host/${hostToken}/export`}>Download for Excel</a>
              <button type="button" className="wd-textlink" onClick={refresh}>Refresh</button>
            </>
          )}
        </div>
      </header>

      {data.status === "draft" && <p className="wd-card p-4 mb-5">Your invitation isn&apos;t live yet. You can build the guest list now, but please wait to send links until it is.</p>}
      {data.status === "archived" && <p className="wd-card p-4 mb-5">This wedding is archived. You can still see and download the guest list.</p>}

      <dl className="wd-progress" aria-label="Invitations so far">
        {(
          [
            ["Families", total, null],
            ["Sent", sent, "sent"],
            ["Opened", opened, "opened"],
            ["Replied", replied, "replied"],
          ] as const
        ).map(([label, value, tone]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd className="wd-heading">{value}</dd>
            {tone && (
              <span aria-hidden="true">
                <i data-status={tone} style={{ width: `${total ? (value / total) * 100 : 0}%` }} />
              </span>
            )}
          </div>
        ))}
      </dl>

      {data.events.length > 0 && (
        <section aria-labelledby="headcount">
          <h2 id="headcount" className="wd-heading wd-host-title">
            How many are coming?
          </h2>
          <ul className="wd-counts">
            {headcounts(data).map((c) => (
              <li key={c.event.id} className="wd-card" style={{ "--accent": eventTheme(c.event.name).accent } as React.CSSProperties}>
                <h3>
                  {c.event.name}
                  <small>{formatShortDate(c.event.startsAt, data.timezone)}</small>
                </h3>
                <p>
                  <b key={c.people} className="wd-heading">{c.people}</b> of {c.possible} people
                </p>
                <span className="wd-bar-split" aria-hidden="true">
                  <i data-rsvp="yes" style={{ flexGrow: c.yes }} />
                  <i data-rsvp="no" style={{ flexGrow: c.no }} />
                  <i data-rsvp="pending" style={{ flexGrow: c.pending }} />
                </span>
                <p className="wd-muted">
                  {c.yes} yes · {c.no} no · {c.pending} waiting
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="wd-tabs" role="tablist" aria-label="Dashboard">
        {TABS.map(([key, label]) => (
          <button key={key} type="button" role="tab" id={`tab-${key}`} aria-selected={tab === key} aria-controls="wd-tabpanel" onClick={() => setTab(key)}>
            {label}
            {key === "wishes" && wishes.length > 0 && ` (${wishes.length})`}
          </button>
        ))}
      </div>
      <div id="wd-tabpanel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {tab === "guests" && <GuestList data={data} now={now} links={links} run={run} demoPhones={isDemo} />}
        {tab === "wishes" &&
          (wishes.length ? (
            <ul className="wd-wishes">
              {wishes.map((g) => (
                <li key={g.id} className="wd-card">
                  <p>{g.message}</p>
                  <p className="wd-muted">{g.name}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="wd-card p-6 text-center">Notes and blessings from your guests will appear here as they reply.</p>
          ))}
        {tab === "settings" && <Settings data={data} run={run} sampleLink={`${origin}${WEDDING_PRODUCT.invitePath}/…`} />}
      </div>

      <footer className="wd-host-foot">
        Your guests&apos; details are used only to run your invitations. They are never shared or sold, and we delete them when you ask. {isDemo ? "" : "Anyone with this page's link can see and change your guest list, so share it only with family who are helping."}
        <a className="wd-textlink" href={WEDDING_PRODUCT.basePath} target="_top">{WEDDING_PRODUCT.name}</a>
      </footer>

      <div className="wd-toast" role="status">
        {notice && <p key={notice.n} data-bad={notice.bad || undefined}>{notice.text}</p>}
      </div>
    </div>
  );
}

function Settings({ data, run, sampleLink }: { data: Dashboard; run: Run; sampleLink: string }) {
  const [invite, setInvite] = useState(data.inviteTemplate || DEFAULT_INVITE_TEMPLATE);
  const [reminder, setReminder] = useState(data.reminderTemplate || DEFAULT_REMINDER_TEMPLATE);
  const [preview, setPreview] = useState<"invite" | "reminder">("invite");
  const [error, setError] = useState<string | null>(null);
  const sample = data.guests[0] ?? { name: "Sharma Ji & Family" };

  const save = () => {
    const change = changeSchema.safeParse({ type: "messages", invite: invite.trim() === DEFAULT_INVITE_TEMPLATE ? "" : invite, reminder: reminder.trim() === DEFAULT_REMINDER_TEMPLATE ? "" : reminder });
    if (!change.success) return setError(change.error.issues[0].message);
    setError(null);
    void run(change.data, "Messages saved");
  };

  return (
    <div>
      <section className="wd-card wd-panel">
        <h2 className="wd-heading">Music on the invitation</h2>
        <p className="mb-4">
          It starts when a guest opens the doors, and they can mute it. Now playing: <strong>{trackName(data.musicUrl)}</strong>.
        </p>
        <MusicPicker value={data.musicUrl} onChange={(url) => void run({ type: "music", url }, url ? "Music changed" : "Music turned off")} />
        {data.musicUrl && !isLibraryTrack(data.musicUrl) && <p className="wd-muted text-sm mt-3">Choosing another option replaces your own track. Ask us if you&apos;d like it back.</p>}
      </section>
      <section className="wd-card wd-panel">
        <h2 className="wd-heading">What you send on WhatsApp</h2>
        <p>
          Write in any language. Each family&apos;s details replace {"{guest}"}, {"{bride}"}, {"{groom}"}, {"{hosted_by}"}, {"{link}"} and {"{deadline}"}.
        </p>
        <div className="wd-message">
          <div className="wd-fields" style={{ gridTemplateColumns: "1fr" }}>
            <Field label="Invitation">
              <textarea className="wd-control" rows={9} maxLength={2000} value={invite} onFocus={() => setPreview("invite")} onChange={(e) => setInvite(e.target.value)} />
            </Field>
            <Field label="Reminder">
              <textarea className="wd-control" rows={5} maxLength={2000} value={reminder} onFocus={() => setPreview("reminder")} onChange={(e) => setReminder(e.target.value)} />
            </Field>
          </div>
          <div className="wd-chat" aria-label={`Preview of the ${preview === "invite" ? "invitation" : "reminder"}`}>
            <p>{messageFor(data, sample, sampleLink, preview, preview === "invite" ? invite : reminder)}</p>
          </div>
        </div>
        {error && <p role="alert" className="wd-problem mt-4">{error}</p>}
        <div className="wd-form-foot">
          <button type="button" className="wd-btn wd-btn-primary" onClick={save}>
            Save messages
          </button>
          <button
            type="button"
            className="wd-textlink"
            onClick={() => {
              setInvite(DEFAULT_INVITE_TEMPLATE);
              setReminder(DEFAULT_REMINDER_TEMPLATE);
            }}
          >
            Use the original wording
          </button>
        </div>
      </section>
    </div>
  );
}
