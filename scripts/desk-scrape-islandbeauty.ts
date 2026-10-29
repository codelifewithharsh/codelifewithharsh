// npm run desk:scrape-islandbeauty
// Scrapes the public islandbeauty.in Shopify store for the Island Beauty
// concept demo:
//  - desk-data/islandbeauty/*.md   assistant content (gitignored), one file per
//                                  product, page, policy and blog post; every
//                                  `url` is the real islandbeauty.in page
//  - islandbeauty-site/catalog.json   products for the chat's product cards and
//                                     the demo site (names, prices, real links)
//  - islandbeauty-site/images/, public/desk/islandbeauty/   product images
// Re-runnable: overwrites its own output.

import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ORIGIN = "https://www.islandbeauty.in";
const DATA = path.resolve("desk-data/islandbeauty");
const SITE = path.resolve("islandbeauty-site");
const SITE_IMAGES = path.join(SITE, "images");
const CHAT_IMAGES = path.resolve("public/desk/islandbeauty");
const UA = "Mozilla/5.0 (compatible; codelifewithharsh-demo/1.0)";

const PAGES = ["faq", "ingredients", "our-story", "rewards"];
const POLICIES = ["shipping-policy", "refund-policy", "privacy-policy", "terms-of-service"];
const SKIP_PRODUCTS = new Set(["gift-wrapping"]);
// Homepage artwork for the look-alike demo site: [path under /cdn/shop/, key, width].
// Saved as islandbeauty-site/assets/<key>.jpg, or .png when the image has
// transparency; islandbeauty-site/assets/manifest.json maps key → file.
const SITE_ASSETS: [string, string, number][] = [
  ["files/Island-logo-blue-gradient_1_d764f77a-a57a-453b-993b-9fecce964222.png", "logo", 400],
  ["files/Frame_2147227601_1.png", "beach", 2000],
  ["files/Untitled_design_1_1.png", "hero-toner", 920],
  ["files/Cleanser-mockup_2.png", "mockup-cleanser", 400],
  ["files/Toner-mockup_2.png", "mockup-toner", 400],
  ["files/Serum-mockup_2.png", "mockup-serum", 400],
  ["files/Moisturiser-mockup_1.png", "mockup-moisturiser", 400],
  ["files/Lipbalm-mockup_2.png", "mockup-lipbalm", 400],
  ["files/CBM_gif_Final.gif", "cbm", 700],
  ["files/Desktop_4.png", "ritual-banner", 2000],
  ["files/Quiz-banner-mobile1_1.png", "ritual-banner-mobile", 900],
  ["files/Desktop_b42d0316-09b6-49a8-b965-e7efafd57009.png", "stories-bg", 2000],
  ["files/Screenshot_2026-10-10-13-02-03-39_92460851df6f172a4592fca41cc2d2e6.jpg", "story-umang", 500],
  ["files/IMG-0310.jpg", "story-shreya", 500],
  ["files/Ishita_Arora.png", "story-ishita", 500],
  ["files/Priya_Jagyasi.png", "story-priya", 500],
  ["files/IMG_1592.jpg", "story-radhika", 500],
  ["files/download_2_a74726ef-0915-4046-b872-73651c809244.png", "stamp-shell", 120],
  ["files/Key_Feature_Image.png", "shell-icon", 80],
  ["files/Comparison_Section_Image.png", "story-bg", 2000],
  ["files/Jinsoon-homepage.png", "founder", 1100],
  ["files/preview_images/87763a69bfcc44beae716cb18e09bd9f.thumbnail.0000000000.jpg", "video-1", 600],
  ["files/preview_images/dff4bea26e474297b7638838822a8ca0.thumbnail.0000000000.jpg", "video-2", 600],
  ["files/preview_images/822a7ac18e2b4dd896556645e7889268.thumbnail.0000000000.jpg", "video-3", 600],
  ["files/preview_images/39b57cff045849d4a029c2471fb52bf3.thumbnail.0000000000.jpg", "video-4", 600],
  ["files/preview_images/e35a537dd10e4266ae826b729393e371.thumbnail.0000000000.jpg", "video-5", 600],
  ["files/Desktop_8160356d-5548-4cc3-891a-25aac8156c52.png", "statement-bg", 2000],
  ["files/Desktop_2b9ab90f-ac31-4109-9fdc-cc6e513399e8.png", "visa-bg", 2000],
  ["files/ISLAND-Visa-desktop_3.png", "visa-card", 1100],
  ["articles/Blog_images_3.png", "blog-1", 900],
  ["articles/Blog_images_2.png", "blog-2", 900],
  ["articles/rice-flakes-rice-noodles-rice-bread-rice-top-view-2.jpg", "blog-3", 900],
];

