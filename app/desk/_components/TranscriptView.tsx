// One conversation's transcript, shared by the owner dashboard and the
// read-only showcase.

import Link from "next/link";
import type { loadConversation } from "@/lib/desk/dashboard";
import { redactPII } from "@/lib/desk/observability/redact";

type Props = {
  data: NonNullable<Awaited<ReturnType<typeof loadConversation>>>;
  backHref: string;
  backLabel: string;
  timeZone: string;
  redact?: boolean;
};

export default function TranscriptView({ data, backHref, backLabel, timeZone, redact }: Props) {
  const fmt = (d: Date) =>
    new Intl.DateTimeFormat("en-AU", { timeZone, day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(d);
  const clean = (s: string) => (redact ? redactPII(s) : s);

  return (
    <main className="mx-auto w-full max-w-2xl px-4 pb-16 pt-8 text-white">
      <Link href={backHref} className="text-sm text-white/50 hover:text-white">← {backLabel}</Link>
      <h1 className="mt-3 text-xl font-semibold">Conversation</h1>
      <p className="text-xs text-white/40">Started {fmt(data.conversation.startedAt)}</p>
      <ol className="mt-6 space-y-3">
        {data.messages.map((m, i) =>
          m.role === "tool" ? (
            <li key={i} className="whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-emerald-400/80">⚙ {clean(m.content)}</li>
          ) : (
            <li
              key={i}
              className={`max-w-[90%] rounded-2xl px-4 py-2.5 text-sm ${m.role === "user" ? "ml-auto rounded-br-md bg-[var(--color-focus-blue)]" : "rounded-bl-md bg-[var(--color-dark-tile)] text-white/90"}`}
            >
              <p className="whitespace-pre-wrap">{clean(m.content)}</p>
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
