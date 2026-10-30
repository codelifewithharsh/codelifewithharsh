// npm run islandbeauty-site:build
// Generates the one-page ISLAND Beauty look-alike (islandbeauty-site/index.html)
// for the concept demo at islandbeauty.codelifewithharsh.com. It follows the
// sections of the real homepage in order. Products come from
// islandbeauty-site/catalog.json and artwork from islandbeauty-site/assets/
// (both from npm run desk:scrape-islandbeauty); every product, nav and footer
// link opens the real islandbeauty.in page.
// Output is committed; the Vercel project serves islandbeauty-site/ as-is.

import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { CatalogItem } from "./desk-scrape-islandbeauty";

const OUT = path.resolve("islandbeauty-site");
const SITE_KEY = "pk_islandbeauty_123440b793dbe9bca10cb951";
const REAL = "https://www.islandbeauty.in";

const catalog = JSON.parse(readFileSync(path.join(OUT, "catalog.json"), "utf8")) as CatalogItem[];
const manifest = JSON.parse(readFileSync(path.join(OUT, "assets/manifest.json"), "utf8")) as Record<string, string>;
const asset = (key: string) => {
  if (!manifest[key]) throw new Error(`Missing asset "${key}": run npm run desk:scrape-islandbeauty`);
  return `assets/${manifest[key]}`;
};

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
const ext = `target="_blank" rel="noopener"`;
const arrow = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>`;
const pill = (label: string, href: string, cls = "") =>
  `<a class="pill ${cls}" href="${href}" ${href.startsWith("#") ? "" : ext}><span class="pill-label">${label}</span><span class="pill-arrow">${arrow}</span></a>`;
const heading = (eyebrow: string, title: string) => `<p class="eyebrow">${eyebrow}</p>\n      <h2 class="h2">${title}</h2>`;

// Homepage merchandising as shown on islandbeauty.in (badge, card subtitle, rating).
const MERCH: Record<string, { badge?: string; sub: string; rating?: string; freebie?: boolean }> = {
  "melt-on-hydrating-lip-repair-balm": { badge: "founder's pick", sub: "For lips that keep getting dry", rating: "4.93" },
  "clean-in-a-melt-hydrating-cleanser": { badge: "new", sub: "The Barrier Cleanse", rating: "4.92" },
  "purity-in-a-drop-toner-essence": { badge: "new", sub: "Toner Essence", rating: "4.92" },
  "dew-drop-hydrating-glow-serum": { badge: "new", sub: "The Barrier Repair", rating: "4.86" },
  "morning-dew-barrier-defence-moisturiser": { badge: "new", sub: "The Barrier Defence" },
  "yusuru-set": { badge: "founder's pick", sub: "Barrier Recovery", freebie: true },
  "the-repair-defend-duo": { badge: "best value", sub: "Strengthening Duo" },
  "the-clean-defend-duo-1": { badge: "best value", sub: "" },
  "the-defense-duo-1": { badge: "best value", sub: "Protective Duo" },
  "everyday-essentials": { badge: "best value", sub: "Daily Renewal", freebie: true },
  "the-prep-duo-1": { badge: "best value", sub: "Rejuvenating Duo" },
  "the-melt-duo": { badge: "best value", sub: "Nourishing Duo" },
};
const SINGLES_ORDER = [
  "melt-on-hydrating-lip-repair-balm",
  "clean-in-a-melt-hydrating-cleanser",
  "purity-in-a-drop-toner-essence",
  "dew-drop-hydrating-glow-serum",
  "morning-dew-barrier-defence-moisturiser",
];
const COMBOS_ORDER = [
  "yusuru-set",
  "the-repair-defend-duo",
  "the-clean-defend-duo-1",
  "the-defense-duo-1",
  "everyday-essentials",
  "the-prep-duo-1",
  "the-melt-duo",
];

const ESSENTIALS: [string, string, string, string][] = [
  ["Clean in a Melt", "The Barrier Cleanse", "mockup-cleanser", "clean-in-a-melt-hydrating-cleanser"],
  ["Purity in a Drop", "The Barrier Reset", "mockup-toner", "purity-in-a-drop-toner-essence"],
  ["Dew Drop", "The Barrier Repair", "mockup-serum", "dew-drop-hydrating-glow-serum"],
  ["Morning Dew", "The Barrier Defense", "mockup-moisturiser", "morning-dew-barrier-defence-moisturiser"],
  ["Melt On", "Barrier-first lip treatment", "mockup-lipbalm", "melt-on-hydrating-lip-repair-balm"],
];

const STORIES: [string, string, string, string][] = [
  ["story-umang", "I have combination skin, so finding the right hydration is always tricky. Dew Drop gives me moisture where I need it without making my T-zone feel greasy.", "Umang", "Dew Drop Serum"],
  ["story-shreya", "I love how soft and fresh my face feels after using this. It gives hydration without making my skin feel heavy or coated.", "Shreya", "Purity in a drop toner and essence"],
  ["story-ishita", "I didn't realise how damaged my barrier was until I started using this. My skin feels softer, less tight, and way more balanced now.", "Ishita", "Clean in a Melt"],
  ["story-priya", "The texture is everything. It melts onto my lips and leaves them feeling comfortable with the prettiest healthy-looking finish.", "Priya", "Melt on"],
  ["story-radhika", "My skin feels pumper and smoother after using this. The hydration is just amazing.", "Radhika", "Morning Dew"],
];

const BLOGS: [string, string, string, string][] = [
  ["blog-1", "Aug 25, 2026", "Five Skincare Habits Quietly Wearing Down Your Barrier", "five-skincare-habits-quietly-wearing-down-your-barrier"],
  ["blog-2", "Aug 25, 2026", "Korean Wisdom, Indian Skin: What K-Beauty Gets Right and What It Misses for Us", "korean-wisdom-indian-skin-what-k-beauty-gets-right-and-what-it-misses-for-us"],
  ["blog-3", "Aug 24, 2026", "Rice Water vs. Everything Else: Why Your Skin Loves This OG Ingredient", "rice-water-vs-everything-else-why-your-skin-loves-this-og-ingredient"],
];

const MARQUEE = ["Everyday rituals that work", "Repair that feels weightless", "Skincare that stays gentle", "Daily defence for your barrier"];
const ANNOUNCE = ["Co-founded &amp; formulated by Korean skincare expert Jinsoon Lee", "Free Shipping · COD Available · 7-Day Easy Returns", "Free ISLAND pouch on orders above ₹1,999"];

const byHandle = (h: string) => {
  const p = catalog.find((c) => c.handle === h);
  if (!p) throw new Error(`Product ${h} missing from catalog.json`);
  return p;
};

function card(p: CatalogItem): string {
  const m = MERCH[p.handle] ?? { sub: "" };
  const off = p.compareAt ? Math.round((1 - p.price / p.compareAt) * 100) : 0;
  const badgeCls = m.badge === "new" ? "badge-new" : m.badge === "best value" ? "badge-value" : "badge-pick";
  return `
        <a class="card" href="${p.url}" ${ext}>
          <span class="card-media">
            <img src="images/${p.image}" alt="${esc(p.name)}" loading="lazy" width="600" height="750">
            ${m.badge ? `<span class="badge ${badgeCls}">${m.badge}</span>` : ""}
            ${m.rating ? `<span class="rating">★ ${m.rating}</span>` : ""}
          </span>
          <span class="card-body">
            <span class="card-sub">${esc(m.sub)}</span>
            <span class="card-name">${esc(p.name)}</span>
            <span class="card-price"><b>${inr(p.price)}</b>${p.compareAt ? `<s>${inr(p.compareAt)}</s><em>${off}% off${m.freebie ? " + freebie" : ""}</em>` : ""}</span>
            <span class="card-add" aria-hidden="true">+</span>
          </span>
        </a>`;
}

const icon = {
  account: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="10" cy="8" r="4"/><path d="M3 20a7 7 0 0 1 12.5-4.3M19 15v6M16 18h6"/></svg>`,
  search: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`,
  cart: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8a3 3 0 0 1 6 0"/></svg>`,
  menu: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 7h16M4 12h16M4 17h10"/></svg>`,
  fb: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M15 8h-1.5A2.5 2.5 0 0 0 11 10.5V21M9 13h5"/></svg>`,
  ig: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/></svg>`,
  sound: `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M4 9h4l5-4v14l-5-4H4z"/></svg>`,
};

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>ISLAND Beauty × Isla · Concept demo</title>
  <meta name="description" content="Concept demo of Isla, an AI shopping assistant for ISLAND Beauty, built by Harsh Goyal. Not affiliated with ISLAND Beauty.">
  <meta name="robots" content="noindex, nofollow">
  <link rel="icon" href="isla.svg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&family=Prata&display=swap" rel="stylesheet">
  <link rel="preload" as="image" href="${asset("beach")}">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <div class="top">
    <div class="announce" aria-label="Store highlights">
      <div class="announce-track">${[0, 1, 2, 3].map(() => ANNOUNCE.map((a) => `<span>${a}</span>`).join("")).join("")}</div>
    </div>
    <header class="header">
      <a class="header-shop" href="${REAL}/collections/shop-all" ${ext}>${icon.menu}<span>Shop All</span></a>
      <a class="logo" href="/" aria-label="ISLAND Beauty home"><img src="${asset("logo")}" alt="ISLAND Beauty" width="136" height="50"></a>
      <div class="header-icons">
        <a href="${REAL}/account" ${ext} aria-label="Account">${icon.account}</a>
        <a href="${REAL}/search" ${ext} aria-label="Search">${icon.search}</a>
        <a href="${REAL}/cart" ${ext} class="cart">${icon.cart}<span>Cart</span></a>
      </div>
    </header>
  </div>

  <main>
    <div class="beach">
      <section class="hero">
        <img class="hero-bottle" src="${asset("hero-toner")}" alt="Purity in a Drop Toner &amp; Essence" width="713" height="1069" fetchpriority="high">
        <h1 class="hero-title">Barrier First</h1>
        <div class="hero-sides">
          <p class="glow">Korean-inspired formulas, adapted for Indian skin.</p>
          <p class="glow glow-right">Deep hydration. Strengthened barrier. Everyday calm.</p>
        </div>
        ${pill("Explore the Ritual", "#essentials", "hero-cta")}
      </section>

      <section class="essentials" id="essentials">
        ${heading("Discover the ritual", "Your ISLAND Essentials")}
        <div class="ess-row">
          ${ESSENTIALS.map(
            ([name, sub, img, handle]) => `<a class="ess" href="${REAL}/products/${handle}" ${ext}>
            <span class="ess-img"><img src="${asset(img)}" alt="${esc(name)}" loading="lazy"></span>
            <span class="ess-name">${name}</span><span class="ess-sub">${sub}</span></a>`
          ).join("\n          ")}
        </div>
      </section>
    </div>

    <section class="cbm">
      ${heading("Core Barrier Matrix™", "Dual Barrier Matrix")}
      <p class="lead">Powered by Ceramide Lipid Layer (CBM-A) to rebuild and deeply hydrate and Ectoin Stress Shield (CBM-B) to protect against environmental sensors.</p>
      <div class="cbm-visual">
        <div class="cbm-label"><h3>CBM A - Repair</h3><p>Repairs your skin barrier and brings it back to its healthiest state.</p></div>
        <img src="${asset("cbm")}" alt="Core Barrier Matrix: the skin barrier, repaired and defended" loading="lazy" width="700" height="368">
        <div class="cbm-label"><h3>CBM B - Defend</h3><p>Locks in hydration and protects your skin from everyday damage.</p></div>
      </div>
      ${pill("Learn More", `${REAL}/pages/ingredients`)}
    </section>

    <section class="quiz">
      <picture>
        <source media="(max-width: 749px)" srcset="${asset("ritual-banner-mobile")}">
        <img src="${asset("ritual-banner")}" alt="" loading="lazy">
      </picture>
      <div class="quiz-copy">
        <h2 class="h2 left">More Than Skincare.<br>Barrier Care.</h2>
        <p>Meet the CBM powered essentials for stronger, healthier skin every day.</p>
        ${pill("Shop All", `${REAL}/collections/shop-all`)}
      </div>
    </section>

    <section class="stories">
      ${heading("Real skin stories", "Fits Into Real Skin Routines")}
      <div class="stamps">
        ${[...STORIES, ...STORIES]
          .map(
            ([img, quote, name, product], i) => `<figure class="stamp perf${i % 2 ? " tilt-r" : ""}"${i >= STORIES.length ? ' aria-hidden="true"' : ""}>
          <span class="stamp-photo"><img src="${asset(img)}" alt="" loading="lazy"><img class="stamp-shell" src="${asset("stamp-shell")}" alt="" loading="lazy"></span>
          <blockquote><span class="q">“</span>${esc(quote)}</blockquote>
          <figcaption><b>${name}</b><span>${product}</span><span class="stars" aria-label="5 stars">★★★★★</span></figcaption>
        </figure>`
          )
          .join("\n        ")}
      </div>
    </section>

    <section class="collection singles">
      ${heading("The barrier ritual", "Built For Skin In Its Element")}
      <div class="rail">${SINGLES_ORDER.map((h) => card(byHandle(h))).join("")}
      </div>
    </section>

    <div class="marquee" aria-hidden="true">
      <div class="marquee-track">${[0, 1, 2, 3].map(() => MARQUEE.map((m) => `<span>${m}<img src="${asset("shell-icon")}" alt=""></span>`).join("")).join("")}</div>
    </div>

    <section class="story">
      <img class="founder" src="${asset("founder")}" alt="Jinsoon, founder of ISLAND" loading="lazy">
      <div class="story-card perf">
        <p class="eyebrow left">Our story</p>
        <blockquote>My mother taught me that skin doesn’t need fixing. It needs care, patience, and time. That belief became ISLAND Beauty.</blockquote>
        <p class="story-by">- Jinsoon<br>Founder of ISLAND</p>
        ${pill("Learn More", `${REAL}/pages/our-story`)}
      </div>
    </section>

    <section class="videos">
      ${heading("Textures, rituals, results", "Worn Daily &amp; Loved")}
      <div class="video-rail">
        ${[1, 2, 3, 4, 5]
          .map(
            (n) => `<a class="video" href="${REAL}/" ${ext} aria-label="Watch on islandbeauty.in"><img src="${asset(`video-${n}`)}" alt="" loading="lazy"><span class="video-sound">${icon.sound}</span><span class="video-go">${arrow}</span></a>`
          )
          .join("\n        ")}
      </div>
    </section>

    <section class="statement">
      <h2 class="h2">Skincare that<br>protects before it perfects.</h2>
      <p>Because healthy skin starts with a strong barrier.</p>
      ${pill("Shop Now", `${REAL}/collections/shop-all`)}
    </section>

    <section class="collection combos">
      ${heading("The barrier duo", "Made To Work Better Together")}
      <div class="rail">${COMBOS_ORDER.map((h) => card(byHandle(h))).join("")}
      </div>
    </section>

    <section class="visa">
      <div class="visa-copy">
        <h2 class="h2 left visa-title">The ISLAND<br>Visa</h2>
        <p>Earn Island Coins with every purchase and unlock exclusive rewards, early access, member-only offers, and barrier-first skincare perks.</p>
        ${pill("Join the Island Now", `${REAL}/pages/rewards`)}
      </div>
      <img class="visa-card" src="${asset("visa-card")}" alt="ISLAND arrival visa card" loading="lazy">
    </section>

    <section class="notes">
      ${heading("Everything that your skin wants to know", "Notes From The Island")}
      <div class="notes-grid">
        ${BLOGS.map(
          ([img, date, title, slug]) => `<a class="note" href="${REAL}/blogs/news/${slug}" ${ext}>
          <span class="note-img"><img src="${asset(img)}" alt="" loading="lazy"></span>
          <span class="note-body"><span class="note-date">${date}</span><span class="note-title">${esc(title)}</span></span>
        </a>`
        ).join("\n        ")}
      </div>
      <a class="view-all" href="${REAL}/blogs/news" ${ext}>View All</a>
    </section>
  </main>

  <footer class="footer">
    <div class="footer-inner">
      <div class="footer-brand">
        <img src="${asset("logo")}" alt="ISLAND Beauty" width="136" height="50" class="footer-logo">
        <p class="footer-join">Join The Ritual</p>
        <p class="footer-text">Barrier-first skincare insights, product drops, and thoughtful rituals delivered occasionally.</p>
        <a class="footer-email" href="${REAL}/#footer" ${ext}><span>Email address</span><span aria-hidden="true">›</span></a>
        <div class="footer-social">
          <a href="https://www.facebook.com/profile.php?id=61571837045190" ${ext} aria-label="Facebook">${icon.fb}</a>
          <a href="https://www.instagram.com/islandbeauty.in/" ${ext} aria-label="Instagram">${icon.ig}</a>
        </div>
      </div>
      <nav class="footer-col"><h4>Shop</h4>
        <a href="${REAL}/products/clean-in-a-melt-hydrating-cleanser" ${ext}>Clean in a melt</a>
        <a href="${REAL}/products/purity-in-a-drop-toner-essence" ${ext}>Purity in a drop</a>
        <a href="${REAL}/products/morning-dew-barrier-defence-moisturiser" ${ext}>Morning Dew Moisturiser</a>
        <a href="${REAL}/products/dew-drop-hydrating-glow-serum" ${ext}>Dew Drop Serum</a>
        <a href="${REAL}/products/melt-on-hydrating-lip-repair-balm" ${ext}>Melt On Lips</a>
        <a href="${REAL}/collections/combos" ${ext}>Combos</a>
        <a href="${REAL}/collections/shop-all" ${ext}>Shop all</a>
      </nav>
      <nav class="footer-col"><h4>ISLAND</h4>
        <a href="${REAL}/pages/our-story" ${ext}>About ISLAND</a>
        <a href="${REAL}/pages/rewards" ${ext}>The ISLAND Visa</a>
        <a href="${REAL}/pages/ingredients" ${ext}>Ingredients Glossary</a>
        <a href="${REAL}/blogs/news" ${ext}>Blog</a>
      </nav>
      <nav class="footer-col"><h4>Policy</h4>
        <a href="${REAL}/policies/privacy-policy" ${ext}>Privacy Policy</a>
        <a href="${REAL}/policies/shipping-policy" ${ext}>Shipping Policy</a>
        <a href="${REAL}/policies/refund-policy" ${ext}>Refund Policy</a>
        <a href="${REAL}/policies/terms-of-service" ${ext}>Terms of Service</a>
      </nav>
    </div>
    <p class="footer-bottom">© 2026 Islandbeauty</p>
  </footer>

  <button type="button" class="dash-btn" data-dashboard-open aria-haspopup="dialog">
    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>
    <span>See Isla's dashboard</span>
  </button>

  <!-- Pitch-only sign-in: the email is fixed and nothing is checked; the
       button opens the read-only showcase dashboard (contact details hidden). -->
  <dialog class="dash-dialog" data-dashboard-dialog aria-labelledby="dash-title">
    <form method="dialog" class="dash-form" data-dashboard-form>
      <button type="submit" value="close" class="dash-close" aria-label="Close" formnovalidate>×</button>
      <img src="isla.svg" alt="" width="56" height="56" class="dash-avatar">
      <p class="dash-kicker">ISLAND Beauty · Owner dashboard</p>
      <h2 id="dash-title">See what shoppers asked Isla</h2>
      <p class="dash-sub">Conversations, most recommended products, tribe invites and the questions Isla couldn't answer.</p>
      <label for="dash-email">Email</label>
      <div class="dash-field">
        <input id="dash-email" type="email" value="dashboard@islandbeauty.in" readonly aria-readonly="true">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>
      </div>
      <p class="dash-hint">Demo access, pre-filled for the ISLAND team.</p>
      <button type="submit" value="open" class="dash-go">Open dashboard <span aria-hidden="true">→</span></button>
    </form>
  </dialog>

  <aside class="demo-note" data-demo-note>
    <button type="button" class="demo-toggle" aria-expanded="false" aria-controls="demo-text">
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>
      <span>Concept demo</span>
    </button>
    <p id="demo-text" class="demo-text">
      Concept demo by <a href="https://www.codelifewithharsh.com" ${ext}>Harsh Goyal</a> · not affiliated with ISLAND Beauty ·
      <a href="${REAL}" ${ext}>Shop the real store ↗</a>
    </p>
  </aside>

  <script>
    // Header turns to frosted glass once the page scrolls.
    var topBar = document.querySelector(".top");
    function onScroll() { topBar.classList.toggle("scrolled", window.scrollY > 40); }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Demo notice: full text on wide screens, tap to expand on phones.
    var note = document.querySelector("[data-demo-note]");
    var toggle = note.querySelector(".demo-toggle");
    toggle.addEventListener("click", function () {
      var open = note.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    // Isla, the AI shopping assistant (front desk widget). Local preview uses the local app.
    (function () {
      var local = /^(localhost|127\\.0\\.0\\.1)$/.test(location.hostname);
      var host = local ? "http://localhost:3000" : "https://www.codelifewithharsh.com";
      var s = document.createElement("script");
      s.src = host + "/desk/widget.js?key=${SITE_KEY}";
      s.async = true;
      s.dataset.name = "Isla";
      s.dataset.icon = host + "/desk/islandbeauty/isla.svg";
      s.dataset.teaser = "Hi, I'm Isla 🐚 Need help finding your barrier ritual?";
      s.dataset.color = "#003550";
      s.dataset.panel = "#eef6fb";
      s.dataset.border = "#cfe3ef";
      document.body.appendChild(s);
      // Dashboard: the floating button opens the sign-in dialog; "Open dashboard" opens the showcase.
      var dialog = document.querySelector("[data-dashboard-dialog]");
      var dashUrl = host + "/desk/showcase?key=${SITE_KEY}";
      document.querySelector("[data-dashboard-open]").addEventListener("click", function () {
        dialog.showModal();
        dialog.querySelector(".dash-go").focus();
      });
      dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
      dialog.querySelector("[data-dashboard-form]").addEventListener("submit", function (e) {
        if (e.submitter && e.submitter.value === "open") window.open(dashUrl, "_blank", "noopener");
      });
    })();
  </script>
</body>
</html>
`;

writeFileSync(path.join(OUT, "index.html"), html);
console.log(`islandbeauty-site/index.html: ${SINGLES_ORDER.length} singles, ${COMBOS_ORDER.length} combos`);