type ShopifyProduct = {
  handle: string;
  title: string;
  tags: string[];
  body_html: string;
  variants: { price: string; compare_at_price: string | null; available: boolean }[];
  images: { src: string }[];
};

export type CatalogItem = {
  handle: string;
  name: string;
  tagline: string;
  kind: "single" | "combo";
  price: number;
  compareAt: number | null;
  url: string;
  /** File name under islandbeauty-site/images/ and public/desk/islandbeauty/. */
  image: string;
};

async function get(url: string): Promise<Response> {
  const res = await fetch(url, { headers: { "user-agent": UA } });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res;
}

const decode = (s: string) =>
  s
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;|&rsquo;|&lsquo;/g, "'")
    .replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&ndash;/g, "–")
    .replace(/&mdash;/g, "—")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));

/** HTML → one text line per block, deduplicated (Shopify themes repeat blocks for mobile/desktop). */
function htmlToLines(html: string): string[] {
  const text = decode(
    html
      .replace(/<(script|style|svg|template|noscript)[\s\S]*?<\/\1>/gi, "")
      .replace(/<br\s*\/?>/gi, " ")
      // Inline tags shouldn't break a sentence across lines.
      .replace(/<\/?(strong|b|em|i|span|a|sup|sub|u)\b[^>]*>/gi, "")
      .replace(/<[^>]+>/g, "\n")
  );
  const seen = new Set<string>();
  const lines: string[] = [];
  for (const raw of text.split("\n")) {
    const l = raw.replace(/\s+/g, " ").trim();
    if (l.length < 2 || seen.has(l)) continue;
    seen.add(l);
    lines.push(l);
  }
  return lines;
}

function mainHtml(page: string): string {
  const start = page.indexOf("<main");
  const end = page.lastIndexOf("</main>");
  return start >= 0 && end > start ? page.slice(start, end) : page;
}

