import { describe, expect, it } from "vitest";
import { eventSchema, weddingSchema } from "../admin-schema";
import { suggestSlug } from "../slug";

const wedding = {
  bride_name: " Meera ", groom_name: "Aarav", slug: "meera-aarav-2027", hosted_by: "", invite_line: "", motif: "none" as const, motif_text: "", story: "",
  music_url: "", timezone: "Asia/Kolkata", default_country: "IN", rsvp_deadline: "2027-01-10", whatsapp_template: "", reminder_template: "",
};
const event = {
  name: "Sangeet", local_name: "", starts_at: "2027-02-13T19:00", ends_at: "", venue_name: "", venue_address: "", map_url: "", dress_code: "", notes: "", is_main: false,
};
const firstError = (r: { error?: { issues: { message: string }[] } }) => r.error?.issues[0].message;

describe("weddingSchema", () => {
  it("trims, empties to null, and ends the deadline at midnight where the wedding is", () => {
    expect(weddingSchema.parse(wedding)).toMatchObject({ bride_name: "Meera", hosted_by: null, rsvp_deadline: "2027-01-10T18:29:00.000Z" });
    expect(weddingSchema.parse({ ...wedding, rsvp_deadline: "" }).rsvp_deadline).toBeNull();
  });

  it.each([
    [{ bride_name: " " }, "Bride's name is required."],
    [{ slug: "Meera & Aarav" }, "Short name can use small letters, numbers and hyphens (3 to 60)."],
    [{ music_url: "javascript:alert(1)" }, "Music link must be a full link starting with https://"],
    [{ timezone: "Mars/Base" }, "Choose a timezone."],
    [{ motif: "custom" as const }, "Write the opening line, or choose another option."],
    [{ whatsapp_template: "Come!" }, "WhatsApp messages must include {link}."],
  ])("rejects %o", (change, message) => {
    expect(firstError(weddingSchema.safeParse({ ...wedding, ...change }))).toBe(message);
  });
});

describe("eventSchema", () => {
  it("reads times in the wedding's timezone", () => {
    expect(eventSchema("Asia/Kolkata").parse(event).starts_at).toBe("2027-02-13T13:30:00.000Z");
    expect(eventSchema("Australia/Melbourne").parse(event).starts_at).toBe("2027-02-13T08:00:00.000Z");
  });

  it("needs a start, and an end after it", () => {
    const schema = eventSchema("Asia/Kolkata");
    expect(firstError(schema.safeParse({ ...event, starts_at: "" }))).toBe("Choose a start date and time.");
    expect(firstError(schema.safeParse({ ...event, ends_at: "2027-02-13T18:00" }))).toBe("The end time must be after the start.");
    expect(schema.parse({ ...event, ends_at: "2027-02-14T00:30" }).ends_at).toBe("2027-02-13T19:00:00.000Z");
  });
});

describe("suggestSlug", () => {
  it("makes a short name", () => {
    expect(suggestSlug("Meera Rao", "Aarav", 2027)).toBe("meera-rao-aarav-2027");
    expect(suggestSlug("मीरा", "", 2027)).toBe("2027");
  });
});
