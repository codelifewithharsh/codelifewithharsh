export type TemplateValues = {
  guest: string;
  bride: string;
  groom: string;
  hosted_by: string;
  link: string;
  /** A full sentence ("Kindly respond by 10 Jan.") or "". */
  deadline: string;
};

/** Single pass, so a guest name containing "{link}" is never expanded. */
export function renderTemplate(template: string, values: TemplateValues): string {
  return template
    .replace(/\{(guest|bride|groom|hosted_by|link|deadline)\}/g, (_, key: keyof TemplateValues) => values[key])
    .trimEnd();
}

/** Without a phone, WhatsApp asks the sender to pick the contact. */
export function whatsAppUrl(phone: string | null, message: string): string {
  const digits = phone?.replace(/\D/g, "") ?? "";
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
