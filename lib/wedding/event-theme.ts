// Each function has its own colour, icon and film scene, matched by name.

export type SceneKey = "haldi" | "mehndi" | "sangeet" | "wedding" | "reception" | "other";

const MATCHERS: [RegExp, SceneKey][] = [
  [/haldi|pithi|mayra|maiyan/i, "haldi"],
  [/mehn?di|mehendi|henna/i, "mehndi"],
  [/sangeet|garba|dandiya|jaago/i, "sangeet"],
  [/reception|cocktail/i, "reception"],
  [/wedding|anand karaj|phere|pheras|vivah|shaadi|nikah|baraat/i, "wedding"],
];

const ACCENTS: Record<SceneKey, string> = {
  haldi: "#e3a70f",
  mehndi: "#4f7a28",
  sangeet: "#c2185b",
  wedding: "#6b1423",
  reception: "#1f2a44",
  other: "#6b1423",
};

export function eventTheme(name: string): { scene: SceneKey; accent: string } {
  const scene = MATCHERS.find(([re]) => re.test(name))?.[1] ?? "other";
  return { scene, accent: ACCENTS[scene] };
}
