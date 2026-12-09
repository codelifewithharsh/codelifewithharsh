import "server-only";
import { randomBytes } from "node:crypto";

// Base58: no 0/O/I/l, so a token can be read aloud or retyped.
const ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
// Bytes at or above this would make the first characters more likely (modulo bias).
const LIMIT = 256 - (256 % ALPHABET.length);

function randomToken(length: number): string {
  let out = "";
  while (out.length < length) {
    for (const byte of randomBytes(length * 2)) {
      if (byte < LIMIT && out.length < length) out += ALPHABET[byte % ALPHABET.length];
    }
  }
  return out;
}

export const newInviteToken = () => randomToken(10);
export const newHostToken = () => randomToken(32);

/** Cheap shape check before a database lookup. Hyphens allow the demo tokens. */
export function isTokenShaped(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9-]{4,64}$/.test(value);
}
