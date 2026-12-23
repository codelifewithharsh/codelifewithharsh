"use client";

import { ArrowOut } from "@/components/icons";

declare global {
  interface Window {
    __deskAsk?: string;
  }
}

/** Opens the chat bubble with a question already asked (see public/desk/widget.js). */
export default function AskButtons({ questions }: { questions: string[] }) {
  const ask = (question: string) => {
    // The widget script loads lazily; if it isn't here yet it picks this up on start.
    window.__deskAsk = question;
    window.dispatchEvent(new Event("desk:ask"));
  };
  return (
    <ul className="flex flex-col gap-2.5">
      {questions.map((q) => (
        <li key={q}>
          <button
            type="button"
            onClick={() => ask(q)}
            className="flex min-h-[52px] w-full items-center justify-between gap-4 rounded-[10px] bg-white px-4 py-3 text-left text-[17px] font-semibold text-ink transition-colors hover:bg-periwinkle"
          >
            {q}
            <ArrowOut className="h-4 w-4 shrink-0" />
          </button>
        </li>
      ))}
    </ul>
  );
}