// Theme chrome (cart, quantity, payment badges, review widgets) that isn't content.
const NOISE = [
  /^(sale price|regular price|unit price|add|add to cart|sold out|decrease quantity|increase quantity|skip to .*|view store information|pickup currently not available|secure checkout|inclusive of all taxes|\/|per|•|★|[A-Z]|new|founder's pick|before|after|try it|love it|return it|\d{2}|\d\.\d{2}( \(\d+\))?|\d+ reviews?)$/i,
  /^(upi|cards|net banking|cod available|free shipping|easy returns)$/i,
  /^(write a review|reviews|customer reviews|load more|show more|read more|learn more|shop now|explore the ritual)$/i,
];
const isNoise = (l: string) => NOISE.some((r) => r.test(l));

const HEADINGS = new Set([
  "About the Product",
  "How to Use",
  "What to Expect",
  "Ingredients",
  "Offers",
  "What It Does For Your Skin",
  "Key Ingredients",
  "What's In",
  "What's Inside",
  "Suitable For",
  "Frequently Asked Questions",
]);

function toMarkdown(lines: string[]): string {
  return lines
    .filter((l) => !isNoise(l))
    .map((l) => (HEADINGS.has(l) || l === l.toUpperCase() && l.length > 3 && l.length < 40 && /[A-Z]/.test(l) ? `## ${l}` : l))
    .join("\n\n");
}

/** Drops the "Complete The Routine" cross-sell rail: other products' names and prices confuse retrieval. */
function dropCrossSell(lines: string[]): string[] {
  const from = lines.findIndex((l) => /^complete the routine$/i.test(l));
  if (from < 0) return lines;
  const to = lines.findIndex((l, i) => i > from && /^about the product$/i.test(l));
  return to < 0 ? lines.slice(0, from) : [...lines.slice(0, from), ...lines.slice(to)];
}

/** Pulls the "SUITABLE FOR" chips (one short line each) out of the page lines. */
function takeSuitableFor(lines: string[]): string[] {
  const at = lines.findIndex((l) => /^suitable for$/i.test(l));
  if (at < 0) return [];
  let end = at + 1;
  while (end < lines.length && lines[end].split(" ").length <= 2 && !/%|₹|\d/.test(lines[end])) end++;
  return lines.splice(at, end - at).slice(1);
}

const frontmatter = (title: string, url: string) => `---\ntitle: ${JSON.stringify(title)}\nurl: ${url}\n---\n\n`;
const inr = (n: number) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

async function downloadImage(src: string, file: string) {
  const res = await get(`${src.split("?")[0]}?width=600&format=pjpg`);
  const buf = Buffer.from(await res.arrayBuffer());
  await writeFile(path.join(SITE_IMAGES, file), buf);
  await writeFile(path.join(CHAT_IMAGES, file), buf);
}

async function scrapeProducts(): Promise<CatalogItem[]> {
  const { products } = (await (await get(`${ORIGIN}/products.json?limit=250`)).json()) as { products: ShopifyProduct[] };
  const catalog: CatalogItem[] = [];
  for (const p of products) {
    if (SKIP_PRODUCTS.has(p.handle)) continue;
    const url = `${ORIGIN}/products/${p.handle}`;
    const v = p.variants[0];
    const price = Number(v.price);
    const compareAt = v.compare_at_price ? Number(v.compare_at_price) : null;
    const kind = p.tags.includes("combos") ? "combo" : "single";

    const lines = dropCrossSell(htmlToLines(mainHtml(await (await get(url)).text())));
    // The first line under the title on the product page is its one-line pitch.
    const tagline = lines[0] && lines[0] !== p.title ? lines[0] : "";
    const suitableFor = takeSuitableFor(lines);
    const size = lines.find((l) => /^\d+(\.\d+)?\s?(ml|g|gm)$/i.test(l));
    const priceLine = compareAt
      ? `Price: ${inr(price)} (regular price ${inr(compareAt)}, you save ${inr(compareAt - price)}). ${kind === "combo" ? "This is a combo set." : ""}`
      : `Price: ${inr(price)}.`;
    // One summary paragraph up front, so the first chunk carries name, pitch, fit and price together.
    const body = [
      `# ${p.title}`,
      [
        `${p.title} is ${kind === "combo" ? "a combo set" : "a product"} by ISLAND Beauty.`,
        tagline,
        size ? `Size: ${size}.` : "",
        suitableFor.length ? `Suitable for: ${suitableFor.join(", ")}.` : "",
        priceLine,
        `Buy it at ${url}`,
      ]
        .filter(Boolean)
        .join(" "),
      toMarkdown(htmlToLines(p.body_html)),
      toMarkdown(lines),
    ].join("\n\n");
    await writeFile(path.join(DATA, `product-${p.handle}.md`), frontmatter(p.title, url) + body + "\n");

    const image = `${p.handle}.jpg`;
    if (p.images[0]) await downloadImage(p.images[0].src, image);
    catalog.push({ handle: p.handle, name: p.title, tagline, kind, price, compareAt, url, image });
    console.log(`product  ${p.handle}  ${inr(price)}`);
  }
  // Singles first, like the site's "Your ISLAND Essentials".
  return catalog.sort((a, b) => (a.kind === b.kind ? 0 : a.kind === "single" ? -1 : 1));
}

async function scrapePages() {
  for (const handle of PAGES) {
    const url = `${ORIGIN}/pages/${handle}`;
    const html = await (await get(url)).text();
    const title = decode(/<title>([^<]*)/.exec(html)?.[1] ?? handle).split(/ [–|-] /)[0].trim();
    const md = toMarkdown(htmlToLines(mainHtml(html)));
    // Some pages (e.g. rewards) are rendered by an app in the browser: nothing to index.
    if (md.length < 200) {
      console.log(`page     ${handle}  skipped (no server-rendered content)`);
      continue;
    }
    await writeFile(path.join(DATA, `page-${handle}.md`), frontmatter(title, url) + `# ${title}\n\n${md}\n`);
    console.log(`page     ${handle}  ${md.length} chars`);
  }
}

async function scrapePolicies() {
  for (const handle of POLICIES) {
    const url = `${ORIGIN}/policies/${handle}`;
    const { policy } = (await (await get(`${url}.json`)).json()) as { policy: { title?: string; body: string } };
    const title = policy.title ?? handle.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    const md = toMarkdown(htmlToLines(policy.body));
    await writeFile(path.join(DATA, `policy-${handle}.md`), frontmatter(title, url) + `# ${title}\n\n${md}\n`);
    console.log(`policy   ${handle}  ${md.length} chars`);
  }
}

async function scrapeBlog() {
  const atom = await (await get(`${ORIGIN}/blogs/news.atom`)).text();
  for (const entry of atom.split("<entry>").slice(1)) {
    const title = decode(/<title>([\s\S]*?)<\/title>/.exec(entry)?.[1] ?? "").trim();
    const url = /<link rel="alternate" type="text\/html" href="([^"]+)"/.exec(entry)?.[1];
    const content = decode(/<content type="html">([\s\S]*?)<\/content>/.exec(entry)?.[1] ?? "");
    if (!title || !url || !content) continue;
    const slug = new URL(url).pathname.split("/").pop()!;
    const md = toMarkdown(htmlToLines(content));
    await writeFile(path.join(DATA, `blog-${slug}.md`), frontmatter(title, url) + `# ${title}\n\n${md}\n`);
    console.log(`blog     ${slug}  ${md.length} chars`);
  }
}

