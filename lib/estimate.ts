import { services, type Service } from "@/content/services";

/** How many of each service the visitor picked. */
export type Selection = Partial<Record<string, number>>;
export type EstimateLine = { service: Service; quantity: number; setup: number; monthly: number; freeSetup: boolean };

/** Adds up starting prices. Front desk setup is free with a website build (see services.ts). */
export function estimate(selection: Selection) {
  const hasWebsite = (selection["websites"] ?? 0) > 0;
  const lines: EstimateLine[] = services
    .filter((s) => (selection[s.id] ?? 0) > 0)
    .map((service) => {
      const quantity = selection[service.id]!;
      const freeSetup = service.id === "ai-front-desk" && hasWebsite;
      return {
        service,
        quantity,
        freeSetup,
        setup: freeSetup ? 0 : service.estimate.setup * quantity,
        monthly: (service.estimate.monthly ?? 0) * quantity,
      };
    });
  return {
    lines,
    setup: lines.reduce((sum, l) => sum + l.setup, 0),
    monthly: lines.reduce((sum, l) => sum + l.monthly, 0),
  };
}

export const aud = (n: number) => `A$${n.toLocaleString("en-AU")}`;

export function estimateMessage({ lines, setup, monthly }: ReturnType<typeof estimate>) {
  const items = lines.map((l) => {
    const qty = l.service.estimate.countable ? `, ${l.quantity} ${l.service.estimate.countable}${l.quantity > 1 ? "s" : ""}` : "";
    return `- ${l.service.shortTitle}${qty}`;
  });
  const total = `Estimate from your site: from ${aud(setup)} to set up${monthly ? `, then from ${aud(monthly)} a month` : ""}.`;
  return `Hi Harsh, I'm interested in:\n${items.join("\n")}\n\n${total}\n\nMy business: `;
}
