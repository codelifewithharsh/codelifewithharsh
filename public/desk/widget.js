/*! AI front desk widget. Usage:
 *  <script src="https://www.codelifewithharsh.com/desk/widget.js?key=SITE_KEY" async></script>
 * Adds a chat bubble (bottom-right). The chat itself runs in an iframe on the
 * desk's own origin; postMessage is used only for open/close/resize.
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

  var chatIcon =
    '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>';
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
  panel.setAttribute("aria-label", "Chat with our AI assistant");
  panel.setAttribute("aria-hidden", "true");
  panel.setAttribute("aria-busy", "true");
  panel.innerHTML = loaderHtml;

  var btn = document.createElement("button");
  btn.className = "btn";
  btn.type = "button";
  btn.setAttribute("aria-label", "Open chat");
  btn.setAttribute("aria-expanded", "false");
  btn.innerHTML = chatIcon;

  shadow.appendChild(style);
  shadow.appendChild(panel);
  shadow.appendChild(btn);

  var iframe = null;
  var isOpen = false;

  function ensureFrame() {
    if (iframe) return;
    iframe = document.createElement("iframe");
    iframe.title = "Chat with our AI assistant";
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
    if (data.type === "desk:close") setOpen(false);
    else if (data.type === "desk:open") setOpen(true);
    else if (data.type === "desk:resize" && typeof data.height === "number" && window.innerWidth >= 640) {
      panel.style.height = Math.max(320, Math.min(data.height, window.innerHeight - 110)) + "px";
    }
  });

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

  function mount() { document.body.appendChild(root); }
  if (document.body) mount();
  else document.addEventListener("DOMContentLoaded", mount);
})();
