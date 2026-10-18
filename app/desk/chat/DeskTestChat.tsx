"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";

type Props = { siteKey: string; assistantName: string; starters: string[] };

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

function Message({ message }: { message: UIMessage }) {
  const sources = useMemo(() => {
    const map = new Map<string, { url: string; title?: string }>();
    for (const p of message.parts) if (p.type === "source-url") map.set(p.sourceId, { url: p.url, title: p.title });
    return map;
  }, [message.parts]);
  const text = message.parts.map((p) => (p.type === "text" ? p.text : "")).join("");
  const cited = [...sources.entries()].filter(([n]) => text.includes(`[${n}]`));

  if (message.role === "user") {
    return (
      <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-[var(--color-focus-blue)] px-4 py-2.5 text-[15px] text-white">
        {text}
      </div>
    );
  }
  return (
    <div className="max-w-[90%] rounded-2xl rounded-bl-md bg-[var(--color-dark-tile)] px-4 py-3 text-[15px] leading-relaxed text-white/90">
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

export default function DeskTestChat({ siteKey, assistantName, starters }: Props) {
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
          return { body: { key: siteKey, id: conversationId, visitorId: vid.current, messages: messages.slice(-20) } };
        },
      }),
    [siteKey, conversationId]
  );

  const { messages, sendMessage, status, error } = useChat({ id: conversationId, transport });
  const busy = status === "submitted" || status === "streaming";

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, status]);

  const send = (text: string) => {
    const t = text.trim();
    if (!t || busy || t.length > MAX_CHARS) return;
    sendMessage({ text: t });
    setInput("");
  };

  return (
    <div className="mt-6 flex flex-1 flex-col">
      <div className="flex-1 space-y-3">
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
        {status === "submitted" && <p className="text-sm text-white/40">Thinking…</p>}
        {error && <p className="text-sm text-red-400">Something went wrong. Please try again.</p>}
        <div ref={endRef} />
      </div>

      <form
        className="sticky bottom-4 mt-6 flex gap-2 rounded-2xl border border-white/10 bg-[var(--color-near-black)]/95 p-2 backdrop-blur"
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
