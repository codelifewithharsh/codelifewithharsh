// npm run demo-site:build
// Generates the static Northgate Learning Studio demo site (demo-site/) from
// the same markdown the assistant answers from, so every citation link
// resolves to a real page. Output is committed; the Vercel project for
// demo.codelifewithharsh.com serves demo-site/ as-is (no build step).

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { marked } from "marked";
import { loadDocuments, type SourceDocument } from "../lib/desk/ingest/loader";

const SRC = path.resolve("desk-data-example/demo-tutoring");
const OUT = path.resolve("demo-site");
const SITE_KEY = "pk_demo_tutoring_540e980683c3eda7998550cf";

const NAV: [string, string][] = [
  ["/", "Home"],
  ["/subjects", "Subjects"],
  ["/fees", "Fees"],
  ["/timetable", "Timetable"],
  ["/trial-class", "Free trial"],
  ["/faq", "FAQ"],
  ["/contact", "Contact"],
];

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function page(doc: SourceDocument, pathname: string, allDocs: SourceDocument[]): string {
  // The trailing "Demo business" line is shown in the footer instead.
  const body = doc.body.replace(/\n_Demo business:[^\n]*_\s*$/, "").trim();
  const html = marked.parse(body, { async: false }) as string;
  const more = allDocs
    .map((d) => new URL(d.url).pathname)
    .filter((p) => !NAV.some(([href]) => href === p))
    .map((p) => {
      const d = allDocs.find((x) => new URL(x.url).pathname === p)!;
      return `<a href="${p}">${esc(d.title)}</a>`;
    })
    .join(" · ");

  return `<!doctype html>
<html lang="en-AU">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(pathname === "/" ? "Northgate Learning Studio · Small-group tutoring in Epping, VIC" : `${doc.title} · Northgate Learning Studio`)}</title>
<meta name="description" content="Fictional demo business for an AI front desk. Small-group tutoring for Years 3 to 12 in Epping, VIC.">
<meta name="robots" content="noindex">
<link rel="stylesheet" href="/styles.css">
</head>
<body>
<div class="demo-banner">Demo business: Northgate Learning Studio is fictional. Try the chat bubble in the corner.</div>
<header class="site-header">
  <a class="brand" href="/"><span class="logo" aria-hidden="true">N</span> Northgate Learning Studio</a>
  <nav aria-label="Main">${NAV.map(([href, label]) => `<a href="${href}"${href === pathname ? ' aria-current="page"' : ""}>${label}</a>`).join("")}</nav>
</header>
<main class="content">
${pathname === "/" ? "" : `<h1>${esc(doc.title)}</h1>\n`}${html}
${pathname === "/" ? '<p class="cta"><a class="button" href="/trial-class">Book a free trial class</a></p>' : ""}
</main>
<footer class="site-footer">
  <p class="more">More: ${more}</p>
  <p><strong>Demo business.</strong> Northgate Learning Studio is fictional, created to demonstrate an AI front desk built by <a href="https://www.codelifewithharsh.com/services">Harsh Goyal</a>. Bookings made here are test bookings.</p>
</footer>
<script>
  (function () {
    var local = location.hostname === "localhost" || location.hostname === "127.0.0.1";
    var host = local ? "http://localhost:3000" : "https://www.codelifewithharsh.com";
    var s = document.createElement("script");
    s.src = host + "/desk/widget.js?key=${SITE_KEY}";
    s.async = true;
    document.body.appendChild(s);
  })();
</script>
</body>
</html>
`;
}

const CSS = `:root{--ink:#1c2430;--muted:#5b6575;--brand:#1f6f5c;--brand-ink:#fff;--bg:#fbfaf7;--card:#fff;--line:#e6e2d9}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;font:16px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;color:var(--ink);background:var(--bg)}
a{color:var(--brand)}
.demo-banner{background:#fff4d6;color:#6b4e00;font-size:13px;text-align:center;padding:6px 16px}
.site-header{display:flex;flex-wrap:wrap;gap:12px 24px;align-items:center;justify-content:space-between;padding:16px max(16px,calc((100vw - 960px)/2));background:var(--card);border-bottom:1px solid var(--line)}
.brand{display:flex;align-items:center;gap:10px;font-weight:700;color:var(--ink);text-decoration:none}
.logo{display:inline-flex;width:32px;height:32px;border-radius:8px;background:var(--brand);color:var(--brand-ink);align-items:center;justify-content:center}
nav{display:flex;flex-wrap:wrap;gap:4px 16px}nav a{color:var(--muted);text-decoration:none;font-size:15px}
nav a[aria-current=page],nav a:hover{color:var(--brand)}
.content{max-width:760px;margin:0 auto;padding:32px 16px 48px}
h1{font-size:clamp(28px,5vw,38px);line-height:1.15;margin:8px 0 16px}h2{font-size:22px;margin:32px 0 8px}
table{width:100%;border-collapse:collapse;margin:16px 0;font-size:15px;display:block;overflow-x:auto}
th,td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}th{background:#f2efe8}
.button{display:inline-block;background:var(--brand);color:var(--brand-ink);padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:600}
.cta{margin-top:32px}
.site-footer{border-top:1px solid var(--line);color:var(--muted);font-size:14px;padding:24px max(16px,calc((100vw - 760px)/2)) 96px}
.more a{color:var(--muted)}`;

async function main() {
  const docs = await loadDocuments(SRC);
  await mkdir(OUT, { recursive: true });
  for (const doc of docs) {
    const pathname = new URL(doc.url).pathname;
    const dir = path.join(OUT, pathname === "/" ? "" : pathname);
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, "index.html"), page(doc, pathname, docs));
  }
  await writeFile(path.join(OUT, "styles.css"), CSS + "\n");
  await writeFile(path.join(OUT, "robots.txt"), "User-agent: *\nDisallow: /\n");
  console.log(`Built ${docs.length} pages into ${path.relative(process.cwd(), OUT)}/`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
