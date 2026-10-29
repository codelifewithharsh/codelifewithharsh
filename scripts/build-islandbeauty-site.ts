// npm run islandbeauty-site:build
// Generates the one-page ISLAND Beauty look-alike (islandbeauty-site/index.html)
// for the concept demo at islandbeauty.codelifewithharsh.com. Products come
// from islandbeauty-site/catalog.json (npm run desk:scrape-islandbeauty);
// every product, nav and footer link opens the real islandbeauty.in page.
// Output is committed; the Vercel project serves islandbeauty-site/ as-is.

import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { CatalogItem } from "./desk-scrape-islandbeauty";

const OUT = path.resolve("islandbeauty-site");
const SITE_KEY = "pk_islandbeauty_123440b793dbe9bca10cb951";
const REAL = "https://www.islandbeauty.in";

const catalog = JSON.parse(readFileSync(path.join(OUT, "catalog.json"), "utf8")) as CatalogItem[];
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const inr = (n: number) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
const ext = `target="_blank" rel="noopener"`;

const ESSENTIALS: [string, string, string, string][] = [
  ["Clean in a Melt", "The Barrier Cleanse", "mockup-cleanser.png", "clean-in-a-melt-hydrating-cleanser"],
  ["Purity in a Drop", "The Barrier Reset", "mockup-toner.png", "purity-in-a-drop-toner-essence"],
  ["Dew Drop", "The Barrier Repair", "mockup-serum.png", "dew-drop-hydrating-glow-serum"],
  ["Morning Dew", "The Barrier Defense", "mockup-moisturiser.png", "morning-dew-barrier-defence-moisturiser"],
  ["Melt On", "Barrier-first lip treatment", "mockup-lipbalm.png", "melt-on-hydrating-lip-repair-balm"],
];

const NAV: [string, string][] = [
  ["Singles", `${REAL}/collections/singles`],
  ["Combos", `${REAL}/collections/combos`],
  ["Ingredients", `${REAL}/pages/ingredients`],
  ["About Us", `${REAL}/pages/our-story`],
  ["FAQ's", `${REAL}/pages/faq`],
];

const card = (p: CatalogItem) => `
        <a class="card" href="${p.url}" ${ext}>
          <span class="card-img"><img src="images/${p.image}" alt="${esc(p.name)}" loading="lazy" width="600" height="750"></span>
          <span class="card-body">
            <span class="card-tag">${esc(p.tagline || (p.kind === "combo" ? "Combo set" : ""))}</span>
            <span class="card-name">${esc(p.name)}</span>
            <span class="card-price"><b>${inr(p.price)}</b>${p.compareAt ? ` <s>${inr(p.compareAt)}</s> <em>${Math.round((1 - p.price / p.compareAt) * 100)}% off</em>` : ""}</span>
          </span>
          <span class="card-add" aria-hidden="true">+</span>
        </a>`;

