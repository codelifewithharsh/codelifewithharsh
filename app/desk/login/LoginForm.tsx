"use client";

import { createBrowserClient } from "@supabase/ssr";
import { useState } from "react";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    const supabase = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        // No self sign-up: owners are invited with `npm run desk:grant-owner`.
        shouldCreateUser: false,
        emailRedirectTo: `${window.location.origin}/desk/auth/callback`,
      },
    });
    // Same message for owners and non-owners, so the form doesn't reveal who is
    // an owner. Only a rate limit (429) asks them to wait.
    setState(error?.status === 429 ? "error" : "sent");
  }

  if (state === "sent") {
    return <p className="mt-6 rounded-xl bg-white/5 p-4 text-sm text-white/80">If that email belongs to an owner, a sign-in link is on its way.</p>;
  }

  return (
    <form onSubmit={submit} className="mt-6 flex flex-col gap-3">
      <label className="text-sm text-white/70" htmlFor="email">
        Email
      </label>
      <input
        id="email"
        type="email"
        required
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="rounded-xl border border-white/15 bg-transparent px-4 py-2.5 text-white placeholder:text-white/30 focus:border-[var(--color-sky-blue)] focus:outline-none"
        placeholder="you@business.com"
      />
      <button
        type="submit"
        disabled={state === "sending"}
        className="rounded-xl bg-[var(--color-focus-blue)] px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
      >
        {state === "sending" ? "Sending…" : "Email me a sign-in link"}
      </button>
      {state === "error" && <p className="text-sm text-red-400">Couldn&apos;t send the link. Please try again in a minute.</p>}
    </form>
  );
}
