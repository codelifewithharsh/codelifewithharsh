import "server-only";
import { z } from "zod";
import { isAdmin } from "./admin-auth";
import { weddingDb } from "./db";
import type { Wedding } from "./types";

export type ActionResult<T = undefined> = { ok: true; data: T } | { ok: false; error: string };

/** A problem to show as written; anything else becomes a generic message. */
export class UserError extends Error {}

/** Wraps every admin action: signed-in check first, then readable errors. */
export async function adminAction<T>(run: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    if (!(await isAdmin())) return { ok: false, error: "You've been signed out. Refresh the page and sign in again." };
    return { ok: true, data: await run() };
  } catch (err) {
    if (err instanceof UserError) return { ok: false, error: err.message };
    if (err instanceof z.ZodError) return { ok: false, error: err.issues[0]?.message ?? "Please check the form." };
    console.error("Wedding admin action failed:", err);
    return { ok: false, error: "That didn't save. Please try again." };
  }
}

/** The demo is public and rebuilt from wedding/sql, so it can't be edited here. */
export async function editableWedding(id: string): Promise<Wedding> {
  const { data, error } = await weddingDb().from("wed_weddings").select("*").eq("id", z.uuid().parse(id)).maybeSingle<Wedding>();
  if (error) throw error;
  if (!data) throw new UserError("This wedding no longer exists.");
  if (data.is_demo) throw new UserError("The demo wedding can't be edited here.");
  return data;
}
