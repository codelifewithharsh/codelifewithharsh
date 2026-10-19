import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getDashboardAccess } from "@/lib/desk/auth";
import { loadDashboard } from "@/lib/desk/dashboard";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Front desk · Dashboard", robots: { index: false, follow: false } };

const fmt = (d: Date) =>
  new Intl.DateTimeFormat("en-AU", { timeZone: "Australia/Melbourne", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(d);

function Section({ title, count, children }: { title: string; count?: number; children: React.ReactNode }) {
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

const Empty = ({ children }: { children: React.ReactNode }) => <p className="text-sm text-white/40">{children}</p>;

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ t?: string; eval?: string }> }) {
  const { t, eval: evalParam } = await searchParams;
  const access = await getDashboardAccess(t);
  if (!access) redirect("/desk/login");
  if (!access.current) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-white/70">
        Signed in as {access.user.email}, but this account doesn&apos;t manage any business yet.
      </main>
    );
  }

  const includeEval = evalParam === "1";
  const tenant = access.current;
  const d = await loadDashboard(tenant.id, { includeEval });
  const q = (extra: Record<string, string>) => new URLSearchParams({ t: tenant.slug, ...(includeEval ? { eval: "1" } : {}), ...extra }).toString();

  const stats: [string, number][] = [
    ["Conversations", d.overview.conversations],
    ["Visitor messages", d.overview.visitorMessages],
    ["Bookings", d.overview.bookings],
    ["Leads", d.overview.leads],
    ["Handoffs", d.overview.handoffs],
    ["Unanswered", d.overview.unanswered],
  ];

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-16 pt-8 text-white">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-white/40">AI front desk</p>
          <h1 className="mt-1 text-2xl font-semibold">{tenant.name}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          {access.tenants.length > 1 && (
            <nav className="flex gap-1 rounded-xl bg-white/5 p-1" aria-label="Business">
              {access.tenants.map((x) => (
                <Link
                  key={x.id}
                  href={`/desk/dashboard?${new URLSearchParams({ t: x.slug, ...(includeEval ? { eval: "1" } : {}) })}`}
                  className={`rounded-lg px-3 py-1.5 ${x.id === tenant.id ? "bg-white/15 text-white" : "text-white/60 hover:text-white"}`}
                >
                  {x.name}
                </Link>
              ))}
            </nav>
          )}
          <Link
            href={`/desk/dashboard?${new URLSearchParams({ t: tenant.slug, ...(includeEval ? {} : { eval: "1" }) })}`}
            className="text-white/60 hover:text-white"
          >
            {includeEval ? "Hide test data" : "Show test data"}
          </Link>
          <form action="/desk/auth/signout" method="post">
            <button className="text-white/60 hover:text-white">Sign out</button>
          </form>
        </div>
      </header>

      <p className="mt-6 text-xs text-white/40">Last 30 days{includeEval ? " · including eval/test traffic" : ""}</p>
      <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {stats.map(([label, n]) => (
          <div key={label} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <p className="text-2xl font-semibold">{n}</p>
            <p className="mt-1 text-xs text-white/50">{label}</p>
          </div>
        ))}
      </div>

      <Section title="Gaps report: questions it couldn't answer" count={d.gaps.length}>
        {d.gaps.length === 0 ? (
          <Empty>No unanswered questions in the last 90 days.</Empty>
        ) : (
          <ul className="divide-y divide-white/10 rounded-2xl border border-white/10">
            {d.gaps.slice(0, 15).map((g) => (
              <li key={g.label} className="flex items-start justify-between gap-4 px-4 py-3">
                <div>
                  <p className="text-sm">{g.label}</p>
                  {g.examples.length > 1 && <p className="mt-1 text-xs text-white/40">Also asked as: {g.examples.slice(1, 3).join(" · ")}</p>}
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
                    <td className="px-4 py-2 text-white/70">{b.email}</td>
                    <td className={`px-4 py-2 ${b.status === "booked" ? "text-emerald-400" : "text-white/40"}`}>{b.status}</td>
                    <td className="px-4 py-2 text-right">{b.conversationId && <Link className="text-[var(--color-sky-blue)]" href={`/desk/dashboard/conversations/${b.conversationId}?${q({})}`}>Chat</Link>}</td>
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
                  <p className="font-medium">{l.name} <span className="ml-2 font-normal text-white/60">{[l.email, l.phone].filter(Boolean).join(" · ")}</span></p>
                  <p className="text-xs text-white/40">{fmt(l.createdAt)}{l.conversationId && <> · <Link className="text-[var(--color-sky-blue)]" href={`/desk/dashboard/conversations/${l.conversationId}?${q({})}`}>Chat</Link></>}</p>
                </div>
                <p className="mt-1 text-white/70">{l.need}</p>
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
                  <p className="text-xs text-white/40">{fmt(h.createdAt)}{h.conversationId && <> · <Link className="text-[var(--color-sky-blue)]" href={`/desk/dashboard/conversations/${h.conversationId}?${q({})}`}>Chat</Link></>}</p>
                </div>
                <p className="mt-1 text-white/70">{h.summary}</p>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Recent conversations" count={d.conversations.length}>
        {d.conversations.length === 0 ? (
          <Empty>No conversations yet.</Empty>
        ) : (
          <ul className="divide-y divide-white/10 rounded-2xl border border-white/10">
            {d.conversations.map((c) => (
              <li key={c.id}>
                <Link href={`/desk/dashboard/conversations/${c.id}?${q({})}`} className="flex items-center justify-between gap-4 px-4 py-3 text-sm hover:bg-white/[0.03]">
                  <span className="truncate">{c.firstMessage || "(no message)"}</span>
                  <span className="flex shrink-0 items-center gap-3 text-xs text-white/40">
                    {c.outcome && <span className="rounded-full bg-white/10 px-2 py-0.5 text-white/70">{c.outcome}</span>}
                    {c.visitorMessages} msg · {fmt(c.lastMessageAt)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </main>
  );
}
