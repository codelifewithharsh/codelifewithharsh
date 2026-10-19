import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getDashboardAccess } from "@/lib/desk/auth";
import { loadConversation } from "@/lib/desk/dashboard";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Front desk · Conversation", robots: { index: false, follow: false } };

const UUID_RE = /^[0-9a-f-]{36}$/i;
const fmt = (d: Date) =>
  new Intl.DateTimeFormat("en-AU", { timeZone: "Australia/Melbourne", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(d);

export default async function ConversationPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ t?: string; eval?: string }>;
}) {
  const [{ id }, { t, eval: evalParam }] = await Promise.all([params, searchParams]);
  const access = await getDashboardAccess(t);
  if (!access) redirect("/desk/login");
  if (!access.current || !UUID_RE.test(id)) notFound();

  // RLS: a conversation from another tenant simply isn't found.
  const data = await loadConversation(access.current.id, id);
  if (!data) notFound();
  const back = `/desk/dashboard?${new URLSearchParams({ t: access.current.slug, ...(evalParam === "1" ? { eval: "1" } : {}) })}`;

  return (
    <main className="mx-auto w-full max-w-2xl px-4 pb-16 pt-8 text-white">
      <Link href={back} className="text-sm text-white/50 hover:text-white">← {access.current.name}</Link>
      <h1 className="mt-3 text-xl font-semibold">Conversation</h1>
      <p className="text-xs text-white/40">Started {fmt(data.conversation.startedAt)}</p>
      <ol className="mt-6 space-y-3">
        {data.messages.map((m, i) =>
          m.role === "tool" ? (
            <li key={i} className="font-mono text-[11px] leading-relaxed text-emerald-400/80">⚙ {m.content}</li>
          ) : (
            <li
              key={i}
              className={`max-w-[90%] rounded-2xl px-4 py-2.5 text-sm ${m.role === "user" ? "ml-auto rounded-br-md bg-[var(--color-focus-blue)]" : "rounded-bl-md bg-[var(--color-dark-tile)] text-white/90"}`}
            >
              <p className="whitespace-pre-wrap">{m.content}</p>
              {m.sources?.length > 0 && (
                <p className="mt-2 text-xs text-white/40">Sources: {m.sources.map((s) => s.title).join(" · ")}</p>
              )}
            </li>
          )
        )}
      </ol>
    </main>
  );
}
