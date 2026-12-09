"use server";

import { redirect } from "next/navigation";
import { clearAdminCookie, isAdminPassword, setAdminCookie } from "../admin-auth";

// Slows guessing. Per server instance, so a strong password still matters.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_FAILURES = 8;
let failures: number[] = [];

export async function signIn(_prev: string | null, form: FormData): Promise<string | null> {
  const now = Date.now();
  failures = failures.filter((t) => now - t < WINDOW_MS);
  if (failures.length >= MAX_FAILURES) return "Too many attempts. Please wait 10 minutes.";

  const password = form.get("password");
  if (typeof password !== "string" || !isAdminPassword(password)) {
    failures.push(now);
    await new Promise((resolve) => setTimeout(resolve, 700));
    return "That password isn't right.";
  }
  try {
    await setAdminCookie();
  } catch (err) {
    console.error("Wedding admin sign-in failed:", err);
    return "Sign-in isn't set up: WEDDING_SESSION_SECRET is missing or too short.";
  }
  failures = [];
  redirect("/weddings/admin");
}

export async function signOut(): Promise<void> {
  await clearAdminCookie();
  redirect("/weddings/admin/login");
}
