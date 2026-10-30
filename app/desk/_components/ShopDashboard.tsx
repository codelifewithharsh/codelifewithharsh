// Shop-mode dashboard (owner view and the public showcase): a light,
// brand-themed page with charts, built from plain HTML/SVG so it renders on
// the server. Front-desk tenants keep DashboardView.
//
// Colour: single-series charts use the brand navy; the one categorical chart
// ("How chats ended") uses a palette checked with the dataviz validator
// (light surface, all pairs, CVD-safe): sea teal, violet, orange.

/* eslint-disable @next/next/no-img-element -- small static images from public/ (avatar, product photos) */
import Link from "next/link";
import type { ReactNode } from "react";
import type { TenantSettings } from "@/lib/desk/agent/tenant";
import type { loadDashboard, ShopInsights } from "@/lib/desk/dashboard";
import { redactPII } from "@/lib/desk/observability/redact";

type Props = {
  tenantName: string;
  kicker: string;
  controls?: ReactNode;
  note: string;
  data: Awaited<ReturnType<typeof loadDashboard>>;
  insights: ShopInsights;
  settings: TenantSettings;
  conversationHref: (id: string) => string;
  timeZone: string;
  redact?: boolean;
};

const NAVY = "#003550";
const OUTCOMES = [
  { key: "products", label: "Saw product picks", color: "#1f9aa8" },
  { key: "answered", label: "Got an answer", color: "#7b5fd0" },
  { key: "unanswered", label: "Asked something new", color: "#d9702f" },
] as const;
const LINK_STAT: Record<string, { label: string; sub: string }> = {
  community: { label: "Tribe invites", sub: "WhatsApp community button shown" },
  collab: { label: "Collab requests", sub: "creators sent to the form" },
};
const LINK_TAG: Record<string, string> = { community: "tribe", collab: "collab" };

const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
const pct = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0);

function Icon({ d, className = "" }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d={d} />
    </svg>
  );
}
const ICONS = {
  chat: "M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12z",
  bag: "M6 7h12l1 14H5L6 7zM9 7a3 3 0 0 1 6 0",
  people: "M16 20v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 20v-1a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
  star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3z",
  question: "M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z",
};

