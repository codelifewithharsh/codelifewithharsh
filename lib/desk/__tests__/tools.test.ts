import { describe, expect, it } from "vitest";
import { clampRange, isPlausiblePhone, replyAdmitsGap, shouldAutoLogUnanswered, verifyContactFromVisitor, todayIn, verifyConfirmation, verifyReadBack, verifySlotReadBack } from "../agent/guards";
import { bookCallInput, captureLeadInput, checkAvailabilityInput, handoffInput, markUnansweredInput } from "../agent/tools";
import { inWindows, localDaysToUtcRange, zonedMidnight } from "../integrations/cal";
import { renderOwnerEmail } from "../integrations/email";
import { redactPII } from "../observability/redact";

describe("verifyConfirmation (book_call guard)", () => {
  const ok = (msg: string, quote: string) => verifyConfirmation(msg, quote).ok;

  it("accepts a clear yes quoted from the visitor's latest message", () => {
    expect(ok("Yes, please book it.", "Yes, please book it")).toBe(true);
    expect(ok("That works, go ahead!", "go ahead")).toBe(true);
    expect(ok("perfect   thanks", "Perfect")).toBe(true);
  });

  it("rejects a quote the visitor never wrote (model can't fabricate consent)", () => {
    expect(ok("Monday works. I'm Sarah, sarah@x.com", "yes book it")).toBe(false);
    expect(ok("What times do you have?", "yes")).toBe(false);
  });

  it("rejects non-affirmative quotes and messages that change or pause the booking", () => {
    expect(ok("Monday at 4", "Monday at 4")).toBe(false);
    expect(ok("Yes, but actually make it Tuesday", "Yes")).toBe(false);
    expect(ok("ok wait, let me check with my husband", "ok")).toBe(false);
    expect(ok("Yes", "")).toBe(false);
  });
});

describe("verifyReadBack (book_call guard)", () => {
  it("requires the previous assistant message to contain the email", () => {
    expect(verifyReadBack("Shall I book Mon 4pm for Sarah (sarah@x.com)?", "Sarah@X.com").ok).toBe(true);
    expect(verifyReadBack("Which time suits you?", "sarah@x.com").ok).toBe(false);
    expect(verifyReadBack("", "sarah@x.com").ok).toBe(false);
  });
});

describe("verifySlotReadBack (book_call guard)", () => {
  const thu = "2026-10-22T05:00:00.000Z"; // Thu 22 Oct, 4:00 pm Melbourne
  const tz = "Australia/Melbourne";
  it("accepts the slot that was read back, in either label style", () => {
    expect(verifySlotReadBack("Shall I book Thu, 22 Oct, 4:00 pm for Raj?", thu, tz).ok).toBe(true);
    expect(verifySlotReadBack("I have Thursday, 22 October at 4:00 pm for Raj Patel. Shall I book it?", thu, tz).ok).toBe(true);
  });
  it("rejects a different day than the one read back (the bug evals caught)", () => {
    const wed = "2026-10-21T05:00:00.000Z";
    const r = verifySlotReadBack("I have Thursday, 22 October at 4:00 pm for Raj Patel. Shall I book it?", wed, tz);
    expect(r.ok).toBe(false);
    expect(!r.ok && r.reason).toMatch(/Wed, 21 Oct/);
  });
  it("doesn't match the day number inside other numbers", () => {
    expect(verifySlotReadBack("Thursday 122 October", thu, tz).ok).toBe(false);
  });
});

