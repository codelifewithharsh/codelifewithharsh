export const SLUG_PATTERN = /^[a-z0-9-]{3,60}$/;

/** "Meera", "Aarav", 2027 → "meera-aarav-2027" */
export function suggestSlug(bride: string, groom: string, year: number): string {
  const part = (name: string) =>
    name
      .normalize("NFKD")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 24);
  return [part(bride), part(groom), String(year)].filter(Boolean).join("-");
}