function Card({ title, sub, children, className = "" }: { title: string; sub?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-3xl border border-[#d8e8f2] bg-white p-5 shadow-[0_8px_30px_rgba(0,53,80,0.06)] sm:p-6 ${className}`}>
      <h2 className="font-[family-name:var(--shop-heading)] text-xl text-[#003550]">{title}</h2>
      {sub && <p className="mt-1 text-sm text-[#003550]/60">{sub}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

/** Hover/focus tooltip for a chart mark (CSS only, so it works without client JS). */
function Tip({ children }: { children: ReactNode }) {
  return (
    <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#003550] px-2.5 py-1.5 text-xs font-semibold text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
      {children}
    </span>
  );
}

function Empty({ avatar, children }: { avatar?: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl bg-[#eef6fb] p-5 text-sm text-[#003550]/70">
      {avatar && <img src={avatar} alt="" width={44} height={44} className="shrink-0 rounded-full" />}
      <p>{children}</p>
    </div>
  );
}

/** Conversations per day, last 30 days, in the tenant's timezone. */
function ActivityChart({ startedAt, timeZone }: { startedAt: Date[]; timeZone: string }) {
  const dayKey = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" });
  const dayLabel = new Intl.DateTimeFormat("en-AU", { timeZone, weekday: "short", day: "numeric", month: "short" });
  const tick = new Intl.DateTimeFormat("en-AU", { timeZone, day: "numeric", month: "short" });
  const now = Date.now();
  const days = Array.from({ length: 30 }, (_, i) => new Date(now - (29 - i) * 86_400_000));
  const counts = new Map<string, number>();
  for (const d of startedAt) counts.set(dayKey.format(d), (counts.get(dayKey.format(d)) ?? 0) + 1);
  const series = days.map((d) => ({ date: d, n: counts.get(dayKey.format(d)) ?? 0 }));
  const max = Math.max(1, ...series.map((s) => s.n));
  const busiest = series.reduce((a, b) => (b.n > a.n ? b : a), series[0]);
  const today = series.at(-1)!.n;

  return (
    <div>
      <div className="flex flex-wrap items-end gap-x-8 gap-y-2">
        <div>
          <p className="text-4xl font-semibold tracking-tight text-[#003550]">{startedAt.length}</p>
          <p className="text-xs text-[#003550]/60">chats in 30 days</p>
        </div>
        <div>
          <p className="text-lg font-semibold text-[#003550]">{today}</p>
          <p className="text-xs text-[#003550]/60">today</p>
        </div>
        {busiest.n > 0 && (
          <div>
            <p className="text-lg font-semibold text-[#003550]">{dayLabel.format(busiest.date)}</p>
            <p className="text-xs text-[#003550]/60">busiest day ({busiest.n})</p>
          </div>
        )}
      </div>
      <div className="relative mt-6 h-44">
        {/* recessive grid: max and half lines */}
        {[1, 0.5].map((f) => (
          <div key={f} className="absolute inset-x-0 border-t border-dashed border-[#003550]/10" style={{ bottom: `${f * 100}%` }}>
            <span className="absolute -top-2.5 right-0 bg-white pl-1 text-[10px] text-[#003550]/40">{Math.round(max * f)}</span>
          </div>
        ))}
        <div className="absolute inset-0 right-6 flex items-end gap-[2px] border-b border-[#003550]/25" role="img" aria-label={`Chats per day for the last 30 days, ${startedAt.length} in total`}>
          {series.map((s) => (
            <div key={s.date.toISOString()} tabIndex={0} className="group relative flex h-full flex-1 items-end outline-none">
              {s.n > 0 && <div className="w-full rounded-t-[4px]" style={{ height: `${(s.n / max) * 100}%`, background: NAVY }} />}
              <div className="absolute inset-0 rounded-md group-hover:bg-[#9bcbeb]/20" />
              <Tip>
                {dayLabel.format(s.date)} · {s.n} {s.n === 1 ? "chat" : "chats"}
              </Tip>
            </div>
          ))}
        </div>
      </div>
      <div className="mr-6 mt-2 flex justify-between text-[10px] text-[#003550]/50">
        <span>{tick.format(days[0])}</span>
        <span>{tick.format(days[14])}</span>
        <span>Today</span>
      </div>
    </div>
  );
}

/** Part-to-whole: one horizontal stacked bar with a legend that carries the numbers. */
function OutcomesChart({ outcomes }: { outcomes: ShopInsights["outcomes"] }) {
  const total = outcomes.products + outcomes.answered + outcomes.unanswered;
  if (!total) return <Empty>No chats yet.</Empty>;
  return (
    <div>
      <div className="flex h-10 gap-[2px] overflow-hidden rounded-xl" role="img" aria-label={OUTCOMES.map((o) => `${o.label}: ${outcomes[o.key]}`).join(", ")}>
        {OUTCOMES.filter((o) => outcomes[o.key] > 0).map((o) => (
          <div key={o.key} tabIndex={0} className="group relative outline-none first:rounded-l-xl last:rounded-r-xl" style={{ flexGrow: outcomes[o.key], background: o.color }}>
            <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-white">{pct(outcomes[o.key], total) >= 12 ? `${pct(outcomes[o.key], total)}%` : ""}</span>
            <Tip>
              {o.label}: {outcomes[o.key]} of {total}
            </Tip>
          </div>
        ))}
      </div>
      <ul className="mt-5 space-y-3">
        {OUTCOMES.map((o) => (
          <li key={o.key} className="flex items-center gap-3 text-sm">
            <span className="h-3 w-3 shrink-0 rounded-[4px]" style={{ background: o.color }} />
            <span className="flex-1 text-[#003550]/80">{o.label}</span>
            <span className="font-semibold text-[#003550]">{outcomes[o.key]}</span>
            <span className="w-10 text-right text-[#003550]/50">{pct(outcomes[o.key], total)}%</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-[#003550]/50">Each chat counted once: product picks first, then a new question, otherwise answered.</p>
    </div>
  );
}

export default function ShopDashboard({ tenantName, kicker, controls, note, data: d, insights, settings, conversationHref, timeZone, redact }: Props) {
  const theme = settings.theme;
  const avatar = theme?.avatar;
  const clean = (s: string) => (redact ? redactPII(s) : s);
  const fmt = (date: Date) =>
    new Intl.DateTimeFormat("en-AU", { timeZone, day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(date);
  const catalog = new Map((settings.catalog ?? []).map((p) => [p.handle, p]));
  const links = Object.entries(settings.links ?? {});
  const linkCount = (label: string) => insights.linkShares.find((x) => x.label === label)?.count ?? 0;
  const tagName = (label: string) => {
    const kind = links.find(([, l]) => l.label === label)?.[0];
    return kind ? (LINK_TAG[kind] ?? kind) : label;
  };
  const chatsWithProducts = Object.values(insights.conversationTags).filter((t) => t.includes("products")).length;
  const total = d.overview.conversations;
  const topCount = insights.topProducts[0]?.count ?? 1;

  const tiles: { label: string; value: number; sub: string; icon: string }[] = [
    { label: "Conversations", value: total, sub: `${d.overview.visitorMessages} visitor messages`, icon: ICONS.chat },
    { label: "Product cards shown", value: insights.productsShown, sub: `in ${pct(chatsWithProducts, total)}% of chats, each with a buy link`, icon: ICONS.bag },
    ...links.map(([kind, l]) => ({
      label: LINK_STAT[kind]?.label ?? l.label,
      value: linkCount(l.label),
      sub: LINK_STAT[kind]?.sub ?? "button shown",
      icon: kind === "collab" ? ICONS.star : ICONS.people,
    })),
    { label: "New questions", value: d.overview.unanswered, sub: "Isla couldn't answer yet", icon: ICONS.question },
  ];

  return (
    <div
      className="min-h-screen bg-[#f3f8fb] font-[family-name:var(--shop-font)] text-[#003550]"
      style={{ ["--shop-font" as string]: theme?.fontFamily ?? "inherit", ["--shop-heading" as string]: theme?.headingFamily ?? theme?.fontFamily ?? "inherit" }}
    >
      {theme?.fontHref && <link rel="stylesheet" href={theme.fontHref} precedence="default" />}

      {/* Header band */}
      <header className="relative overflow-hidden bg-[#003550] pb-28 pt-8 text-white">
        <svg className="absolute inset-x-0 bottom-0 h-24 w-full text-[#f3f8fb]" viewBox="0 0 1440 96" preserveAspectRatio="none" aria-hidden="true">
          <path fill="#0a4a6e" d="M0 40c160 30 320 30 480 8s320-40 480-16 320 40 480 18v46H0z" />
          <path fill="currentColor" d="M0 64c180 24 360 24 540 4s360-30 540-8 270 28 360 14v22H0z" />
        </svg>
        <div className="absolute -right-16 -top-20 h-72 w-72 rounded-full bg-[#9bcbeb]/15 blur-2xl" aria-hidden="true" />
        <div className="relative mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-4">
            {avatar && <img src={avatar} alt="" width={56} height={56} className="rounded-full ring-4 ring-white/15" />}
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9bcbeb]">{kicker}</p>
              <h1 className="mt-1 font-[family-name:var(--shop-heading)] text-3xl sm:text-4xl">{tenantName}</h1>
            </div>
          </div>
          {controls && <div className="flex flex-wrap items-center gap-3 text-sm">{controls}</div>}
        </div>
        <p className="relative mx-auto mt-4 w-full max-w-6xl px-4 text-xs text-white/60 sm:px-6">{note}</p>
      </header>

      <main className="relative mx-auto -mt-20 w-full max-w-6xl space-y-6 px-4 pb-16 sm:px-6">
        {/* KPI row */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
          {tiles.map((t, i) => (
            <div key={t.label} className={`rounded-3xl border border-[#d8e8f2] bg-white p-4 shadow-[0_8px_30px_rgba(0,53,80,0.08)] sm:p-5 ${i === 0 ? "col-span-2 lg:col-span-1" : ""}`}>
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#eef6fb] text-[#003550]">
                <Icon d={t.icon} />
              </span>
              <p className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">{t.value}</p>
              <p className="mt-1 text-sm font-semibold">{t.label}</p>
              <p className="mt-0.5 text-xs leading-snug text-[#003550]/55">{t.sub}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <Card title="Chats over time" sub="Conversations started per day, last 30 days">
            <ActivityChart startedAt={insights.startedAt} timeZone={timeZone} />
          </Card>
          <Card title="How chats ended" sub="What each visitor got from Isla">
            <OutcomesChart outcomes={insights.outcomes} />
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <Card title="Most recommended products" sub="How often Isla showed each product as a card with a buy link">
            {insights.topProducts.length === 0 ? (
              <Empty avatar={avatar}>No product recommendations yet.</Empty>
            ) : (
              <ul className="space-y-3">
                {insights.topProducts.map((p, i) => {
                  const item = catalog.get(p.handle);
                  return (
                    <li key={p.handle} className="group relative flex items-center gap-3 sm:gap-4">
                      <span className="w-5 shrink-0 text-right text-xs font-semibold text-[#003550]/40">{i + 1}</span>
                      {item?.image ? (
                        <img src={item.image} alt="" width={48} height={48} className="h-12 w-12 shrink-0 rounded-xl bg-[#eef6fb] object-cover" />
                      ) : (
                        <span className="h-12 w-12 shrink-0 rounded-xl bg-[#eef6fb]" />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-3">
                          <a href={p.url} target="_blank" rel="noreferrer" className="truncate text-sm font-semibold hover:underline">
                            {p.name}
                          </a>
                          <span className="shrink-0 text-sm font-semibold">{p.count}×</span>
                        </div>
                        <div className="mt-1.5 flex items-center gap-3">
                          <span className="h-2 flex-1 overflow-hidden rounded-full bg-[#eef6fb]">
                            <span className="block h-full rounded-full" style={{ width: `${(p.count / topCount) * 100}%`, background: NAVY }} />
                          </span>
                          {item && <span className="w-16 shrink-0 text-right text-xs text-[#003550]/50">{inr(item.price)}</span>}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          <Card title="Questions to answer next" sub="Asked by shoppers, not on the website yet">
            {d.gaps.length === 0 ? (
              <Empty avatar={avatar}>Isla has answered everything so far.</Empty>
            ) : (
              <>
                <div className="mb-4 flex items-center gap-3 rounded-2xl bg-[#fdf1e8] p-3 text-sm text-[#7a3a12]">
                  {avatar && <img src={avatar} alt="" width={36} height={36} className="shrink-0 rounded-full" />}
                  <p>Add these answers to the site and Isla learns them on the next refresh.</p>
                </div>
                <ul className="space-y-2">
                  {d.gaps.slice(0, 8).map((g) => (
                    <li key={g.label} className="flex items-start gap-3 rounded-2xl border border-[#f1dccd] p-3">
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#d9702f] text-xs font-bold text-white">?</span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm leading-snug">{clean(g.label)}</p>
                        <p className="mt-1 text-xs text-[#003550]/50">
                          {g.count > 1 ? `Asked ${g.count}× · ` : ""}
                          {fmt(g.lastAsked)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Card>
        </div>

        <Card title="Recent conversations" sub="Open one to read the full chat">
          {d.conversations.length === 0 ? (
            <Empty avatar={avatar}>No conversations yet. Chat with {settings.assistantName ?? "the assistant"} on the site and it shows up here.</Empty>
          ) : (
            <ul className="divide-y divide-[#e5eff5]">
              {d.conversations.map((c) => {
                const tags = (insights.conversationTags[c.id] ?? []).map((t) => (t === "products" ? "products" : tagName(t)));
                return (
                  <li key={c.id}>
                    <Link href={conversationHref(c.id)} className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-3 hover:bg-[#f3f8fb]">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#eef6fb] text-[#003550]/70">
                        <Icon d={ICONS.chat} className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{clean(c.firstMessage) || "(no message)"}</span>
                        <span className="mt-0.5 block text-xs text-[#003550]/50">
                          {c.visitorMessages} {c.visitorMessages === 1 ? "message" : "messages"} · {fmt(c.lastMessageAt)}
                        </span>
                      </span>
                      <span className="hidden shrink-0 gap-1.5 sm:flex">
                        {tags.map((t) => (
                          <span key={t} className="rounded-full bg-[#eef6fb] px-2.5 py-1 text-xs font-medium text-[#003550]">
                            {t}
                          </span>
                        ))}
                      </span>
                      <span aria-hidden="true" className="text-[#003550]/30">›</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </main>
    </div>
  );
}