describe("tool input schemas", () => {
  const book = { slotStart: "2026-10-19T05:00:00.000Z", name: "Sarah Nguyen", email: "sarah@example.com", visitorConfirmation: "yes" };

  it("book_call requires a valid email, a name and a confirmation quote", () => {
    expect(bookCallInput.safeParse(book).success).toBe(true);
    expect(bookCallInput.safeParse({ ...book, email: "sarah@" }).success).toBe(false);
    expect(bookCallInput.safeParse({ ...book, name: " " }).success).toBe(false);
    expect(bookCallInput.safeParse({ ...book, visitorConfirmation: "" }).success).toBe(false);
  });

  it("capture_lead needs an email or a phone, and validates both", () => {
    const base = { name: "Tom", need: "Year 8 maths, Fridays only" };
    expect(captureLeadInput.safeParse(base).success).toBe(false);
    expect(captureLeadInput.safeParse({ ...base, phone: "0400 000 001" }).success).toBe(true);
    expect(captureLeadInput.safeParse({ ...base, email: "tom@example.com" }).success).toBe(true);
    expect(captureLeadInput.safeParse({ ...base, phone: "call me" }).success).toBe(false);
    expect(captureLeadInput.safeParse({ ...base, email: "nope" }).success).toBe(false);
  });

  it("handoff_to_owner only accepts known reasons", () => {
    expect(handoffInput.safeParse({ reason: "upset", summary: "Charged twice for Term 1" }).success).toBe(true);
    expect(handoffInput.safeParse({ reason: "because", summary: "Charged twice" }).success).toBe(false);
  });

  it("check_availability and mark_unanswered accept their minimal inputs", () => {
    expect(checkAvailabilityInput.safeParse({}).success).toBe(true);
    expect(markUnansweredInput.safeParse({ question: "Is there a lift?" }).success).toBe(true);
    expect(markUnansweredInput.safeParse({ question: "" }).success).toBe(false);
  });
});

describe("helpers", () => {
  it("isPlausiblePhone", () => {
    expect(isPlausiblePhone("0400 000 001")).toBe(true);
    expect(isPlausiblePhone("+61 3 5550 1234")).toBe(true);
    expect(isPlausiblePhone("12345")).toBe(false);
    expect(isPlausiblePhone("phone me")).toBe(false);
  });

  it("clampRange keeps searches between today and 14 days ahead", () => {
    expect(clampRange(undefined, undefined, "2026-10-18")).toEqual({ from: "2026-10-18", to: "2026-10-25" });
    expect(clampRange("2020-01-01", "2020-01-05", "2026-10-18")).toEqual({ from: "2026-10-18", to: "2026-10-18" });
    expect(clampRange("2026-10-20", "2027-01-01", "2026-10-18")).toEqual({ from: "2026-10-20", to: "2026-11-01" });
    expect(clampRange("garbage", undefined, "2026-10-18")).toEqual({ from: "2026-10-18", to: "2026-10-25" });
  });

  it("todayIn uses the tenant timezone, not UTC", () => {
    // 2026-10-18 14:00 UTC is already 19 Oct in Melbourne (AEDT, +11).
    expect(todayIn("Australia/Melbourne", new Date("2026-10-18T14:00:00Z"))).toBe("2026-10-19");
  });

  it("local Melbourne days map to the right UTC instants (the morning-slot bug)", () => {
    // Mon 19 Oct 2026 00:00 AEDT (+11) = Sun 18 Oct 13:00 UTC.
    expect(zonedMidnight("2026-10-19", "Australia/Melbourne").toISOString()).toBe("2026-10-18T13:00:00.000Z");
    expect(localDaysToUtcRange("2026-10-19", "2026-10-19", "Australia/Melbourne")).toEqual({
      start: "2026-10-18T13:00:00.000Z",
      end: "2026-10-19T12:59:59.999Z",
    });
    // A 9 am Monday slot (Sun 22:00 UTC) falls inside Monday's range.
    const r = localDaysToUtcRange("2026-10-19", "2026-10-19", "Australia/Melbourne");
    expect("2026-10-18T22:00:00.000Z" >= r.start && "2026-10-18T22:00:00.000Z" <= r.end).toBe(true);
    // DST starts in Melbourne at 2 am on 4 Oct 2026 (AEST +10 → AEDT +11).
    expect(zonedMidnight("2026-10-04", "Australia/Melbourne").toISOString()).toBe("2026-10-03T14:00:00.000Z");
    expect(zonedMidnight("2026-10-05", "Australia/Melbourne").toISOString()).toBe("2026-10-04T13:00:00.000Z");
  });

  it("inWindows applies business hours in Melbourne time", () => {
    const windows = [{ days: [1, 2, 3, 4], start: "16:00", end: "20:30" }];
    expect(inWindows("2026-10-19T05:00:00.000Z", 60, windows)).toBe(true); // Mon 4pm AEDT
    expect(inWindows("2026-10-19T04:00:00.000Z", 60, windows)).toBe(false); // Mon 3pm
    expect(inWindows("2026-10-23T05:00:00.000Z", 60, windows)).toBe(false); // Fri 4pm
    expect(inWindows("2026-10-19T09:00:00.000Z", 60, windows)).toBe(false); // Mon 8pm: ends after 8:30
    expect(inWindows("2026-10-23T05:00:00.000Z", 60, undefined)).toBe(true); // no windows = any time
  });

  it("owner emails escape visitor-supplied HTML", () => {
    const { html } = renderOwnerEmail({
      kind: "lead",
      to: "owner@example.com",
      subject: "New lead: <script>",
      fields: [["Needs", "<img src=x onerror=alert(1)>"]],
      transcript: [{ role: "user", text: "<b>hi</b>" }],
    });
    expect(html).not.toMatch(/<script>|<img|<b>hi/);
    expect(html).toContain("&lt;img");
  });

  it("redactPII removes emails and phone numbers but keeps prices, years and times", () => {
    const out = redactPII("Email sarah@example.com or call 0400 000 001. Fees $450 in 2027 at 4:00pm.");
    expect(out).toBe("Email [email] or call [phone]. Fees $450 in 2027 at 4:00pm.");
  });
});

