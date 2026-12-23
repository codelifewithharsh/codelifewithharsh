"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { Fragment, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { CatalogProduct, ChatTheme } from "@/lib/desk/agent/tenant";

type Props = {
  siteKey: string;
  assistantName: string;
  starters: string[];
  /** "page" = full-page test chat; "embed" = inside the widget iframe. */
  variant?: "page" | "embed";
  /** Embed only: header title. */
  title?: string;
  /** Tenant's chat look (shop demos). Omit for the default dark theme. */
  theme?: ChatTheme;
};

const MAX_CHARS = 1000;

// Class sets for the default dark look and for a tenant theme. The themed set
// reads colours from CSS variables set on the root from `theme`.
const DARK = {
  root: "bg-[var(--color-near-black)]",
  user: "bg-[var(--color-focus-blue)] text-white",
  bot: "bg-[var(--color-dark-tile)] text-white/90",
  status: "text-emerald-400",
  sources: "border-white/10 text-white/50",
  sourceNum: "text-[var(--color-sky-blue)]",
  cite: "bg-[var(--color-sky-blue)]/15 text-[var(--color-sky-blue)] hover:bg-[var(--color-sky-blue)]/25",
  line: "border-white/10",
  title: "text-white",
  subtitle: "text-white/45",
  close: "text-white/60 hover:bg-white/10 hover:text-white",
  starter: "border-white/15 text-white/80 hover:border-[var(--color-sky-blue)] hover:text-white",
  dot: "bg-white/70",
  error: "text-red-400",
  input: "text-white placeholder:text-white/30",
  send: "bg-[var(--color-focus-blue)] text-white",
  pageForm: "border-white/10 bg-[var(--color-near-black)]/95",
};
type Skin = typeof DARK;

const THEMED: Skin = {
  root: "bg-[var(--t-bg)] [font-family:var(--t-font)]",
  user: "bg-[var(--t-accent)] text-[var(--t-accent-text)]",
  bot: "bg-[var(--t-surface)] text-[var(--t-text)] border border-[var(--t-border)] shadow-[0_2px_10px_rgba(0,53,80,0.06)]",
  status: "text-emerald-600",
  sources: "border-[var(--t-border)] text-[var(--t-muted)]",
  sourceNum: "text-[var(--t-accent)]",
  cite: "bg-[var(--t-bg)] text-[var(--t-accent)] hover:bg-[var(--t-border)]",
  line: "border-[var(--t-border)]",
  title: "text-[var(--t-text)] [font-family:var(--t-heading)]",
  subtitle: "text-[var(--t-muted)]",
  close: "text-[var(--t-muted)] hover:bg-[var(--t-border)] hover:text-[var(--t-text)]",
  starter: "border-[var(--t-border)] bg-[var(--t-surface)] text-[var(--t-text)] hover:border-[var(--t-accent)]",
  dot: "bg-[var(--t-muted)]",
  error: "text-red-600",
  input: "text-[var(--t-text)] placeholder:text-[var(--t-muted)]",
  send: "bg-[var(--t-accent)] text-[var(--t-accent-text)]",
  pageForm: "border-[var(--t-border)] bg-[var(--t-surface)]",
};

function themeVars(t: ChatTheme): CSSProperties {
  return {
    "--t-bg": t.background,
    "--t-surface": t.surface,
    "--t-text": t.text,
    "--t-muted": t.muted,
    "--t-accent": t.accent,
    "--t-accent-text": t.accentText,
    "--t-border": t.border,
    "--t-font": t.fontFamily,
    "--t-heading": t.headingFamily ?? t.fontFamily,
  } as CSSProperties;
}

