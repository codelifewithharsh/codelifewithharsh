"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { ActionResult } from "@/lib/wedding/admin-action";

/** Runs an admin action, then reloads the page's data. One error or "Saved" at a time. */
export function useAction() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  function run<T>(action: () => Promise<ActionResult<T>>, onDone?: (data: T) => void) {
    setError(null);
    setSaved(false);
    startTransition(async () => {
      try {
        const result = await action();
        if (!result.ok) return setError(result.error);
        setSaved(true);
        onDone?.(result.data);
        router.refresh();
      } catch {
        setError("Couldn't reach the server. Please check your connection and try again.");
      }
    });
  }

  return { run, pending, error, saved, clearSaved: () => setSaved(false) };
}
