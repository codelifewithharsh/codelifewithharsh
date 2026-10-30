// One conversation's transcript, shared by the owner dashboard and the
// read-only showcase. Shop tenants pass their chat theme for a light,
// brand-coloured page that matches ShopDashboard.

/* eslint-disable @next/next/no-img-element -- small static images from public/ (avatar, product photos) */
import Link from "next/link";
import type { ChatTheme } from "@/lib/desk/agent/tenant";
import type { loadConversation } from "@/lib/desk/dashboard";
import { redactPII } from "@/lib/desk/observability/redact";

type Props = {
  data: NonNullable<Awaited<ReturnType<typeof loadConversation>>>;
  backHref: string;
  backLabel: string;
  timeZone: string;
  redact?: boolean;
  theme?: ChatTheme;
};

const DARK = {
  page: "",
  main: "text-white",
  back: "text-white/50 hover:text-white",
  sub: "text-white/40",
  tool: "font-mono text-[11px] leading-relaxed text-emerald-400/80",
  user: "ml-auto rounded-br-md bg-[var(--color-focus-blue)]",
  bot: "rounded-bl-md bg-[var(--color-dark-tile)] text-white/90",
  sources: "text-white/40",
};

const LIGHT = {
  page: "min-h-screen bg-[#f3f8fb]",
  main: "text-[var(--t-text)]",
  back: "text-[var(--t-muted)] hover:text-[var(--t-text)]",
  sub: "text-[var(--t-muted)]",
  tool: "mx-auto w-fit rounded-full border border-[var(--t-border)] bg-white px-3 py-1 text-xs text-[var(--t-muted)]",
  user: "ml-auto rounded-br-md bg-[var(--t-accent)] text-[var(--t-accent-text)]",
  bot: "rounded-bl-md border border-[var(--t-border)] bg-white text-[var(--t-text)]",
  sources: "text-[var(--t-muted)]",
};

export default function TranscriptView({ data, backHref, backLabel, timeZone, redact, theme }: Props) {
  const fmt = (d: Date) =>
    new Intl.DateTimeFormat("en-AU", { timeZone, day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(d);
  const clean = (s: string) => (redact ? redactPII(s) : s);
  const c = theme ? LIGHT : DARK;
  const vars = theme && {
    "--t-text": theme.text,
    "--t-muted": theme.muted,
    "--t-accent": theme.accent,
    "--t-accent-text": theme.accentText,
    "--t-border": theme.border,
    fontFamily: theme.fontFamily,
  };

  return (
    <div className={c.page} style={vars || undefined}>
      {theme?.fontHref && <link rel="stylesheet" href={theme.fontHref} precedence="default" />}
      <main className={`mx-auto w-full max-w-2xl px-4 pb-16 pt-8 ${c.main}`}>
        <Link href={backHref} className={`text-sm ${c.back}`}>← {backLabel}</Link>
        <h1 className="mt-3 text-xl font-semibold" style={theme?.headingFamily ? { fontFamily: theme.headingFamily, fontWeight: 400, fontSize: 28 } : undefined}>
          Conversation
        </h1>
        <p className={`text-xs ${c.sub}`}>Started {fmt(data.conversation.startedAt)}</p>
        <ol className="mt-6 space-y-3">
          {data.messages.map((m, i) =>
            m.role === "tool" ? (
              <li key={i} className={`whitespace-pre-wrap ${c.tool}`}>
                {theme ? "" : "⚙ "}
                {clean(m.content)}
              </li>
            ) : (
              <li key={i} className={`flex items-end gap-2 ${m.role === "user" ? "justify-end" : ""}`}>
                {m.role === "assistant" && theme?.avatar && <img src={theme.avatar} alt="" width={28} height={28} className="mb-1 shrink-0 rounded-full" />}
                <div className={`max-w-[90%] rounded-2xl px-4 py-2.5 text-sm ${m.role === "user" ? c.user : c.bot}`}>
                  <p className="whitespace-pre-wrap">{clean(m.content)}</p>
                  {m.sources?.length > 0 && <p className={`mt-2 text-xs ${c.sources}`}>Sources: {m.sources.map((s) => s.title).join(" · ")}</p>}
                </div>
              </li>
            )
          )}
        </ol>
      </main>
    </div>
  );
}
