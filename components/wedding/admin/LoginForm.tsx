"use client";

import { useActionState } from "react";
import { signIn } from "@/lib/wedding/actions/session";
import { Field } from "./Field";

export default function LoginForm() {
  const [error, action, pending] = useActionState(signIn, null);
  return (
    <form action={action}>
      <Field label="Password">
        <input className="wd-control" type="password" name="password" autoComplete="current-password" required autoFocus />
      </Field>
      {error && <p role="alert" className="wd-problem mt-3">{error}</p>}
      <button type="submit" className="wd-btn wd-btn-primary w-full mt-5" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
