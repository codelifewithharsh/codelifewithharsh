/*! AI front desk widget. Usage:
 *  <script src="https://www.codelifewithharsh.com/desk/widget.js?key=SITE_KEY" async></script>
 * Adds a chat bubble (bottom-right). The chat itself runs in an iframe on the
 * desk's own origin; postMessage is used only for open/close/resize.
 * Optional look (all data-* attributes on the script tag):
 *  data-icon     image URL for the bubble (a mascot), instead of the chat icon
 *  data-name     assistant name, used in labels ("Chat with Isla")
 *  data-teaser   short message that pops up beside the bubble after a few seconds
 *  data-color    bubble background · data-panel  panel background · data-border  panel border
 */
(function () {
  "use strict";
  if (window.__deskWidget) return;
  if (window.top !== window.self) return; // never inside the chat iframe (or any frame)
  if (/^\/desk\//.test(location.pathname)) return; // not on the desk's own pages

  var script =
    document.currentScript ||
    document.querySelector('script[src*="/desk/widget.js"]');
  if (!script || !script.src) return;
  var src = new URL(script.src, location.href);
  var key = src.searchParams.get("key");
  if (!key) return;
  var host = src.origin;
  window.__deskWidget = true;
  var ds = script.dataset || {};
  var label = ds.name ? "Chat with " + ds.name : "Chat with our AI assistant";
  var safeColor = function (c) { return c && /^#[0-9a-f]{3,8}$/i.test(c) ? c : null; };

  var css =
    ":host{all:initial}" +
    ".btn{position:fixed;right:20px;bottom:20px;width:56px;height:56px;border-radius:50%;border:0;cursor:pointer;" +
    "background:#0071e3;color:#fff;box-shadow:0 8px 24px rgba(0,0,0,.28);display:flex;align-items:center;justify-content:center;" +
    "z-index:2147483646;transition:transform .15s ease}" +
    ".btn:hover{transform:scale(1.06)}.btn:focus-visible{outline:3px solid #2997ff;outline-offset:3px}" +
    ".panel{position:fixed;right:20px;bottom:88px;width:380px;height:min(640px,calc(100vh - 110px));border-radius:16px;" +
    "overflow:hidden;box-shadow:0 16px 48px rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.14);box-sizing:border-box;background:#1d1d1f;z-index:2147483647;" +
    "opacity:0;transform:translateY(12px);pointer-events:none;transition:opacity .18s ease,transform .18s ease}" +
    ".panel.open{opacity:1;transform:none;pointer-events:auto}" +
    "iframe{position:absolute;inset:0;border:0;width:100%;height:100%;display:block;background:#1d1d1f;opacity:0;transition:opacity .2s ease}" +
    ".panel.ready iframe{opacity:1}" +
    // Loading skeleton, shown until the chat iframe has loaded. Mirrors the chat's layout.
    ".ld{position:absolute;inset:0;display:flex;flex-direction:column;transition:opacity .2s ease}" +
    ".panel.ready .ld{opacity:0;visibility:hidden;transition:opacity .2s ease,visibility 0s .2s}" +
    ".ld-h{display:flex;flex-direction:column;gap:7px;padding:14px 16px;border-bottom:1px solid rgba(255,255,255,.1)}" +
    ".ld-b{flex:1;padding:16px;display:flex;flex-direction:column;gap:10px}" +
    ".ld-m{background:#272729;border-radius:16px 16px 16px 6px;padding:14px 16px;width:78%;display:flex;flex-direction:column;gap:8px}" +
    ".ld-c{display:flex;gap:8px;flex-wrap:wrap}" +
    ".ld-f{border-top:1px solid rgba(255,255,255,.1);padding:12px;display:flex;gap:8px}" +
    ".sk{position:relative;overflow:hidden;background:rgba(255,255,255,.07);border-radius:6px}" +
    ".sk::after{content:'';position:absolute;inset:0;transform:translateX(-100%);" +
    "background:linear-gradient(90deg,transparent,rgba(255,255,255,.08),transparent);animation:sw 1.6s ease-in-out infinite}" +
    "@keyframes sw{to{transform:translateX(100%)}}" +
    // Phones: a floating card above the button (page stays visible behind it),
    // clear of the home indicator; the keyboard handler below lifts it.
    "@media (max-width:639px){.btn{right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px))}" +
    ".panel{right:12px;bottom:calc(84px + env(safe-area-inset-bottom,0px));width:min(380px,calc(100vw - 24px));" +
    "height:min(560px,calc(100vh - 120px));height:min(560px,calc(100dvh - 120px))}}" +
    "@media (prefers-reduced-motion:reduce){.btn,.panel,iframe,.ld{transition:none}.sk::after{display:none}}";

  // Optional look from data-* attributes (defaults above stay as they are).
  if (safeColor(ds.color)) css += ".btn{background:" + ds.color + "}";
  if (safeColor(ds.panel)) css += ".panel,iframe{background:" + ds.panel + "}.ld-m{background:rgba(0,53,80,.06)}.sk{background:rgba(0,53,80,.08)}";
  if (safeColor(ds.border)) css += ".panel{border-color:" + ds.border + "}.ld-h,.ld-f{border-color:" + ds.border + "}";
  if (ds.icon) {
    css +=
      ".btn{width:64px;height:64px;padding:0;background:transparent;box-shadow:0 10px 28px rgba(0,53,80,.35);animation:bob 3.2s ease-in-out infinite}" +
      ".btn img{width:100%;height:100%;border-radius:50%;display:block}" +
      ".btn.open{background:" + (safeColor(ds.color) || "#003550") + ";animation:none}" +
      "@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}" +
      ".tz{position:fixed;right:96px;bottom:30px;max-width:230px;background:#fff;color:#003550;font:500 14px/1.4 Manrope,system-ui,sans-serif;" +
      "padding:12px 30px 12px 14px;border-radius:16px 16px 4px 16px;box-shadow:0 10px 30px rgba(0,53,80,.22);z-index:2147483646;cursor:pointer;" +
      "opacity:0;transform:translateY(8px) scale(.96);transition:opacity .25s ease,transform .25s ease;pointer-events:none}" +
      ".tz.show{opacity:1;transform:none;pointer-events:auto}" +
      ".tz-x{position:absolute;top:4px;right:6px;border:0;background:none;color:#5e7f93;font-size:16px;cursor:pointer;padding:2px 6px}" +
      "@media (max-width:639px){.tz{right:88px;bottom:calc(24px + env(safe-area-inset-bottom,0px))}}" +
      "@media (prefers-reduced-motion:reduce){.btn{animation:none}.tz{transition:none}}";
  }

  function bone(w, h, extra) {
    return '<div class="sk" style="width:' + w + ";height:" + h + "px" + (extra || "") + '"></div>';
  }
  var loaderHtml =
    '<div class="ld" aria-hidden="true">' +
    '<div class="ld-h">' + bone("45%", 13) + bone("62%", 9) + "</div>" +
    '<div class="ld-b"><div class="ld-m">' + bone("100%", 10) + bone("92%", 10) + bone("55%", 10) + "</div>" +
    '<div class="ld-c">' + bone("120px", 30, ";border-radius:999px") + bone("150px", 30, ";border-radius:999px") +
    bone("100px", 30, ";border-radius:999px") + "</div></div>" +
    '<div class="ld-f">' + bone("100%", 38, ";border-radius:12px;flex:1") + bone("64px", 38, ";border-radius:12px") + "</div>" +
    "</div>";

  var chatIcon = ds.icon
    ? '<img alt="" src="' + String(ds.icon).replace(/"/g, "&quot;") + '">'
    : '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>';
  var closeIcon =
    '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';

  var root = document.createElement("div");
  root.setAttribute("data-desk-widget", "");
  var shadow = root.attachShadow({ mode: "open" });
  var style = document.createElement("style");
  style.textContent = css;

  var panel = document.createElement("div");
  panel.className = "panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", label);
  panel.setAttribute("aria-hidden", "true");
  panel.setAttribute("aria-busy", "true");
  panel.innerHTML = loaderHtml;

  var btn = document.createElement("button");
  btn.className = "btn";
  btn.type = "button";
  btn.setAttribute("aria-label", ds.name ? "Open chat with " + ds.name : "Open chat");
  btn.setAttribute("aria-expanded", "false");
  btn.innerHTML = chatIcon;

  shadow.appendChild(style);
  shadow.appendChild(panel);
  shadow.appendChild(btn);

  // Teaser bubble beside a mascot icon: once per browser session, after a pause.
  var teaser = null;
  if (ds.icon && ds.teaser) {
    var seen = false;
    try { seen = sessionStorage.getItem("desk-teaser") === "1"; } catch (e) {}
    if (!seen) {
      teaser = document.createElement("div");
      teaser.className = "tz";
      teaser.setAttribute("role", "button");
      teaser.setAttribute("tabindex", "0");
      teaser.textContent = ds.teaser;
      var x = document.createElement("button");
      x.className = "tz-x";
      x.type = "button";
      x.setAttribute("aria-label", "Dismiss");
      x.textContent = "×";
      teaser.appendChild(x);
      shadow.appendChild(teaser);
      x.addEventListener("click", function (e) { e.stopPropagation(); hideTeaser(); });
      teaser.addEventListener("click", function () { setOpen(true); });
      teaser.addEventListener("pointerenter", ensureFrame, { once: true });
      setTimeout(function () { if (teaser && !isOpen) teaser.classList.add("show"); }, 3500);
    }
  }
  function hideTeaser() {
    if (!teaser) return;
    teaser.classList.remove("show");
    try { sessionStorage.setItem("desk-teaser", "1"); } catch (e) {}
  }

  var iframe = null;
  var isOpen = false;

  function ensureFrame() {
    if (iframe) return;
    iframe = document.createElement("iframe");
    iframe.title = label;
    iframe.src = host + "/desk/embed?key=" + encodeURIComponent(key);
    iframe.setAttribute("allow", "clipboard-write");
    iframe.addEventListener("load", function () {
      panel.classList.add("ready");
      panel.removeAttribute("aria-busy");
    }, { once: true });
    panel.appendChild(iframe);
  }

  function setOpen(open) {
    isOpen = open;
    if (open) ensureFrame();
    panel.classList.toggle("open", open);
    panel.setAttribute("aria-hidden", open ? "false" : "true");
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.setAttribute("aria-label", open ? "Close chat" : "Open chat");
    btn.innerHTML = open ? closeIcon : chatIcon;
    btn.classList.toggle("open", open);
    if (open) hideTeaser();
    if (open) {
      setTimeout(function () {
        try { iframe.focus(); } catch (e) {}
      }, 50);
    } else {
      btn.focus();
    }
  }

  btn.addEventListener("click", function () { setOpen(!isOpen); });
  // Start loading the chat as soon as the visitor shows intent (hover or
  // keyboard focus), so it's usually ready by the time they click.
  btn.addEventListener("pointerenter", ensureFrame, { once: true });
  btn.addEventListener("focus", ensureFrame, { once: true });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && isOpen) setOpen(false);
  });

  window.addEventListener("message", function (e) {
    if (e.origin !== host || !iframe || e.source !== iframe.contentWindow) return;
    var data = e.data || {};
    if (data.type === "desk:ready") { frameReady = true; flushAsk(); }
    else if (data.type === "desk:close") setOpen(false);
    else if (data.type === "desk:open") setOpen(true);
    else if (data.type === "desk:resize" && typeof data.height === "number" && window.innerWidth >= 640) {
      panel.style.height = Math.max(320, Math.min(data.height, window.innerHeight - 110)) + "px";
    }
  });

  // Host page buttons can open the chat with a question:
  //   window.__deskAsk = "What do you charge?"; window.dispatchEvent(new Event("desk:ask"));
  // The question waits until the chat inside the iframe says it is ready.
  var pendingAsk = null;
  var frameReady = false;
  function flushAsk() {
    if (!pendingAsk || !frameReady || !iframe) return;
    iframe.contentWindow.postMessage({ type: "desk:ask", text: pendingAsk }, host);
    pendingAsk = null;
  }
  function takeAsk() {
    var q = window.__deskAsk;
    window.__deskAsk = undefined;
    if (typeof q !== "string" || !q.trim()) return;
    pendingAsk = q.trim().slice(0, 200);
    setOpen(true);
    flushAsk();
  }
  window.addEventListener("desk:ask", takeAsk);

  // Phones: when the on-screen keyboard opens, the visual viewport shrinks but
  // fixed elements don't move, so lift the card above the keyboard.
  var vv = window.visualViewport;
  function fitToKeyboard() {
    if (!vv || window.innerWidth >= 640) return;
    var keyboard = window.innerHeight - (vv.height + vv.offsetTop);
    if (isOpen && keyboard > 80) {
      panel.style.bottom = keyboard + 8 + "px";
      panel.style.height = Math.max(240, Math.min(560, vv.height - 16)) + "px";
    } else {
      panel.style.bottom = "";
      panel.style.height = "";
    }
  }
  if (vv) {
    vv.addEventListener("resize", fitToKeyboard);
    vv.addEventListener("scroll", fitToKeyboard);
  }

  function mount() { document.body.appendChild(root); takeAsk(); }
  if (document.body) mount();
  else document.addEventListener("DOMContentLoaded", mount);
})();
