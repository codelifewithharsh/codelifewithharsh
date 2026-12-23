import { describe, expect, it } from "vitest";
import { services } from "@/content/services";
import { estimate, estimateMessage } from "@/lib/estimate";

const amounts = (text: string) => [...text.matchAll(/A\$([\d,]+)/g)].map((m) => Number(m[1].replace(",", "")));

describe("service estimate", () => {
  it("uses the same numbers as the prices shown on the page", () => {
    for (const s of services) {
      expect(amounts(s.priceFrom ?? "")).toEqual([s.estimate.setup]);
      expect(amounts(s.priceExtra ?? "")).toEqual(s.estimate.monthly ? [s.estimate.monthly] : []);
    }
  });

  it("is zero when nothing is picked", () => {
    expect(estimate({})).toEqual({ lines: [], setup: 0, monthly: 0 });
    expect(estimate({ websites: 0 }).lines).toHaveLength(0);
  });

  it("multiplies workflows", () => {
    expect(estimate({ automation: 3 })).toMatchObject({ setup: 897, monthly: 0 });
  });

  it("makes front desk setup free only with a website", () => {
    expect(estimate({ "ai-front-desk": 1 })).toMatchObject({ setup: 249, monthly: 99 });
    expect(estimate({ "ai-front-desk": 1, websites: 1 })).toMatchObject({ setup: 199, monthly: 99 });
  });

  it("writes the picks and totals into the message", () => {
    const msg = estimateMessage(estimate({ automation: 2, "ai-receptionist": 1 }));
    expect(msg).toContain("- Automation, 2 workflows");
    expect(msg).toContain("from A$1,097 to set up, then from A$149 a month");
  });
});
