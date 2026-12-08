import "server-only";
import { headers } from "next/headers";
import { site } from "@/content/site";
import { WEDDING_PRODUCT } from "./config";

/**
 * Origin for absolute links. Production always uses the real domain; previews
 * link to themselves; locally it follows the address in the browser, so links
 * also work on a phone on the same Wi-Fi.
 */
export async function weddingOrigin(): Promise<string> {
  if (process.env.VERCEL_ENV === "production") return site.url;
  const vercelHost = process.env.VERCEL_BRANCH_URL ?? process.env.VERCEL_URL;
  if (vercelHost) return `https://${vercelHost}`;
  const host = (await headers()).get("host");
  return host ? `http://${host}` : site.url;
}

export async function inviteUrl(token: string): Promise<string> {
  return `${await weddingOrigin()}${WEDDING_PRODUCT.invitePath}/${token}`;
}
