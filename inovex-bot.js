/*! INOVEX Assistant — bilingual (EN/AR) rule-based lead bot. No AI, no fees.
 * Install: set window.INOVEX_BOT = { endpoint: "<Apps Script /exec URL>", site: "website" | "academy" }
 * before this script, or edit CONFIG below.
 */
(function () {
  if (window.__inovexBotLoaded) return; window.__inovexBotLoaded = true;
  var CFG = Object.assign({
    endpoint: "https://script.google.com/macros/s/AKfycbxNV-ZsbHtVOr7_Jt9xiolapGfLboWoLW8GUbLK7L3rNL65ifBbpM-JvLvLchl0Prxd/exec", // Apps Script web app ("" = demo mode)
    site: "website",              // "website" or "academy"
    whatsapp: "966533009892",     // main sales WhatsApp
    academyWhatsapp: "966573534336",
    email: "info@inovex-group.com",
    phone: "+966 11 271 4177",
    onlyHashes: null              // e.g. ["", "#/", "#/request"]: show the button only on these routes
  }, window.INOVEX_BOT || {});

  var C = { ink: "#1D1E21", gold: "#8B6A1F", gold2: "#C9A24A", paper: "#F0EEE9", line: "#D9D4C7" };
  var lang = (document.documentElement.lang || navigator.language || "en").toLowerCase().indexOf("ar") === 0 ? "ar" : "en";
  // L-2652-12: on the powder coating lines pages the bot opens on that topic (Arabic page → Arabic unless the visitor chose otherwise).
  var linesPage = /^\/powder-coating-lines(-ar)?\/?$/.test(location.pathname);
  if (/^\/powder-coating-lines-ar\/?$/.test(location.pathname)) lang = "ar";
  try { var saved = localStorage.getItem("inovexBotLang"); if (saved === "ar" || saved === "en") lang = saved; } catch (e) {}

  // ---------- Content (facts from inovex-group.com and academy.inovex-group.com only) ----------
  var T = {
    en: {
      title: "INOVEX Assistant", sub: "Coating equipment · lines · training",
      hello: "Hello 👋 I'm the INOVEX assistant. What can we help you with?",
      back: "← Main menu", quote: "Request a quote", wa: "Chat on WhatsApp", other: "Something else",
      formIntro: "Leave your details and our engineer will contact you, usually within one working day.",
      f: { name: "Full name *", company: "Company", phone: "Mobile / WhatsApp *", email: "Email", city: "City / country", msg: "What do you need? (parts, quantity, line size…)" },
      send: "Send", sending: "Sending…", req: "Please add your name and a mobile number.",
      thanks: "Thank you! ✅ Your request reached our team. We'll contact you soon. For faster help, message us on WhatsApp.",
      fail: "Sorry, sending failed. Please message us on WhatsApp or email info@inovex-group.com.",
      privacy: "We use your details only to answer this request.", open: "Need help? Ask INOVEX",
      model: "Machine / model (e.g. WAGNER ZIP 52)", partNo: "Part number (if known)",
      photoHint: "Tip: a photo of the machine nameplate helps us find the right part. You can send it on WhatsApp after you submit.",
      sendPhoto: "Send nameplate photo on WhatsApp", contWa: "Continue on WhatsApp"
    },
    ar: {
      title: "مساعد انوفيكس", sub: "معدات الطلاء · الخطوط · التدريب",
      hello: "أهلًا 👋 أنا مساعد انوفيكس. كيف نقدر نخدمك؟",
      back: "→ القائمة الرئيسية", quote: "اطلب عرض سعر", wa: "تواصل عبر واتساب", other: "شيء آخر",
      formIntro: "اترك بياناتك وسيتواصل معك مهندسنا، عادةً خلال يوم عمل واحد.",
      f: { name: "الاسم الكامل *", company: "الشركة", phone: "الجوال / واتساب *", email: "البريد الإلكتروني", city: "المدينة / الدولة", msg: "ما الذي تحتاجه؟ (القطع، الكمية، حجم الخط…)" },
      send: "إرسال", sending: "جارٍ الإرسال…", req: "فضلًا أضف الاسم ورقم الجوال.",
      thanks: "شكرًا لك! ✅ وصل طلبك إلى فريقنا وسنتواصل معك قريبًا. وللمساعدة الأسرع راسلنا على واتساب.",
      fail: "عذرًا، تعذّر الإرسال. فضلًا راسلنا على واتساب أو على info@inovex-group.com.",
      privacy: "نستخدم بياناتك فقط للرد على طلبك.", open: "تحتاج مساعدة؟ اسأل انوفيكس",
      model: "الماكينة / الموديل (مثال: WAGNER ZIP 52)", partNo: "رقم القطعة (إن وُجد)",
      photoHint: "نصيحة: صورة لوحة بيانات الماكينة تساعدنا في تحديد القطعة الصحيحة، ويمكنك إرسالها على واتساب بعد الإرسال.",
      sendPhoto: "أرسل صورة لوحة البيانات على واتساب", contWa: "تابع عبر واتساب"
    }
  };

  // Topics: id, label, answer, interest key for the lead
  var TOPICS = {
    en: [
      { id: "machines", l: "WAGNER powder coating machines", a: "We are WAGNER's Strategic Partner in the GCC and Middle East. In stock in Riyadh: WAGNER manual powder coating machines, and automatic guns with reciprocator (for dedicated booths) or without (for any booth). We also supply liquid equipment: airspray, airless, AirCoat and electrostatic." },
      { id: "lines", l: "Complete coating line", a: "We manufacture complete powder and liquid lines in Saudi Arabia with WAGNER Germany: pre-treatment, drying and curing ovens, conveyor, manual or automatic booths, application equipment, filtration and QC. Scope: site survey → layout & fixed quotation → manufacture in KSA → install & commission → training and IMC care. We also relocate and reinstall existing lines.", extra: { l: "Project questionnaire (10 min)", url: "https://www.inovex-group.com/ccp" }, page: { l: "Powder coating lines page", url: "https://www.inovex-group.com/powder-coating-lines" } },
      { id: "filters", l: "Air filters", a: "Industrial and commercial air filters, made in Riyadh and sized to your booth. Tell us the booth size and filter type and we will quote." },
      { id: "parts", l: "Spare parts", a: "Genuine WAGNER spare parts and wear items, held in stock in Riyadh. Send the part number or a photo of the nameplate and we will check availability." },
      { id: "academy", l: "Training (INOVEX Academy)", a: "INOVEX Academy trains every position on the line — Basic, Professional or Customized — at our Academy in Riyadh or at your factory, in Arabic or English. Courses are authorised by Wagner Group, with Al Qemma Training Institute, and include online course books and verifiable certificates. Group programs from 5 trainees.", extra: { l: "Open the Academy", url: "https://academy.inovex-group.com/#/request" } },
      { id: "imc", l: "Maintenance (IMC care)", a: "The INOVEX Care Program (IMC) keeps your line producing under one contract: preventive visits, priority breakdown response from Riyadh, genuine parts, remote support on phone/WhatsApp, film-thickness checks, operator refresher training, service reports and an annual line audit." },
      { id: "fab", l: "Metal fabrication + coating", a: "Send your drawings: our Metal Fabrication Division sources cutting, forming, welding and coating from qualified suppliers, inspects the parts and delivers finished, coated parts on one quote and one invoice." }
    ],
    ar: [
      { id: "machines", l: "ماكينات WAGNER للطلاء بالبودرة", a: "نحن الشريك الاستراتيجي لـ WAGNER في الخليج والشرق الأوسط. متوفر في الرياض: ماكينات WAGNER اليدوية للطلاء بالبودرة، ومسدسات آلية مع رافعة ترددية للكبائن المخصصة أو بدونها لأي كابينة. ونورّد أيضًا معدات الطلاء السائل: الرش الهوائي واللاهوائي وAirCoat والكهروستاتيكي." },
      { id: "lines", l: "خط طلاء متكامل", a: "نصنّع خطوط البودرة والسائل المتكاملة في المملكة مع WAGNER الألمانية: معالجة مسبقة، وأفران تجفيف ومعالجة، وناقل، وكبائن يدوية أو آلية، ومعدات رش، وفلترة وضبط جودة. المراحل: مسح ميداني ← مخطط وعرض سعر ثابت ← تصنيع في المملكة ← تركيب وتشغيل ← تدريب وعناية IMC. وننقل الخطوط القائمة ونعيد تركيبها.", extra: { l: "استبيان المشروع (10 دقائق)", url: "https://www.inovex-group.com/ccp" }, page: { l: "صفحة خطوط الطلاء بالبودرة", url: "https://www.inovex-group.com/powder-coating-lines-ar" } },
      { id: "filters", l: "فلاتر الهواء", a: "فلاتر هواء صناعية وتجارية مصنوعة في الرياض بمقاس كابينتك. أرسل لنا مقاس الكابينة ونوع الفلتر ونرسل لك عرض السعر." },
      { id: "parts", l: "قطع الغيار", a: "قطع غيار WAGNER الأصلية وقطع الاستهلاك متوفرة في الرياض. أرسل رقم القطعة أو صورة لوحة البيانات ونتحقق من التوفر." },
      { id: "academy", l: "التدريب (أكاديمية انوفيكس)", a: "تدرّب أكاديمية انوفيكس جميع مناصب الخط — أساسي أو احترافي أو مخصص — في أكاديميتنا بالرياض أو في مصنعك، بالعربية أو الإنجليزية. الدورات معتمدة من مجموعة WAGNER بالتعاون مع معهد القمة للتدريب، وتشمل كتبًا إلكترونية وشهادات قابلة للتحقق. البرامج الجماعية من 5 متدربين.", extra: { l: "افتح الأكاديمية", url: "https://academy.inovex-group.com/#/request" } },
      { id: "imc", l: "الصيانة (برنامج IMC)", a: "برنامج انوفيكس للعناية IMC يحافظ على إنتاج خطك بعقد واحد: زيارات وقائية، واستجابة طارئة بأولوية من الرياض، وقطع أصلية، ودعم عن بُعد بالهاتف وواتساب، وفحص السماكة، وتدريب تنشيطي للمشغّلين، وتقارير خدمة، وتدقيق سنوي للخط." },
      { id: "fab", l: "تصنيع معادن + طلاء", a: "أرسل الرسومات: يتولى قسم تصنيع المعادن توفير القص والتشكيل واللحام والطلاء من موردين معتمدين، ويفحص القطع، ويسلّمك قطعًا جاهزة مطلية بعرض سعر واحد وفاتورة واحدة." }
    ]
  };

  // ---------- Styles ----------
  var css = "\n#ixb-btn{position:fixed;bottom:20px;right:20px;z-index:2147483000;background:" + C.ink + ";color:#fff;border:2px solid " + C.gold2 + ";border-radius:999px;padding:12px 18px;font:600 14px Inter,'IBM Plex Sans Arabic',system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.25);cursor:pointer;display:flex;align-items:center;gap:8px}" +
    "#ixb-btn .dot{width:9px;height:9px;border-radius:50%;background:#3ccf6e;box-shadow:0 0 0 3px rgba(60,207,110,.25)}" +
    "#ixb-box{position:fixed;bottom:84px;right:20px;z-index:2147483001;width:360px;max-width:calc(100vw - 24px);height:560px;max-height:calc(100vh - 110px);background:" + C.paper + ";border:1px solid " + C.line + ";border-radius:16px;box-shadow:0 16px 48px rgba(0,0,0,.28);display:none;flex-direction:column;overflow:hidden;font:14px/1.5 Inter,'IBM Plex Sans Arabic',system-ui,sans-serif;color:" + C.ink + "}" +
    "#ixb-box.open{display:flex}#ixb-box[dir=rtl]{font-family:'IBM Plex Sans Arabic',Inter,system-ui,sans-serif}" +
    ".ixb-hd{background:" + C.ink + ";color:#fff;padding:14px 16px;border-bottom:3px solid " + C.gold2 + ";display:flex;align-items:center;gap:10px}" +
    ".ixb-hd b{font:700 15px Oswald,Inter,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:" + C.gold2 + "}.ixb-hd small{display:block;color:#cfcac0;font-size:12px}" +
    ".ixb-hd .sp{flex:1}.ixb-x,.ixb-lg{background:none;border:1px solid #555;color:#fff;border-radius:8px;padding:3px 9px;cursor:pointer;font:600 12px Inter,sans-serif}" +
    ".ixb-body{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px}" +
    ".ixb-m{max-width:88%;padding:10px 12px;border-radius:12px;white-space:pre-line}.ixb-bot{background:#fff;border:1px solid " + C.line + ";align-self:flex-start}" +
    ".ixb-me{background:" + C.ink + ";color:#fff;align-self:flex-end}" +
    ".ixb-ch{display:flex;flex-wrap:wrap;gap:6px}.ixb-ch button,.ixb-ch a{background:#fff;border:1px solid " + C.gold2 + ";color:" + C.ink + ";border-radius:999px;padding:7px 12px;font-weight:600;font-size:13px;cursor:pointer;text-decoration:none;font-family:inherit}" +
    ".ixb-ch button:hover,.ixb-ch a:hover{background:" + C.gold2 + ";color:" + C.ink + "}.ixb-ch .pri{background:" + C.gold + ";color:#fff;border-color:" + C.gold + "}.ixb-ch .wa{background:#25D366;color:#fff;border-color:#25D366}" +
    ".ixb-f{background:#fff;border:1px solid " + C.line + ";border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:8px}" +
    ".ixb-f input,.ixb-f textarea,.ixb-f select{border:1px solid " + C.line + ";border-radius:8px;padding:9px 10px;font-size:14px;font-family:inherit;width:100%;box-sizing:border-box;background:#fff;color:" + C.ink + "}" +
    ".ixb-f textarea{min-height:64px;resize:vertical}.ixb-f .hp{position:absolute;left:-9999px}.ixb-f .err{color:#b3261e;font-size:12px;min-height:16px}" +
    ".ixb-f button{background:" + C.gold + ";color:#fff;border:0;border-radius:8px;padding:10px;font-weight:700;font-size:14px;font-family:inherit;cursor:pointer}.ixb-f button:disabled{opacity:.6}" +
    ".ixb-ft{font-size:11px;color:#6b665c;padding:6px 14px 10px;text-align:center}" +
    "@media(max-width:480px){#ixb-box{right:12px;left:12px;width:auto;bottom:76px;height:calc(100vh - 100px)}#ixb-btn{right:12px;bottom:12px}}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  if (!document.querySelector("link[data-ixb-fonts]")) {
    var lk = document.createElement("link"); lk.rel = "stylesheet"; lk.setAttribute("data-ixb-fonts", "1");
    lk.href = "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;600&family=Inter:wght@400;600;700&family=Oswald:wght@700&display=swap";
    document.head.appendChild(lk);
  }

  // ---------- DOM ----------
  function el(tag, attrs, html) { var e = document.createElement(tag); for (var k in (attrs || {})) e.setAttribute(k, attrs[k]); if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  var btn = el("button", { id: "ixb-btn", type: "button", "aria-label": "INOVEX chat" });
  var box = el("div", { id: "ixb-box", role: "dialog", "aria-label": "INOVEX Assistant" });
  document.body.appendChild(btn); document.body.appendChild(box);
  var body, current = null, opened = false;

  function waLink(text) {
    var num = (CFG.site === "academy" || (current && current.id === "academy")) ? CFG.academyWhatsapp : CFG.whatsapp;
    return "https://wa.me/" + num + "?text=" + encodeURIComponent(text || "");
  }

  function render() {
    var t = T[lang];
    btn.innerHTML = '<span class="dot"></span>' + esc(t.open);
    box.setAttribute("dir", lang === "ar" ? "rtl" : "ltr"); box.setAttribute("lang", lang);
    box.innerHTML = "";
    var hd = el("div", { "class": "ixb-hd" }, '<div><b>' + esc(t.title) + '</b><small>' + esc(t.sub) + '</small></div><span class="sp"></span>');
    var lg = el("button", { "class": "ixb-lg", type: "button" }, lang === "ar" ? "EN" : "عربي");
    lg.onclick = function () { lang = lang === "ar" ? "en" : "ar"; try { localStorage.setItem("inovexBotLang", lang); } catch (e) {} render(); start(); };
    var x = el("button", { "class": "ixb-x", type: "button", "aria-label": "Close" }, "✕");
    x.onclick = function () { box.classList.remove("open"); };
    hd.appendChild(lg); hd.appendChild(x);
    body = el("div", { "class": "ixb-body" });
    box.appendChild(hd); box.appendChild(body);
    box.appendChild(el("div", { "class": "ixb-ft" }, esc(t.privacy) + " · INOVEX Middle East"));
  }

  function say(text, who) { var m = el("div", { "class": "ixb-m " + (who === "me" ? "ixb-me" : "ixb-bot") }); m.textContent = text; body.appendChild(m); body.scrollTop = body.scrollHeight; return m; }
  function chips(list) { var w = el("div", { "class": "ixb-ch" }); list.forEach(function (c) { w.appendChild(c); }); body.appendChild(w); body.scrollTop = body.scrollHeight; return w; }
  function chip(label, fn, cls) { var b = el("button", { type: "button", "class": cls || "" }); b.textContent = label; b.onclick = fn; return b; }
  function linkChip(label, url, cls) { var a = el("a", { href: url, target: "_blank", rel: "noopener", "class": cls || "" }); a.textContent = label; return a; }

  function menu() {
    var t = T[lang]; current = null; body.innerHTML = ""; say(t.hello);
    var list = TOPICS[lang].slice();
    if (CFG.site === "academy") list.sort(function (a, b) { return (b.id === "academy") - (a.id === "academy"); });
    chips(list.map(function (tp) { return chip(tp.l, function () { pick(tp); }); })
      .concat([chip(t.other, function () { say(t.other, "me"); current = { id: "other", l: t.other }; form(); }), linkChip(t.wa, waLink(""), "wa")]));
  }

  function start() {
    if (!linesPage) return menu();
    var t = T[lang], tp = TOPICS[lang].filter(function (x) { return x.id === "lines"; })[0];
    body.innerHTML = ""; say(t.hello); pick(tp);
  }

  function pick(tp) {
    var t = T[lang]; current = tp; say(tp.l, "me"); say(tp.a);
    var list = [chip(t.quote, form, "pri"), linkChip(t.wa, waLink((lang === "ar" ? "استفسار عن: " : "Enquiry about: ") + tp.l), "wa")];
    if (tp.extra) list.push(linkChip(tp.extra.l, tp.extra.url));
    if (tp.page && tp.page.url.replace(/^https?:\/\/[^\/]+/, "") !== location.pathname.replace(/\/$/, "")) list.push(linkChip(tp.page.l, tp.page.url)); // L-2652-11
    list.push(chip(t.back, menu));
    chips(list);
  }

  function form() {
    var t = T[lang]; say(t.formIntro);
    var isParts = !!(current && current.id === "parts");
    if (isParts) say(t.photoHint);
    var f = el("form", { "class": "ixb-f", novalidate: "novalidate" });
    var partsHtml = isParts ? '<input name="model" maxlength="80" placeholder="' + esc(t.model) + '">' +
      '<input name="partNo" maxlength="60" placeholder="' + esc(t.partNo) + '">' : "";
    f.innerHTML =
      '<input name="name" maxlength="80" autocomplete="name" placeholder="' + esc(t.f.name) + '">' +
      '<input name="company" maxlength="100" autocomplete="organization" placeholder="' + esc(t.f.company) + '">' +
      '<input name="phone" maxlength="30" type="tel" autocomplete="tel" placeholder="' + esc(t.f.phone) + '">' +
      '<input name="email" maxlength="100" type="email" autocomplete="email" placeholder="' + esc(t.f.email) + '">' +
      '<input name="city" maxlength="60" placeholder="' + esc(t.f.city) + '">' + partsHtml +
      '<textarea name="message" maxlength="1000" placeholder="' + esc(t.f.msg) + '"></textarea>' +
      '<input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<div class="err"></div><button type="submit">' + esc(t.send) + '</button>';
    f.onsubmit = function (ev) {
      ev.preventDefault();
      var d = {}; Array.prototype.forEach.call(f.elements, function (i) { if (i.name) d[i.name] = i.value.trim(); });
      var err = f.querySelector(".err");
      if (!d.name || d.phone.replace(/\D/g, "").length < 7) { err.textContent = t.req; return; }
      if (d.website) return; // honeypot
      var b = f.querySelector("button"); b.disabled = true; b.textContent = t.sending;
      if (isParts) {
        var pre = [];
        if (d.model) pre.push("Model: " + d.model);
        if (d.partNo) pre.push("Part no: " + d.partNo);
        if (pre.length) d.message = (pre.join(" | ") + (d.message ? " | " + d.message : "")).slice(0, 1000);
        delete d.model; delete d.partNo;
      }
      d.interest = current ? current.id : "general"; d.interestLabel = current ? current.l : "";
      d.site = CFG.site; d.lang = lang; d.page = location.href.slice(0, 300);
      send(d, function (ok) {
        f.remove();
        say(ok ? t.thanks : t.fail);
        var waTxt = (lang === "ar" ? "مرحبًا، أرسلت طلبًا باسم " : "Hello, I sent a request as ") + d.name +
          (d.interestLabel ? (lang === "ar" ? " بخصوص: " : " about: ") + d.interestLabel : "") +
          (isParts ? (lang === "ar" ? ". سأرسل صورة لوحة البيانات." : ". I will send the nameplate photo.") : "");
        chips([linkChip(isParts ? t.sendPhoto : t.contWa, waLink(waTxt), "wa"), chip(t.back, menu)]);
        if (ok) lead("inovex_bot", d.interest);
      });
    };
    body.appendChild(f); body.scrollTop = body.scrollHeight;
    setTimeout(function () { var n = f.querySelector("input[name=name]"); if (n) n.focus(); }, 50);
  }

  // Counts a lead in Analytics. Pages with Tag Manager only (Academy) have no gtag().
  function lead(method, interest) {
    try { (window.gtag || function () { (window.dataLayer = window.dataLayer || []).push(arguments); })("event", "generate_lead", { method: method, interest: interest }); } catch (e) {}
  }

  function send(d, cb) {
    if (!CFG.endpoint) { setTimeout(function () { cb(true); }, 600); return; } // demo mode
    var p = new URLSearchParams(); for (var k in d) p.append(k, d[k]);
    fetch(CFG.endpoint, { method: "POST", mode: "no-cors", body: p }).then(function () { cb(true); }).catch(function () { cb(false); });
  }

  function vis() {
    if (!CFG.onlyHashes) return;
    var ok = CFG.onlyHashes.indexOf(location.hash) !== -1;
    btn.style.display = ok ? "" : "none"; if (!ok) box.classList.remove("open");
  }
  window.addEventListener("hashchange", vis); vis();
  btn.onclick = function () { box.classList.toggle("open"); if (!opened) { opened = true; start(); } };
  render();
  // ---------- Website forms (inovex-group.com) ----------
  // 1) Home page quote form (#qf): sends the request to the INOVEX Leads sheet + info@ email.
  //    If sending fails, the page's own "open in email / copy" message is shown instead.
  function quoteForm() {
    var f = document.getElementById("qf"); if (!f || CFG.site !== "website") return;
    var g = function (id) { return document.getElementById(id); }, out = g("qout"), tel = g("f-tel"), b = f.querySelector("button[type=submit]");
    if (!out || !tel || !b || !g("f-name") || !g("f-mail") || !g("f-int")) return;
    var Q = {
      en: { b: "Send my request", s: "Sending…", need: "Please add your name, a phone number and a valid email address.", ok: "Thank you! Your request reached our team. We usually reply within one working day.", wa: "Continue on WhatsApp", hi: "Hello, I sent a request on your website as " },
      ar: { b: "أرسل طلبي", s: "جارٍ الإرسال…", need: "يرجى إدخال الاسم ورقم الهاتف وبريد إلكتروني صحيح.", ok: "شكرًا لك! وصل طلبك إلى فريقنا، ونرد عادةً خلال يوم عمل واحد.", wa: "تابع عبر واتساب", hi: "مرحبًا، أرسلت طلبًا عبر موقعكم باسم " },
      ur: { b: "میری درخواست بھیجیں", s: "بھیجا جا رہا ہے…", need: "براہِ کرم اپنا نام، فون نمبر اور درست ای میل درج کریں۔", ok: "شکریہ! آپ کی درخواست ہماری ٹیم کو مل گئی ہے۔ ہم عام طور پر ایک کاروباری دن میں جواب دیتے ہیں۔", wa: "واٹس ایپ پر جاری رکھیں", hi: "السلام علیکم، میں نے آپ کی ویب سائٹ پر درخواست بھیجی ہے، نام: " },
      zh: { b: "发送我的询价", s: "正在发送…", need: "请填写姓名、电话和有效的电子邮件地址。", ok: "谢谢！我们的团队已收到您的询价，通常在一个工作日内回复。", wa: "在 WhatsApp 上继续", hi: "您好，我在贵公司网站提交了询价，姓名：" }
    };
    var old = b.innerHTML, busy = false, fallback = false;
    var label = function (k) { b.innerHTML = ["en", "ar", "ur", "zh"].map(function (l) { return '<span class="' + l + '" lang="' + l + '">' + Q[l][k] + "</span>"; }).join(""); };
    label("b"); tel.required = true; tel.type = "tel";
    var hp = el("input", { name: "website", tabindex: "-1", autocomplete: "off", "aria-hidden": "true", style: "position:absolute;top:0;width:1px;height:1px;padding:0;border:0;opacity:0;pointer-events:none;clip-path:inset(50%)" }); f.style.position = "relative"; f.appendChild(hp);
    f.addEventListener("submit", function (e) {
      if (fallback) return;                                        // let the page's own handler run
      e.preventDefault(); e.stopImmediatePropagation(); if (busy) return;
      var l = document.documentElement.getAttribute("data-lang"), t = Q[l] || Q.en; if (!Q[l]) l = "en";
      var v = function (id) { var x = g(id); return x ? x.value.trim() : ""; };
      out.className = "out show";
      if (!v("f-name") || v("f-tel").replace(/\D/g, "").length < 7 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v("f-mail"))) { out.textContent = t.need; return; }
      if (hp.value) return;
      busy = true; b.disabled = true; label("s"); out.className = "out"; out.textContent = "";
      var sel = g("f-int"), opt = sel.options[sel.selectedIndex], keys = ["machines", "lines", "fab", "filters", "parts", "academy", "imc"];
      var d = { name: v("f-name"), company: v("f-co"), phone: v("f-tel"), email: v("f-mail"), message: v("f-msg"), interest: keys[sel.selectedIndex] || "general", interestLabel: opt ? opt.text : "", site: "website", lang: l, page: location.href.slice(0, 300) };
      send(d, function (ok) {
        busy = false; b.disabled = false; label("b");
        if (!ok) { fallback = true; try { f.requestSubmit(); } finally { fallback = false; } return; }
        lead("quote_form", d.interest);
        out.className = "out show"; out.textContent = t.ok + " ";
        var w = linkChip(t.wa, "https://wa.me/" + CFG.whatsapp + "?text=" + encodeURIComponent(t.hi + d.name + (d.interestLabel ? " – " + d.interestLabel : ""))); w.style.cssText = "text-decoration:underline;font-weight:700"; out.appendChild(w);
        f.reset();
      });
    }, true);
  }
  // 2) Coating questionnaire (/ccp): counts a lead once, when the page shows "sent".
  function questionnaire() {
    var q = document.getElementById("inx-q-form"); if (!q) return;
    var done = false, chk = function () { if (!done && document.querySelector(".q-sent")) { done = true; mo.disconnect(); lead("questionnaire", "lines"); } };
    var mo = new MutationObserver(chk); mo.observe(document.body, { attributes: true, attributeFilter: ["class"], subtree: true });
  }
  try { quoteForm(); } catch (e) {}
  try { questionnaire(); } catch (e) {}
  window.INOVEXBot = { open: function () { if (!box.classList.contains("open")) btn.click(); }, setLang: function (l) { lang = l === "ar" ? "ar" : "en"; render(); start(); } };
})();
