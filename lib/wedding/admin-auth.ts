import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "wd_admin";
const MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

/** Hashing first gives equal lengths, so the comparison leaks nothing. */
function safeEqual(a: string, b: string): boolean {
  const digest = (v: string) => createHash("sha256").update(v).digest();
  return timingSafeEqual(digest(a), digest(b));
}

/** Null (so nobody can sign in) unless a long enough secret is set. */
function sessionSecret(): string | null {
  const secret = process.env.WEDDING_SESSION_SECRET;
  return secret && secret.length >= 32 ? secret : null;
}

function sign(expiry: string, secret: string): string {
  return createHmac("sha256", secret).update(expiry).digest("hex");
}

export function isAdminPassword(input: string): boolean {
  const expected = process.env.WEDDING_ADMIN_PASSWORD;
  return Boolean(expected) && safeEqual(input, expected!);
}

export function createSessionValue(now: number = Date.now()): string {
  const secret = sessionSecret();
  if (!secret) throw new Error("WEDDING_SESSION_SECRET must be at least 32 characters");
  const expiry = String(now + MAX_AGE_SECONDS * 1000);
  return `${expiry}.${sign(expiry, secret)}`;
}

export function isValidSession(value: string | undefined, now: number = Date.now()): boolean {
  const secret = sessionSecret();
  const match = value?.match(/^(\d{1,16})\.([0-9a-f]{64})$/);
  if (!secret || !match) return false;
  return safeEqual(match[2], sign(match[1], secret)) && Number(match[1]) > now;
}

export async function isAdmin(): Promise<boolean> {
  return isValidSession((await cookies()).get(COOKIE)?.value);
}

/** First line of every admin page. Actions use adminAction() instead. */
export async function requireAdminPage(): Promise<void> {
  if (!(await isAdmin())) redirect("/weddings/admin/login");
}

/** Path "/" because the cookie also unlocks draft previews on /invite. */
export async function setAdminCookie(): Promise<void> {
  (await cookies()).set(COOKIE, createSessionValue(), {
    httpOnly: true,
    // Plain http on the local network (phone testing) can't store secure cookies.
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function clearAdminCookie(): Promise<void> {
  (await cookies()).delete(COOKIE);
}
