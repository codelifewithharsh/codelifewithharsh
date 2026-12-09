"use client";

import { formatDistanceStrict } from "date-fns";
import { useState } from "react";
import { messageFor, STATUS_LABEL, statusOf, type Dashboard, type DashGuest } from "@/lib/wedding/dashboard";
import { formatPhone } from "@/lib/wedding/phone";
import type { GuestStatus } from "@/lib/wedding/types";
import { whatsAppUrl } from "@/lib/wedding/whatsapp";
import CopyButton from "../admin/CopyButton";
import { GuestSheet, ImportSheet, ReplySheet } from "./GuestForms";
import type { Run } from "./useDashboard";

type Links = { /** What the family receives. */ share: (g: DashGuest) => string; /** For looking, without counting as an open. */ preview: (g: DashGuest) => string };
type Open = { kind: "add" } | { kind: "import" } | { kind: "edit" | "reply"; guest: DashGuest } | null;

const FILTERS: [GuestStatus | "all", string][] = [
  ["all", "All"],
  ["not_sent", "Not sent"],
  ["sent", "Not opened"],
  ["opened", "Opened, no reply"],
  ["replied", "Replied"],
];
const SIDE_LABEL = { bride: "Bride's side", groom: "Groom's side", both: "Both sides" };
const PAGE = 40;

export default function GuestList({ data, now, links, run, demoPhones }: { data: Dashboard; now: number; links: Links; run: Run; /** The demo's made-up numbers mustn't open a chat. */ demoPhones: boolean }) {
  const [status, setStatus] = useState<GuestStatus | "all">("all");
  const [side, setSide] = useState("all");
  const [event, setEvent] = useState("all");
  const [search, setSearch] = useState("");
  const [shown, setShown] = useState(PAGE);
  const [open, setOpen] = useState<Open>(null);

  const query = search.trim().toLowerCase();
  const matching = data.guests.filter((g) => (side === "all" || g.side === side) && (event === "all" || g.answers[event]) && (!query || `${g.name} ${g.group ?? ""}`.toLowerCase().includes(query)));
  const list = matching.filter((g) => status === "all" || statusOf(g) === status);
  const close = () => setOpen(null);

  return (
    <section aria-label="Guest list">
      <div className="wd-list-tools">
        <button type="button" className="wd-btn wd-btn-primary wd-btn-small" onClick={() => setOpen({ kind: "add" })} disabled={!data.events.length}>
          Add a family
        </button>
        <button type="button" className="wd-btn wd-btn-outline wd-btn-small" onClick={() => setOpen({ kind: "import" })} disabled={!data.events.length}>
          Paste a list
        </button>
        <input type="search" className="wd-control" placeholder="Search by name or group" aria-label="Search guests" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <div className="wd-filters">
        <div role="group" aria-label="Show">
          {FILTERS.map(([value, label]) => (
            <button key={value} type="button" aria-pressed={status === value} onClick={() => setStatus(value)}>
              {label} <span>{value === "all" ? matching.length : matching.filter((g) => statusOf(g) === value).length}</span>
            </button>
          ))}
        </div>
        <select className="wd-control" aria-label="Side" value={side} onChange={(e) => setSide(e.target.value)}>
          <option value="all">Both sides</option>
          <option value="bride">Bride&apos;s side</option>
          <option value="groom">Groom&apos;s side</option>
        </select>
        <select className="wd-control" aria-label="Function" value={event} onChange={(e) => setEvent(e.target.value)}>
          <option value="all">All functions</option>
          {data.events.map((e) => (
            <option key={e.id} value={e.id}>{e.name}</option>
          ))}
        </select>
      </div>

      {list.length === 0 ? (
        <p className="wd-card p-6 text-center">{!data.events.length ? "Your functions are still being set up. Once they're in, you can add guests here." : data.guests.length ? "No families match. Try another filter." : "Your guest list is empty. Add a family, or paste your whole list at once."}</p>
      ) : (
        <ul className="wd-guests">
          {list.slice(0, shown).map((g) => (
            <GuestCard key={g.id} data={data} guest={g} now={now} links={links} run={run} demoPhones={demoPhones} onOpen={setOpen} />
          ))}
        </ul>
      )}
      {list.length > shown && (
        <button type="button" className="wd-btn wd-btn-outline w-full mt-4" onClick={() => setShown(shown + PAGE * 2)}>
          Show more ({list.length - shown} left)
        </button>
      )}

      {open?.kind === "add" && <GuestSheet data={data} guest={null} run={run} onClose={close} />}
      {open?.kind === "edit" && <GuestSheet data={data} guest={open.guest} run={run} onClose={close} />}
      {open?.kind === "import" && <ImportSheet data={data} run={run} onClose={close} />}
      {open?.kind === "reply" && <ReplySheet data={data} guest={open.guest} run={run} onClose={close} />}
    </section>
  );
}

