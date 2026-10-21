"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";

type Props = {
  siteKey: string;
  assistantName: string;
  starters: string[];
  /** "page" = full-page test chat; "embed" = inside the widget iframe. */
  variant?: "page" | "embed";
  /** Embed only: header title. */
  title?: string;
};

const MAX_CHARS = 1000;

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
function TextWithCitations({ text, sources }: { text: string; sources: Map<string, { url: string; title?: string }> }) {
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
            className="mx-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--color-sky-blue)]/15 px-1 align-text-top text-[11px] font-medium text-[var(--color-sky-blue)] hover:bg-[var(--color-sky-blue)]/25"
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

function Message({ message }: { message: UIMessage }) {
  const sources = useMemo(() => {
    const map = new Map<string, { url: string; title?: string }>();
    for (const p of message.parts) if (p.type === "source-url") map.set(p.sourceId, { url: p.url, title: p.title });
    return map;
  }, [message.parts]);
  const text = message.parts.map((p) => (p.type === "text" ? p.text : "")).join("");
  const cited = [...sources.entries()].filter(([n]) => text.includes(`[${n}]`));
  const statuses = message.parts
    .filter((p) => p.type.startsWith("tool-"))
    .map((p) => toolStatus(p as ToolPart))
    .filter((s): s is string => Boolean(s));

  if (message.role === "user") {
    return (
      <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-[var(--color-focus-blue)] px-4 py-2.5 text-[15px] text-white">
        {text}
      </div>
    );
  }
  return (
    <div className="max-w-[90%] rounded-2xl rounded-bl-md bg-[var(--color-dark-tile)] px-4 py-3 text-[15px] leading-relaxed text-white/90">
      {statuses.map((s) => (
        <p key={s} className="mb-2 text-xs font-medium text-emerald-400">
          {s}
        </p>
      ))}
      <p className="whitespace-pre-wrap">
        <TextWithCitations text={text} sources={sources} />
      </p>
      {cited.length > 0 && (
        <ol className="mt-3 space-y-1 border-t border-white/10 pt-2 text-xs text-white/50">
          {cited.map(([n, s]) => (
            <li key={n}>
              <span className="mr-1 text-[var(--color-sky-blue)]">[{n}]</span>
              <a href={s.url} target="_blank" rel="noreferrer" className="underline-offset-2 hover:underline">
                {s.title ?? s.url}
              </a>
            </li>
          ))}
        </ol>
      )}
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

export default function ChatPanel({ siteKey, assistantName, starters, variant = "page", title }: Props) {
  const embed = variant === "embed";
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

  const errorText = friendlyError(error);

  return (
    <div className={embed ? "flex h-dvh flex-col bg-[var(--color-near-black)]" : "mt-6 flex flex-1 flex-col"}>
      {embed && (
        <header className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div>
            <p className="text-sm font-semibold text-white">{title ?? assistantName}</p>
            <p className="text-[11px] text-white/45">AI assistant · answers from this website</p>
          </div>
          <button
            type="button"
            onClick={closeWidget}
            aria-label="Close chat"
            className="rounded-full p-2 text-white/60 hover:bg-white/10 hover:text-white"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </header>
      )}

      <div className={embed ? "flex-1 space-y-3 overflow-y-auto px-4 py-4" : "flex-1 space-y-3"} aria-live="polite">
        <div className="max-w-[90%] rounded-2xl rounded-bl-md bg-[var(--color-dark-tile)] px-4 py-3 text-[15px] text-white/90">
          Hi, I&apos;m {assistantName}. I&apos;m an AI, so I can only answer from this website&apos;s content, and I&apos;ll
          link to where I found each answer.
        </div>
        {messages.length === 0 && starters.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {starters.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => send(s)}
                className="rounded-full border border-white/15 px-3 py-1.5 text-sm text-white/80 hover:border-[var(--color-sky-blue)] hover:text-white"
              >
                {s}
              </button>
            ))}
          </div>
        )}
        {messages.map((m) => (
          <Message key={m.id} message={m} />
        ))}
        {status === "submitted" && (
          <div role="status" className="inline-flex items-center gap-1 rounded-2xl rounded-bl-md bg-[var(--color-dark-tile)] px-4 py-3.5">
            <span className="sr-only">Thinking…</span>
            {[0, 1, 2].map((i) => (
              <span key={i} aria-hidden="true" className="typing-dot h-1.5 w-1.5 rounded-full bg-white/70" />
            ))}
          </div>
        )}
        {errorText && <p className="text-sm text-red-400">{errorText}</p>}
        <div ref={endRef} />
      </div>

      <form
        className={
          embed
            ? "flex gap-2 border-t border-white/10 p-3"
            : "sticky bottom-4 mt-6 flex gap-2 rounded-2xl border border-white/10 bg-[var(--color-near-black)]/95 p-2 backdrop-blur"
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
          placeholder="Ask a question…"
          aria-label="Your message"
          className="flex-1 bg-transparent px-3 text-[15px] text-white placeholder:text-white/30 focus:outline-none"
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          className="rounded-xl bg-[var(--color-focus-blue)] px-4 py-2 text-sm font-medium text-white disabled:opacity-40"
        >
          Send
        </button>
      </form>
    </div>
  );
}
