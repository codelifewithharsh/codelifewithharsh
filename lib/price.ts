import type { Service } from "@/content/services";

export function formatPrice(s: Service): string | null {
  if (!s.priceFrom) return null;
  const main = `From ${s.priceFrom}${s.priceUnit ? ` ${s.priceUnit}` : ""}`;
  return s.priceExtra ? `${main} ${s.priceExtra}` : main;
}