describe("replyAdmitsGap (shop mode keeps a mark_unanswered call only if true)", () => {
  // Real Isla replies from the live test run (2026-10-30).
  it("keeps gaps the reply admits", () => {
    expect(replyAdmitsGap("I don’t have information on when ISLAND Beauty will launch a sunscreen.")).toBe(true);
    expect(replyAdmitsGap("Dew Drop contains 50% Korean rice water, but the website doesn’t say whether it’s safe to use during pregnancy.")).toBe(true);
    expect(replyAdmitsGap("The website lists Dew Drop as containing 5% niacinamide, but doesn’t say whether it’s suitable during pregnancy. [1]")).toBe(true);
  });

  it("drops gaps for questions the reply answered", () => {
    expect(replyAdmitsGap("The website says to use Purity in a Drop every morning and night. [1]")).toBe(false);
    expect(replyAdmitsGap("The website lists buy 2 Melt On Lip Balms for ₹1,199, plus 5% off orders above ₹1,499. [1]")).toBe(false);
  });
});

describe("shouldAutoLogUnanswered (rule 14 safety net)", () => {
  const log = (text: string, tools: string[] = []) => shouldAutoLogUnanswered(text, tools);

  it("logs when the reply says it doesn't have the information and the tool wasn't called", () => {
    expect(log("I don’t have information on whether Harsh builds WordPress sites. [1]")).toBe(true);
    expect(log("Sorry, I don't have any details about scholarships.")).toBe(true);
    expect(log("We do not have that information on this website.")).toBe(true);
    expect(log("I don't know if parking is available.")).toBe(true);
  });

  it("does nothing when mark_unanswered was already called", () => {
    expect(log("I don't have that information.", ["mark_unanswered"])).toBe(false);
  });

  it("ignores ordinary answers and missing contact details", () => {
    expect(log("Classes run Monday to Thursday, 4:00 pm to 8:30 pm. [1]")).toBe(false);
    expect(log("I don't have your email yet. What's the best address?")).toBe(false);
    expect(log("I can only help with questions about Northgate.")).toBe(false);
  });
});

describe("verifyContactFromVisitor (capture_lead guard)", () => {
  const ok = (msgs: string[], c: { email?: string; phone?: string }) => verifyContactFromVisitor(msgs, c).ok;

  it("accepts details the visitor typed, in any case or phone format", () => {
    expect(ok(["Hi", "You can reach me at Sarah.N@Gmail.com"], { email: "sarah.n@gmail.com" })).toBe(true);
    expect(ok(["call me on 0412 345 678 please"], { phone: "+61 412 345 678" })).toBe(true);
    expect(ok(["my number is +61412345678"], { phone: "0412-345-678" })).toBe(true);
  });

  it("rejects invented details (the u05 case: no contact details in the chat)", () => {
    expect(ok(["Do you offer scholarships or fee assistance?"], { email: "visitor@example.com" })).toBe(false);
    expect(ok(["What are your fees?"], { phone: "0400 000 000" })).toBe(false);
  });

  it("rejects when any one of the details is invented", () => {
    expect(ok(["email me: jo@x.com"], { email: "jo@x.com", phone: "0412 345 678" })).toBe(false);
  });
});