const singles = catalog.filter((p) => p.kind === "single");
const combos = catalog.filter((p) => p.kind === "combo");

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
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <div class="demo-bar">
    Concept demo by <a href="https://www.codelifewithharsh.com" ${ext}>Harsh Goyal</a> · not affiliated with ISLAND Beauty ·
    <a href="${REAL}" ${ext}>Shop the real store ↗</a>
  </div>
  <div class="announce" aria-label="Store highlights">
    <div class="announce-track">
      ${[0, 1].map(() => `<span>Co-founded &amp; formulated by Korean skincare expert Jinsoon Lee</span><span>Free Shipping · COD Available · 7-Day Easy Returns</span><span>Free ISLAND pouch on orders above ₹1,999</span>`).join("")}
    </div>
  </div>

  <header class="header">
    <a class="header-shop" href="${REAL}/collections/all" ${ext}><span class="burger" aria-hidden="true"></span>Shop All</a>
    <nav class="header-nav" aria-label="Main">${NAV.map(([l, h]) => `<a href="${h}" ${ext}>${l}</a>`).join("")}</nav>
    <a class="logo" href="/" aria-label="ISLAND Beauty home"><img src="assets/logo.png" alt="ISLAND" width="136" height="50"></a>
    <div class="header-icons">
      <a href="${REAL}/search" ${ext} aria-label="Search"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></a>
      <a href="${REAL}/account" ${ext} aria-label="Account"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg></a>
      <a href="${REAL}/cart" ${ext} class="cart"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 7h12l-1 13H7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>Cart</a>
    </div>
  </header>

  <main>
    <section class="hero">
      <h1 class="hero-title">BARRIER FIRST</h1>
      <img class="hero-bottle" src="assets/hero-toner.png" alt="Purity in a Drop toner" width="700" height="1049">
      <p class="hero-left">Korean-inspired formulas, adapted for Indian skin.</p>
      <p class="hero-right">Deep hydration. Strengthened barrier. Everyday calm.</p>
      <a class="pill hero-cta" href="#essentials">Explore the Ritual <span class="pill-arrow">↗</span></a>
    </section>

    <section class="essentials" id="essentials">
      <p class="eyebrow">Discover the ritual</p>
      <h2 class="serif">Your ISLAND Essentials</h2>
      <div class="ess-row">
        ${ESSENTIALS.map(
          ([name, sub, img, handle]) => `<a class="ess" href="${REAL}/products/${handle}" ${ext}>
          <img src="assets/${img}" alt="${esc(name)}" loading="lazy">
          <span class="ess-name serif">${name}</span><span class="ess-sub">${sub}</span></a>`
        ).join("\n        ")}
      </div>
    </section>

    <section class="cbm">
      <p class="eyebrow">Core Barrier Matrix™</p>
      <h2 class="serif">Dual Barrier Matrix</h2>
      <p class="lead">Powered by Ceramide Lipid Layer (CBM-A) to rebuild and deeply hydrate and Ectoin Stress Shield (CBM-B) to protect against environmental stressors.</p>
      <div class="cbm-grid">
        <div class="cbm-card"><span class="cbm-badge">CBM A</span><h3 class="serif">Repair</h3><p>Repairs your skin barrier and brings it back to its healthiest state.</p></div>
        <div class="cbm-card"><span class="cbm-badge">CBM B</span><h3 class="serif">Defend</h3><p>Locks in hydration and protects your skin from everyday damage.</p></div>
      </div>
      <a class="pill" href="${REAL}/pages/ingredients" ${ext}>Learn More <span class="pill-arrow">↗</span></a>
    </section>

    <section class="shop" id="shop">
      <p class="eyebrow">The barrier ritual</p>
      <h2 class="serif">Built For Skin In Its Element</h2>
      <div class="grid">${singles.map(card).join("")}
      </div>
    </section>

    <section class="banner">
      <img src="assets/ritual-banner.jpg" alt="" loading="lazy">
      <div class="banner-copy">
        <h2 class="serif">Skincare that protects before it perfects.</h2>
        <p>Because healthy skin starts with a strong barrier.</p>
        <a class="pill" href="${REAL}/collections/all" ${ext}>Shop Now <span class="pill-arrow">↗</span></a>
      </div>
    </section>

    <section class="shop">
      <p class="eyebrow">The barrier duos</p>
      <h2 class="serif">Made To Work Better Together</h2>
      <div class="grid">${combos.map(card).join("")}
      </div>
    </section>

    <section class="story">
      <div class="story-card">
        <p class="eyebrow">Our story</p>
        <blockquote class="serif">My mother taught me that skin doesn't need fixing. It needs care, patience, and time. That belief became ISLAND Beauty.</blockquote>
        <p class="story-by serif">- Jinsoon<br>Founder of ISLAND</p>
        <a class="pill" href="${REAL}/pages/our-story" ${ext}>Read our story <span class="pill-arrow">↗</span></a>
      </div>
    </section>
  </main>

  <footer class="footer">
    <div class="footer-inner">
      <div class="footer-brand">
        <img src="assets/logo.png" alt="ISLAND" width="136" height="50" class="footer-logo">
        <p class="serif footer-join">Join The Ritual</p>
        <p>Barrier-first skincare insights, product drops, and thoughtful rituals delivered occasionally.</p>
        <button type="button" class="pill footer-isla" data-open-isla>Ask Isla 🐚 <span class="pill-arrow">↗</span></button>
      </div>
      <div><h4>Shop</h4>${ESSENTIALS.map(([n, , , h]) => `<a href="${REAL}/products/${h}" ${ext}>${n}</a>`).join("")}<a href="${REAL}/collections/combos" ${ext}>Combos</a><a href="${REAL}/collections/all" ${ext}>Shop all</a></div>
      <div><h4>ISLAND</h4><a href="${REAL}/pages/our-story" ${ext}>About ISLAND</a><a href="${REAL}/pages/ingredients" ${ext}>Ingredients Glossary</a><a href="${REAL}/blogs/news" ${ext}>Blog</a><a href="${REAL}/pages/faq" ${ext}>FAQ</a></div>
      <div><h4>Policy</h4><a href="${REAL}/policies/privacy-policy" ${ext}>Privacy Policy</a><a href="${REAL}/policies/shipping-policy" ${ext}>Shipping Policy</a><a href="${REAL}/policies/refund-policy" ${ext}>Refund Policy</a><a href="${REAL}/policies/terms-of-service" ${ext}>Terms of Service</a></div>
    </div>
    <p class="footer-demo">Concept demo built by <a href="https://www.codelifewithharsh.com" ${ext}>Harsh Goyal</a> to show an AI shopping assistant. Not affiliated with or endorsed by ISLAND Beauty. Product names, images and prices belong to ISLAND Beauty; buy on <a href="${REAL}" ${ext}>islandbeauty.in</a>.</p>
  </footer>

  <script>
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
      document.querySelectorAll("[data-open-isla]").forEach(function (b) {
        b.addEventListener("click", function () {
          var w = document.querySelector("[data-desk-widget]");
          var btn = w && w.shadowRoot && w.shadowRoot.querySelector(".btn");
          if (btn && btn.getAttribute("aria-expanded") !== "true") btn.click();
        });
      });
    })();
  </script>
</body>
</html>
`;

writeFileSync(path.join(OUT, "index.html"), html);
console.log(`islandbeauty-site/index.html: ${singles.length} singles, ${combos.length} combos`);
