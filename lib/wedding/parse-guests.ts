// Bulk guest import: text pasted from Excel (tabs) or WhatsApp notes, or a CSV.
// Columns: Name | Phone | Side | Max guests | Group. Only the name is required.

import Papa from "papaparse";
import { MAX_PAX_LIMIT } from "./config";
import { toE164 } from "./phone";
import type { Side } from "./types";

export type ParsedGuest = {
  /** 1-based row number, counting non-empty lines (including a header). */
  row: number;
  name: string;
  /** E.164 when valid; otherwise null. */
  phone: string | null;
  /** What was typed, for the preview table. */
  phoneInput: string;
  side: Side;
  maxPax: number;
  group: string | null;
  errors: string[];
};

const HEADER_NAMES = new Set(["name", "names", "guest", "guests", "guest name", "family", "family name", "naam"]);

function parseSide(value: string): Side {
  const v = value.toLowerCase().replace(/[^a-z]/g, "");
  if (["b", "bride", "brideside", "ladkiwale"].includes(v)) return "bride";
  if (["g", "groom", "groomside", "ladkewale"].includes(v)) return "groom";
  return "both";
}

export function parseGuests(
  text: string,
  options: { defaultCountry: string; existingPhones?: Iterable<string> }
): ParsedGuest[] {
  const input = text.replace(/^\uFEFF/, "");
  const delimiter = input.includes("\t") ? "\t" : input.includes("|") ? "|" : ",";
  const { data } = Papa.parse<string[]>(input, { delimiter, skipEmptyLines: "greedy" });

  const existing = new Set(options.existingPhones ?? []);
  const seen = new Set<string>();

  return data.flatMap((cells, index) => {
    const [name = "", phoneInput = "", side = "", max = "", group = ""] = cells.map((c) => c.trim());
    if (index === 0 && HEADER_NAMES.has(name.toLowerCase())) return [];

    const errors: string[] = [];
    if (!name) errors.push("Name is missing");
    if (name.length > 120) errors.push("Name is too long");

    const phone = phoneInput ? toE164(phoneInput, options.defaultCountry) : null;
    if (phoneInput && !phone) errors.push("Phone number isn't valid");
    if (phone && existing.has(phone)) errors.push("Phone is already on the guest list");
    else if (phone && seen.has(phone)) errors.push("Phone is repeated in this list");
    if (phone) seen.add(phone);

    const maxPax = max ? Number(max) : 1;
    const maxOk = Number.isInteger(maxPax) && maxPax >= 1 && maxPax <= MAX_PAX_LIMIT;
    if (!maxOk) errors.push(`Max guests must be between 1 and ${MAX_PAX_LIMIT}`);

    return [
      {
        row: index + 1,
        name,
        phone,
        phoneInput,
        side: parseSide(side),
        maxPax: maxOk ? maxPax : 1,
        group: group.slice(0, 80) || null,
        errors,
      },
    ];
  });
}