function visitorId(): string {
  try {
    const existing = localStorage.getItem("desk-visitor-id");
    if (existing) return existing;
    const id = crypto.randomUUID();
    localStorage.setItem("desk-visitor-id", id);
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

/** Renders `[n]` as a link when source n exists on the message; drops it otherwise. */
function TextWithCitations({ text, sources, k }: { text: string; sources: Map<string, { url: string; title?: string }>; k: Skin }) {
  const parts = text.split(/(\[\d{1,2}\])/g);
  return (
    <>
      {parts.map((p, i) => {
        const m = /^\[(\d{1,2})\]$/.exec(p);
        if (!m) return <Fragment key={i}>{p}</Fragment>;
        const s = sources.get(m[1]);
        if (!s) return null;
        return (
          <a
            key={i}
            href={s.url}
            target="_blank"
            rel="noreferrer"
            title={s.title}
            className={`mx-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1 align-text-top text-[11px] font-medium ${k.cite}`}
          >
            {m[1]}
          </a>
        );
      })}
    </>
  );
}

type ToolPart = { type: string; state?: string; output?: Record<string, unknown> };

/** One short line per tool action, so visitors can see what actually happened. */
function toolStatus(part: ToolPart): string | null {
  const name = part.type.replace(/^tool-/, "");
  const out = part.output ?? {};
  if (part.state === "output-error") return "Something went wrong with that action.";
  if (part.state !== "output-available") {
    return name === "check_availability" ? "Checking availability…" : name === "book_call" ? "Booking…" : null;
  }
  switch (name) {
    case "book_call":
      return out.booked ? `✓ Booked: ${String(out.when)}. A confirmation email is on its way.` : null;
    case "capture_lead":
      return out.saved ? "✓ Your details have been passed on." : null;
    case "handoff_to_owner":
      return out.handedOff ? "✓ The owner has been notified." : null;
    default:
      return null;
  }
}

const inr = (n: number) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

/** Shop mode: cards from show_products. Everything shown comes from the tenant's catalogue. */
function ProductCards({ products }: { products: CatalogProduct[] }) {
  return (
    <div className="-mx-1 mt-3 flex snap-x gap-2.5 overflow-x-auto px-1 pb-1">
      {products.map((p) => (
        <a
          key={p.handle}
          href={p.url}
          target="_blank"
          rel="noreferrer"
          className="group flex w-[150px] shrink-0 snap-start flex-col overflow-hidden rounded-xl border border-[var(--t-border,rgba(255,255,255,.12))] bg-[var(--t-surface,#1d1d1f)] text-[var(--t-text,#fff)]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.image} alt="" loading="lazy" className="aspect-[4/5] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
          <span className="flex flex-1 flex-col gap-1 p-2.5">
            <span className="text-[13px] font-semibold leading-snug">{p.name}</span>
            <span className="text-[12.5px]">
              <span className="font-semibold">{inr(p.price)}</span>
              {p.compareAt && <span className="ml-1.5 text-[var(--t-muted,#999)] line-through">{inr(p.compareAt)}</span>}
            </span>
            <span className="mt-auto rounded-full bg-[var(--t-accent,#0071e3)] px-2 py-1.5 text-center text-[11.5px] font-semibold text-[var(--t-accent-text,#fff)]">
              Buy on islandbeauty.in ↗
            </span>
          </span>
        </a>
      ))}
    </div>
  );
}

function LinkButton({ label, url }: { label: string; url: string }) {
  const whatsapp = /chat\.whatsapp\.com/.test(url);
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className={`mt-3 flex items-center justify-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold ${
        whatsapp ? "bg-[#25d366] text-white" : "bg-[var(--t-accent,#0071e3)] text-[var(--t-accent-text,#fff)]"
      }`}
    >
      {whatsapp && (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.4-.3z" />
        </svg>
      )}
      {label} ↗
    </a>
  );
}

function Message({ message, k, avatar }: { message: UIMessage; k: Skin; avatar?: string }) {
  const sources = useMemo(() => {
    const map = new Map<string, { url: string; title?: string }>();
    for (const p of message.parts) if (p.type === "source-url") map.set(p.sourceId, { url: p.url, title: p.title });
    return map;
  }, [message.parts]);
  const text = message.parts.map((p) => (p.type === "text" ? p.text : "")).join("");
  const cited = [...sources.entries()].filter(([n]) => text.includes(`[${n}]`));
  const toolParts = message.parts.filter((p) => p.type.startsWith("tool-")) as ToolPart[];
  const statuses = toolParts.map(toolStatus).filter((s): s is string => Boolean(s));
  const done = toolParts.filter((p) => p.state === "output-available");
  const products = done.flatMap((p) => (p.type === "tool-show_products" ? ((p.output?.products as CatalogProduct[]) ?? []) : []));
  const links = done.flatMap((p) =>
    p.type === "tool-share_link" && p.output?.shown ? [{ label: String(p.output.label), url: String(p.output.url) }] : []
  );

  if (message.role === "user") {
    return <div className={`ml-auto max-w-[85%] rounded-2xl rounded-br-md px-4 py-2.5 text-[15px] ${k.user}`}>{text}</div>;
  }
  // Themed chats show typing dots until the first words or cards arrive.
  if (avatar && !text && products.length === 0 && links.length === 0 && statuses.length === 0) {
    return (
      <div role="status" className={`ml-9 inline-flex items-center gap-1 rounded-2xl rounded-bl-md px-4 py-3.5 ${k.bot}`}>
        <span className="sr-only">Thinking…</span>
        {[0, 1, 2].map((i) => (
          <span key={i} aria-hidden="true" className={`typing-dot h-1.5 w-1.5 rounded-full ${k.dot}`} />
        ))}
      </div>
    );
  }
  const bubble = (
    <div className={`max-w-[90%] rounded-2xl rounded-bl-md px-4 py-3 text-[15px] leading-relaxed ${k.bot} ${avatar ? "min-w-0 flex-1" : ""}`}>
      {statuses.map((s) => (
        <p key={s} className={`mb-2 text-xs font-medium ${k.status}`}>
          {s}
        </p>
      ))}
      {text && (
        <p className="whitespace-pre-wrap">
          <TextWithCitations text={text} sources={sources} k={k} />
        </p>
      )}
      {products.length > 0 && <ProductCards products={products} />}
      {links.map((l) => (
        <LinkButton key={l.url} {...l} />
      ))}
      {cited.length > 0 && (
        <ol className={`mt-3 space-y-1 border-t pt-2 text-xs ${k.sources}`}>
          {cited.map(([n, s]) => (
            <li key={n}>
              <span className={`mr-1 ${k.sourceNum}`}>[{n}]</span>
              <a href={s.url} target="_blank" rel="noreferrer" className="underline-offset-2 hover:underline">
                {s.title ?? s.url}
              </a>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
  return avatar ? <WithAvatar avatar={avatar}>{bubble}</WithAvatar> : bubble;
}

function WithAvatar({ avatar, children }: { avatar: string; children: React.ReactNode }) {
  return (
    <div className="flex max-w-[94%] items-end gap-2">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={avatar} alt="" className="h-7 w-7 shrink-0 rounded-full" />
      {children}
    </div>
  );
}

/** The widget page lives in an iframe; ask the parent page (widget.js) to close it. */
function closeWidget() {
  window.parent?.postMessage({ type: "desk:close" }, "*");
}

function friendlyError(error: Error | undefined): string | null {
  if (!error) return null;
  if (/too quickly|busy|too long/i.test(error.message)) {
    try {
      return (JSON.parse(error.message) as { error?: string }).error ?? error.message;
    } catch {
      return error.message;
    }
  }
  return "Something went wrong. Please try again.";
}

export default function ChatPanel({ siteKey, assistantName, starters, variant = "page", title, theme }: Props) {
  const embed = variant === "embed";
  const k = theme ? THEMED : DARK;
  const avatar = theme?.avatar;
  const [conversationId] = useState(() => crypto.randomUUID());
  const [input, setInput] = useState("");
  const vid = useRef<string>("");
  const endRef = useRef<HTMLDivElement>(null);

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/desk/chat",
        prepareSendMessagesRequest: ({ messages }) => {
          if (!vid.current) vid.current = visitorId();
          // Only the new message: the server rebuilds history from the database.
          const last = messages.at(-1);
          const message = last?.parts.map((p) => (p.type === "text" ? p.text : "")).join("") ?? "";
          return { body: { key: siteKey, id: conversationId, visitorId: vid.current, message } };
        },
      }),
    [siteKey, conversationId]
  );

  const { messages, sendMessage, status, error } = useChat({ id: conversationId, transport });
  const busy = status === "submitted" || status === "streaming";

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, status]);

  useEffect(() => {
    if (!embed) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeWidget();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [embed]);

  const send = (text: string) => {
    const t = text.trim();
    if (!t || busy || t.length > MAX_CHARS) return;
    sendMessage({ text: t });
    setInput("");
  };

  // Questions asked from buttons on the host page (see "desk:ask" in widget.js).
  // Only the page that frames us can send them, and frame-ancestors limits who that is.
  const sendRef = useRef(send);
  useEffect(() => {
    sendRef.current = send;
  });
  useEffect(() => {
    if (!embed || window.parent === window) return;
    const onAsk = (e: MessageEvent) => {
      if (e.source !== window.parent) return;
      const data = e.data as { type?: string; text?: unknown } | null;
      if (data?.type === "desk:ask" && typeof data.text === "string") sendRef.current(data.text);
    };
    window.addEventListener("message", onAsk);
    window.parent.postMessage({ type: "desk:ready" }, "*");
    return () => window.removeEventListener("message", onAsk);
  }, [embed]);

  const errorText = friendlyError(error);
  const greetingBubble = (
    <div className={`max-w-[90%] rounded-2xl rounded-bl-md px-4 py-3 text-[15px] ${k.bot} ${avatar ? "min-w-0 flex-1" : ""}`}>
      {theme?.greeting ?? (
        <>
          Hi, I&apos;m {assistantName}. I&apos;m an AI, so I can only answer from this website&apos;s content, and I&apos;ll
          link to where I found each answer.
        </>
      )}
    </div>
  );

  return (
    <div
      style={theme ? themeVars(theme) : undefined}
      className={embed ? `flex h-dvh flex-col ${k.root}` : `mt-6 flex flex-1 flex-col ${theme ? `${k.root} rounded-2xl p-4` : ""}`}
    >
      {embed && (
        <header className={`flex items-center justify-between border-b px-4 py-3 ${k.line}`}>
          <div className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {avatar && <img src={avatar} alt="" className="h-9 w-9 rounded-full" />}
            <div>
              <p className={`text-sm font-semibold ${k.title} ${theme ? "text-[17px] font-normal" : ""}`}>{theme ? assistantName : title ?? assistantName}</p>
              <p className={`text-[11px] ${k.subtitle}`}>{theme?.subtitle ?? "AI assistant · answers from this website"}</p>
            </div>
          </div>
          <button type="button" onClick={closeWidget} aria-label="Close chat" className={`rounded-full p-2 ${k.close}`}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </header>
      )}

      <div className={embed ? "flex-1 space-y-3 overflow-y-auto px-4 py-4" : "flex-1 space-y-3"} aria-live="polite">
        {avatar ? <WithAvatar avatar={avatar}>{greetingBubble}</WithAvatar> : greetingBubble}
        {messages.length === 0 && starters.length > 0 && (
          <div className={`flex flex-wrap gap-2 ${avatar ? "pl-9" : ""}`}>
            {starters.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => send(s)}
                className={`rounded-full border px-3 py-1.5 text-sm ${k.starter}`}
              >
                {s}
              </button>
            ))}
          </div>
        )}
        {messages.map((m) => (
          <Message key={m.id} message={m} k={k} avatar={avatar} />
        ))}
        {status === "submitted" && (
          <div role="status" className={`inline-flex items-center gap-1 rounded-2xl rounded-bl-md px-4 py-3.5 ${k.bot} ${avatar ? "ml-9" : ""}`}>
            <span className="sr-only">Thinking…</span>
            {[0, 1, 2].map((i) => (
              <span key={i} aria-hidden="true" className={`typing-dot h-1.5 w-1.5 rounded-full ${k.dot}`} />
            ))}
          </div>
        )}
        {errorText && <p className={`text-sm ${k.error}`}>{errorText}</p>}
        <div ref={endRef} />
      </div>

      <form
        className={
          embed
            ? `flex gap-2 border-t p-3 ${k.line}`
            : `sticky bottom-4 mt-6 flex gap-2 rounded-2xl border p-2 backdrop-blur ${k.pageForm}`
        }
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={MAX_CHARS}
          placeholder={theme ? `Ask ${assistantName} anything…` : "Ask a question…"}
          aria-label="Your message"
          className={`flex-1 bg-transparent px-3 text-[15px] focus:outline-none ${k.input}`}
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          className={`rounded-xl px-4 py-2 text-sm font-medium disabled:opacity-40 ${k.send}`}
        >
          Send
        </button>
      </form>
      {embed && !theme?.hidePoweredBy && (
        <p className={`pb-2 text-center text-[11px] ${k.subtitle}`}>
          <a
            href="https://www.codelifewithharsh.com/?utm_source=desk-widget&utm_medium=powered-by"
            target="_blank"
            rel="noopener"
            className="underline-offset-2 hover:underline"
          >
            Built by Harsh
          </a>
        </p>
      )}
    </div>
  );
}
