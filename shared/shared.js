/* WToolsBox shared header + footer loader.
   One header.html and one footer.html feed every page.
   - The last copy is cached for the session so the next page shows it instantly.
   - Space is reserved in CSS (#site-header / #site-footer min-height) so nothing jumps.
   - If the files cannot load, plain working links are shown instead. */
(function () {
  "use strict";
  if (window.__wtbShared) return;
  window.__wtbShared = true;
  var V = "v6", KEY = "wtb-" + V + ":";
  function read(k) { try { return sessionStorage.getItem(KEY + k); } catch (e) { return null; } }
  function write(k, v) { try { sessionStorage.setItem(KEY + k, v); } catch (e) {} }
  var FALLBACK = {
    "site-header": '<header class="site-header"><div class="site-header-inner"><a class="brand" href="/"><span class="brand-orb"></span><span>WTools<b>Box</b></span></a><nav class="main-nav"><a href="/">Home</a><a href="/#all-tools">Tools</a><a href="/games/">Games</a><a href="/articles/">Blog</a><a href="/about/">About</a><a href="/contact/">Contact</a></nav></div></header>',
    "site-footer": '<footer class="site-footer"><nav class="footer-links"><a href="/about/">About Us</a><a href="/contact/">Contact</a><a href="/privacy-policy/">Privacy Policy</a><a href="/terms/">Terms</a><a href="/disclaimer/">Disclaimer</a><a href="/cookie-policy/">Cookie Policy</a></nav></footer>'
  };
  function section() {
    var p = location.pathname;
    if (p === "/" || p === "/index.html") return "home";
    if (p.indexOf("/tools") === 0) return "tools";
    if (p.indexOf("/games") === 0) return "games";
    if (p.indexOf("/articles") === 0) return "articles";
    if (p.indexOf("/about") === 0) return "about";
    if (p.indexOf("/contact") === 0) return "contact";
    return "";
  }
  function decorate(el) {
    var s = section();
    if (s) { var a = el.querySelector('[data-nav="' + s + '"]'); if (a) a.setAttribute("aria-current", "page"); }
    var y = el.querySelector("[data-year]"); if (y) y.textContent = new Date().getFullYear();
  }
  function put(el, html) { el.innerHTML = html; decorate(el); }
  function load(id, url) {
    var el = document.getElementById(id);
    if (!el) return;
    var cached = read(id), shown = false;
    if (cached) { put(el, cached); shown = true; }
    fetch(url, { credentials: "same-origin" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (html) { if (html && html !== cached) { write(id, html); put(el, html); } })
      .catch(function () { if (!shown) put(el, FALLBACK[id]); });
  }
  function init() {
    load("site-header", "/shared/header.html");
    load("site-footer", "/shared/footer.html");
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
