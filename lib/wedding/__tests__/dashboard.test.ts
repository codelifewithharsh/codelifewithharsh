import { describe, expect, it } from "vitest";
import { applyChange, changeSchema, guestListCsv, headcounts, messageFor, statusOf, type Dashboard } from "../dashboard";
import { applyActivity, cleanName, demoGuestPath, demoShiftDays, parseDemoParams, shiftIso, withVisitor, YOU } from "../demo";

const NOW = "2027-01-10T10:00:00.000Z";
const base: Dashboard = {
  bride: "Meera", groom: "Aarav", hostedBy: "The Kapoors", timezone: "Asia/Kolkata", country: "IN", deadline: null, inviteTemplate: null, reminderTemplate: null, musicUrl: "/wedding/music/mehfil.mp3", status: "live",
  events: [{ id: "s", name: "Sangeet", startsAt: "2027-04-07T13:30:00Z", isMain: false }, { id: "w", name: "Wedding", startsAt: "2027-04-08T13:00:00Z", isMain: true }],
  guests: [],
};
const gupta = { name: "Gupta Ji", phone: "+919876543210", side: "groom" as const, group: null, maxPax: 4, eventIds: ["s", "w"] };
let n = 0;
const apply = (d: Dashboard, c: Parameters<typeof applyChange>[1]) => applyChange(d, c, NOW, () => `g${++n}`);

describe("guest list changes", () => {
  const added = apply(base, { type: "add", guests: [gupta, { ...gupta, name: "Iyer", phone: null, maxPax: 2, eventIds: ["w"] }] });
  const [a, b] = added.guests;

  it("adds, sends, replies and counts people", () => {
    expect(statusOf(a)).toBe("not_sent");
    let d = apply(added, { type: "sent", id: a.id, sent: true });
    expect(statusOf(d.guests[0])).toBe("sent");
    d = apply(d, { type: "reply", id: a.id, answers: { s: { rsvp: "yes", pax: 3 }, w: { rsvp: "no", pax: 0 }, other: { rsvp: "yes", pax: 9 } } });
    expect(Object.keys(d.guests[0].answers)).toEqual(["s", "w"]);
    expect(headcounts(d).map((c) => [c.people, c.yes, c.no, c.pending, c.possible])).toEqual([[3, 1, 0, 0, 4], [0, 0, 1, 1, 6]]);
  });

  it("keeps answers when a family is edited, within the new limit", () => {
    let d = apply(added, { type: "reply", id: a.id, answers: { s: { rsvp: "yes", pax: 4 }, w: { rsvp: "yes", pax: 4 } } });
    d = apply(d, { type: "edit", id: a.id, guest: { ...gupta, maxPax: 2, eventIds: ["s"] } });
    expect(d.guests[0].answers).toEqual({ s: { rsvp: "yes", pax: 2 } });
    expect(apply(d, { type: "delete", id: b.id }).guests).toHaveLength(1);
  });

  it("rejects messages without a link, unknown music and empty invitations", () => {
    expect(changeSchema.safeParse({ type: "messages", invite: "Please come", reminder: "" }).success).toBe(false);
    expect(changeSchema.safeParse({ type: "messages", invite: "Come: {link}", reminder: "" }).success).toBe(true);
    expect(changeSchema.safeParse({ type: "music", url: "https://example.com/x.mp3" }).success).toBe(false);
    expect(changeSchema.safeParse({ type: "add", guests: [{ ...gupta, eventIds: [] }] }).success).toBe(false);
  });

  it("writes messages and the caterer's totals", () => {
    expect(messageFor(base, a, "https://x/y", "invite")).toContain("Namaste Gupta Ji");
    const csv = guestListCsv(added);
    expect(csv.startsWith("﻿Name,Side")).toBe(true);
    expect(csv).toContain("Iyer,Both".replace("Both", "Groom"));
    expect(csv).toContain("Wedding,0,0,0,2,6");
  });
});

describe("public demo", () => {
  it("cleans names down to names", () => {
    expect(cleanName("शर्मा जी & Family")).toBe("शर्मा जी & Family");
    expect(cleanName("win at evil.com/<b>123")).toBe("win at evil. comb");
    expect(cleanName("  ")).toBeUndefined();
  });

  it("round-trips a guest through the link", () => {
    const d = withVisitor(apply(base, { type: "add", guests: [{ ...gupta, eventIds: ["w"] }] }), { bride: "Priya", groom: "Rahul", family: "Nani", music: null }, NOW);
    const guest = d.guests.find((g) => g.name === "Gupta Ji")!;
    const query = Object.fromEntries(new URL(`https://x${demoGuestPath(d, guest)}`).searchParams);
    expect(parseDemoParams(query)).toEqual({ to: "Gupta Ji", bride: "Priya", groom: "Rahul", music: null, functions: [2], max: 4, id: guest.token });
    expect(parseDemoParams({ f: "0x99", max: "500", music: "../evil", id: "<>" })).toEqual({ functions: [9] });
  });

  it("shows the visitor's own reply on the dashboard, and only once on the list", () => {
    let d = withVisitor(base, { bride: "Priya", groom: "Rahul", family: "Nani", music: null }, NOW);
    d = applyActivity(d, [{ id: YOU, type: "opened", at: NOW }, { id: YOU, type: "reply", at: NOW, message: "Love", answers: { w: { rsvp: "yes", pax: 3 } } }]);
    d = withVisitor(d, { bride: "A", groom: "B", family: "Nani Ji", music: null }, NOW);
    expect(d.guests).toHaveLength(1);
    expect(d.guests[0]).toMatchObject({ name: "Nani Ji", message: "Love", openCount: 1 });
    expect(headcounts(d)[1].people).toBe(3);
  });

  it("stays in the future by whole weeks", () => {
    expect(demoShiftDays("2027-01-01T00:00:00Z", Date.parse("2027-01-07T00:00:00Z"))).toBe(0);
    expect(demoShiftDays("2027-01-01T00:00:00Z", Date.parse("2027-01-20T00:00:00Z"))).toBe(14);
    expect(shiftIso("2027-01-01T00:00:00.000Z", 14)).toBe("2027-01-15T00:00:00.000Z");
    expect(shiftIso(null, 14)).toBeNull();
  });
});
