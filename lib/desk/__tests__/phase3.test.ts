import { describe, expect, it } from "vitest";
import { clusterQuestions } from "../dashboard";
import { frameAncestors, isAllowedOrigin } from "../origin";

describe("isAllowedOrigin", () => {
  const allowed = ["https://demo.codelifewithharsh.com"];
  const self = "https://www.codelifewithharsh.com";
  it("accepts the tenant's site and the app's own origin (widget iframe)", () => {
    expect(isAllowedOrigin("https://demo.codelifewithharsh.com", self, allowed)).toBe(true);
    expect(isAllowedOrigin(self, self, allowed)).toBe(true);
  });
  it("rejects other sites and missing origins", () => {
    expect(isAllowedOrigin("https://evil.example", self, allowed)).toBe(false);
    expect(isAllowedOrigin("https://demo.codelifewithharsh.com.evil.example", self, allowed)).toBe(false);
    expect(isAllowedOrigin(null, self, allowed)).toBe(false);
  });
});

describe("frameAncestors", () => {
  it("lists self plus the tenant's origins", () => {
    expect(frameAncestors(["https://a.example", "http://localhost:4173"])).toBe("frame-ancestors 'self' https://a.example http://localhost:4173");
  });
  it("blocks framing entirely for unknown site keys", () => {
    expect(frameAncestors(null)).toBe("frame-ancestors 'none'");
  });
  it("drops values that could inject other CSP directives", () => {
    expect(frameAncestors(["https://a.example; script-src *", "*", "https://b.example"])).toBe("frame-ancestors 'self' https://b.example");
  });
});

describe("clusterQuestions (gaps report)", () => {
  const at = (d: number) => new Date(Date.UTC(2026, 9, d));
  it("groups similar questions by embedding and ranks by count", () => {
    const rows = [
      { question: "Do you sell gift vouchers?", createdAt: at(3), embedding: [1, 0, 0] },
      { question: "Can I buy a gift card?", createdAt: at(2), embedding: [0.95, 0.1, 0] },
      { question: "Is there a lift?", createdAt: at(1), embedding: [0, 1, 0] },
      { question: "Gift voucher available?", createdAt: at(1), embedding: [0.9, 0.05, 0.1] },
    ];
    const c = clusterQuestions(rows);
    expect(c.map((x) => x.count)).toEqual([3, 1]);
    expect(c[0].label).toBe("Do you sell gift vouchers?");
    expect(c[0].lastAsked).toEqual(at(3));
  });
  it("falls back to exact (normalised) text when there's no embedding", () => {
    const c = clusterQuestions([
      { question: "Parking?", createdAt: at(1), embedding: null },
      { question: "parking", createdAt: at(2), embedding: null },
      { question: "Lift?", createdAt: at(2), embedding: null },
    ]);
    expect(c.map((x) => x.count)).toEqual([2, 1]);
  });
});
