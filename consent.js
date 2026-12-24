/*! INOVEX Academy cookie consent. Google Tag Manager loads only after the visitor accepts.
 * Reopen the choice with INOVEXConsent.open() or the "Cookie settings" link in the footer. */
(function () {
  var GTM = "GTM-5VDGJDK5", KEY = "inovex-consent", loaded = false, bar = null;
  var T = {
    en: { t: "We use Google Analytics cookies to see how the site is used and improve it. They are off unless you accept.", y: "Accept", n: "Decline", s: "Cookie settings" },
    ar: { t: "نستخدم ملفات تعريف الارتباط من Google Analytics لمعرفة كيفية استخدام الموقع وتحسينه. وهي متوقفة ما لم توافق.", y: "أوافق", n: "أرفض", s: "إعدادات ملفات تعريف الارتباط" },
    ur: { t: "ہم Google Analytics کوکیز استعمال کرتے ہیں تاکہ دیکھ سکیں کہ سائٹ کیسے استعمال ہوتی ہے اور اسے بہتر بنائیں۔ آپ کی اجازت کے بغیر یہ بند رہتی ہیں۔", y: "منظور ہے", n: "نامنظور", s: "کوکی کی ترتیبات" },
    hi: { t: "हम Google Analytics कुकीज़ का उपयोग यह देखने के लिए करते हैं कि साइट कैसे इस्तेमाल होती है और उसे बेहतर बनाने के लिए। आपकी सहमति के बिना ये बंद रहती हैं।", y: "स्वीकार करें", n: "अस्वीकार करें", s: "कुकी सेटिंग" }
  };
  window.dataLayer = window.dataLayer || [];
  function L() { return T[(document.documentElement.lang || "en").slice(0, 2)] || T.en; }
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function load() {
    if (loaded) return; loaded = true;
    window.dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
    var s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtm.js?id=" + GTM; document.head.appendChild(s);
  }
  function forget() {
    var h = location.hostname, d = ["", "; domain=" + h, "; domain=.inovex-group.com"];
    document.cookie.split("; ").forEach(function (c) { var n = c.split("=")[0]; if (/^_ga/.test(n)) d.forEach(function (x) { document.cookie = n + "=; path=/; max-age=0" + x; }); });
  }
  function chat() { var c = document.getElementById("ixb-btn"); if (c) c.style.bottom = bar ? (bar.offsetHeight + 14) + "px" : ""; }
  function text() { var t = L(); if (bar) { bar.dir = document.documentElement.dir || "ltr"; bar.children[0].textContent = t.t; bar.children[1].textContent = t.n; bar.children[2].textContent = t.y; } var a = document.getElementById("inx-cc-link"); if (a) a.textContent = t.s; chat(); }
  function choose(v) {
    set(v); if (bar) { bar.remove(); bar = null; } chat();
    if (v === "yes") load(); else { forget(); if (loaded) location.reload(); }
  }
  function open() {
    if (bar) return;
    bar = document.createElement("div"); bar.id = "inx-cc"; bar.setAttribute("role", "region"); bar.setAttribute("aria-label", "Cookies");
    bar.innerHTML = "<p></p><button type=button></button><button type=button></button>";
    bar.children[1].onclick = function () { choose("no"); }; bar.children[2].onclick = function () { choose("yes"); };
    document.body.appendChild(bar); text();
  }
  function start() {
    var st = document.createElement("style");
    st.textContent = "#inx-cc{position:fixed;left:0;right:0;bottom:0;z-index:2147482000;background:#1D1E21;color:#fff;border-top:3px solid #C9A24A;padding:14px 18px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:center;font-size:14px;line-height:1.5}#inx-cc p{margin:0;flex:1 1 300px;max-width:760px}#inx-cc button{min-height:44px;min-width:110px;padding:8px 18px;border-radius:8px;border:1px solid #C9A24A;background:#1D1E21;color:#fff;font:inherit;font-weight:600;cursor:pointer}#inx-cc button:focus-visible{outline:3px solid #fff}#inx-cc-link{background:none;border:0;padding:0;color:inherit;font:inherit;text-decoration:underline;cursor:pointer}@media print{#inx-cc{display:none}}";
    document.head.appendChild(st);
    var f = document.querySelector("footer .in");
    if (f && !document.getElementById("inx-cc-link")) { var a = document.createElement("button"); a.type = "button"; a.id = "inx-cc-link"; a.onclick = open; f.appendChild(a); }
    if (!get()) open(); text();
    new MutationObserver(text).observe(document.documentElement, { attributes: true, attributeFilter: ["lang", "dir"] });
    window.addEventListener("load", chat); window.addEventListener("resize", chat); setTimeout(chat, 1500);
  }
  if (get() === "yes") load(); else forget();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  window.INOVEXConsent = { open: open };
})();
