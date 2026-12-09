"use client";

import { useState } from "react";

export default function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  return (
    <button
      type="button"
      className="wd-textlink"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setState("copied");
          setTimeout(() => setState("idle"), 2000);
        } catch {
          // Browsers block the clipboard on plain http (phone testing on Wi-Fi).
          setState("failed");
          window.prompt("Copy this link:", text);
        }
      }}
    >
      <span aria-live="polite">{state === "copied" ? "Copied" : label}</span>
    </button>
  );
}