/** Store-wide facts from the homepage (announcement bar) and the product page offers block. */
async function scrapeHome() {
  const lines = htmlToLines(await (await get(ORIGIN)).text());
  const announce = lines.filter((l) => /free shipping|cod|returns|pouch|co-founded|formulated/i.test(l) && l.length < 160);
  const body = [
    "# ISLAND Beauty: the store",
    "ISLAND Beauty is a barrier-first skincare brand for Indian skin: Korean-inspired formulas, adapted for Indian skin. Deep hydration. Strengthened barrier. Everyday calm.",
    "## Store highlights",
    ...announce,
    "## Shop",
    `Singles: ${ORIGIN}/collections/singles`,
    `Combos: ${ORIGIN}/collections/combos`,
    `Shop all: ${ORIGIN}/collections/all`,
  ].join("\n\n");
  await writeFile(path.join(DATA, "home.md"), frontmatter("ISLAND Beauty", `${ORIGIN}/`) + body + "\n");
  console.log(`home     ${announce.length} highlight lines`);
}

// Full-bleed photos whose PNG alpha channel is unused.
const OPAQUE = new Set(["beach"]);

async function downloadSiteAssets() {
  const dir = path.join(SITE, "assets");
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });
  const manifest: Record<string, string> = {};
  for (const [src, key, width] of SITE_ASSETS) {
    const buf = Buffer.from(await (await get(`${ORIGIN}/cdn/shop/${src}?width=${width}`)).arrayBuffer());
    // Shopify serves PNG/GIF sources as-is whatever `format` says, so convert here:
    // photos → JPEG, transparent artwork and the animated GIF → WebP.
    let file: string;
    if (src.endsWith(".gif")) {
      file = `${key}.webp`;
      await writeFile(path.join(dir, file), await sharp(buf, { animated: true }).webp({ quality: 70, effort: 5 }).toBuffer());
    } else {
      const img = sharp(buf);
      const { hasAlpha } = await img.metadata();
      const opaque = OPAQUE.has(key) || !hasAlpha || (await img.stats()).isOpaque;
      file = opaque ? `${key}.jpg` : `${key}.webp`;
      const out = opaque
        ? await img.flatten({ background: "#ffffff" }).jpeg({ quality: 76, progressive: true }).toBuffer()
        : await img.webp({ quality: 82, alphaQuality: 90 }).toBuffer();
      await writeFile(path.join(dir, file), out);
    }
    manifest[key] = file;
  }
  await writeFile(path.join(dir, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
  console.log(`assets   ${SITE_ASSETS.length} files`);
}

async function main() {
  await Promise.all([DATA, SITE_IMAGES, CHAT_IMAGES].map((d) => mkdir(d, { recursive: true })));
  await downloadSiteAssets();
  const catalog = await scrapeProducts();
  await writeFile(path.join(SITE, "catalog.json"), JSON.stringify(catalog, null, 2) + "\n");
  await scrapePages();
  await scrapePolicies();
  await scrapeBlog();
  await scrapeHome();
  console.log(`\n${catalog.length} products → islandbeauty-site/catalog.json`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
