import { describe, expect, it } from "vitest";
import { toCsv } from "../csv";
import { parseGuests } from "../parse-guests";
import { formatPhone, toE164 } from "../phone";
import { eventHeadcount, guestStatus, validPax } from "../status";

describe("phone", () => {
  it.each([
    ["9876543210", "IN", "+919876543210"],
    ["098765 43210", "IN", "+919876543210"],
    ["919876543210", "IN", "+919876543210"],
    ["+91 98765-43210", "AU", "+919876543210"],
    ["0491 570 006", "AU", "+61491570006"],
    ["+61 491 570 006", "IN", "+61491570006"],
  ])("%s (%s) → %s", (input, country, expected) => {
    expect(toE164(input, country)).toBe(expected);
  });

  it("rejects bad numbers and falls back to India for an unknown country", () => {
    expect(toE164("12345", "IN")).toBeNull();
    expect(toE164("call papa", "IN")).toBeNull();
    expect(toE164("9876543210", "??")).toBe("+919876543210");
  });

  it("formats for display", () => {
    expect(formatPhone("+919876543210")).toBe("+91 98765 43210");
  });
});

describe("parseGuests", () => {
  const parse = (text: string, existingPhones: string[] = []) =>
    parseGuests(text, { defaultCountry: "IN", existingPhones });

  it("reads an Excel paste with a header and non-Latin names", () => {
    const rows = parse("Name\tPhone\tSide\tMax guests\tGroup\nशर्मा जी\t9876543210\tladkiwale\t4\tPapa's office\nਸਿੰਘ ਪਰਿਵਾਰ\t\tG\t2\t");
    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({ row: 2, name: "शर्मा जी", phone: "+919876543210", side: "bride", maxPax: 4, group: "Papa's office", errors: [] });
    expect(rows[1]).toMatchObject({ name: "ਸਿੰਘ ਪਰਿਵਾਰ", phone: null, side: "groom", maxPax: 2, group: null, errors: [] });
  });

  it("reads quoted CSV, pipes and plain name lists", () => {
    expect(parse('"Gupta, Anil & Family",9876543210,b,3')[0]).toMatchObject({ name: "Gupta, Anil & Family", maxPax: 3, side: "bride" });
    expect(parse("Verma Ji | 9876543210 | groom | 5 | Delhi")[0]).toMatchObject({ name: "Verma Ji", maxPax: 5, group: "Delhi" });
    expect(parse("Sharma Ji\n\nVerma Ji\n").map((r) => [r.name, r.maxPax, r.side])).toEqual([
      ["Sharma Ji", 1, "both"],
      ["Verma Ji", 1, "both"],
    ]);
  });

  it("flags bad rows", () => {
    const rows = parse("A,123\n,9876543210\nC,9876543210\nD,9123456789\nE,,,99", ["+919123456789"]);
    expect(rows.map((r) => r.errors)).toEqual([
      ["Phone number isn't valid"],
      ["Name is missing"],
      ["Phone is repeated in this list"],
      ["Phone is already on the guest list"],
      ["Max guests must be between 1 and 50"],
    ]);
  });
});

describe("status", () => {
  it("uses the furthest step reached", () => {
    const base = { sent_at: null, first_opened_at: null, responded_at: null };
    expect(guestStatus(base)).toBe("not_sent");
    expect(guestStatus({ ...base, sent_at: "x" })).toBe("sent");
    expect(guestStatus({ ...base, first_opened_at: "x" })).toBe("opened");
    expect(guestStatus({ ...base, sent_at: "x", responded_at: "x" })).toBe("replied");
  });

  it("adds up a headcount", () => {
    const guests = [
      { id: "a", max_pax: 4 },
      { id: "b", max_pax: 2 },
      { id: "c", max_pax: 6 },
      { id: "d", max_pax: 5 },
    ];
    const row = (guest_id: string, event_id: string, rsvp: "yes" | "no" | "pending", pax: number) => ({ guest_id, event_id, rsvp, pax });
    expect(
      eventHeadcount("sangeet", guests, [
        row("a", "sangeet", "yes", 3),
        row("b", "sangeet", "no", 0),
        row("c", "sangeet", "pending", 0),
        row("d", "wedding", "yes", 5),
      ])
    ).toEqual({ invitedFamilies: 3, yesFamilies: 1, yesPeople: 3, noFamilies: 1, pendingFamilies: 1, maxPossible: 12 });
  });

  it("bounds the number of people", () => {
    expect(validPax("yes", 4, 4)).toBe(4);
    expect(validPax("yes", 5, 4)).toBeNull();
    expect(validPax("yes", 0, 4)).toBeNull();
    expect(validPax("yes", 1.5, 4)).toBeNull();
    expect(validPax("no", 3, 4)).toBe(0);
  });
});

describe("csv", () => {
  it("adds a BOM, quotes, and neutralises formulas but not phones", () => {
    expect(toCsv([["शर्मा, जी", 'say "hi"', "+919876543210", "=1+1", -2, null]])).toBe(
      '\uFEFF"शर्मा, जी","say ""hi""",+919876543210,\'=1+1,-2,\r\n'
    );
  });
});
