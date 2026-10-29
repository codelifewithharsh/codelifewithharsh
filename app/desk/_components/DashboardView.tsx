// Dashboard body, shared by the owner dashboard (/desk/dashboard, signed in)
// and the read-only showcase (/desk/showcase, shop demos). No auth or data
// loading here: the pages do that and pass the results in.

import Link from "next/link";
import type { ReactNode } from "react";
import type { TenantSettings } from "@/lib/desk/agent/tenant";
import type { loadDashboard, ShopInsights } from "@/lib/desk/dashboard";
import { redactPII } from "@/lib/desk/observability/redact";

type Props = {
  tenantName: string;
  /** Small line above the business name. */
  kicker: string;
  /** Right side of the header (tenant switcher, sign out, …). */
  controls?: ReactNode;
  note: string;
  data: Awaited<ReturnType<typeof loadDashboard>>;
  /** Shop mode: product and link stats instead of bookings, leads and handoffs. */
  shop?: { insights: ShopInsights; links: TenantSettings["links"] } | null;
  conversationHref: (id: string) => string;
  timeZone: string;
  /** Hide emails and phone numbers (public showcase). */
  redact?: boolean;
};

function Section({ title, count, children }: { title: string; count?: number; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-white/50">
        {title}
        {count !== undefined && <span className="ml-2 text-white/30">{count}</span>}
      </h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

const Empty = ({ children }: { children: ReactNode }) => <p className="text-sm text-white/40">{children}</p>;

const LINK_STAT: Record<string, string> = { community: "Tribe invites", collab: "Collab form shares" };
const LINK_TAG: Record<string, string> = { community: "tribe", collab: "collab" };

export default function DashboardView({ tenantName, kicker, controls, note, data: d, shop, conversationHref, timeZone, redact }: Props) {
  const fmt = (date: Date) =>
    new Intl.DateTimeFormat("en-AU", { timeZone, day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(date);
  const clean = (s: string) => (redact ? redactPII(s) : s);
  const links = Object.entries(shop?.links ?? {});
  const tagName = (label: string) => {
    const kind = links.find(([, l]) => l.label === label)?.[0];
    return kind ? (LINK_TAG[kind] ?? kind) : label;
  };

  const stats: [string, number][] = shop
    ? [
        ["Conversations", d.overview.conversations],
        ["Visitor messages", d.overview.visitorMessages],
        ["Product cards shown", shop.insights.productsShown],
        ...links.map(([kind, l]): [string, number] => [
          LINK_STAT[kind] ?? l.label,
          shop.insights.linkShares.find((x) => x.label === l.label)?.count ?? 0,
        ]),
        ["Unanswered", d.overview.unanswered],
      ]
    : [
        ["Conversations", d.overview.conversations],
        ["Visitor messages", d.overview.visitorMessages],
        ["Bookings", d.overview.bookings],
        ["Leads", d.overview.leads],
        ["Handoffs", d.overview.handoffs],
        ["Unanswered", d.overview.unanswered],
      ];
  const topCount = shop?.insights.topProducts[0]?.count ?? 1;

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-16 pt-8 text-white">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-white/40">{kicker}</p>
          <h1 className="mt-1 text-2xl font-semibold">{tenantName}</h1>
        </div>
        {controls && <div className="flex flex-wrap items-center gap-3 text-sm">{controls}</div>}
      </header>

      <p className="mt-6 text-xs text-white/40">{note}</p>
      <div className={`mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3 ${stats.length === 6 ? "lg:grid-cols-6" : "lg:grid-cols-3"}`}>
        {stats.map(([label, n]) => (
          <div key={label} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <p className="text-2xl font-semibold">{n}</p>
            <p className="mt-1 text-xs text-white/50">{label}</p>
          </div>
        ))}
      </div>

      {shop && (
        <Section title="Most recommended products" count={shop.insights.topProducts.length}>
          {shop.insights.topProducts.length === 0 ? (
            <Empty>No product recommendations yet.</Empty>
          ) : (
            <ul className="divide-y divide-white/10 rounded-2xl border border-white/10">
              {shop.insights.topProducts.map((p) => (
                <li key={p.handle} className="flex items-center gap-4 px-4 py-3 text-sm">
                  <a href={p.url} target="_blank" rel="noreferrer" className="w-56 shrink-0 truncate hover:underline sm:w-72">
                    {p.name}
                  </a>
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-white/5">
                    <span className="block h-full rounded-full bg-[var(--color-sky-blue)]" style={{ width: `${(p.count / topCount) * 100}%` }} />
                  </span>
                  <span className="w-10 shrink-0 text-right font-semibold">{p.count}×</span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-2 text-xs text-white/40">How often each product was shown as a card with a buy link.</p>
        </Section>
      )}

      <Section title="Gaps report: questions it couldn't answer" count={d.gaps.length}>
        {d.gaps.length === 0 ? (
          <Empty>No unanswered questions in the last 90 days.</Empty>
        ) : (
          <ul className="divide-y divide-white/10 rounded-2xl border border-white/10">
            {d.gaps.slice(0, 15).map((g) => (
              <li key={g.label} className="flex items-start justify-between gap-4 px-4 py-3">
                <div>
                  <p className="text-sm">{clean(g.label)}</p>
                  {g.examples.length > 1 && <p className="mt-1 text-xs text-white/40">Also asked as: {g.examples.slice(1, 3).map(clean).join(" · ")}</p>}
                </div>
                <div className="shrink-0 text-right text-xs text-white/50">
                  <p className="text-sm font-semibold text-white">{g.count}×</p>
                  <p>{fmt(g.lastAsked)}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-2 text-xs text-white/40">Add answers to your content to close these gaps; the assistant picks them up on the next ingest.</p>
      </Section>

      {!shop && (
        <>
          <Section title="Bookings" count={d.bookings.length}>
            {d.bookings.length === 0 ? (
              <Empty>No bookings yet.</Empty>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-white/10">
                <table className="w-full text-left text-sm">
                  <thead className="text-xs text-white/40">
                    <tr><th className="px-4 py-2 font-medium">When</th><th className="px-4 py-2 font-medium">Name</th><th className="px-4 py-2 font-medium">Email</th><th className="px-4 py-2 font-medium">Status</th><th /></tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {d.bookings.map((b) => (
                      <tr key={b.id}>
                        <td className="whitespace-nowrap px-4 py-2">{fmt(b.startTime)}</td>
                        <td className="px-4 py-2">{b.name}</td>
                        <td className="px-4 py-2 text-white/70">{clean(b.email)}</td>
                        <td className={`px-4 py-2 ${b.status === "booked" ? "text-emerald-400" : "text-white/40"}`}>{b.status}</td>
                        <td className="px-4 py-2 text-right">{b.conversationId && <Link className="text-[var(--color-sky-blue)]" href={conversationHref(b.conversationId)}>Chat</Link>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Section>

          <Section title="Leads" count={d.leads.length}>
            {d.leads.length === 0 ? (
              <Empty>No leads yet.</Empty>
            ) : (
              <ul className="divide-y divide-white/10 rounded-2xl border border-white/10">
                {d.leads.map((l) => (
                  <li key={l.id} className="px-4 py-3 text-sm">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-medium">{l.name} <span className="ml-2 font-normal text-white/60">{[l.email, l.phone].filter(Boolean).map((x) => clean(x!)).join(" · ")}</span></p>
                      <p className="text-xs text-white/40">{fmt(l.createdAt)}{l.conversationId && <> · <Link className="text-[var(--color-sky-blue)]" href={conversationHref(l.conversationId)}>Chat</Link></>}</p>
                    </div>
                    <p className="mt-1 text-white/70">{clean(l.need)}</p>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          <Section title="Handoffs" count={d.handoffs.length}>
            {d.handoffs.length === 0 ? (
              <Empty>No handoffs yet.</Empty>
            ) : (
              <ul className="divide-y divide-white/10 rounded-2xl border border-white/10">
                {d.handoffs.map((h) => (
                  <li key={h.id} className="px-4 py-3 text-sm">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-medium capitalize">{h.reason.replace(/_/g, " ")}</p>
                      <p className="text-xs text-white/40">{fmt(h.createdAt)}{h.conversationId && <> · <Link className="text-[var(--color-sky-blue)]" href={conversationHref(h.conversationId)}>Chat</Link></>}</p>
                    </div>
                    <p className="mt-1 text-white/70">{clean(h.summary)}</p>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </>
      )}

      <Section title="Recent conversations" count={d.conversations.length}>
        {d.conversations.length === 0 ? (
          <Empty>No conversations yet.</Empty>
        ) : (
          <ul className="divide-y divide-white/10 rounded-2xl border border-white/10">
            {d.conversations.map((c) => {
              const tags = shop ? (shop.insights.conversationTags[c.id] ?? []).map((t) => (t === "products" ? "products" : tagName(t))) : c.outcome ? [c.outcome] : [];
              return (
                <li key={c.id}>
                  <Link href={conversationHref(c.id)} className="flex items-center justify-between gap-4 px-4 py-3 text-sm hover:bg-white/[0.03]">
                    <span className="truncate">{clean(c.firstMessage) || "(no message)"}</span>
                    <span className="flex shrink-0 items-center gap-2 text-xs text-white/40">
                      {tags.map((t) => (
                        <span key={t} className="rounded-full bg-white/10 px-2 py-0.5 text-white/70">{t}</span>
                      ))}
                      <span className="ml-1">{c.visitorMessages} msg · {fmt(c.lastMessageAt)}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Section>
    </main>
  );
}