function GuestCard({ data, guest: g, now, links, run, demoPhones, onOpen }: { data: Dashboard; guest: DashGuest; now: number; links: Links; run: Run; demoPhones: boolean; onOpen: (o: Open) => void }) {
  const [more, setMore] = useState(false);
  const status = statusOf(g);
  const link = links.share(g);
  const ago = (iso: string) => formatDistanceStrict(new Date(iso), new Date(Math.max(now, new Date(iso).getTime())), { addSuffix: true });
  const reminding = g.sentAt !== null || g.firstOpenedAt !== null;
  const phone = demoPhones && g.token.startsWith("demo") ? null : g.phone;

  const activity = g.respondedAt
    ? `Replied ${ago(g.respondedAt)}`
    : g.lastOpenedAt
      ? `Opened ${g.openCount > 1 ? `${g.openCount} times, last` : ""} ${ago(g.lastOpenedAt)}`
      : g.sentAt
        ? `Sent ${ago(g.sentAt)}, not opened yet`
        : "Not invited yet";

  return (
    <li className="wd-card wd-guest" data-status={status}>
      <div className="wd-guest-who">
        <p className="wd-heading">
          {g.name} <span className="wd-pill" data-status={status}>{STATUS_LABEL[status]}</span>
        </p>
        <p className="wd-muted">
          {[g.group, SIDE_LABEL[g.side], g.maxPax === 1 ? "1 guest" : `up to ${g.maxPax} guests`, g.phone && formatPhone(g.phone)].filter(Boolean).join(" · ")}
        </p>
        <p className="wd-muted">
          {activity}
          {!g.respondedAt && g.remindedAt && `. Reminded ${ago(g.remindedAt)}`}
        </p>
      </div>
      <ul className="wd-answer-chips" aria-label="Functions">
        {data.events
          .filter((e) => g.answers[e.id])
          .map((e) => {
            const a = g.answers[e.id];
            return (
              <li key={e.id} data-rsvp={a.rsvp}>
                {e.name}
                <b>{a.rsvp === "yes" ? a.pax : a.rsvp === "no" ? "No" : "?"}</b>
                <span className="sr-only">{a.rsvp === "yes" ? " coming" : a.rsvp === "pending" ? " no answer yet" : ""}</span>
              </li>
            );
          })}
      </ul>
      <div className="wd-guest-do">
        {status !== "replied" && (
          // A real link: browsers block WhatsApp if it's opened after waiting for the server.
          <a
            className="wd-btn wd-btn-small wd-btn-whatsapp"
            href={whatsAppUrl(phone, messageFor(data, g, link, reminding ? "reminder" : "invite"))}
            target="_blank"
            rel="noopener"
            // Later, because marking it sent turns this link into the reminder, and the browser must follow it first.
            onClick={() => setTimeout(() => void run(reminding ? { type: "reminded", id: g.id } : { type: "sent", id: g.id, sent: true }, reminding ? "Marked as reminded" : "Marked as sent"), 0)}
          >
            {reminding ? "Remind on WhatsApp" : "Invite on WhatsApp"}
          </a>
        )}
        <a className="wd-textlink" href={links.preview(g)} target="_blank" rel="noopener">
          See their invite
        </a>
        <button type="button" className="wd-textlink" aria-expanded={more} onClick={() => setMore(!more)}>
          {more ? "Less" : "More"}
        </button>
      </div>
      {more && (
        <div className="wd-guest-more">
          <CopyButton text={link} label="Copy link" />
          {typeof navigator !== "undefined" && "share" in navigator && (
            <button type="button" className="wd-textlink" onClick={() => navigator.share({ text: messageFor(data, g, link, "invite") }).catch(() => {})}>
              Share
            </button>
          )}
          <button type="button" className="wd-textlink" onClick={() => onOpen({ kind: "reply", guest: g })}>
            Enter their reply
          </button>
          <button type="button" className="wd-textlink" onClick={() => onOpen({ kind: "edit", guest: g })}>
            Edit
          </button>
          {g.sentAt ? (
            <button type="button" className="wd-textlink" onClick={() => run({ type: "sent", id: g.id, sent: false }, "Marked as not sent")}>
              Undo sent
            </button>
          ) : (
            <button type="button" className="wd-textlink" onClick={() => run({ type: "sent", id: g.id, sent: true }, "Marked as sent")}>
              Mark as sent
            </button>
          )}
          <button
            type="button"
            className="wd-textlink wd-danger"
            onClick={() => {
              if (window.confirm(`Remove ${g.name} from the guest list? Their invitation link will stop working.`)) void run({ type: "delete", id: g.id }, `${g.name} removed`);
            }}
          >
            Delete
          </button>
        </div>
      )}
    </li>
  );
}
