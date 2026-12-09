import { isSupportedCountry, parsePhoneNumberFromString } from "libphonenumber-js";
import { WEDDING_PRODUCT } from "./config";

/** Parses a typed number to E.164 ("+919876543210"), or null if it isn't valid. */
export function toE164(input: string, defaultCountry: string = WEDDING_PRODUCT.defaultCountry): string | null {
  const country = isSupportedCountry(defaultCountry) ? defaultCountry : WEDDING_PRODUCT.defaultCountry;
  const parsed = parsePhoneNumberFromString(input.trim(), country);
  return parsed?.isValid() ? parsed.number : null;
}

/** "+919876543210" → "+91 98765 43210" */
export function formatPhone(e164: string): string {
  return parsePhoneNumberFromString(e164)?.formatInternational() ?? e164;
}
