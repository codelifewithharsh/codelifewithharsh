import { afterEach, describe, expect, it, vi } from "vitest";
import { createSessionValue, isAdminPassword, isValidSession } from "../admin-auth";
import { DEFAULT_INVITE_TEMPLATE, DEFAULT_REMINDER_TEMPLATE } from "../config";
import { daysToGo, deadlineSentence, formatLongDate, formatTimeRange, guestLocalTime, isPastDeadline, utcToWallClock, wallClockToUtc } from "../dates";
import { buildIcs, googleCalendarUrl } from "../ics";
import { isTokenShaped, newHostToken, newInviteToken } from "../tokens";
import { renderTemplate, whatsAppUrl } from "../whatsapp";

const IST = "Asia/Kolkata";
const MELB = "Australia/Melbourne";
const SANGEET = "2027-02-13T13:30:00.000Z"; // 7:00 pm IST

describe("dates", () => {
  it("converts wall-clock time both ways, including daylight saving", () => {
    expect(wallClockToUtc("2027-02-13T19:00", IST)).toBe(SANGEET);
    expect(utcToWallClock(SANGEET, IST)).toBe("2027-02-13T19:00");
    expect(wallClockToUtc("2027-01-10T19:00", MELB)).toBe("2027-01-10T08:00:00.000Z");
    expect(wallClockToUtc("2027-07-10T19:00", MELB)).toBe("2027-07-10T09:00:00.000Z");
    expect(wallClockToUtc("soon", IST)).toBeNull();
    expect(wallClockToUtc("2027-02-13T19:00", "Mars/Base")).toBeNull();
  });

  it("formats in the wedding timezone", () => {
    expect(formatLongDate(SANGEET, IST)).toBe("Saturday, 13 February 2027");
    expect(formatTimeRange(SANGEET, "2027-02-13T17:30:00Z", IST)).toBe("7:00 pm – 11:00 pm IST");
    expect(formatTimeRange(SANGEET, null, MELB)).toBe("12:30 am AEDT");
  });

  it("shows the guest's time only when it differs", () => {
    expect(guestLocalTime(SANGEET, IST, "Asia/Calcutta")).toBeNull();
    expect(guestLocalTime(SANGEET, IST, MELB)).toBe("Sun 14 Feb, 12:30 am AEDT");
  });

  it("counts days in the wedding timezone and handles deadlines", () => {
    // 20:00 UTC on the 11th is already the 12th in India.
    expect(daysToGo(SANGEET, IST, new Date("2027-02-11T20:00:00Z"))).toBe(1);
    expect(deadlineSentence("2027-01-10T18:29:00Z", IST)).toBe("Kindly respond by 10 Jan.");
    expect(deadlineSentence(null, IST)).toBe("");
    expect(isPastDeadline(null)).toBe(false);
    expect(isPastDeadline(SANGEET, new Date("2027-02-14T00:00:00Z"))).toBe(true);
  });
});

describe("whatsapp", () => {
  const values = { guest: "Sharma Ji & Family", bride: "Meera", groom: "Aarav", hosted_by: "The Kapoors", link: "https://x.test/invite/abc", deadline: "" };

  it("fills every placeholder once", () => {
    const message = renderTemplate(DEFAULT_INVITE_TEMPLATE, { ...values, guest: "{link} $& Ji" });
    expect(message).toContain("Namaste {link} $& Ji 🙏");
    expect(message).toContain("The Kapoors invite you to celebrate the wedding of Meera & Aarav");
    expect(renderTemplate(DEFAULT_REMINDER_TEMPLATE, values).endsWith(values.link)).toBe(true);
  });

  it("builds links with and without a phone", () => {
    expect(whatsAppUrl("+919876543210", "A & B 🙏\nhi")).toBe("https://wa.me/919876543210?text=A%20%26%20B%20%F0%9F%99%8F%0Ahi");
    expect(whatsAppUrl(null, "hi")).toBe("https://wa.me/?text=hi");
  });
});

describe("calendar", () => {
  const entry = { uid: "e1@nimantran", title: "Sangeet, Meera & Aarav", startsAt: SANGEET, endsAt: null, location: "Haveli; Jaipur", description: "संगीत ".repeat(20) + "\nhttps://x.test" };

  it("writes a valid .ics in UTC with a 4-hour default", () => {
    const ics = buildIcs(entry, new Date("2026-12-07T00:00:00Z"));
    expect(ics).toContain("DTSTART:20270213T133000Z\r\nDTEND:20270213T173000Z\r\n");
    expect(ics).toContain("SUMMARY:Sangeet\\, Meera & Aarav");
    expect(ics).toContain("LOCATION:Haveli\\; Jaipur");
    for (const line of ics.split("\r\n")) expect(Buffer.byteLength(line)).toBeLessThanOrEqual(75);
    expect(ics.replace(/\r\n /g, "")).toContain("संगीत ".repeat(20) + "\\nhttps://x.test");
  });

  it("links to Google Calendar", () => {
    expect(new URL(googleCalendarUrl(entry)).searchParams.get("dates")).toBe("20270213T133000Z/20270213T173000Z");
  });
});

describe("tokens", () => {
  it("are base58, the right length and different each time", () => {
    expect(newInviteToken()).toMatch(/^[1-9A-HJ-NP-Za-km-z]{10}$/);
    expect(newHostToken()).toMatch(/^[1-9A-HJ-NP-Za-km-z]{32}$/);
    expect(newHostToken()).not.toBe(newHostToken());
    expect(isTokenShaped("demo")).toBe(true);
    expect(isTokenShaped("a/../b")).toBe(false);
  });
});

describe("admin session", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("accepts its own cookie until it expires, and rejects tampering", () => {
    vi.stubEnv("WEDDING_SESSION_SECRET", "s".repeat(32));
    const value = createSessionValue(1_000_000);
    expect(isValidSession(value, 1_000_001)).toBe(true);
    expect(isValidSession(value, 1_000_000 + 8 * 86_400_000)).toBe(false);
    expect(isValidSession(value.replace(/^\d+/, "9999999999999"), 1_000_001)).toBe(false);
    vi.stubEnv("WEDDING_SESSION_SECRET", "t".repeat(32));
    expect(isValidSession(value, 1_000_001)).toBe(false);
  });

  it("stays locked when env vars are missing", () => {
    vi.stubEnv("WEDDING_SESSION_SECRET", "");
    vi.stubEnv("WEDDING_ADMIN_PASSWORD", "");
    expect(isValidSession("1.".padEnd(66, "0"))).toBe(false);
    expect(isAdminPassword("")).toBe(false);
    expect(() => createSessionValue()).toThrow();
  });
});
