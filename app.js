/* INOVEX Academy — portal front end (static). All course content comes from the API after sign-in. */
(function () {
  'use strict';
  const API = window.ACADEMY_API;
  const LANGS = ['en', 'ar', 'ur', 'hi'];
  const $ = (s, r) => (r || document).querySelector(s);
  const app = $('#app');
  const store = {
    get(k) { try { return localStorage.getItem('ia_' + k); } catch (e) { return null; } },
    set(k, v) { try { v === null ? localStorage.removeItem('ia_' + k) : localStorage.setItem('ia_' + k, v); } catch (e) {} }
  };
  const S = {
    lang: LANGS.indexOf(window.IA_LANG) >= 0 ? window.IA_LANG : LANGS.indexOf(store.get('lang')) >= 0 ? store.get('lang') : guessLang(),
    token: store.get('token'), user: null, results: [], progress: [], catalog: null,
    pendingEmail: store.get('pending') || '', cache: {}, flash: null, protectedView: false
  };

  function guessLang() {
    const n = (navigator.language || 'en').slice(0, 2);
    return LANGS.indexOf(n) >= 0 ? n : 'en';
  }
  function t(k, v) {
    let s = (I18N[S.lang] && I18N[S.lang][k]) || I18N.en[k] || k;
    if (v) Object.keys(v).forEach(x => { s = s.split('{' + x + '}').join(v[x]); });
    return s;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function iso(d) { return d ? new Date(d) : null; }
  function fmtDate(d, lang) {
    if (!d) return '';
    try { return new Date(d).toLocaleDateString((lang || S.lang) === 'en' ? 'en-GB' : (lang || S.lang), { year: 'numeric', month: 'short', day: 'numeric' }); }
    catch (e) { return new Date(d).toISOString().slice(0, 10); }
  }
  function daysLeft(exp) { return exp ? Math.ceil((new Date(exp) - Date.now()) / 864e5) : 0; }

  /* ---------------------------------------------------------------- api */
  async function api(action, data) {
    let res;
    try {
      const r = await fetch(API, { method: 'POST', body: JSON.stringify(Object.assign({ action: action, token: S.token, lang: S.lang }, data || {})) });
      res = await r.json();
    } catch (e) { throw new Error('network'); }
    if (!res.ok) {
      if (['auth', 'session_expired', 'access_expired'].indexOf(res.error) >= 0 && S.token) {
        signOut(false); S.flash = { err: t('e_' + res.error) }; go('/login');
      } else if (res.error === 'no_access' && S.token && action !== 'redeem') {
        if (S.user) S.user.access = false; S.catalog = null; go('/access');
      }
      throw new Error(res.error || 'server_error');
    }
    return res;
  }
  function errText(e) {
    const m = String(e && e.message || ''), base = m.split(':')[0], det = m.slice(base.length + 1), k = 'e_' + base;
    if (!I18N.en[k]) return t('error');
    let s = t(k, { n: det });
    if (base === 'missing_fields' && det) s += ' (' + det.split(',').map(x => (I18N[S.lang] || {})['f_' + x] || I18N.en['f_' + x] || x).join(', ') + ')';
    return s;
  }

  /* ---------------------------------------------------------------- language + chrome */
  function applyLang() {
    const L = I18N[S.lang];
    document.documentElement.lang = S.lang;
    document.documentElement.dir = L._dir;
    document.querySelectorAll('[data-t]').forEach(el => { el.textContent = t(el.getAttribute('data-t')); });
    const sel = $('#lang');
    sel.innerHTML = LANGS.map(l => `<option value="${l}" ${l === S.lang ? 'selected' : ''}>${I18N[l]._name}</option>`).join('');
    document.title = t('academy');
    renderNav();
  }
  $('#lang').addEventListener('change', e => {
    S.lang = e.target.value; store.set('lang', S.lang);
    if (/^\/((ar|ur|hi)\/?)?$/.test(location.pathname)) { location.href = '/' + (S.lang === 'en' ? '' : S.lang + '/') + location.hash; return; }   // each language has its own page for search engines
    applyLang();
    if (S.token) api('setLang', { lang: S.lang }).catch(() => {});
    S.catalog = null; route();
  });
  function renderNav() {
    const nav = $('#nav');
    const req = `<a class="navbtn hide-sm" href="#/request">${t('requestTraining')}</a>`;
    if (!S.token) { nav.innerHTML = req + `<a class="navbtn" href="#/login">${t('signIn')}</a>`; return; }
    nav.innerHTML = req + (S.user && S.user.manager && !S.user.access && !S.user.admin ? '' : `<a class="navbtn" href="#/home">${t('myCourses')}</a>`) +
      (S.user && S.user.manager ? `<a class="navbtn" href="#/manager">${t('dashboard')}</a>` : '') +
      (S.user && S.user.admin ? `<a class="navbtn" href="#/admin">${t('admin')}</a>` : '') +
      (S.user && S.user.trainer ? `<a class="navbtn" href="#/trainer">${t('trainerNav')}</a>` : '') +
      `<button class="navbtn" id="so">${t('signOut')}</button>`;
    $('#so').onclick = () => { signOut(true); };
  }
  function signOut(nav) {
    S.token = null; S.user = null; S.catalog = null; S.cache = {}; store.set('token', null); store.set('me', null);
    try { localStorage.removeItem('ia_cc'); } catch (e) {}
    renderNav(); if (nav) go('/');
  }
  function go(path) { if (location.hash !== '#' + path) location.hash = '#' + path; else route(); }
  function view(html) { app.innerHTML = html; window.scrollTo(0, 0); }
  function msgBox() {
    if (!S.flash) return '';
    const f = S.flash; S.flash = null;
    return f.err ? `<div class="msg err">${esc(f.err)}</div>` : `<div class="msg ok">${esc(f.ok)}</div>`;
  }
  function busy(btn, on) { if (btn) { btn.disabled = on; } }

  /* ---------------------------------------------------------------- protection */
  function setProtected(on) {
    S.protectedView = on;
    document.body.classList.remove('blurred');
  }
  document.addEventListener('contextmenu', e => { if (S.protectedView || e.target.closest('.protect')) e.preventDefault(); });
  ['copy', 'cut', 'dragstart', 'selectstart'].forEach(ev => document.addEventListener(ev, e => {
    if (e.target.closest && e.target.closest('.protect')) e.preventDefault();
    else if (S.protectedView && ev !== 'selectstart' && !(e.target.closest && e.target.closest('input'))) e.preventDefault();
  }));
  document.addEventListener('keydown', e => {
    if (!S.protectedView) return;
    const k = (e.key || '').toLowerCase();
    if ((e.ctrlKey || e.metaKey) && ['c', 'x', 's', 'p', 'u', 'a'].indexOf(k) >= 0) { e.preventDefault(); }
    if (k === 'printscreen') { document.body.classList.add('blurred'); setTimeout(() => document.body.classList.remove('blurred'), 1500); }
  });
  window.addEventListener('blur', () => { if (S.protectedView) document.body.classList.add('blurred'); });
  window.addEventListener('focus', () => document.body.classList.remove('blurred'));
  document.addEventListener('visibilitychange', () => { if (document.hidden && S.protectedView) document.body.classList.add('blurred'); });
  window.addEventListener('beforeprint', () => { if (S.protectedView) alertless(t('printBlocked')); });
  function alertless(m) { const d = document.createElement('div'); d.className = 'msg err'; d.textContent = m; app.prepend(d); setTimeout(() => d.remove(), 4000); }

  function watermark(scale) {
    const who = (S.user && S.user.email) || '';
    const stamp = who + ' · ' + new Date().toISOString().slice(0, 16).replace('T', ' ');
    const w = 420 * (scale || 1), h = 220 * (scale || 1);
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'><text x='${w / 2}' y='${h / 2}' text-anchor='middle' transform='rotate(-22 ${w / 2} ${h / 2})' font-family='Arial' font-size='${15 * (scale || 1)}' fill='rgba(28,28,28,0.11)'>${esc(stamp)}</text><text x='${w / 2}' y='${h / 2 + 22 * (scale || 1)}' text-anchor='middle' transform='rotate(-22 ${w / 2} ${h / 2})' font-family='Arial' font-size='${11 * (scale || 1)}' fill='rgba(201,166,70,0.22)'>INOVEX ACADEMY · RESTRICTED</text></svg>`;
    return `<div class="wm" style="background-image:url(&quot;data:image/svg+xml,${encodeURIComponent(svg)}&quot;)"></div>`;
  }

  /* ---------------------------------------------------------------- router */
  window.addEventListener('hashchange', route);
  async function route() {
    const path = (location.hash || '#/').slice(1) || '/';
    const p = path.split('/').filter(Boolean);
    setProtected(false);
    try {
      if (p[0] === 'cert') return viewCertCheck(p[1] || '');
      if (p[0] === 'mgmt') return IA_OPS.mgmtForm(p[1], p[2]);
      const H = { lang: () => S.lang, signedIn: () => !!S.token, view: view, api: api, t: t };
      if (!p.length) return IA_PUBLIC.landing(H);
      if (p[0] === 'request') return IA_PUBLIC.request(H);
      if (p[0] === 'register' && p[1] && p[2]) return viewCompanyReg(decodeURIComponent(p[1]), p[2]);
      if (p[0] === 'trainer-apply') return IA_OPS.trainerApply();
      if (p[0] === 'staff-setup') return IA_OPS.staffSetup(p[1] ? decodeURIComponent(p[1]) : '');
      if (p[0] === 'admin-login') return viewAdminLogin();
      if (p[0] === 'manager-login') return viewAdminLogin(true);
      if (!S.token) {
        if (p[0] === 'signup') return viewSignup(p[1] ? decodeURIComponent(p[1]) : '');
        if (p[0] === 'verify') return viewVerify();
        if (p[0] === 'forgot') return viewForgot();
        if (p[0] === 'reset') return viewReset();
        if (p[0] === 'login') return viewLogin();
        return viewLanding();
      }
      if (!S.user) {
        const snap = meSnapshot();
        if (snap) {   // show the last known state at once, refresh in the background
          applyMe(snap);
          const was = JSON.stringify([snap.user.access, snap.user.admin, snap.user.manager, snap.contentVer]);
          loadMe().then(r => { if (JSON.stringify([r.user.access, r.user.admin, r.user.manager, r.contentVer]) !== was) route(); }).catch(() => {});
        } else await loadMe();
      } else if (!S.user.access && !S.user.admin) await loadMe();   // pick up access granted by an admin
      if (p[0] === 'manager' && (S.user.manager || S.user.admin)) return viewManager(p[1] ? decodeURIComponent(p[1]) : '');
      if (S.user.manager && !S.user.access && !S.user.admin) return viewManager('');
      if ((p[0] === 'access' && !S.user.access) || (!S.user.access && !S.user.admin)) return viewAccess();
      if (p[0] === 'access') return viewHome();
      if (p[0] === 'admin' && S.user.admin) return viewAdmin(p[1] || '');
      if (p[0] === 'admin-group' && (S.user.admin || S.user.trainer) && p[1]) return viewGroup(decodeURIComponent(p[1]));
      if (p[0] === 'admin-att' && (S.user.admin || S.user.trainer) && p[1]) return viewRegister(decodeURIComponent(p[1]));
      if (p[0] === 'admin-req' && S.user.admin && p[1]) return p[1] === 'new' ? viewRequest('new') : IA_OPS.request(decodeURIComponent(p[1]));
      if (p[0] === 'admin-req-classic' && S.user.admin && p[1]) return viewRequest(decodeURIComponent(p[1]));
      if (p[0] === 'admin-tapp' && S.user.admin && p[1]) return IA_OPS.tappDetail(decodeURIComponent(p[1]));
      if (p[0] === 'trainer' && S.user.trainer) return IA_OPS.trainerHome();
      if (p[0] === 'pvd') return viewPvdLead();
      if (p[0] === 'pvd-leads') return viewPvdLeads(p[1] === 'all');
      if (p[0] === 'c' && p[1]) {
        if (p[2] === 'm') return viewModule(p[1], Number(p[3] || 1));
        if (p[2] === 'slides') return viewSlides(p[1], Number(p[3] || 1));
        if (p[2] === 'quiz') return viewQuiz(p[1]);
        return viewCourse(p[1]);
      }
      return viewHome();
    } catch (e) {
      if (e.message === 'network') view(`<div class="card auth"><div class="msg err">${t('e_network')}</div></div>`);
      else if (S.token) view(`<div class="card auth"><div class="msg err">${errText(e)}</div><a class="btn ghost" href="#/home">${t('back')}</a></div>`);
    }
  }
  function applyMe(r) {
    S.user = r.user; S.results = r.results || []; S.progress = r.progress || []; S.training = r.training || null; S.certOk = r.certOk !== false; S.attendance = r.attendance || null; S.feedback = r.feedback || {};
    if (S.cver && r.contentVer && r.contentVer !== S.cver) { S.cache = {}; try { localStorage.removeItem('ia_cc'); } catch (e) {} }   // new course content: drop the old copies
    S.blockReason = r.blockReason || ''; S.cver = r.contentVer || ''; S.flow = r.flow || null;
    if (r.catalog) S.catalog = r.catalog;
    renderNav();
  }
  async function loadMe() {
    const r = await api('me', { withCatalog: true });
    applyMe(r);
    store.set('me', JSON.stringify({ k: String(S.token || '').slice(-16), r: r }));
    return r;
  }
  function meSnapshot() {
    try { const o = JSON.parse(store.get('me') || 'null'); return o && o.k === String(S.token || '').slice(-16) ? o.r : null; } catch (e) { return null; }
  }
  /* course content kept in this browser until the content version changes (cleared on sign-out) */
  function ccGet(k) {
    if (!S.cver) return null;
    try { const o = JSON.parse(localStorage.getItem('ia_cc') || '{}'); return o.v === S.cver && o.i && o.i[k] || null; } catch (e) { return null; }
  }
  function ccSet(k, v) {
    if (!S.cver) return;
    try { let o = JSON.parse(localStorage.getItem('ia_cc') || '{}'); if (o.v !== S.cver) o = { v: S.cver, i: {} }; o.i[k] = v; localStorage.setItem('ia_cc', JSON.stringify(o)); }
    catch (e) { try { localStorage.removeItem('ia_cc'); } catch (x) {} }
  }
  async function loadCatalog() {
    if (!S.catalog) S.catalog = (await api('catalog')).courses;
    return S.catalog;
  }

  /* ---------------------------------------------------------------- public views */
  function viewLanding() {
    view(`<section class="hero">
      <div class="pitch"><div class="eyebrow">${t('academy')}</div><h1>${t('heroTitle')}</h1><p>${t('heroSub')}</p>
        <div class="badges"><span class="badge"><b>✓</b> ${t('authorised')}</span><span class="badge"><b>✓</b> ${t('association')}</span><span class="badge">EN · العربية · اردو · हिन्दी</span></div></div>
      <div class="card"><h2>${t('signIn')}</h2>${msgBox()}${loginForm()}
        <div class="links"><span>${t('noAccount')}</span><a href="#/signup">${t('createAccount')}</a><a href="#/forgot">${t('forgot')}</a></div></div>
    </section>`);
    bindLogin();
  }
  function loginForm() {
    return `<form id="lf" autocomplete="on"><label class="field"><span>${t('email')}</span><input name="email" type="email" required autocomplete="username" dir="ltr"></label>
      <label class="field"><span>${t('password')}</span><input name="password" type="password" required autocomplete="current-password" dir="ltr"></label>
      <button class="btn gold" style="width:100%">${t('signIn')}</button></form>`;
  }
  function bindLogin() {
    $('#lf').onsubmit = async e => {
      e.preventDefault();
      const f = e.target, b = f.querySelector('button'); busy(b, true);
      try {
        const r = await api('login', { email: f.email.value, password: f.password.value });
        startSession(r);
      } catch (err) {
        if (err.message === 'not_verified') { S.pendingEmail = f.email.value.trim().toLowerCase(); store.set('pending', S.pendingEmail); S.flash = { err: t('e_not_verified') }; return go('/verify'); }
        showErr(f, err); busy(b, false);
      }
    };
  }
  function startSession(r) {
    S.token = r.token; S.user = r.user; store.set('token', r.token); store.set('pending', null);
    if (r.user.lang && r.user.lang !== S.lang && !store.get('lang')) { S.lang = r.user.lang; }
    applyLang(); go(r.user.trainer ? '/trainer' : r.user.access || r.user.admin ? '/home' : r.user.manager ? '/manager' : '/access');
  }
  function showErr(form, err) {
    let m = form.parentNode.querySelector('.msg'); if (m) m.remove();
    m = document.createElement('div'); m.className = 'msg err'; m.textContent = errText(err);
    form.parentNode.insertBefore(m, form);
  }
  function viewLogin() {
    view(`<div class="card auth"><h2>${t('signIn')}</h2>${msgBox()}${loginForm()}
      <div class="links"><span>${t('noAccount')}</span><a href="#/signup">${t('createAccount')}</a><a href="#/forgot">${t('forgot')}</a><a href="#/admin-login">${t('adminSignIn')}</a></div>
      <div class="links" style="margin-top:6px"><a href="#/manager-login">${t('managerLink')}</a><a href="#/staff-setup">${t('ss_link')}</a></div></div>`);
    bindLogin();
  }
  function viewSignup(invited) {
    invited = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(invited || '') ? invited : '';
    view(`<div class="card auth"><h2>${invited ? t('activateT') : t('createAccount')}</h2><p class="hint">${invited ? t('activateD') : t('accessNote')}</p>${msgBox()}
      <form id="sf"><label class="field"><span>${t('fullName')}</span><input name="name" required maxlength="80" autocomplete="name"></label>
      <label class="field"><span>${t('email')}</span><input name="email" type="email" required dir="ltr" autocomplete="email" value="${esc(invited)}" ${invited ? 'readonly' : ''}></label>
      <label class="field"><span>${t('password')}</span><input name="password" type="password" required minlength="8" dir="ltr" autocomplete="new-password"><div class="hint">${t('pwRule')}</div></label>
      <label class="field"><span>${t('company')}</span><input name="company" maxlength="80" autocomplete="organization"></label>
      <label class="field"><span>${t('phone')}</span><input name="phone" type="tel" maxlength="30" dir="ltr" autocomplete="tel"></label>
      <label class="field ${invited ? 'hidden' : ''}"><span>${t('accessCode')}</span><input name="accessCode" class="mono" dir="ltr" maxlength="20" placeholder="INX-XXXX-XXXX" style="text-transform:uppercase"><div class="hint">${t('accessCodeHint')}</div></label>
      <button class="btn gold" style="width:100%">${t('createAccount')}</button></form>
      <div class="links"><span>${t('haveAccount')}</span><a href="#/login">${t('signIn')}</a></div></div>`);
    $('#sf').onsubmit = async e => {
      e.preventDefault();
      const f = e.target, b = f.querySelector('button'); busy(b, true);
      try {
        await api('signup', { name: f.name.value, email: f.email.value, password: f.password.value, company: f.company.value, phone: f.phone.value, accessCode: f.accessCode.value });
        S.pendingEmail = f.email.value.trim().toLowerCase(); store.set('pending', S.pendingEmail); go('/verify');
      } catch (err) { showErr(f, err); busy(b, false); }
    };
  }
  function viewVerify() {
    view(`<div class="card auth"><h2>${t('verifyTitle')}</h2><p>${t('verifySub', { email: '<b dir="ltr">' + esc(S.pendingEmail) + '</b>' })}</p>${msgBox()}
      <form id="vf"><label class="field"><span>${t('email')}</span><input name="email" type="email" required dir="ltr" value="${esc(S.pendingEmail)}"></label>
      <label class="field"><span>${t('code')}</span><input class="code" name="code" inputmode="numeric" maxlength="6" required autocomplete="one-time-code"></label>
      <button class="btn gold" style="width:100%">${t('verifyBtn')}</button></form>
      <div class="links"><a id="rs">${t('resend')}</a><a href="#/login">${t('signIn')}</a></div></div>`);
    $('#vf').onsubmit = async e => {
      e.preventDefault(); const f = e.target, b = f.querySelector('button'); busy(b, true);
      try { startSession(await api('verify', { email: f.email.value, code: f.code.value })); }
      catch (err) { showErr(f, err); busy(b, false); }
    };
    $('#rs').onclick = async () => {
      const f = $('#vf');
      try { await api('resend', { email: f.email.value }); S.flash = { ok: t('codeSent') }; S.pendingEmail = f.email.value; viewVerify(); }
      catch (err) { showErr(f, err); }
    };
  }
  function viewForgot() {
    view(`<div class="card auth"><h2>${t('forgotTitle')}</h2><p>${t('forgotSub')}</p>${msgBox()}
      <form id="ff"><label class="field"><span>${t('email')}</span><input name="email" type="email" required dir="ltr"></label>
      <button class="btn gold" style="width:100%">${t('sendCode')}</button></form>
      <div class="links"><a href="#/login">${t('signIn')}</a></div></div>`);
    $('#ff').onsubmit = async e => {
      e.preventDefault(); const f = e.target, b = f.querySelector('button'); busy(b, true);
      try { await api('forgot', { email: f.email.value }); S.pendingEmail = f.email.value.trim().toLowerCase(); store.set('pending', S.pendingEmail); go('/reset'); }
      catch (err) { showErr(f, err); busy(b, false); }
    };
  }
  function viewReset() {
    view(`<div class="card auth"><h2>${t('resetTitle')}</h2><p>${t('verifySub', { email: '<b dir="ltr">' + esc(S.pendingEmail) + '</b>' }).split('.')[0]}.</p>${msgBox()}
      <form id="rf"><label class="field"><span>${t('email')}</span><input name="email" type="email" required dir="ltr" value="${esc(S.pendingEmail)}"></label>
      <label class="field"><span>${t('code')}</span><input class="code" name="code" inputmode="numeric" maxlength="6" required></label>
      <label class="field"><span>${t('newPassword')}</span><input name="password" type="password" required minlength="8" dir="ltr" autocomplete="new-password"><div class="hint">${t('pwRule')}</div></label>
      <button class="btn gold" style="width:100%">${t('resetBtn')}</button></form></div>`);
    $('#rf').onsubmit = async e => {
      e.preventDefault(); const f = e.target, b = f.querySelector('button'); busy(b, true);
      try { await api('reset', { email: f.email.value, code: f.code.value, password: f.password.value }); S.flash = { ok: t('resetDone') }; go('/login'); }
      catch (err) { showErr(f, err); busy(b, false); }
    };
  }

  /* ---------------------------------------------------------------- home */
  function courseProgress(id, c) {
    const seen = S.progress.filter(x => x.indexOf(id + '|') === 0).map(x => x.split('|')[1]);
    const mods = c.modules.filter(m => seen.indexOf('module ' + m.n) >= 0).length;
    const pres = seen.indexOf('presentation') >= 0 ? 1 : 0;
    const passed = S.results.some(r => r.course === id && r.passed) ? 1 : 0;
    return { mods: mods, pres: pres, passed: passed, pct: Math.round((mods + pres + passed * 2) / (c.modules.length + 3) * 100), seen: seen };
  }
  async function viewHome() {
    view(`<p>${t('loading')}</p>`);
    const courses = await loadCatalog();
    const dl = daysLeft(S.user.expires);
    const pill = S.user.admin ? `<span class="pill gold">${t('admin')}</span>` :
      `<span class="pill ${dl <= 3 ? 'bad' : 'gold'}">${dl <= 1 ? t('lastDay') : t('daysLeft', { n: dl })}</span> <span class="pill">${t('expiresOn', { date: fmtDate(S.user.expires) })}</span>`;
    const cards = courses.map(c => {
      const pr = courseProgress(c.id, c);
      return `<article class="course"><div class="cov"><div class="code">${esc(c.id)}</div><h3>${esc(c.title)}</h3><p>${partnerShort(c.id)}</p></div>
        <div class="body"><div class="stats3"><span><b>${c.modules.length}</b>${t('modules')}</span><span><b>${c.slides}</b>${t('slides')}</span><span><b>${c.questions}</b>${t('questions')}</span></div>
        <div class="meter"><i style="width:${pr.pct}%"></i></div>
        <a class="btn dark" href="#/c/${encodeURIComponent(c.id)}">${t('open')}</a></div></article>`;
    }).join('');
    view(`${msgBox()}<div class="dash-head"><div><h1>${t('welcome', { name: esc(S.user.name) })}</h1></div><div>${pill}</div></div>
      ${S.user.traineeNo ? `<p class="hint">${t('traineeNo')}: <b class="mono">${esc(S.user.traineeNo)}</b></p>` : ''}
      <h2 class="section-t">${t('myCourses')}</h2><div class="grid">${cards}</div>${myTrainingBlock()}
      <h2 class="section-t">${t('myResults')}</h2>${resultsTable(S.results, courses)}`);
    bindCertButtons(courses);
  }
  function myTrainingBlock() {
    const tr = S.training;
    if (!tr || !tr.sessions.length) return '';
    const a = S.attendance;
    return `<h2 class="section-t">${t('mySchedule')}</h2><p class="hint">${esc(tr.name)} · ${t('theoretical')} ${tr.hoursTheory} h · ${t('practical')} ${tr.hoursPractical} h${a && a.pct !== null ? ` · ${t('attendance')}: <b dir="ltr">${a.pct}%</b>` : ''}</p>
      <div class="tablewrap">${scheduleTable(tr.sessions, true)}</div>`;
  }
  function scheduleTable(ss, withStatus) {
    const stPill = s => s ? `<span class="pill ${s === 'present' ? 'ok' : s === 'late' ? 'gold' : 'bad'}">${t('att_' + s)}</span>` : '<span class="hint">—</span>';
    return `<table class="table"><tr><th>${t('certDate')}</th><th>${t('time')}</th><th>${t('sessionType')}</th><th>${t('topic')}</th><th>${t('location')}</th><th>${t('trainer')}</th>${withStatus ? `<th>${t('attendance')}</th>` : ''}</tr>` +
      ss.map(x => `<tr><td>${fmtDate(x.date)}</td><td class="mono" dir="ltr">${esc(x.start)}–${esc(x.end)}</td><td><span class="pill ${x.type === 'practical' ? 'gold' : ''}">${t(x.type === 'practical' ? 'practical' : 'theoretical')}</span></td>
        <td>${esc(x.topic || '')}</td><td>${esc(x.location || '')}</td><td>${esc(x.trainer || '')}</td>${withStatus ? `<td>${stPill(x.status)}</td>` : ''}</tr>`).join('') + `</table>`;
  }
  function resultsTable(rows, courses) {
    if (!rows.length) return `<p class="hint">${t('noResults')}</p>`;
    return `<div class="tablewrap"><table class="table"><tr><th>${t('certDate')}</th><th>${t('assessment')}</th><th>${t('yourScore')}</th><th>${t('status')}</th><th>${t('certificate')}</th></tr>` +
      rows.slice().reverse().map(r => `<tr><td>${fmtDate(r.time)}</td><td class="mono">${esc(r.course)}</td><td class="mono">${r.score} / ${r.total}</td>
      <td><span class="pill ${r.passed ? 'ok' : 'bad'}">${r.passed ? t('passed') : t('notPassed')}</span></td>
      <td>${r.certificateId ? (S.certOk ? `<button class="btn small gold" data-cert="${esc(r.certificateId)}">${t('downloadCert')}</button>` : `<span class="pill bad" title="${esc(t(pendKey(S.blockReason) + 'D'))}">${t(pendKey(S.blockReason))}</span>`) : ''}</td></tr>`).join('') + `</table></div>`;
  }
  function bindCertButtons(courses) {
    app.querySelectorAll('[data-cert]').forEach(b => b.onclick = async () => {
      const r = S.results.filter(x => x.certificateId === b.getAttribute('data-cert'))[0];
      const c = (courses || []).filter(x => x.id === r.course)[0] || { title: r.course };
      busy(b, true);
      try {
        const x = await withFeedback(r.course, () => api('certificate', { certificateId: r.certificateId }));
        await certificatePdf(Object.assign({ name: S.user.name, courseId: r.course, courseTitle: c.title, percent: r.percent, score: r.score, total: r.total, date: r.time, certificateId: r.certificateId }, x.extras || {}));
      } catch (e) { alertless(errText(e)); }
      finally { busy(b, false); }
    });
  }

  /* ---------------------------------------------------------------- course page */
  async function viewCourse(id) {
    const courses = await loadCatalog();
    const c = courses.filter(x => x.id === id)[0];
    if (!c) throw new Error('not_found');
    const pr = courseProgress(id, c);
    const best = S.results.filter(r => r.course === id).sort((a, b) => b.score - a.score)[0];
    view(`<div class="crumbs"><a href="#/home">${t('myCourses')}</a> / ${esc(id)}</div>
      <h1 style="font-size:32px">${esc(c.title)}</h1><p class="hint">${esc(c.sub || '')} · ${internal(id) ? t('internalLine') : (wag(id) ? t('authorised') + ' · ' : '') + t('association')}</p>
      ${IA_OPS.courseBanner(id)}<div class="course-top">
        <div class="tile"><div class="ic">▤</div><h3>${t('courseBook')}</h3><p>${c.modules.length} ${t('modules')}</p><a class="btn ghost" href="#/c/${id}/m/1">${t('read')}</a></div>
        <div class="tile"><div class="ic">▶</div><h3>${t('presentation')}</h3><p>${c.slides} ${t('slides')}${pr.pres ? ' · ✓' : ''}</p><a class="btn ghost" href="#/c/${id}/slides">${t('startPresentation')}</a></div>
        <div class="tile"><div class="ic">✓</div><h3>${t('assessment')}</h3><p>${c.questions} ${t('questions')} · ${t('passMark', { p: c.passMark, t: c.questions })}${best ? ` · ${t('best')}: <b class="mono">${best.score}/${best.total}</b>` : ''}</p><a class="btn gold" href="#/c/${id}/quiz">${t('startQuiz')}</a></div>
      </div>
      ${internal(id) ? pvTile() : ''}
      <h2 class="section-t">${t('courseBook')}</h2>
      <div class="modlist">${c.modules.map(m => `<a class="modrow" href="#/c/${id}/m/${m.n}"><span class="n">${String(m.n).padStart(2, '0')}</span><span class="t">${esc(m.title)}</span>${pr.seen.indexOf('module ' + m.n) >= 0 ? `<span class="done">✓ ${t('opened')}</span>` : ''}</a>`).join('')}</div>`);
  }

  /* ---------------------------------------------------------------- PV-101: PVD lead form (INOVEX staff, NDA) */
  function pvTile() {
    return `<div class="tile pvtile"><div><div class="ic">✚</div><h3>${t('pv_tile')}</h3><p>${t('pv_tileD')}</p></div>
      <div class="pvbtns"><a class="btn gold" href="#/pvd">${t('pv_new')}</a><a class="btn ghost" href="#/pvd-leads">${t('pv_mine')}</a></div></div>`;
  }
  const PV_FORM = [
    ['pv_s1'], ['pvCompany'], ['pvCity'], ['pvContact'], ['pvPhone', { type: 'tel', ltr: 1 }], ['pvEmail', { type: 'email', opt: 1, ltr: 1 }],
    ['pvJoint', { type: 'select', options: ['pv_yes', 'pv_no', 'pv_notAsked'] }], ['pvProcess', { opt: 1 }], ['pvStart', { opt: 1 }],
    ['pv_s2'], ['pvApp', { type: 'select', options: ['pv_appDeco', 'pv_appTools', 'pv_appPanels', 'pv_appOther'] }], ['pvSubstrate'],
    ['pvPart', { area: 1 }], ['pvSize', { ltr: 1, ph: '1200 × 400 × 300' }], ['pvWeight', { opt: 1 }], ['pvSurface', { opt: 1 }], ['pvCritical', { opt: 1, area: 1 }],
    ['pv_s3'], ['pvFinish'], ['pvColourRef', { type: 'select', options: ['pv_crSample', 'pv_crLab', 'pv_crNone'] }], ['pvVolume'], ['pvTests', { opt: 1, area: 1 }],
    ['pv_s4'], ['pvFloor', { opt: 1 }], ['pvCeiling', { opt: 1 }], ['pvPower', { opt: 1 }], ['pvSite', { opt: 1, area: 1 }],
    ['pv_s5'], ['pvNotes', { opt: 1, area: 1 }]
  ];
  function pvFormHtml() {
    return `<div class="rg-grid">${PV_FORM.map(f => {
      if (/^pv_s\d$/.test(f[0])) return `<h3 class="rg-sec">${t(f[0])}</h3>`;
      const k = f[0], o = f[1] || {}, lab = `<span>${t('f_' + k)}${o.opt ? ` <i class="hint">(${t('optional')})</i>` : ' <i class="req">*</i>'}</span>`;
      if (o.type === 'select') return `<label class="field" data-k="${k}">${lab}<select name="${k}" class="sel" ${o.opt ? '' : 'required'}><option value="">${t('pv_choose')}</option>${o.options.map(x => `<option value="${esc(I18N.en[x])}">${esc(t(x))}</option>`).join('')}</select></label>`;
      if (o.area) return `<label class="field wide" data-k="${k}">${lab}<textarea name="${k}" rows="2" maxlength="600" ${o.opt ? '' : 'required'}></textarea></label>`;
      return `<label class="field" data-k="${k}">${lab}<input name="${k}" type="${o.type || 'text'}" maxlength="200" ${o.ltr ? 'dir="ltr"' : ''} ${o.ph ? `placeholder="${esc(o.ph)}"` : ''} ${o.opt ? '' : 'required'}></label>`;
    }).join('')}<label class="field wide" data-k="photos"><span>${t('pv_photos')}</span><input name="photos" type="file" accept="image/*" multiple></label></div>`;
  }
  function shrinkImage(file) {
    return new Promise((res, rej) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        res(c.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('photo_too_large')); };
      img.src = url;
    });
  }
  function viewPvdLead() {
    view(`<div class="crumbs"><a href="#/home">${t('myCourses')}</a> / <a href="#/c/PV-101">PV-101</a> / ${t('pv_new')}</div>
      <div class="card regcard"><div class="pill gold">🔒 ${t('internalLine')}</div><h1 style="margin:10px 0 4px">${t('pv_formT')}</h1><p class="hint">${t('pv_formD')}</p>
      <form id="pvf" novalidate>${pvFormHtml()}<div class="msg err hidden" id="pverr"></div><button class="btn gold">${t('pv_submit')}</button></form></div>`);
    $('#pvf').onsubmit = async e => {
      e.preventDefault(); const f = e.target, b = f.querySelector('button.gold'), m = $('#pverr');
      const bad = [...f.querySelectorAll('[required]')].filter(x => !x.value.trim()).map(x => x.name);
      if (bad.length) { markBad(f, { message: 'missing_fields:' + bad.join(',') }); m.textContent = errText({ message: 'missing_fields:' + bad.join(',') }); m.classList.remove('hidden'); return; }
      busy(b, true); b.textContent = t('pv_saving'); m.classList.add('hidden');
      try {
        const lead = {}; PV_FORM.filter(x => !/^pv_s\d$/.test(x[0])).forEach(x => { lead[x[0]] = (f.elements[x[0]].value || '').trim(); });
        const files = [...(f.elements.photos.files || [])].slice(0, 3), photos = [];
        for (const fl of files) photos.push(await shrinkImage(fl));
        const r = await api('pvdLead', { lead: lead, photos: photos });
        view(`<div class="card auth" style="max-width:600px;text-align:center"><div class="donecheck">✓</div><h2>${t('pv_doneT')}</h2><p>${t('pv_doneD')}</p>
          <p>${t('pv_colRef')}: <b class="mono">${esc(r.ref)}</b></p><div class="pvbtns" style="justify-content:center"><a class="btn gold" href="#/pvd">${t('pv_new')}</a><a class="btn ghost" href="#/pvd-leads">${t('pv_mine')}</a></div></div>`);
      } catch (err) { markBad(f, err); m.textContent = errText(err); m.classList.remove('hidden'); busy(b, false); b.textContent = t('pv_submit'); }
    };
  }
  async function viewPvdLeads(all) {
    view(`<p>${t('loading')}</p>`);
    const r = await api('pvdLeads', { all: !!all });
    const rows = r.leads || [];
    view(`<div class="crumbs"><a href="#/home">${t('myCourses')}</a> / <a href="#/c/PV-101">PV-101</a> / ${t('pv_leadsT')}</div>
      <div class="pvhead"><h1>${all ? t('pv_leadsT') : t('pv_mine')}</h1><div class="pvbtns"><a class="btn gold" href="#/pvd">${t('pv_new')}</a>
      ${S.user.admin ? `<a class="btn ghost" href="#/pvd-leads${all ? '' : '/all'}">${all ? t('pv_mine') : t('pv_all')}</a>` : ''}</div></div>
      ${rows.length ? `<div class="tablewrap"><table class="table"><tr><th>${t('pv_colDate')}</th><th>${t('pv_colRef')}</th><th>${t('pv_colCompany')}</th><th>${t('pv_colApp')}</th><th>${t('pv_colFinish')}</th>${all ? `<th>${t('pv_colEng')}</th>` : ''}<th>${t('pv_colStatus')}</th></tr>
      ${rows.map(x => `<tr><td>${fmtDate(x.time)}</td><td class="mono">${esc(x.ref)}</td><td>${esc(x.company)}<br><small class="hint">${esc(x.city || '')}</small></td><td>${esc(x.application)}</td><td>${esc(x.finish)}</td>${all ? `<td>${esc(x.engineer || x.email)}</td>` : ''}<td><span class="pill">${esc(x.status || 'New')}</span></td></tr>`).join('')}</table></div>`
        : `<div class="card"><p class="hint">${t('pv_none')}</p></div>`}`);
  }

  /* ---------------------------------------------------------------- module reader */
  async function viewModule(id, n) {
    view(`<p>${t('loading')}</p>`);
    const courses = await loadCatalog();
    const c = courses.filter(x => x.id === id)[0];
    const key = ['m', id, S.lang, n].join('|');
    if (!S.cache[key]) {
      const hit = ccGet(key);
      if (hit) { S.cache[key] = hit; api('track', { course: id, item: 'module ' + n }).catch(() => {}); }
      else { S.cache[key] = (await api('module', { course: id, n: n })).module; ccSet(key, S.cache[key]); }
    }
    const m = S.cache[key];
    const tag = 'module ' + n;
    if (S.progress.indexOf(id + '|' + tag) < 0) S.progress.push(id + '|' + tag);
    const total = c.modules.length;
    view(`<div class="crumbs"><a href="#/home">${t('myCourses')}</a> / <a href="#/c/${id}">${esc(id)}</a> / ${t('module')} ${n}</div>
      <div class="reader-bar"><span class="reader-note">🔒 ${t('protected', { email: esc(S.user.email) })}</span>
        <select class="langsel" id="mjump" style="background:#fff;color:var(--ink);border-color:var(--line)">${c.modules.map(x => `<option value="${x.n}" ${x.n === n ? 'selected' : ''}>${x.n}. ${esc(x.title)}</option>`).join('')}</select></div>
      <div class="protect reader" id="rd">${m.html}${watermark()}</div>
      <div class="pager">${n > 1 ? `<a class="btn ghost" href="#/c/${id}/m/${n - 1}">${S.lang === 'ar' || S.lang === 'ur' ? '→' : '←'} ${t('prev')}</a>` : '<span></span>'}
        ${n < total ? `<a class="btn dark" href="#/c/${id}/m/${n + 1}">${t('next')} ${S.lang === 'ar' || S.lang === 'ur' ? '←' : '→'}</a>` : `<a class="btn gold" href="#/c/${id}/quiz">${t('startQuiz')}</a>`}</div>`);
    $('#mjump').onchange = e => go(`/c/${id}/m/${e.target.value}`);
    setProtected(true);
  }

  /* ---------------------------------------------------------------- presentation player */
  async function viewSlides(id, start) {
    view(`<p>${t('loading')}</p>`);
    const key = ['s', id, S.lang].join('|');
    if (!S.cache[key]) {
      const hit = ccGet(key);
      if (hit) { S.cache[key] = hit; api('track', { course: id, item: 'presentation' }).catch(() => {}); }
      else { S.cache[key] = (await api('slides', { course: id })).slides; ccSet(key, S.cache[key]); }
    }
    const slides = S.cache[key];
    if (S.progress.indexOf(id + '|presentation') < 0) S.progress.push(id + '|presentation');
    let i = Math.min(Math.max(1, start || 1), slides.length) - 1;
    const rtl = I18N[S.lang]._dir === 'rtl';
    view(`<div class="crumbs"><a href="#/home">${t('myCourses')}</a> / <a href="#/c/${id}">${esc(id)}</a> / ${t('presentation')}</div>
      <div class="player protect" id="pl"><div class="stagewrap" id="sw"><div class="stage" id="st"></div>${watermark(1)}</div>
        <div class="progress"><i id="pg"></i></div>
        <div class="controls"><button class="btn small ghost" style="color:#fff;border-color:#555" id="pv">${rtl ? '→' : '←'} ${t('prev')}</button>
          <span class="count" id="ct"></span><button class="btn small gold" id="nx">${t('next')} ${rtl ? '←' : '→'}</button><span class="sp"></span>
          <button class="btn small ghost" style="color:#fff;border-color:#555" id="nt">${t('notes')}</button>
          <button class="btn small ghost" style="color:#fff;border-color:#555" id="fs">⛶ ${t('fullscreen')}</button></div>
        <div class="notesbox hidden" id="nb"></div></div>`);
    const st = $('#st'), sw = $('#sw');
    function fit() { const s = sw.clientWidth / 1280; st.style.transform = `scale(${s})`; }
    function show() {
      st.innerHTML = slideHtml(slides[i], i, slides.length, id);
      $('#ct').textContent = (i + 1) + ' / ' + slides.length;
      $('#pg').style.width = ((i + 1) / slides.length * 100) + '%';
      $('#nb').textContent = slides[i].notes || '';
      $('#pv').disabled = i === 0; $('#nx').disabled = i === slides.length - 1;
      history.replaceState(null, '', `#/c/${id}/slides/${i + 1}`);
    }
    const step = d => { const j = i + d; if (j >= 0 && j < slides.length) { i = j; show(); } };
    $('#pv').onclick = () => step(-1); $('#nx').onclick = () => step(1);
    $('#nt').onclick = () => $('#nb').classList.toggle('hidden');
    $('#fs').onclick = () => { const p = $('#pl'); document.fullscreenElement ? document.exitFullscreen() : (p.requestFullscreen && p.requestFullscreen()); };
    const onKey = e => {
      if (!$('#pl')) return document.removeEventListener('keydown', onKey);
      const fwd = rtl ? 'ArrowLeft' : 'ArrowRight', bwd = rtl ? 'ArrowRight' : 'ArrowLeft';
      if (e.key === fwd || e.key === ' ' || e.key === 'PageDown') { e.preventDefault(); step(1); }
      else if (e.key === bwd || e.key === 'PageUp') { e.preventDefault(); step(-1); }
      else if (e.key === 'Home') { i = 0; show(); } else if (e.key === 'End') { i = slides.length - 1; show(); }
      else if (e.key === 'n' || e.key === 'N') $('#nb').classList.toggle('hidden');
    };
    document.addEventListener('keydown', onKey);
    let x0 = null;
    sw.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    sw.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) step((dx < 0) !== rtl ? 1 : -1); x0 = null; });
    new ResizeObserver(fit).observe(sw); fit(); show();
    setProtected(true);
  }
  /* Online courses not authorised by WAGNER: show the Al Qemma association only. */
  const ASSOC_ONLY = ['SS-101'];
  /* INOVEX-internal courses (NDA): no partner line, staff access only. */
  const INTERNAL = ['PV-101'];
  const internal = id => INTERNAL.indexOf(id) >= 0;
  const wag = id => ASSOC_ONLY.indexOf(id) < 0 && !internal(id);
  const partnerOf = id => internal(id) ? t('internalLine') : wag(id) ? t('partnerLine') : t('association');
  const partnerShort = id => internal(id) ? t('internalLine') : wag(id) ? t('authorised') : t('association');
  function slideHtml(s, i, n, id) {
    const foot = `<div class="foot"><span>INOVEX Academy · ${esc(id)}</span><span class="mono">${i + 1} / ${n}</span></div>`;
    const ey = s.eyebrow ? `<div class="ey">${esc(s.eyebrow)}</div>` : '';
    const ul = s.bullets && s.bullets.length ? `<ul>${s.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>` : '';
    if (s.kind === 'cover') return `<div class="slide cover">${ey}<h2>${esc(s.title)}</h2>${s.sub ? `<div class="sub">${esc(s.sub)}</div>` : ''}<div class="partners">${partnerOf(id)}</div><div class="bar"></div></div>`;
    if (s.kind === 'statement') return `<div class="slide statement">${ey}<h2>${esc(s.title)}</h2>${foot}</div>`;
    let mid = '';
    if (s.stats) mid = `<div class="statsrow">${s.stats.map(x => `<div class="stat"><b>${esc(x[0])}</b><span>${esc(x[1])}</span></div>`).join('')}</div>`;
    if (s.steps) mid = `<div class="flow">${s.steps.map((x, k) => `<div><small>${String(k + 1).padStart(2, '0')}</small>${esc(x)}</div>`).join('')}</div>`;
    if (s.svg) return `<div class="slide ${s.kind === 'dark' ? 'dark' : ''}">${ey}<h2>${esc(s.title)}</h2><div class="cols"><div>${mid}${ul}</div><div>${s.svg}</div></div>${foot}</div>`;
    return `<div class="slide ${s.kind === 'dark' ? 'dark' : ''}">${ey}<h2>${esc(s.title)}</h2>${mid}${ul}${foot}</div>`;
  }

  /* ---------------------------------------------------------------- quiz */
  async function viewQuiz(id) {
    view(`<p>${t('loading')}</p>`);
    const courses = await loadCatalog();
    const c = courses.filter(x => x.id === id)[0];
    let data;
    try { data = await api('quiz', { course: id }); }
    catch (e) {
      if (String(e.message).indexOf('feedback_needed') === 0) { if (await IA_OPS.feedbackForm(id)) return viewQuiz(id); return go('/c/' + id); }
      return view(`<div class="card auth"><div class="msg err">${errText(e)}</div><a class="btn ghost" href="#/c/${esc(id)}">${t('back')}</a></div>`);
    }
    const qs = data.questions;
    const akey = 'ans_' + id + '_' + S.user.email;
    let ans; try { ans = JSON.parse(sessionStorage.getItem(akey) || 'null'); } catch (e) { ans = null; }
    if (!ans || ans.length !== qs.length) ans = qs.map(() => null);
    let i = 0;
    const save = () => { try { sessionStorage.setItem(akey, JSON.stringify(ans)); } catch (e) {} };
    function draw() {
      const q = qs[i];
      const rtl = I18N[S.lang]._dir === 'rtl';
      view(`<div class="quiz"><div class="crumbs"><a href="#/home">${t('myCourses')}</a> / <a href="#/c/${id}">${esc(id)}</a> / ${t('assessment')}</div>
        <h1 style="font-size:26px">${esc(c.title)}</h1><p class="hint">${t('passMark', { p: c.passMark, t: c.questions })}</p>
        <div class="qcard protect"><div class="qhead"><span>${t('question', { i: i + 1, n: qs.length })}</span><span class="pill">${t('module')} ${q.m}</span></div>
        <div class="qtext">${esc(q.q)}</div>
        ${q.o.map((o, k) => `<button class="opt ${ans[i] === k ? 'sel' : ''}" data-k="${k}"><span class="l">${'ABCD'[k]}</span><span>${esc(o)}</span></button>`).join('')}
        <div class="qnav"><button class="btn ghost" id="qp" ${i === 0 ? 'disabled' : ''}>${rtl ? '→' : '←'} ${t('prev')}</button>
        ${i < qs.length - 1 ? `<button class="btn dark" id="qn">${t('next')} ${rtl ? '←' : '→'}</button>` : `<button class="btn gold" id="qs">${t('finish')}</button>`}</div>
        ${watermark()}</div>
        <div class="dots">${qs.map((_, k) => `<button class="${ans[k] !== null ? 'a' : ''} ${k === i ? 'c' : ''}" data-j="${k}">${k + 1}</button>`).join('')}</div>
        <button class="btn gold" id="qs2">${t('finish')}</button></div>`);
      app.querySelectorAll('.opt').forEach(b => b.onclick = () => { ans[i] = Number(b.getAttribute('data-k')); save(); if (i < qs.length - 1) { i++; } draw(); });
      app.querySelectorAll('.dots button').forEach(b => b.onclick = () => { i = Number(b.getAttribute('data-j')); draw(); });
      $('#qp').onclick = () => { if (i > 0) { i--; draw(); } };
      if ($('#qn')) $('#qn').onclick = () => { i++; draw(); };
      [$('#qs'), $('#qs2')].forEach(b => b && (b.onclick = submit));
      setProtected(true);
    }
    async function submit() {
      const missing = ans.filter(a => a === null).length;
      if (missing && !confirmInline(t('unanswered', { n: missing }))) return;
      view(`<div class="quiz"><div class="qcard"><p>${t('submitting')}</p></div></div>`);
      try {
        const r = await api('submit', { course: id, answers: ans });
        try { sessionStorage.removeItem(akey); } catch (e) {}
        S.results.push({ time: r.date, course: id, lang: S.lang, score: r.score, total: r.total, percent: Math.round(r.score / r.total * 100), passed: r.passed, certificateId: r.certificateId });
        quizResult(id, c, qs, ans, r, data.moduleNames);
      } catch (err) { view(`<div class="quiz"><div class="msg err">${errText(err)}</div><button class="btn dark" id="again">${t('back')}</button></div>`); $('#again').onclick = draw; }
    }
    draw();
  }
  let confirmArmed = 0;
  function confirmInline(text) {
    if (Date.now() - confirmArmed < 8000) { confirmArmed = 0; return true; }
    confirmArmed = Date.now();
    const box = document.createElement('div'); box.className = 'msg err'; box.textContent = text + ' ↻';
    const q = $('.quiz'); q.insertBefore(box, q.children[1]);
    window.scrollTo(0, 0);
    return false;
  }
  function quizResult(id, c, qs, ans, r, names) {
    const pct = Math.round(r.score / r.total * 100);
    const mods = Object.keys(r.byModule).sort((a, b) => a - b).map(m => {
      const v = r.byModule[m], p = Math.round(v[0] / v[1] * 100);
      return `<div class="mbar ${p < 70 ? 'low' : ''}"><span>${m}. ${esc(names[m] || '')}</span><div class="meter"><i style="width:${p}%"></i></div><span class="mono">${v[0]}/${v[1]}</span></div>`;
    }).join('');
    const rv = r.review.map((x, k) => {
      const q = qs[k];
      return `<div class="rv ${x.ok ? 'ok' : 'no'}"><b>${k + 1}. ${esc(q.q)}</b>
        <div>${t('yourAnswer')}: ${x.given >= 0 ? `<b>${'ABCD'[x.given]}</b> ${esc(q.o[x.given])}` : t('noAnswer')} ${x.ok ? '✓' : '✗'}</div>
        ${x.ok ? '' : `<div>${t('correctAnswer')}: <b>${'ABCD'[x.correct]}</b> ${esc(q.o[x.correct])}</div>`}<div class="x">${esc(x.x)}</div></div>`;
    }).join('');
    view(`<div class="quiz"><div class="crumbs"><a href="#/home">${t('myCourses')}</a> / <a href="#/c/${id}">${esc(id)}</a> / ${t('assessment')}</div>
      <div class="qcard"><div class="score"><div class="ring" style="--p:${pct}"><div><span><b>${r.score}/${r.total}</b><span class="hint">${pct}%</span></span></div></div>
      <div><span class="pill ${r.passed ? 'ok' : 'bad'}">${r.passed ? t('passed') : t('notPassed')}</span><h2 style="margin-top:10px">${r.passed ? t('passedMsg') : t('failedMsg')}</h2>
      <p class="hint">${t('passMark', { p: r.passMark, t: r.total })}${r.certificateId ? ` · ${t('certId')}: <span class="mono">${esc(r.certificateId)}</span>` : ''}</p></div></div>
      ${r.passed && r.blocked ? `<p class="msg err">${t(pendKey(r.extras && r.extras.blockReason) + 'D')}</p>` : ''}${r.passed && !r.blocked && r.needFeedback ? `<p class="hint">${t('fb_before')}</p>` : ''}
      <div class="actions">${r.passed && !r.blocked ? `<button class="btn gold" id="dc">${t('downloadCert')}</button>` : ''}<button class="btn dark" id="dr">${t('downloadResults')}</button>
        <a class="btn ghost" href="#/c/${id}/quiz">${t('retake')}</a><a class="btn ghost" href="#/c/${id}">${t('back')}</a></div>
      <h3>${t('byModule')}</h3>${mods}</div>
      <h2 class="section-t">${t('review')}</h2>${rv}</div>`);
    const payload = Object.assign({ name: S.user.name, email: S.user.email, courseId: id, courseTitle: c.title, score: r.score, total: r.total, percent: pct, passed: r.passed, date: r.date, certificateId: r.certificateId, mods: mods, review: rv }, r.extras || {});
    if ($('#dc')) $('#dc').onclick = async e => {
      if (r.needFeedback && !(S.feedback || {})[id] && !(await feedbackDialog(id))) return;
      busy(e.target, true); try { await certificatePdf(payload); } finally { busy(e.target, false); }
    };
    $('#dr').onclick = async e => { busy(e.target, true); await resultsPdf(payload); busy(e.target, false); };
  }

  /* ---------------------------------------------------------------- PDFs (rendered in the browser, so every script shapes correctly) */
  async function pdfLibs() { await Promise.all([loadScript('h2c'), loadScript('jspdf')]); }
  async function snap(node) {
    await pdfLibs();
    await document.fonts.ready;
    return html2canvas(node, { scale: 2, backgroundColor: '#ffffff', useCORS: true, logging: false });
  }
  async function certificatePdf(d, mode) {
    await pdfLibs();
    const list = Array.isArray(d) ? d : [d];
    const pdf = new jspdf.jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    for (let i = 0; i < list.length; i++) {
      const canvas = await certCanvas(list[i]);
      if (i) pdf.addPage();
      pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 297, 210);
    }
    if (mode === 'print') return printPdf(pdf);
    pdf.save(list.length > 1 ? `INOVEX_Academy_Certificates_${new Date().toISOString().slice(0, 10)}.pdf` : `INOVEX_Academy_Certificate_${list[0].certificateId}.pdf`);
  }
  function printPdf(pdf) {
    pdf.autoPrint();
    const url = pdf.output('bloburl');
    let fr = $('#printframe'); if (fr) fr.remove();
    fr = document.createElement('iframe'); fr.id = 'printframe';
    fr.style.cssText = 'position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0';
    fr.onload = () => { try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch (e) { window.open(url, '_blank'); } };
    fr.src = url; document.body.appendChild(fr);
  }
  function certFacts(d) {
    const f = [];
    if (d.traineeNo) f.push(`<span>Trainee No.<b>${esc(d.traineeNo)}</b></span>`);
    if (d.from || d.to) f.push(`<span>Training period<b>${d.from ? fmtDate(d.from, 'en') : '—'} – ${d.to ? fmtDate(d.to, 'en') : '—'}</b></span>`);
    const ht = Number(d.hoursTheory) || 0, hp = Number(d.hoursPractical) || 0;
    if (ht || hp) f.push(`<span>Course hours<b>Theoretical ${ht} h · Practical ${hp} h · Total ${ht + hp} h</b></span>`);
    return f.length ? `<div class="cfacts">${f.join('')}</div>` : '';
  }
  async function certCanvas(d) {
    const off = $('#offscreen');
    const local = S.lang !== 'en' && !d.manual;
    const type = d.type || 'Completion';
    const head = { Completion: 'CERTIFICATE OF COMPLETION', Attendance: 'CERTIFICATE OF ATTENDANCE', Qualification: 'CERTIFICATE OF QUALIFICATION' }[type] || 'CERTIFICATE OF COMPLETION';
    const verb = { Completion: 'has successfully completed the course', Attendance: 'has attended the training program', Qualification: 'has been qualified in' }[type] || 'has successfully completed the course';
    const enTitle = d.courseTitleEn || ({ 'PC-101': 'Powder Coating Fundamentals', 'SS-101': 'Professional Sales Skills', 'PV-101': 'PVD Coating Technology' }[d.courseId] || d.courseTitle);
    const courseLine = d.courseId && d.courseId !== enTitle ? `${esc(d.courseId)} — ${esc(enTitle)}` : esc(enTitle);
    const qr = d.certificateId ? await qrData('https://academy.inovex-group.com/#/cert/' + d.certificateId) : '';
    const scoreCell = d.score !== undefined && d.score !== '' && d.score !== null
      ? `<div>Assessment score<b>${d.total ? `${d.score} / ${d.total} (${d.percent}%)` : esc(d.score)}</b></div>` : (d.company ? `<div>Company<b style="font-family:Inter,sans-serif">${esc(d.company)}</b></div>` : '<div></div>');
    off.innerHTML = `<div class="certpage" id="cp"><div class="cert"><div class="in">
      ${qr ? `<div class="cqr"><img src="${qr}" alt=""><span>Scan to verify</span></div>` : ''}<div class="clogos"><img src="/img/inovex.png" alt=""><span>ACADEMY</span></div>
      <h1>${head}</h1>${local ? `<div class="tl">${esc(t('certTitle'))}</div>` : '<div class="tl">&nbsp;</div>'}
      <div style="font-size:18px;color:#444">This certifies that</div>${local ? `<div dir="${I18N[S.lang]._dir}" style="font-size:16px;color:#777">${esc(t('certBody'))}</div>` : ''}
      <div class="nm">${esc(d.name)}</div>
      <div style="font-size:18px;color:#444">${verb}</div>${local ? `<div dir="${I18N[S.lang]._dir}" style="font-size:16px;color:#777">${esc(t('certCompleted'))}</div>` : ''}
      <div class="cr">${courseLine}</div>${local ? `<div class="crl" dir="${I18N[S.lang]._dir}">${esc(d.courseTitle)}</div>` : ''}
      ${certFacts(d)}
      <div class="partners">${internal(d.courseId) ? '<span>INOVEX internal training</span>' : (wag(d.courseId) ? '<span>Authorised by</span><img src="/img/wagner.jpg" alt="WAGNER" class="w">' : '') + '<span>In association with</span><img src="/img/alqemma.png" alt="Al Qemma" class="q"><b>Al Qemma Training Institute</b>'}</div>
      <div class="row">${scoreCell}<div>Date<b>${fmtDate(d.date, 'en')}</b></div>
        <div>Certificate ID<b>${esc(d.certificateId)}</b></div><div class="sig"><img src="/img/stamp.png?v=20261214" alt="" class="stamp">Academy Director<br><span style="font-size:12px;color:#666">INOVEX Group LLC · Riyadh</span></div></div>
      <div style="position:absolute;left:0;right:0;bottom:16px;font-size:11px;color:#888">Verify: academy.inovex-group.com/#/cert/${esc(d.certificateId)}</div>
    </div></div></div>`;
    const dir = document.documentElement.dir;
    document.documentElement.dir = 'ltr';
    try {
      await Promise.all([...off.querySelectorAll('img')].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
      return await snap($('#cp'));
    } finally { document.documentElement.dir = dir; off.innerHTML = ''; }
  }
  async function resultsPdf(d) {
    const off = $('#offscreen');
    off.innerHTML = `<div class="resultpage reader" id="rp" dir="${I18N[S.lang]._dir}" style="border:0;box-shadow:none">
      <div style="display:flex;justify-content:space-between;border-bottom:3px solid #1C1C1C;padding-bottom:10px;margin-bottom:14px">
        <div><div style="font-family:Oswald;letter-spacing:.2em;font-weight:600">INOVEX ACADEMY</div><div class="small">${partnerOf(d.courseId)}</div></div>
        <div class="mono" style="text-align:end">${esc(d.courseId)}<br><span class="small">${fmtDate(d.date)}</span></div></div>
      <h1 style="font-size:24px">${esc(d.courseTitle)}</h1>
      <table><tr><th>${t('fullName')}</th><td>${esc(d.name)}</td><th>${t('email')}</th><td class="mono">${esc(d.email)}</td></tr>
      <tr><th>${t('yourScore')}</th><td class="mono">${d.score} / ${d.total} (${d.percent}%)</td><th>${t('status')}</th><td>${d.passed ? t('passed') : t('notPassed')}${d.certificateId ? ' · <span class="mono">' + esc(d.certificateId) + '</span>' : ''}</td></tr></table>
      <h2>${t('byModule')}</h2>${d.mods}<h2>${t('review')}</h2>${d.review}</div>`;
    try {
      const canvas = await snap($('#rp'));
      const pdf = new jspdf.jsPDF({ unit: 'mm', format: 'a4' });
      const pw = 210, ph = 297, pxPerMm = canvas.width / pw, pageH = Math.floor(ph * pxPerMm);
      for (let y = 0, page = 0; y < canvas.height; y += pageH, page++) {
        const h = Math.min(pageH, canvas.height - y);
        const c2 = document.createElement('canvas'); c2.width = canvas.width; c2.height = h;
        c2.getContext('2d').drawImage(canvas, 0, y, canvas.width, h, 0, 0, canvas.width, h);
        if (page) pdf.addPage();
        pdf.addImage(c2.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, pw, h / pxPerMm);
      }
      pdf.save(`INOVEX_Academy_Result_${d.courseId}_${(d.date || '').slice(0, 10)}.pdf`);
    } finally { off.innerHTML = ''; }
  }

  /* ---------------------------------------------------------------- certificate check (public) */
  function viewAccess() {
    const had = S.user.expires && S.user.status === 'active';
    view(`<div class="card auth" style="max-width:560px"><div class="pill ${had ? 'bad' : 'gold'}">${had ? t('expired') : t('awaiting')}</div>
      <h2 style="margin-top:10px">${t('accessT')}</h2><p>${t('accessD')}</p>${msgBox()}
      <form id="xf"><label class="field"><span>${t('accessCode')}</span><input name="code" class="mono code" style="font-size:22px;letter-spacing:.15em" dir="ltr" maxlength="20" placeholder="INX-XXXX-XXXX" required></label>
      <button class="btn gold" style="width:100%">${t('redeem')}</button></form>
      <div class="links"><a href="#/request">${t('requestTraining')}</a><a href="https://wa.me/966573534336" target="_blank" rel="noopener">WhatsApp +966 57 353 4336</a><a href="tel:+966112714177">☎ <span dir="ltr">+966 11 271 4177</span></a><a href="mailto:j.alnajar@inovex-group.com">j.alnajar@inovex-group.com</a><a href="https://www.linkedin.com/company/110666053/" target="_blank" rel="noopener">LinkedIn</a><a href="https://whatsapp.com/channel/0029VavWFcY0AgW5Gc983f3o" target="_blank" rel="noopener">WhatsApp Channel</a></div></div>`);
    $('#xf').onsubmit = async e => {
      e.preventDefault(); const f = e.target, b = f.querySelector('button'); busy(b, true);
      try { const r = await api('redeem', { code: f.code.value }); S.user = Object.assign(S.user, r.user); S.catalog = null; S.flash = { ok: t('accessOk') }; go('/home'); }
      catch (err) { showErr(f, err); busy(b, false); }
    };
  }
  function viewAdminLogin(mgr) {
    view(`<div class="card auth"><div class="pill gold">${mgr ? t('manager') : t('admin')}</div><h2 style="margin-top:10px">${mgr ? t('managerSignIn') : t('adminSignIn')}</h2><p class="hint">${mgr ? t('managerSub') : t('adminSub')}</p>${msgBox()}
      <form id="af1"><label class="field"><span>${t('email')}</span><input name="email" type="email" required dir="ltr" value="${mgr ? '' : 'info@inovex-group.com'}" autocomplete="username"></label>
      <button class="btn dark" style="width:100%">${t('sendCode')}</button></form>
      <form id="af2" class="hidden" style="margin-top:16px"><label class="field"><span>${t('code')}</span><input class="code" name="code" inputmode="numeric" maxlength="6" required autocomplete="one-time-code"></label>
      <button class="btn gold" style="width:100%">${t('signIn')}</button></form>
      <div class="links"><a href="#/login">${t('back')}</a></div></div>`);
    let email = '';
    $('#af1').onsubmit = async e => {
      e.preventDefault(); const f = e.target, b = f.querySelector('button'); busy(b, true);
      try { email = f.email.value.trim().toLowerCase(); await api(mgr ? 'managerCode' : 'adminCode', { email: email }); $('#af2').classList.remove('hidden'); b.textContent = t('resend'); f.insertAdjacentHTML('afterend', `<div class="msg ok" style="margin-top:12px">${t('codeSent')}</div>`); $('#af2').code.focus(); }
      catch (err) { showErr(f, err); } finally { busy(b, false); }
    };
    $('#af2').onsubmit = async e => {
      e.preventDefault(); const f = e.target, b = f.querySelector('button'); busy(b, true);
      try { const r = await api(mgr ? 'managerLogin' : 'adminLogin', { email: email, code: f.code.value }); S.token = r.token; S.user = r.user; store.set('token', r.token); applyLang(); go(mgr ? '/manager' : r.user.trainer ? '/trainer' : '/admin'); }
      catch (err) { showErr(f, err); busy(b, false); }
    };
  }
  function viewCertCheck(id) {
    view(`<div class="card auth"><h2>${t('verifyCert')}</h2><form id="cf"><label class="field"><span>${t('certId')}</span><input name="id" class="mono" value="${esc(decodeURIComponent(id))}" required></label>
      <button class="btn gold" style="width:100%">${t('check')}</button></form><div id="cr" style="margin-top:14px"></div></div>`);
    const run = async () => {
      const out = $('#cr'); out.innerHTML = t('loading');
      try {
        const r = await api('verifyCert', { id: $('#cf').id.value });
        out.innerHTML = r.revoked ? `<div class="msg err"><b>✗ ${t('certRevoked')}</b></div>` :
          `<div class="msg ok" id="cvok"><b>✓ ${t('certValid')}</b><br>${esc(r.name)}${r.company ? ' · ' + esc(r.company) : ''} · <span class="mono">${esc(r.course)}</span> · ${fmtDate(r.date)}${r.percent !== '' && r.percent != null ? ` · <span class="mono">${esc(r.percent)}${String(r.percent).indexOf('%') < 0 && !isNaN(r.percent) ? '%' : ''}</span>` : ''}<br><span class="hint">${t('certificate')}: ${esc(r.type || 'Completion')}</span></div>`;
        if (r.valid) IA_OPS.certPdfButton(r, String($('#cf').id.value).trim().toUpperCase(), out);
      } catch (e) { out.innerHTML = `<div class="msg err">${e.message === 'not_found' ? t('certInvalid') : errText(e)}</div>`; }
    };
    $('#cf').onsubmit = e => { e.preventDefault(); run(); };
    if (id) run();
  }

  /* ---------------------------------------------------------------- dialogs (edit forms + confirmations) */
  function dialog(title, fields, opts) {
    opts = opts || {};
    return new Promise(resolve => {
      const back = document.createElement('div'); back.className = 'modal-back';
      const fld = f => {
        const v = f.value == null ? '' : f.value;
        if (f.type === 'select') return `<label class="field"><span>${esc(f.label)}</span><select name="${f.name}" class="sel">${f.options.map(o => `<option value="${esc(o[0])}" ${String(o[0]) === String(v) ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select></label>`;
        if (f.type === 'checkbox') return `<label class="check"><input type="checkbox" name="${f.name}" ${v ? 'checked' : ''}> <span>${esc(f.label)}</span></label>`;
        if (f.type === 'rating') return `<div class="field wide rate"><span>${esc(f.label)}</span><div class="rateopts">${[1, 2, 3, 4, 5].map(n => `<label class="rt"><input type="radio" name="${f.name}" value="${n}"><span>${n}<i>★</i></span></label>`).join('')}${f.na ? `<label class="rt na"><input type="radio" name="${f.name}" value="na"><span>${esc(t('na'))}</span></label>` : ''}</div></div>`;
        if (f.type === 'textarea') return `<label class="field wide"><span>${esc(f.label)}</span><textarea name="${f.name}" rows="3" maxlength="${f.max || 500}">${esc(v)}</textarea></label>`;
        return `<label class="field"><span>${esc(f.label)}</span><input name="${f.name}" type="${f.type || 'text'}" value="${esc(v)}" ${f.required ? 'required' : ''} ${f.min != null ? `min="${f.min}"` : ''} ${f.max ? `max="${f.max}"` : ''} ${f.ltr ? 'dir="ltr"' : ''} ${f.placeholder ? `placeholder="${esc(f.placeholder)}"` : ''}>${f.hint ? `<small class="hint">${esc(f.hint)}</small>` : ''}</label>`;
      };
      back.innerHTML = `<form class="modal" role="dialog" aria-modal="true"><h3>${esc(title)}</h3>${opts.text ? `<p class="hint">${esc(opts.text)}</p>` : ''}
        <div class="modal-grid">${fields.map(fld).join('')}</div><div class="msg err hidden" id="dlgerr"></div>
        <div class="modal-actions"><button type="button" class="btn ghost" data-x>${t('cancel')}</button><button class="btn ${opts.danger ? 'danger' : 'gold'}">${esc(opts.ok || t('save'))}</button></div></form>`;
      document.body.appendChild(back);
      const form = back.querySelector('form');
      const close = v => { back.remove(); document.removeEventListener('keydown', onKey); resolve(v); };
      const onKey = e => { if (e.key === 'Escape') close(null); };
      document.addEventListener('keydown', onKey);
      back.querySelector('[data-x]').onclick = () => close(null);
      back.addEventListener('mousedown', e => { if (e.target === back) close(null); });
      form.onsubmit = async e => {
        e.preventDefault();
        const out = {};
        fields.forEach(f => { const el = form.elements[f.name]; out[f.name] = f.type === 'checkbox' ? el.checked : f.type === 'rating' ? (el.value || '') : el.value; });
        if (!opts.submit) return close(out);
        const b = form.querySelector('button:not([data-x])'); busy(b, true);
        try { close(await opts.submit(out) || out); }
        catch (err) { const m = $('#dlgerr', back); m.textContent = errText(err); m.classList.remove('hidden'); busy(b, false); }
      };
      const first = form.querySelector('input:not([type=checkbox]),select,textarea'); if (first) first.focus();
    });
  }
  const confirmDel = (text, extra) => dialog(t('del'), extra || [], { text: text || t('confirmDel'), ok: t('del'), danger: true });
  const coName = () => t('company').replace(/\s*\(.*\)/, '');
  const courseOpts = () => [['*', t('allCourses')], ['PC-101', 'PC-101'], ['SS-101', 'SS-101'], ['PV-101', 'PV-101 · INOVEX staff only'], ['*,PV-101', t('allCourses') + ' + PV-101 (staff)']];
  const dateIn = d => d ? new Date(d).toISOString().slice(0, 10) : '';
  function certData(x) {
    const facts = { traineeNo: x.traineeNo, from: x.from, to: x.to, hoursTheory: x.hoursTheory, hoursPractical: x.hoursPractical };
    if (x.source === 'online') { const sc = String(x.score).indexOf('/') > 0 ? String(x.score).split('/') : [x.score, x.total]; return Object.assign({ manual: true, name: x.name, courseId: x.course, courseTitle: x.course, type: x.type || 'Completion', date: x.date, score: sc[0], total: sc[1], percent: x.percent, certificateId: x.certificateId }, facts); }
    return Object.assign({ manual: true, name: x.name, courseTitle: x.course, courseTitleEn: x.course, type: x.type, date: x.date, score: x.score, company: x.company, certificateId: x.certificateId }, facts);
  }
  const attCell = a => !a ? '<span class="hint">—</span>' : a.pct === null ? `<span class="hint">${t('noSessionsYet')}</span>`
    : `<span class="pill ${a.ok ? 'ok' : 'bad'}" dir="ltr">${a.pct}%</span> <span class="hint" dir="ltr">${a.present + a.late}/${a.taken}</span>${a.override ? ` <span class="pill gold" title="${esc(a.override)}">${t('overridden')}</span>` : ''}`;

  /* ---------------------------------------------------------------- admin */
  async function viewAdmin(tab) {
    tab = tab || 'trainees';
    view(`<p>${t('loading')}</p>`);
    const need = (n, call, empty) => tab === n ? call() : Promise.resolve(empty);
    const [u, r, a, cz, kz, co, ad, gz, sz, fz] = await Promise.all([api('adminUsers'), api('adminResults'), api('adminApplications').catch(() => ({ applications: [] })),
      need('certs', () => api('adminCerts'), { certificates: [] }), need('codes', () => api('adminCodes'), { codes: [] }),
      need('companies', () => api('adminCompanies'), { companies: [] }), need('admins', () => api('adminAdmins'), { admins: [] }), need('training', () => api('adminGroups'), { groups: [], companies: [] }),
      need('settings', () => api('adminSettings'), {}), need('feedback', () => api('adminFeedback'), { summary: [], feedback: [] })]);
    const users = u.users, results = r.results, apps = a.applications || [], certs = cz.certificates || [], codes = kz.codes || [], comps = co.companies || [], admins = ad.admins || [];
    const now = Date.now();
    const state = x => x.status === 'disabled' ? 'disabled' : !x.verified ? 'pending' : x.status === 'awaiting' ? 'awaiting' : (x.expires && new Date(x.expires) < now ? 'expired' : 'active');
    const passedSet = new Set(results.filter(x => x.passed).map(x => x.email));
    const newReq = apps.filter(x => x.status === 'new' && (x.stage || 'rfq') === 'rfq').length;
    const kpi = `<div class="kpis"><div class="kpi"><b>${users.length}</b><span>${t('trainees')}</span></div>
      <div class="kpi"><b>${users.filter(x => state(x) === 'active').length}</b><span>${t('active')}</span></div>
      <div class="kpi"><b>${passedSet.size}</b><span>${t('passed')}</span></div>
      <div class="kpi"><b>${results.length}</b><span>${t('attempts')}</span></div></div>`;
    const TABS = [['pipeline', t('pipelineTab') + (newReq ? ` (${newReq})` : '')], ['trainees', t('trainees')], ['results', t('results')], ['requests', t('requests') + (newReq ? ` (${newReq})` : '')], ['companies', t('companiesTab')], ['training', t('trainingTab')], ['certs', t('certificates')], ['codes', t('codesTab')], ['feedback', t('feedbackTab')], ['settings', t('settingsTab')], ['tapps', t('tapps')], ['admins', t('admins')], ['audit', t('auditTab')]];
    view(`${msgBox()}<h1>${t('admin')}</h1>${kpi}<div class="tabs">${TABS.map(x => `<button data-tab="${x[0]}" class="${tab === x[0] ? 'on' : ''}">${x[1]}</button>`).join('')}</div>
      <div class="toolbar"><input id="q" placeholder="${t('search')}"><button class="btn small dark" id="csv">${t('exportCsv')}</button></div><div class="tablewrap" id="tb"></div>`);
    app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => viewAdmin(b.getAttribute('data-tab')));
    const reload = msg => { if (msg) S.flash = { ok: msg }; viewAdmin(tab); };
    const act = async (b, action, data, msg) => { busy(b, true); try { await api(action, data); reload(msg); } catch (e) { alertless(errText(e)); busy(b, false); } };
    const ED = `class="btn small ghost"`, DL = `class="btn small danger"`;
    const on = (sel, fn) => $('#tb').querySelectorAll(sel).forEach(b => b.onclick = () => fn(b));
    const draw = () => {
      if (tab === 'pipeline') return IA_OPS.board($('#tb'), apps.filter(x => { const q = ($('#q').value || '').toLowerCase(); return !q || (x.company + ' ' + x.ref + ' ' + x.contact).toLowerCase().indexOf(q) >= 0; }));
      if (tab === 'audit') return IA_OPS.auditTab($('#tb')).catch(e => alertless(errText(e)));
      if (tab === 'admins') return IA_OPS.rolesTab($('#tb'), reload).catch(e => alertless(errText(e)));
      if (tab === 'tapps') return IA_OPS.tappsTab($('#tb')).catch(e => alertless(errText(e)));
      const q = ($('#q').value || '').toLowerCase();
      const has = s => !q || String(s).toLowerCase().indexOf(q) >= 0;
      if (tab === 'trainees') {
        const rows = users.filter(x => has(x.name + ' ' + x.email + ' ' + x.company + ' ' + x.traineeNo)).sort((a, b) => String(b.created).localeCompare(String(a.created)));
        $('#tb').innerHTML = `<table class="table"><tr><th>${t('traineeNo')}</th><th>${t('fullName')}</th><th>${t('email')}</th><th>${coName()}</th><th>${t('created')}</th><th>${t('expires')}</th><th>${t('status')}</th><th>${t('progress')}</th><th>${t('best')}</th><th></th></tr>` +
          rows.map((x, i) => {
            const s = state(x);
            return `<tr><td class="mono">${esc(x.traineeNo || '—')}${x.groupName ? `<div class="hint">${esc(x.groupName)}</div>` : ''}${x.attendance && x.attendance.pct !== null ? `<div>${attCell(x.attendance)}</div>` : ''}</td><td>${esc(x.name)}</td><td class="mono">${esc(x.email)}</td><td>${esc(x.company)}</td><td>${fmtDate(x.created)}</td>
            <td>${x.expires ? fmtDate(x.expires) + ` <span class="hint">(${daysLeft(x.expires)})</span>` : '—'}</td>
            <td><span class="pill ${s === 'active' ? 'ok' : s === 'pending' ? '' : 'bad'}">${t(s)}</span></td>
            <td class="mono">${x.modulesOpened}/8 ${x.presentation ? '▶' : ''}</td><td class="mono">${x.best ? x.best.score + ' (' + x.best.percent + '%)' + (x.best.passed ? ' ✓' : '') : '—'} <span class="hint">×${x.attempts}</span></td>
            <td class="acts"><button class="btn small gold" data-ext="${i}">${s === 'awaiting' || s === 'expired' ? t('grant') : t('extend')}</button>
            <button ${ED} data-st="${i}">${x.status === 'disabled' ? t('enable') : t('disable')}</button> <button ${ED} data-ed="${i}">${t('edit')}</button> <button ${DL} data-del="${i}">${t('del')}</button></td></tr>`;
          }).join('') + `</table>`;
        on('[data-ext]', b => act(b, 'adminUpdate', { email: rows[b.dataset.ext].email, extendDays: 30 }));
        on('[data-st]', b => { const x = rows[b.dataset.st]; act(b, 'adminUpdate', { email: x.email, status: x.status === 'disabled' ? 'active' : 'disabled' }); });
        on('[data-ed]', async b => {
          const x = rows[b.dataset.ed];
          const v = await dialog(t('edit') + ' — ' + x.email, [
            { name: 'name', label: t('fullName'), value: x.name, required: true }, { name: 'company', label: coName(), value: x.company },
            { name: 'phone', label: t('phone').replace(/\s*\(.*\)/, ''), value: x.phone, ltr: true },
            { name: 'expires', label: t('expires'), type: 'date', value: dateIn(x.expires) },
            { name: 'trainFrom', label: t('periodFrom'), type: 'date', value: dateIn(x.trainFrom), hint: t('periodHint') }, { name: 'trainTo', label: t('periodTo'), type: 'date', value: dateIn(x.trainTo) },
            { name: 'courses', label: t('courses'), type: 'select', value: x.courses || '*', options: courseOpts() },
            { name: 'status', label: t('status'), type: 'select', value: x.status === 'disabled' ? 'disabled' : x.status === 'awaiting' ? 'awaiting' : 'active', options: [['active', t('active')], ['awaiting', t('awaiting')], ['disabled', t('disabled')]] }
          ], { submit: v => api('adminEditUser', Object.assign({ email: x.email }, v)) });
          if (v) reload(t('saved'));
        });
        on('[data-del]', async b => {
          const x = rows[b.dataset.del];
          const v = await confirmDel(`${t('confirmDel')} ${x.name} · ${x.email}`, [{ name: 'withResults', label: t('alsoResults'), type: 'checkbox' }]);
          if (v) act(b, 'adminDeleteUser', { email: x.email, withResults: v.withResults });
        });
      } else if (tab === 'codes') {
        const rows = codes.filter(x => has(x.code + ' ' + x.company + ' ' + x.requestRef + ' ' + x.redeemedBy));
        const msgText = x => encodeURIComponent(`INOVEX Academy — your access code: ${x.code}\n1) Open https://academy.inovex-group.com/#/signup\n2) Create your account and enter the code (or enter it after signing in).\nAccess: ${x.days} days.\n\nأكاديمية INOVEX — رمز الوصول الخاص بك: ${x.code}\nأنشئ حسابك على الرابط أعلاه وأدخل الرمز.`);
        $('#tb').innerHTML = `<details class="issue" ${codes.length ? '' : 'open'}><summary class="btn small gold">＋ ${t('newCodes')}</summary>
          <form id="ccf" class="issue-grid"><label class="field"><span>${coName()}</span><input name="company" required maxlength="120"></label>
          <label class="field"><span>${t('codeKind')}</span><select name="mode" class="sel"><option value="shared">${t('codeShared')}</option><option value="single">${t('codeSingle')}</option></select></label>
          <label class="field"><span>${t('seats')}</span><input name="seats" type="number" min="1" max="500" value="5"></label>
          <label class="field"><span>${t('days')}</span><input name="days" type="number" min="1" max="365" value="30"></label>
          <label class="field"><span>${t('courses')}</span><select name="courses" class="sel"><option value="*">${t('allCourses')}</option><option value="PC-101">PC-101</option><option value="SS-101">SS-101</option></select></label>
          <label class="field"><span>${t('deadline')} (${t('optional')})</span><input name="validUntil" type="date"></label>
          <label class="field"><span>${t('requestRef')} (${t('optional')})</span><input name="requestRef" maxlength="40" placeholder="TR-…"></label>
          <label class="field"><span>${t('notesLabel')}</span><input name="note" maxlength="300" placeholder="Invoice / PO"></label>
          <div><button class="btn dark">${t('newCodes')}</button></div></form></details>
          <table class="table"><tr><th>${t('accessCode')}</th><th>${coName()}</th><th>${t('seats')}</th><th>${t('days')}</th><th>${t('courses')}</th><th>${t('deadline')}</th><th>${t('status')}</th><th></th></tr>` +
          rows.map((x, i) => `<tr><td class="mono"><b>${esc(x.code)}</b>${x.requestRef ? `<div class="hint">${esc(x.requestRef)}</div>` : ''}</td><td>${esc(x.company)}${x.note ? `<div class="hint">${esc(x.note)}</div>` : ''}</td>
            <td class="mono">${x.used}/${x.seats}${x.redeemedBy ? `<div class="hint" title="${esc(x.redeemedBy)}">${esc(String(x.redeemedBy).split(',').slice(0, 2).join(', '))}${String(x.redeemedBy).split(',').length > 2 ? '…' : ''}</div>` : ''}</td>
            <td class="mono">${x.days}</td><td class="mono">${x.courses === '*' ? t('allCourses') : esc(x.courses)}</td><td>${x.validUntil ? fmtDate(x.validUntil) : '—'}</td>
            <td><span class="pill ${x.status === 'active' && Number(x.used) < Number(x.seats) ? 'ok' : 'bad'}">${x.status !== 'active' ? t('disabled') : Number(x.used) >= Number(x.seats) ? t('usedUp') : t('active')}</span></td>
            <td class="acts"><button ${ED} data-copy="${esc(x.code)}">${t('copy')}</button> <a ${ED} href="mailto:?subject=${encodeURIComponent('INOVEX Academy access code')}&body=${msgText(x)}">${t('email').replace(/\s*\(.*\)/, '')}</a> <a class="btn small wa" href="https://wa.me/?text=${msgText(x)}" target="_blank" rel="noopener">WA</a>
            <button ${ED} data-kst="${i}">${x.status === 'active' ? t('disable') : t('enable')}</button> <button ${ED} data-ed="${i}">${t('edit')}</button> <button ${DL} data-del="${i}">${t('del')}</button></td></tr>`).join('') + `</table>`;
        $('#ccf').onsubmit = async e => {
          e.preventDefault(); const f = e.target, b = f.querySelector('button'); busy(b, true);
          const single = f.mode.value === 'single';
          try {
            const r2 = await api('adminCreateCodes', { company: f.company.value, seats: single ? 1 : f.seats.value, count: single ? f.seats.value : 1, days: f.days.value, courses: f.courses.value, validUntil: f.validUntil.value, requestRef: f.requestRef.value, note: f.note.value });
            reload(r2.codes.map(c => c.code).join('  '));
          } catch (err) { alertless(errText(err)); busy(b, false); }
        };
        on('[data-copy]', b => { try { navigator.clipboard.writeText(b.getAttribute('data-copy')); b.textContent = '✓'; } catch (e) {} });
        on('[data-kst]', b => { const x = rows[b.dataset.kst]; act(b, 'adminCodeStatus', { code: x.code, status: x.status === 'active' ? 'disabled' : 'active' }); });
        on('[data-ed]', async b => {
          const x = rows[b.dataset.ed];
          const v = await dialog(t('edit') + ' — ' + x.code, [
            { name: 'company', label: coName(), value: x.company, required: true }, { name: 'seats', label: t('seats'), type: 'number', min: Math.max(1, Number(x.used) || 0), max: 500, value: x.seats },
            { name: 'days', label: t('days'), type: 'number', min: 1, max: 365, value: x.days }, { name: 'courses', label: t('courses'), type: 'select', value: x.courses, options: courseOpts() },
            { name: 'validUntil', label: t('deadline'), type: 'date', value: dateIn(x.validUntil) }, { name: 'requestRef', label: t('requestRef'), value: x.requestRef, ltr: true },
            { name: 'note', label: t('notesLabel'), value: x.note }
          ], { submit: v => api('adminEditCode', Object.assign({ code: x.code }, v)) });
          if (v) reload(t('saved'));
        });
        on('[data-del]', async b => { const x = rows[b.dataset.del]; if (await confirmDel(`${t('confirmDel')} ${x.code}`)) act(b, 'adminDeleteCode', { code: x.code }); });
      } else if (tab === 'certs') {
        const rows = certs.filter(x => has(x.name + ' ' + x.email + ' ' + x.company + ' ' + x.certificateId + ' ' + x.course + ' ' + x.traineeNo));
        $('#tb').innerHTML = `<details class="issue" ${certs.length ? '' : 'open'}><summary class="btn small gold">＋ ${t('issueCert')}</summary>
          <form id="icf" class="issue-grid"><label class="field"><span>${t('fullName')}</span><input name="name" required maxlength="100"></label>
          <label class="field"><span>${coName()}</span><input name="company" maxlength="120"></label>
          <label class="field"><span>${t('email').replace(/\s*\(.*\)/, '')}</span><input name="email" type="email" dir="ltr"></label>
          <label class="field"><span>${t('courseName')}</span><input name="course" required maxlength="160" value="Powder Coating Fundamentals"></label>
          <label class="field"><span>${t('certKind')}</span><select name="type" class="sel"><option value="Completion">${t('kCompletion')}</option><option value="Attendance">${t('kAttendance')}</option><option value="Qualification">${t('kQualification')}</option></select></label>
          <label class="field"><span>${t('certDate')}</span><input name="date" type="date" value="${new Date().toISOString().slice(0, 10)}"></label>
          <label class="field"><span>${t('yourScore')} (${t('optional')})</span><input name="score" maxlength="20" placeholder="e.g. 92%"></label>
          <label class="field"><span>${t('periodFrom')} (${t('optional')})</span><input name="from" type="date"></label>
          <label class="field"><span>${t('periodTo')} (${t('optional')})</span><input name="to" type="date"></label>
          <label class="field"><span>${t('theoretical')} (h)</span><input name="hoursTheory" type="number" min="0" max="999" value="12"></label>
          <label class="field"><span>${t('practical')} (h)</span><input name="hoursPractical" type="number" min="0" max="999" value="10"></label>
          <label class="field"><span>${t('notesLabel')}</span><input name="note" maxlength="300"></label>
          <div><button class="btn dark">${t('issueCert')}</button></div></form><p class="hint">${t('issueHint')}</p></details>
          <table class="table"><tr><th>${t('certId')}</th><th>${t('fullName')}</th><th>${t('courseName')}</th><th>${t('certKind')}</th><th>${t('certDate')}</th><th>${t('yourScore')}</th><th>${t('status')}</th><th></th></tr>` +
          rows.map((x, i) => `<tr><td class="mono">${esc(x.certificateId)}${x.traineeNo ? `<div class="hint">${esc(x.traineeNo)}</div>` : ''}</td><td>${esc(x.name)}${x.company ? `<div class="hint">${esc(x.company)}</div>` : ''}</td><td>${esc(x.course)}<div class="hint">${x.source === 'online' ? 'online' : t('issuedManually')}</div></td>
            <td>${esc(x.type)}</td><td>${fmtDate(x.date)}</td><td class="mono">${esc(x.score || '')}</td>
            <td><span class="pill ${x.status === 'revoked' || x.blocked ? 'bad' : 'ok'}">${x.status === 'revoked' ? t('revoked') : x.blocked ? t(pendKey(x.blockReason)) : t('valid')}</span>${x.blocked && x.attendance ? `<div class="hint" dir="ltr">${t('attendance')} ${x.attendance.pct}% / ${x.attendance.min}%</div>` : ''}</td>
            <td class="acts">${x.blocked && x.blockReason !== 'signoff' ? `<button class="btn small gold" data-ovr="${i}">${t('override')}</button> ` : ''}${x.blocked && x.blockReason === 'signoff' ? `<button class="btn small gold" data-cso="${i}">${t('so_do')}</button> ` : ''}<button class="btn small gold" data-cpdf="${i}">PDF</button> <button ${ED} data-cprint="${i}">${t('print')}</button> <button ${ED} data-cst="${i}">${x.status === 'revoked' ? t('reinstate') : t('revoke')}</button>
            <button ${ED} data-ed="${i}">${t('edit')}</button> <button ${DL} data-del="${i}">${t('del')}</button></td></tr>`).join('') + `</table>`;
        $('#icf').onsubmit = async e => {
          e.preventDefault(); const f = e.target, b = f.querySelector('button'); busy(b, true);
          try {
            const res = await api('adminIssueCert', { name: f.name.value, company: f.company.value, email: f.email.value, course: f.course.value, type: f.type.value, date: f.date.value, score: f.score.value, note: f.note.value,
              from: f.from.value, to: f.to.value, hoursTheory: f.hoursTheory.value, hoursPractical: f.hoursPractical.value });
            const c = res.certificate;
            await certificatePdf(certData(Object.assign({ source: 'manual' }, c)));
            reload();
          } catch (err) { alertless(errText(err)); busy(b, false); }
        };
        const pdfBtn = mode => async b => { const x = rows[Number(b.dataset.cpdf != null ? b.dataset.cpdf : b.dataset.cprint)]; busy(b, true); try { await certificatePdf(certData(x), mode); } finally { busy(b, false); } };
        on('[data-cpdf]', pdfBtn()); on('[data-cprint]', pdfBtn('print'));
        on('[data-cso]', async b => { const x = rows[b.dataset.cso]; if (await dialog(t('so_do') + ' — ' + x.name, [], { text: t('so_confirm'), ok: t('so_do') })) act(b, 'adminSignoff', { email: x.email, on: true }, t('saved')); });
        on('[data-ovr]', async b => { const x = rows[b.dataset.ovr]; if (await dialog(t('override') + ' — ' + x.name, [], { text: t('overrideD'), ok: t('override') })) act(b, 'adminOverride', { email: x.email, on: true }, t('saved')); });
        on('[data-cst]', b => { const x = rows[b.dataset.cst]; act(b, 'adminCertStatus', { id: x.certificateId, status: x.status === 'revoked' ? 'valid' : 'revoked' }); });
        on('[data-ed]', async b => {
          const x = rows[b.dataset.ed];
          const v = await dialog(t('edit') + ' — ' + x.certificateId, [
            { name: 'name', label: t('fullName'), value: x.name, required: true }, { name: 'company', label: coName(), value: x.company },
            { name: 'course', label: t('courseName'), value: x.course, required: true },
            { name: 'type', label: t('certKind'), type: 'select', value: x.type, options: [['Completion', t('kCompletion')], ['Attendance', t('kAttendance')], ['Qualification', t('kQualification')]] },
            { name: 'date', label: t('certDate'), type: 'date', value: dateIn(x.date) }, { name: 'traineeNo', label: t('traineeNo'), value: x.traineeNo, ltr: true },
            { name: 'from', label: t('periodFrom'), type: 'date', value: dateIn(x.from) }, { name: 'to', label: t('periodTo'), type: 'date', value: dateIn(x.to) },
            { name: 'hoursTheory', label: t('theoretical') + ' (h)', type: 'number', min: 0, max: 999, value: x.hoursTheory }, { name: 'hoursPractical', label: t('practical') + ' (h)', type: 'number', min: 0, max: 999, value: x.hoursPractical }
          ].concat(x.source === 'online' ? [] : [{ name: 'score', label: t('yourScore'), value: x.score }]), { submit: v => api('adminEditCert', Object.assign({ id: x.certificateId }, v)) });
          if (v) reload(t('saved'));
        });
        on('[data-del]', async b => { const x = rows[b.dataset.del]; if (await confirmDel(`${t('confirmDel')} ${x.certificateId} · ${x.name}`)) act(b, 'adminDeleteCert', { id: x.certificateId }); });
      } else if (tab === 'requests') {
        const rows = apps.filter(x => has(x.company + ' ' + x.contact + ' ' + x.email + ' ' + x.ref + ' ' + (x.poNo || '') + ' ' + (x.invNo || '') + ' ' + (x.quoteNo || '')));
        const stPill = s => `<span class="pill ${s === 'approved' ? 'ok' : s === 'rejected' ? 'bad' : s === 'new' ? 'gold' : ''}">${t({ new: 'rNew', approved: 'approved', rejected: 'rejected', closed: 'closed' }[s] || 'rNew')}</span>`;
        $('#tb').innerHTML = `<p><button class="btn small gold" id="addreq">＋ ${t('rg_adminNew')}</button> <span class="hint">${t('rq_flowD')}</span></p><table class="table"><tr><th>${t('certDate')}</th><th>Ref</th><th>${coName()}</th><th>${t('fullName')}</th><th>${t('trainees')}</th><th>${t('rq_stage')}</th><th>${t('status')}</th><th></th></tr>` +
          rows.map((x, i) => `<tr><td>${fmtDate(x.time)}</td><td class="mono"><a href="#/admin-req/${encodeURIComponent(x.ref)}">${esc(x.ref)}</a>${x.pdf ? `<div><a href="${esc(x.pdf)}" target="_blank" rel="noopener">PDF</a></div>` : ''}</td><td>${esc(x.company)}${x.note ? `<div class="hint">${esc(x.note)}</div>` : ''}</td>
            <td>${esc(x.contact)}<div class="mono hint">${esc(x.email)}</div></td><td class="mono">${esc(x.trainees)}${x.released ? `<div class="hint">${t('rq_releasedShort', { n: x.released, m: x.seats || '—' })}</div>` : ''}</td>
            <td>${stagePill(x.stage)}${x.invNo && x.wmsStatus && x.wmsStatus !== 'posted' ? ` <span class="pill gold" title="${esc(x.wmsStatus)}">WMS</span>` : ''}${[x.quoteNo, x.poNo, x.invNo].filter(Boolean).length ? `<div class="hint mono">${[x.quoteNo, x.poNo, x.invNo].filter(Boolean).map(esc).join(' · ')}</div>` : ''}</td>
            <td>${stPill(x.status)}</td><td class="acts"><a class="btn small gold" href="#/admin-req/${encodeURIComponent(x.ref)}">${t('openLink')}</a> <button ${ED} data-ed="${i}">${t('edit')}</button> <button ${DL} data-del="${i}">${t('del')}</button></td></tr>`).join('') + `</table>`;
        $('#addreq').onclick = () => go('/admin-req/new');
        on('[data-ed]', async b => {
          const x = rows[b.dataset.ed];
          const v = await dialog(t('edit') + ' — ' + x.ref, [
            { name: 'company', label: coName(), value: x.company, required: true }, { name: 'contact', label: t('fullName'), value: x.contact },
            { name: 'email', label: t('email').replace(/\s*\(.*\)/, ''), type: 'email', value: x.email, ltr: true }, { name: 'phone', label: t('phone').replace(/\s*\(.*\)/, ''), value: x.phone, ltr: true },
            { name: 'trainees', label: t('trainees'), value: x.trainees },
            { name: 'status', label: t('status'), type: 'select', value: x.status || 'new', options: [['new', t('rNew')], ['approved', t('approved')], ['rejected', t('rejected')], ['closed', t('closed')]] },
            { name: 'note', label: t('notesLabel'), type: 'textarea', value: x.note }
          ], { submit: v => api('adminEditApplication', Object.assign({ ref: x.ref }, v)) });
          if (v) reload(t('saved'));
        });
        on('[data-del]', async b => { const x = rows[b.dataset.del]; if (await confirmDel(`${t('confirmDel')} ${x.ref} · ${x.company}`)) act(b, 'adminDeleteApplication', { ref: x.ref }); });
      } else if (tab === 'companies') {
        const rows = comps.filter(x => has(x.company + ' ' + x.managerEmail + ' ' + x.managerName + ' ' + x.requestRef));
        const form = x => [
          { name: 'company', label: coName(), value: x.company, required: true }, { name: 'managerName', label: t('managerName'), value: x.managerName },
          { name: 'managerEmail', label: t('managerEmail'), value: x.managerEmail, required: true, ltr: true, hint: t('managerEmailsHint') },
          { name: 'phone', label: t('phone').replace(/\s*\(.*\)/, ''), value: x.phone, ltr: true }, { name: 'requestRef', label: t('requestRef'), value: x.requestRef, ltr: true, hint: t('refsHint') },
          { name: 'status', label: t('status'), type: 'select', value: x.status || 'active', options: [['active', t('active')], ['disabled', t('disabled')]] },
          { name: 'note', label: t('notesLabel'), value: x.note }];
        $('#tb').innerHTML = `<p><button class="btn small gold" id="addco">＋ ${t('addCompany')}</button></p><table class="table"><tr><th>${coName()}</th><th>${t('manager')}</th><th>${t('requestRef')}</th><th>${t('seatsUsed')}</th><th>${t('trainees')}</th><th>${t('status')}</th><th></th></tr>` +
          rows.map((x, i) => `<tr><td><b>${esc(x.company)}</b>${x.note ? `<div class="hint">${esc(x.note)}</div>` : ''}</td><td>${esc(x.managerName || '')}<div class="mono hint">${esc(x.managerEmail)}</div></td><td class="mono">${esc(x.requestRef || '')}</td>
            <td class="mono">${x.used || 0}/${x.seats}<div class="hint">${x.codes} ${t('codesTab').toLowerCase()}</div></td><td class="mono">${x.trainees}</td><td><span class="pill ${x.status === 'disabled' ? 'bad' : 'ok'}">${x.status === 'disabled' ? t('disabled') : t('active')}</span></td>
            <td class="acts"><button class="btn small gold" data-seat="${i}">＋ ${t('addSeats')}</button> <a class="btn small ghost" href="#/manager/${encodeURIComponent(x.company)}">${t('dashboard')}</a> <button ${ED} data-ed="${i}">${t('edit')}</button> <button ${DL} data-del="${i}">${t('del')}</button></td></tr>`).join('') + `</table>`;
        on('[data-seat]', async b => {
          const x = rows[b.dataset.seat];
          const v = await dialog(t('addSeats') + ' — ' + x.company, [
            { name: 'seats', label: t('seats'), type: 'number', min: 1, max: 500, value: 5, required: true },
            { name: 'days', label: t('days'), type: 'number', min: 1, max: 365, value: 30 }, { name: 'courses', label: t('courses'), type: 'select', value: '*', options: courseOpts() }
          ], { text: t('addSeatsD'), submit: v => api('adminAddSeats', Object.assign({ company: x.company }, v)) });
          if (v) reload(t('saved'));
        });
        $('#addco').onclick = async () => { const v = await dialog(t('addCompany'), form({}), { submit: v => api('adminSaveCompany', v) }); if (v) reload(t('saved')); };
        on('[data-ed]', async b => { const x = rows[b.dataset.ed]; const v = await dialog(t('edit') + ' — ' + x.company, form(x), { submit: v => api('adminSaveCompany', Object.assign({ original: x.company }, v)) }); if (v) reload(t('saved')); });
        on('[data-del]', async b => { const x = rows[b.dataset.del]; if (await confirmDel(`${t('confirmDel')} ${x.company}`)) act(b, 'adminDeleteCompany', { company: x.company }); });
      } else if (tab === 'training') {
        const groups = (gz.groups || []).filter(x => has(x.name + ' ' + x.company + ' ' + x.id));
        $('#tb').innerHTML = `<p><button class="btn small gold" id="addgr">＋ ${t('newGroup')}</button> <span class="hint">${t('trainingD')}</span></p>
          <table class="table"><tr><th>${t('groupName')}</th><th>${coName()}</th><th>${t('periodFrom')} – ${t('periodTo')}</th><th>${t('courseHours')}</th><th>${t('sessions')}</th><th>${t('trainees')}</th><th>${t('status')}</th><th></th></tr>` +
          groups.map(x => `<tr><td><b>${esc(x.name)}</b><div class="hint mono">${esc(x.id)} · ${esc(x.course)}</div></td><td>${esc(x.company)}</td><td>${x.from ? fmtDate(x.from) + ' – ' + fmtDate(x.to) : '—'}</td>
            <td class="mono" dir="ltr">${x.hoursTheory} + ${x.hoursPractical} h</td><td class="mono">${x.taken}/${x.sessions}</td><td class="mono">${x.members}</td>
            <td><span class="pill ${x.status === 'closed' ? '' : 'ok'}">${x.status === 'closed' ? t('closed') : t('active')}</span></td>
            <td class="acts"><a class="btn small gold" href="#/admin-group/${encodeURIComponent(x.id)}">${t('open')}</a></td></tr>`).join('') + `</table>`;
        $('#addgr').onclick = async () => {
          const v = await dialog(t('newGroup'), groupForm({}, gz.companies), { submit: v => api('adminSaveGroup', v) });
          if (v && v.id) go('/admin-group/' + encodeURIComponent(v.id));
        };
      } else if (tab === 'feedback') {
        const sm = fz.summary || [], fl = (fz.feedback || []).filter(x => has(x.name + ' ' + x.email + ' ' + x.company + ' ' + x.course + ' ' + x.comment));
        const sc = v => v === null || v === undefined || v === '' || v === 0 ? '—' : `<span class="mono">${v}</span>`;
        $('#tb').innerHTML = `<p class="hint">${t('fb_adminD')}</p><table class="table"><tr><th>${t('courses')}</th><th>${t('fb_answers')}</th>${FB.map(k => `<th>${t('fb_' + k + 'S')}</th>`).join('')}</tr>` +
          sm.map(x => `<tr><td class="mono"><b>${esc(x.course)}</b></td><td class="mono">${x.n}</td>${FB.map(k => `<td>${sc(x[k])}</td>`).join('')}</tr>`).join('') + `</table>
          <table class="table" style="margin-top:16px"><tr><th>${t('certDate')}</th><th>${t('fullName')}</th><th>${coName()}</th><th>${t('courses')}</th>${FB.map(k => `<th>${t('fb_' + k + 'S')}</th>`).join('')}<th>${t('fb_comment')}</th></tr>` +
          fl.map(x => `<tr><td>${fmtDate(x.time)}</td><td>${esc(x.name)}<div class="hint mono">${esc(x.email)}</div></td><td>${esc(x.company || '')}</td><td class="mono">${esc(x.course)}</td>${FB.map(k => `<td>${sc(x[k])}</td>`).join('')}<td dir="auto">${esc(x.comment || '')}</td></tr>`).join('') + `</table>`;
      } else if (tab === 'settings') {
        const w = sz.wms || {}, cs = sz.courses || ['PC-101'], pend = sz.pending || [];
        $('#tb').innerHTML = `<div class="card setcard"><h2 style="margin-top:0">${t('wmsLink')}</h2><p class="hint">${t('wmsLinkD')}</p>
          <form id="wmsf" class="stepform"><label class="field wide"><span>${t('wmsUrl')}</span><input name="url" dir="ltr" value="${esc(w.url || '')}" placeholder="https://script.google.com/macros/s/…/exec"></label>
          <label class="field"><span>${t('wmsKey')} · <i class="hint">${w.keySet ? t('wmsKeySet') : t('wmsKeyNone')}</i></span><input name="key" dir="ltr" autocomplete="off" placeholder="${w.keySet ? '••••••••' : ''}"><small class="hint">${t('wmsKeyD')}</small></label>
          <div class="field"><span>&nbsp;</span><button type="button" class="btn small ghost" id="wmsgen">${t('wmsGen')}</button></div>
          ${cs.map(c => `<label class="field"><span>${t('wmsCode')} · <b class="mono">${esc(c)}</b></span><input name="code_${esc(c)}" dir="ltr" value="${esc((w.codes || {})[c] || '')}" placeholder="${esc(t('wmsCodeLater'))}"></label>`).join('')}
          <div class="actions wide"><button class="btn gold small">${t('save')}</button> <button type="button" class="btn small ghost" id="wmst">${t('wmsTest')}</button></div></form><div id="wmsout"></div></div>
          <h2>${t('wmsPending')} (${pend.length})</h2>${pend.length ? `<table class="table"><tr><th>Ref</th><th>${coName()}</th><th>${t('rq_invNo')}</th><th>${t('seats')}</th><th>${t('courses')}</th><th>WMS</th><th></th></tr>` +
          pend.map(x => `<tr><td class="mono"><a href="#/admin-req/${encodeURIComponent(x.ref)}">${esc(x.ref)}</a></td><td>${esc(x.company)}</td><td class="mono">${esc(x.invNo)}</td><td class="mono">${esc(x.invSeats)}</td><td class="mono">${esc(x.course)}</td><td class="hint">${esc(x.wmsStatus)}</td>
            <td class="acts"><button class="btn small ghost" data-retry="${esc(x.ref)}">${t('wmsRetry')}</button></td></tr>`).join('') + `</table>` : `<p class="hint">${t('wmsNonePending')}</p>`}`;
        $('#wmsgen').onclick = () => { const a = new Uint8Array(24); crypto.getRandomValues(a); const k = Array.from(a, b => ('0' + b.toString(16)).slice(-2)).join(''); const i = $('#wmsf').elements.key; i.value = k; i.select(); };
        $('#wmsf').onsubmit = async e => {
          e.preventDefault(); const f = e.target, b = f.querySelector('button.gold'), codes = {};
          cs.forEach(c => { codes[c] = f.elements['code_' + c].value.trim(); });
          busy(b, true);
          try { const r = await api('adminSaveSettings', { wms: { url: f.elements.url.value.trim(), key: f.elements.key.value.trim(), codes: codes } }); reload(t('saved') + (r.posted ? ' ' + t('wmsPostedN', { n: r.posted }) : '')); }
          catch (err) { markBad(f, err); alertless(errText(err)); busy(b, false); }
        };
        $('#wmst').onclick = async e => {
          busy(e.target, true);
          try {
            const r = await api('adminWmsTest'), line = (k, x) => `<div class="msg ${x.ok ? 'ok' : 'err'}">${esc(k)}: ${x.ok ? '✓ ' + esc(x.item ? x.item.code + ' — ' + x.item.name : t('wmsConnected')) : esc((x.code || '') + ' ' + (x.error || ''))}</div>`;
            $('#wmsout').innerHTML = line('WMS', r.ping) + Object.keys(r.items).map(k => line(k, r.items[k])).join('');
          } catch (err) { $('#wmsout').innerHTML = `<div class="msg err">${errText(err)}</div>`; }
          busy(e.target, false);
        };
        on('[data-retry]', b => act(b, 'adminWmsRetry', { ref: b.dataset.retry }, t('saved')));
      } else if (tab === 'admins') {
        $('#tb').innerHTML = `<form id="aaf" class="toolbar" style="margin:0 0 12px"><input name="email" type="email" required dir="ltr" placeholder="name@inovex-group.com" pattern=".+@inovex-group\\.com$" title="${esc(t('adminDomain'))}"><button class="btn small gold">＋ ${t('addAdmin')}</button></form>
          <p class="hint">${t('adminDomain')}</p><table class="table"><tr><th>${t('email')}</th><th></th><th></th></tr>` +
          admins.filter(x => has(x.email)).map((x, i) => `<tr><td class="mono">${esc(x.email)}</td><td>${x.owner ? `<span class="pill gold">${t('owner')}</span>` : ''} ${x.you ? `<span class="pill">${t('you')}</span>` : ''} ${!x.valid ? `<span class="pill bad">${t('adminDomain')}</span>` : ''}</td>
            <td class="acts">${x.owner || x.you ? '' : `<button ${DL} data-rm="${esc(x.email)}">${t('remove')}</button>`}</td></tr>`).join('') + `</table>`;
        $('#aaf').onsubmit = async e => { e.preventDefault(); const f = e.target; act(f.querySelector('button'), 'adminAddAdmin', { email: f.email.value.trim().toLowerCase() }, t('saved')); };
        on('[data-rm]', async b => { if (await confirmDel(`${t('remove')} ${b.dataset.rm}?`)) act(b, 'adminRemoveAdmin', { email: b.dataset.rm }); });
      } else {
        const rows = results.filter(x => has(x.name + ' ' + x.email));
        $('#tb').innerHTML = `<table class="table"><tr><th>${t('certDate')}</th><th>${t('fullName')}</th><th>${t('email')}</th><th>${t('assessment')}</th><th>${t('language')}</th><th>${t('yourScore')}</th><th>${t('status')}</th><th>${t('certId')}</th><th></th></tr>` +
          rows.map((x, i) => `<tr><td>${fmtDate(x.time)}</td><td>${esc(x.name)}</td><td class="mono">${esc(x.email)}</td><td class="mono">${esc(x.course)}</td><td>${esc((I18N[x.lang] || {})._name || x.lang)}</td>
          <td class="mono">${x.score}/${x.total} (${x.percent}%)</td><td><span class="pill ${x.passed ? 'ok' : 'bad'}">${x.passed ? t('passed') : t('notPassed')}</span></td><td class="mono">${esc(x.certificateId || '')}</td>
          <td class="acts"><button ${DL} data-del="${i}">${t('del')}</button></td></tr>`).join('') + `</table>`;
        on('[data-del]', async b => { const x = rows[b.dataset.del]; if (await confirmDel(`${t('confirmDel')} ${x.name} · ${x.score}/${x.total}${x.certificateId ? ' · ' + x.certificateId : ''}`)) act(b, 'adminDeleteResult', { email: x.email, time: x.time }); });
      }
    };
    $('#q').oninput = draw;
    $('#csv').onclick = () => {
      const rows = tab === 'codes'
        ? [['code', 'company', 'seats', 'used', 'days', 'courses', 'validUntil', 'status', 'requestRef', 'note', 'redeemedBy']].concat(codes.map(x => [x.code, x.company, x.seats, x.used, x.days, x.courses, x.validUntil, x.status, x.requestRef, x.note, x.redeemedBy]))
        : tab === 'certs'
        ? [['certificateId', 'name', 'company', 'email', 'course', 'type', 'date', 'score', 'status', 'source']].concat(certs.map(x => [x.certificateId, x.name, x.company, x.email, x.course, x.type, x.date, x.score, x.status, x.source]))
        : tab === 'requests'
        ? [['time', 'ref', 'company', 'contact', 'email', 'phone', 'trainees', 'stage', 'quoteNo', 'poNo', 'invNo', 'wms', 'released', 'status', 'note', 'pdf']].concat(apps.map(x => [x.time, x.ref, x.company, x.contact, x.email, x.phone, x.trainees, x.stage, x.quoteNo, x.poNo, x.invNo, x.wmsStatus, x.released, x.status, x.note, x.pdf]))
        : tab === 'companies'
        ? [['company', 'managerName', 'managerEmail', 'phone', 'requestRef', 'codes', 'seats', 'trainees', 'status', 'note']].concat(comps.map(x => [x.company, x.managerName, x.managerEmail, x.phone, x.requestRef, x.codes, x.seats, x.trainees, x.status, x.note]))
        : tab === 'feedback'
        ? [['time', 'name', 'email', 'company', 'course'].concat(FB, ['comment'])].concat((fz.feedback || []).map(x => [x.time, x.name, x.email, x.company, x.course].concat(FB.map(k => x[k]), [x.comment])))
        : tab === 'admins'
        ? [['email', 'owner']].concat(admins.map(x => [x.email, x.owner]))
        : tab === 'trainees'
        ? [['name', 'email', 'company', 'phone', 'created', 'expires', 'status', 'modulesOpened', 'presentation', 'attempts', 'bestScore', 'bestPercent', 'passed']].concat(users.map(x => [x.name, x.email, x.company, x.phone, x.created, x.expires, state(x), x.modulesOpened, x.presentation, x.attempts, x.best ? x.best.score : '', x.best ? x.best.percent : '', x.best ? x.best.passed : '']))
        : [['time', 'name', 'email', 'course', 'lang', 'score', 'total', 'percent', 'passed', 'certificateId']].concat(results.map(x => [x.time, x.name, x.email, x.course, x.lang, x.score, x.total, x.percent, x.passed, x.certificateId]));
      downloadCsv(rows, `INOVEX_Academy_${tab}_${new Date().toISOString().slice(0, 10)}.csv`);
    };
    draw();
    if (tab === 'settings') IA_OPS.settingsExtra($('#tb'), reload).catch(e => alertless(errText(e)));
    if (tab === 'feedback') IA_OPS.feedbackExtra($('#tb')).catch(e => alertless(errText(e)));
  }
  function downloadCsv(rows, name) {
    const csv = '﻿' + rows.map(r => r.map(v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"').join(',')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = name; a.click();
  }

  /* ---------------------------------------------------------------- training groups: schedule + attendance (admin) */
  function groupForm(g, companies) {
    return [
      { name: 'name', label: t('groupName'), value: g.name || '', required: true, placeholder: 'Gulf Profiles — Dec 2026' },
      { name: 'company', label: t('company').replace(/\s*\(.*\)/, ''), type: 'select', value: g.company || '', options: (companies || []).map(c => [c, c]).concat(g.company && (companies || []).indexOf(g.company) < 0 ? [[g.company, g.company]] : []) },
      { name: 'course', label: t('courses'), type: 'select', value: g.course || 'PC-101', options: [['PC-101', 'PC-101 — Powder Coating Fundamentals'], ['SS-101', 'SS-101 — Professional Sales Skills'], ['PV-101', 'PV-101 — PVD Coating Technology (internal)']] },
      { name: 'minAttendance', label: t('minAttendance') + ' (%)', type: 'number', min: 0, max: 100, value: g.minAttendance || 80 },
      { name: 'hoursTheory', label: t('theoretical') + ' (h)', type: 'number', min: 0, max: 999, value: g.hoursTheory !== undefined && g.hoursTheory !== '' ? g.hoursTheory : 12 },
      { name: 'hoursPractical', label: t('practical') + ' (h)', type: 'number', min: 0, max: 999, value: g.hoursPractical !== undefined && g.hoursPractical !== '' ? g.hoursPractical : 10 },
      { name: 'status', label: t('status'), type: 'select', value: g.status || 'open', options: [['open', t('active')], ['closed', t('closed')]] },
      { name: 'note', label: t('notesLabel'), value: g.note || '' }
    ];
  }
  const sessionForm = x => [
    { name: 'date', label: t('certDate'), type: 'date', value: x.date ? new Date(x.date).toISOString().slice(0, 10) : '', required: true },
    { name: 'until', label: t('repeatUntil'), type: 'date', value: '', hint: t('repeatHint') },
    { name: 'start', label: t('startTime'), type: 'time', value: x.start || '08:00' }, { name: 'end', label: t('endTime'), type: 'time', value: x.end || '14:00' },
    { name: 'type', label: t('sessionType'), type: 'select', value: x.type || 'theory', options: [['theory', t('theoretical')], ['practical', t('practical')]] },
    { name: 'topic', label: t('topic'), value: x.topic || '' }, { name: 'location', label: t('location'), value: x.location || '' }, { name: 'trainer', label: t('trainer'), value: x.trainer || '' }
  ];
  async function viewGroup(id) {
    view(`<p>${t('loading')}</p>`);
    const [d, gl] = await Promise.all([api('adminGroup', { id: id }), api('adminGroups')]);
    const g = d.group, ss = d.sessions, ms = d.members;
    const ht = Number(g.hoursTheory) || 0, hp = Number(g.hoursPractical) || 0;
    const reload = msg => { if (msg) S.flash = { ok: msg }; viewGroup(id); };
    view(`${msgBox()}<div class="crumbs"><a href="#/admin/training">${t('trainingTab')}</a> / ${esc(g.id)}</div>
      <div class="toolbar"><div style="flex:1"><h1 style="margin:0">${esc(g.name)}</h1><p class="hint" style="margin:4px 0 0">${esc(g.company)} · ${esc(g.course)} · ${t('theoretical')} ${ht} h · ${t('practical')} ${hp} h · ${t('minAttendance')} ${g.minAttendance}%</p></div>
        <button class="btn small ghost" id="ged">${t('edit')}</button> <button class="btn small danger" id="gdel">${t('del')}</button></div><div id="opsg"></div>
      <div class="toolbar" style="margin-top:18px"><h2 style="margin:0;flex:1">${t('schedule')}</h2><button class="btn small gold" id="sadd">＋ ${t('addSession')}</button></div>
      <div class="tablewrap">${ss.length ? `<table class="table"><tr><th>${t('certDate')}</th><th>${t('time')}</th><th>${t('sessionType')}</th><th>${t('topic')}</th><th>${t('location')} / ${t('trainer')}</th><th>${t('attendance')}</th><th></th></tr>` +
        ss.map((x, i) => `<tr><td>${fmtDate(x.date)}</td><td class="mono" dir="ltr">${esc(x.start)}–${esc(x.end)}</td><td><span class="pill ${x.type === 'practical' ? 'gold' : ''}">${t(x.type === 'practical' ? 'practical' : 'theoretical')}</span></td>
          <td>${esc(x.topic || '')}</td><td>${esc(x.location || '')}${x.trainer ? `<div class="hint">${esc(x.trainer)}</div>` : ''}</td>
          <td>${x.taken ? `<span class="pill ok" dir="ltr">${x.present + x.late}/${ms.length}</span>` : `<span class="hint">${t('notTaken')}</span>`}</td>
          <td class="acts"><a class="btn small gold" href="#/admin-att/${encodeURIComponent(x.id)}">${t('takeAttendance')}</a> <button class="btn small ghost" data-sed="${i}">${t('edit')}</button> <button class="btn small danger" data-sdel="${i}">${t('del')}</button></td></tr>`).join('') + `</table>` : `<p class="hint">${t('noSessions')}</p>`}</div>
      <div class="toolbar" style="margin-top:22px"><h2 style="margin:0;flex:1">${t('trainees')} (${ms.length})</h2><button class="btn small gold" id="madd">＋ ${t('addMembers')}</button> <button class="btn small ghost" id="grep">${t('rp_btn')}</button> <button class="btn small ghost" id="gsheets">${t('ps_btn')}</button> <button class="btn small dark" id="gcsv">${t('exportCsv')}</button></div>
      <div class="tablewrap">${ms.length ? `<table class="table"><tr><th>${t('traineeNo')}</th><th>${t('fullName')}</th><th>${t('attendance')}</th><th>${t('so_col')}</th><th>${t('periodFrom')} – ${t('periodTo')}</th><th></th></tr>` +
        ms.map((x, i) => { const a = x.attendance || {}; return `<tr><td class="mono">${esc(x.traineeNo || '—')}</td><td>${esc(x.name)}<div class="hint mono">${esc(x.email)}</div></td>
          <td>${attCell(a)}${a.taken ? `<div class="hint">${t('att_present')} ${a.present} · ${t('att_late')} ${a.late} · ${t('att_absent')} ${a.absent}</div>` : ''}</td>
          <td>${hp > 0 ? (x.practicalOk ? `<span class="pill ok">✓ ${t('so_done')}</span><div class="hint">${esc(x.practicalOk)}</div><button class="btn small ghost" data-sooff="${i}">${t('so_undo')}</button>` : `<button class="btn small gold" data-soon="${i}">${t('so_do')}</button>`) : '<span class="hint">—</span>'}</td>
          <td>${x.trainFrom || x.trainTo ? `${fmtDate(x.trainFrom)} – ${fmtDate(x.trainTo)} <span class="pill gold">${t('custom')}</span>` : `<span class="hint">${t('fromSchedule')}</span>`}</td>
          <td class="acts">${a.override ? `<button class="btn small ghost" data-ovoff="${i}">${t('removeOverride')}</button>` : (a.pct !== null && a.pct !== undefined && !a.ok ? `<button class="btn small gold" data-ovon="${i}">${t('override')}</button>` : '')}
            <button class="btn small ghost" data-dates="${i}">${t('dates')}</button> <button class="btn small danger" data-mrm="${i}">${t('remove')}</button></td></tr>`; }).join('') + `</table>` : `<p class="hint">${t('noMembers')}</p>`}</div>`);
    const act = async (b, action, data, msg) => { busy(b, true); try { await api(action, data); reload(msg); } catch (e) { alertless(errText(e)); busy(b, false); } };
    if (!S.user.admin) { $('#ged').onclick = $('#gdel').onclick = null; }
    $('#ged').onclick = async () => { const v = await dialog(t('edit') + ' — ' + g.name, groupForm(g, gl.companies), { submit: v => api('adminSaveGroup', Object.assign({ id: g.id }, v)) }); if (v) reload(t('saved')); };
    $('#gdel').onclick = async () => { if (await confirmDel(`${t('confirmDel')} ${g.name} — ${t('groupDelD')}`)) { await api('adminDeleteGroup', { id: g.id }); S.flash = { ok: t('saved') }; go('/admin/training'); } };
    const saveSessions = async v => {
      const days = [], start = new Date(v.date + 'T12:00:00Z'), end = v.until ? new Date(v.until + 'T12:00:00Z') : start;
      for (let d = new Date(start); d <= end && days.length < 60; d.setUTCDate(d.getUTCDate() + 1)) { const wd = d.getUTCDay(); if (d.getTime() === start.getTime() || (wd !== 5 && wd !== 6)) days.push(d.toISOString().slice(0, 10)); }
      for (const day of days) await api('adminSaveSession', { group: g.id, date: day, start: v.start, end: v.end, type: v.type, topic: v.topic, location: v.location, trainer: v.trainer });
      return { n: days.length };
    };
    $('#sadd').onclick = async () => { const v = await dialog(t('addSession'), sessionForm({}), { submit: saveSessions }); if (v) reload(t('sessionsAdded', { n: v.n })); };
    app.querySelectorAll('[data-sed]').forEach(b => b.onclick = async () => {
      const x = ss[b.dataset.sed];
      const v = await dialog(t('edit') + ' — ' + fmtDate(x.date), sessionForm(x).filter(f => f.name !== 'until'), { submit: v => api('adminSaveSession', Object.assign({ id: x.id, group: g.id }, v)) });
      if (v) reload(t('saved'));
    });
    app.querySelectorAll('[data-sdel]').forEach(b => b.onclick = async () => { const x = ss[b.dataset.sdel]; if (await confirmDel(`${t('confirmDel')} ${fmtDate(x.date)} ${x.topic || ''}`)) act(b, 'adminDeleteSession', { id: x.id }, t('saved')); });
    $('#madd').onclick = async () => {
      if (!d.candidates.length) return alertless(t('noCandidates'));
      const v = await dialog(t('addMembers'), d.candidates.map(c => ({ name: 'm_' + c.email, type: 'checkbox', label: `${c.traineeNo} · ${c.name} · ${c.email}${c.company ? ' · ' + c.company : ''}${c.group ? ' (' + t('otherGroup') + ')' : ''}`, value: !c.group })), { ok: t('addMembers') });
      if (v) { const add = Object.keys(v).filter(k => v[k]).map(k => k.slice(2)); if (add.length) { await api('adminGroupMembers', { id: g.id, add: add }); reload(t('saved')); } }
    };
    app.querySelectorAll('[data-mrm]').forEach(b => b.onclick = async () => { const x = ms[b.dataset.mrm]; if (await confirmDel(`${t('remove')} ${x.name} — ${t('removeFromGroupD')}`)) act(b, 'adminGroupMembers', { id: g.id, remove: [x.email] }, t('saved')); });
    app.querySelectorAll('[data-ovon]').forEach(b => b.onclick = async () => { const x = ms[b.dataset.ovon]; if (await dialog(t('override') + ' — ' + x.name, [], { text: t('overrideD'), ok: t('override') })) act(b, 'adminOverride', { email: x.email, on: true }, t('saved')); });
    app.querySelectorAll('[data-soon]').forEach(b => b.onclick = async () => { const x = ms[b.dataset.soon]; if (await dialog(t('so_do') + ' — ' + x.name, [], { text: t('so_confirm'), ok: t('so_do') })) act(b, 'adminSignoff', { email: x.email, on: true }, t('saved')); });
    app.querySelectorAll('[data-sooff]').forEach(b => b.onclick = () => { const x = ms[b.dataset.sooff]; act(b, 'adminSignoff', { email: x.email, on: false }, t('saved')); });
    $('#gsheets').onclick = async e => { busy(e.target, true); try { await practicalSheets(g, ms); } catch (err) { alertless(errText(err)); } busy(e.target, false); };
    app.querySelectorAll('[data-ovoff]').forEach(b => b.onclick = () => { const x = ms[b.dataset.ovoff]; act(b, 'adminOverride', { email: x.email, on: false }, t('saved')); });
    app.querySelectorAll('[data-dates]').forEach(b => b.onclick = async () => {
      const x = ms[b.dataset.dates];
      const v = await dialog(t('dates') + ' — ' + x.name, [{ name: 'trainFrom', label: t('periodFrom'), type: 'date', value: x.trainFrom ? x.trainFrom.slice(0, 10) : '' }, { name: 'trainTo', label: t('periodTo'), type: 'date', value: x.trainTo ? x.trainTo.slice(0, 10) : '' }],
        { text: t('periodHint'), submit: v => api('adminEditUser', Object.assign({ email: x.email }, v)) });
      if (v) reload(t('saved'));
    });
    $('#grep').onclick = async e => {
      busy(e.target, true);
      try {
        await reportPdf({ company: g.company, group: g.name, course: g.course, hours: `${t('theoretical')} ${ht} h · ${t('practical')} ${hp} h`, period: ss.length ? fmtDate(ss[0].date) + ' – ' + fmtDate(ss[ss.length - 1].date) : '',
          rows: ms.map(x => { const at = x.attendance || {}; return { traineeNo: x.traineeNo, name: x.name, email: x.email, att: at.pct, best: x.best ? x.best.percent : null, passed: !!(x.best && x.best.passed), cert: x.best && x.best.passed ? x.best.certificateId : '',
            note: [at.ok === false ? t('certPending') : '', hp > 0 && !x.practicalOk ? t('so_pending') : '', x.best && x.best.passed && !x.feedback ? t('fb_pending') : ''].filter(Boolean).join(' · ') }; }) });
      } finally { busy(e.target, false); }
    };
    $('#gcsv').onclick = () => downloadCsv([['traineeNo', 'name', 'email', 'attendancePercent', 'present', 'late', 'absent', 'sessionsTaken', 'eligible', 'override']]
      .concat(ms.map(x => { const a = x.attendance || {}; return [x.traineeNo, x.name, x.email, a.pct, a.present, a.late, a.absent, a.taken, a.ok, a.override]; })),
      `INOVEX_Academy_${g.id}_attendance.csv`);
    IA_OPS.groupPanel(d, reload, $('#opsg'));
  }
  async function viewRegister(sid) {
    view(`<p>${t('loading')}</p>`);
    const d = await api('adminAttendance', { session: sid }), x = d.session;
    const opts = ['present', 'late', 'absent'];
    view(`${msgBox()}<div class="crumbs"><a href="#/admin/training">${t('trainingTab')}</a> / <a href="#/admin-group/${encodeURIComponent(x.group)}">${t('schedule')}</a> / ${t('takeAttendance')}</div>
      <h1 style="margin-bottom:4px">${t('takeAttendance')} — ${fmtDate(x.date)}</h1>
      <p class="hint" style="margin-top:0"><span dir="ltr">${esc(x.start)}–${esc(x.end)}</span> · ${t(x.type === 'practical' ? 'practical' : 'theoretical')}${x.topic ? ' · ' + esc(x.topic) : ''}${x.trainer ? ' · ' + esc(x.trainer) : ''}</p>
      ${d.members.length ? `<p><button class="btn small ghost" id="allp">${t('allPresent')}</button></p>
      <form id="regf"><div class="tablewrap"><table class="table reg"><tr><th>${t('traineeNo')}</th><th>${t('fullName')}</th><th>${t('attendance')}</th><th>${t('notesLabel')}</th></tr>` +
        d.members.map((m, i) => `<tr><td class="mono">${esc(m.traineeNo || '—')}</td><td>${esc(m.name)}</td>
          <td class="regopts">${opts.map(o => `<label class="ro ${o}"><input type="radio" name="s${i}" value="${o}" ${m.status === o ? 'checked' : ''}><span>${t('att_' + o)}</span></label>`).join('')}</td>
          <td><input name="n${i}" value="${esc(m.note || '')}" maxlength="200" class="regnote"></td></tr>`).join('') + `</table></div>
      <p class="hint">${t('registerHint')}</p><label class="check" style="margin-bottom:12px"><input type="checkbox" name="notify" ${x.notifiedAt ? '' : 'checked'}> <span>${t('attNotify')}</span></label><button class="btn gold">${t('saveAttendance')}</button></form>` : `<p class="hint">${t('noMembers')}</p>`}`);
    if (!d.members.length) return;
    $('#allp').onclick = () => d.members.forEach((m, i) => { const r = $(`#regf [name=s${i}][value=present]`); if (!document.querySelector(`#regf [name=s${i}]:checked`)) r.checked = true; });
    $('#regf').onsubmit = async e => {
      e.preventDefault(); const f = e.target, b = f.querySelector('button.gold');
      const marks = d.members.map((m, i) => ({ email: m.email, status: (f.querySelector(`[name=s${i}]:checked`) || {}).value || '', note: f.elements['n' + i].value }));
      const missing = marks.filter(m => !m.status).length;
      if (missing) return alertless(t('registerMissing', { n: missing }));
      busy(b, true);
      try { const r = await api('adminSaveAttendance', { session: sid, marks: marks, notify: f.elements.notify.checked }); S.flash = { ok: t('attendanceSaved') + (r.notified ? ' ' + t('attMailed', { to: r.notified }) : '') }; go('/admin-group/' + encodeURIComponent(x.group)); }
      catch (err) { alertless(errText(err)); busy(b, false); }
    };
  }

  /* ---------------------------------------------------------------- company manager dashboard */
  async function viewManager(company) {
    view(`<p>${t('loading')}</p>`);
    const d = await api('managerDashboard', company ? { company: company } : {});
    const tr = d.trainees, certs = d.certificates.filter(c => !c.blocked && !c.needFeedback), codes = d.codes, M = d.modulesTotal || 8, now = Date.now();
    const seats = d.seats ? d.seats.total : codes.reduce((a, k) => a + k.seats, 0), used = d.seats ? d.seats.used : codes.reduce((a, k) => a + k.used, 0), free = d.seats ? d.seats.free : seats - used;
    const coArg = S.user.admin || d.companies.length > 1 ? { company: d.company.company } : {};
    const pct = x => Math.round(((x.modulesOpened + (x.presentation ? 1 : 0) + (x.best && x.best.passed ? 1 : 0)) / (M + 2)) * 100);
    const avg = tr.length ? Math.round(tr.reduce((a, x) => a + pct(x), 0) / tr.length) : 0;
    const st = x => x.invited ? 'invited' : x.status === 'disabled' ? 'disabled' : x.status === 'deleted' ? 'disabled' : !x.expires ? 'awaiting' : new Date(x.expires) < now ? 'expired' : 'active';
    const addCard = `<div class="card seatcard"><div class="seathead"><div><h2 style="margin:0">${t('addTrainees')}</h2><p class="hint" style="margin:4px 0 0">${t('addTraineesD')}</p></div>
        <div class="seatnum ${free ? '' : 'none'}"><b>${free}</b><span>${t('seatsFree')}</span></div></div>
      ${free ? `<form id="atf" class="addrow"><input name="name" required minlength="2" maxlength="80" placeholder="${esc(t('fullName'))}" autocomplete="off"><input name="email" type="email" required dir="ltr" placeholder="${esc(t('email').replace(/\s*\(.*\)/, ''))}" autocomplete="off"><button class="btn gold">＋ ${t('addTrainee')}</button></form>
      <details class="paste"><summary>${t('pasteList')}</summary><textarea id="atl" rows="5" dir="auto" placeholder="Ahmed Ali, ahmed@company.com&#10;Omar Saleh, omar@company.com"></textarea><button class="btn small dark" id="atlb">${t('addTrainees')}</button></details>
      <div class="xlrow"><label class="btn small ghost">⬆ ${t('xl_upload')}<input type="file" id="atx" accept=".xlsx,.xls,.csv" hidden></label> <button class="btn small ghost" id="atxt">⬇ ${t('xl_template')}</button> <span class="hint">${t('xl_hint')}</span></div>`
        : `<p class="msg err" style="margin:10px 0 0">${t('noSeats')}</p>`}</div>`;
    const certOf = id => certs.filter(c => c.certificateId === id)[0];
    const switcher = S.user.admin || d.companies.length > 1
      ? `<label class="field" style="max-width:340px"><span>${t('viewAs')}</span>${S.user.admin ? `<input id="cosel" list="cos" value="${esc(d.company.company)}"><datalist id="cos">${d.companies.map(c => `<option value="${esc(c)}">`).join('')}</datalist>` : `<select id="cosel" class="sel">${d.companies.map(c => `<option ${c === d.company.company ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>`}</label>` : '';
    view(`${msgBox()}<div class="pill gold">${t('dashboard')}</div><h1 style="margin-top:8px" dir="auto">${esc(d.company.company)}</h1>
      ${d.company.requestRef ? `<p class="hint mono">${esc(d.company.requestRef)}</p>` : ''}${switcher}
      <div class="kpis"><div class="kpi"><b>${tr.length}</b><span>${t('trainees')}</span></div><div class="kpi"><b>${used}/${seats}</b><span>${t('seatsUsed')}</span></div>
      <div class="kpi"><b>${avg}%</b><span>${t('avgProgress')}</span></div><div class="kpi"><b>${tr.filter(x => x.best && x.best.passed).length}</b><span>${t('passed')}</span></div>
      <div class="kpi"><b>${certs.length}</b><span>${t('certificates')}</span></div></div>
      ${addCard}
      <div class="toolbar"><h2 style="margin:0;flex:1">${t('teamProgress')}</h2><button class="btn small ghost" id="mrep">${t('rp_btn')}</button> <button class="btn small dark" id="mcsv">${t('exportCsv')}</button></div>
      <div class="tablewrap">${tr.length ? `<table class="table"><tr><th>${t('fullName')}</th><th>${t('status')}</th><th>${t('progress')}</th><th>${t('attendance')}</th><th>${t('best')}</th><th>${t('lastActivity')}</th><th>${t('certificates')}</th></tr>` +
        tr.map(x => { const s = st(x); return `<tr><td>${esc(x.name || '—')}${x.traineeNo ? ` <span class="pill mono">${esc(x.traineeNo)}</span>` : ''}<div class="mono hint">${esc(x.email)}</div></td>
          <td><span class="pill ${s === 'active' ? 'ok' : s === 'invited' ? 'gold' : 'bad'}">${t(s)}</span>${x.expires ? `<div class="hint">${t('expires')}: ${fmtDate(x.expires)}</div>` : ''}
            ${x.invited ? `<div class="acts" style="margin-top:6px"><button class="btn small ghost" data-resend="${esc(x.email)}">${t('resend')}</button> <button class="btn small danger" data-rmt="${esc(x.email)}">${t('remove')}</button></div>` : ''}</td>
          <td style="min-width:170px"><div class="bar"><i style="width:${pct(x)}%"></i></div><div class="hint">${t('modules')} <span class="mono" dir="ltr">${x.modulesOpened}/${M}</span>${x.presentation ? ' · ▶' : ''} · <span class="mono" dir="ltr">${pct(x)}%</span></div></td>
          <td>${attCell(x.attendance)}</td>
          <td class="mono">${x.best ? `${x.best.score}/${x.best.total} (${x.best.percent}%) ${x.best.passed ? '✓' : ''}` : '—'} <span class="hint">×${x.attempts}</span></td>
          <td>${x.lastActivity ? fmtDate(x.lastActivity) : '—'}</td>
          <td class="acts">${x.certificates.map(id => `<button class="btn small gold" data-mpdf="${esc(id)}">PDF</button> <button class="btn small ghost" data-mprint="${esc(id)}">${t('print')}</button>`).join('<br>') || (x.certBlocked ? `<span class="pill bad" title="${esc(t(pendKey(x.blockReason) + 'D'))}">${t(pendKey(x.blockReason))}</span>` : x.needFeedback ? `<span class="pill gold" title="${esc(t('fb_pendingD'))}">${t('fb_pending')}</span>` : '—')}</td></tr>`; }).join('') + `</table>` : `<p class="hint">${t('noTrainees')}</p>`}</div>
      <div class="toolbar" style="margin-top:22px"><h2 style="margin:0;flex:1">${t('certificates')}</h2>${certs.length ? `<button class="btn small gold" id="mall">${t('downloadAll')}</button> <button class="btn small ghost" id="mallp">${t('print')}</button>` : ''}</div>
      <div class="tablewrap">${certs.length ? `<table class="table"><tr><th>${t('certId')}</th><th>${t('fullName')}</th><th>${t('courseName')}</th><th>${t('certKind')}</th><th>${t('certDate')}</th><th></th></tr>` +
        certs.map(c => `<tr><td class="mono">${esc(c.certificateId)}</td><td>${esc(c.name)}</td><td>${esc(c.course)}</td><td>${esc(c.type)}</td><td>${fmtDate(c.date)}</td>
          <td class="acts"><button class="btn small gold" data-mpdf="${esc(c.certificateId)}">PDF</button> <button class="btn small ghost" data-mprint="${esc(c.certificateId)}">${t('print')}</button> <a class="btn small ghost" href="#/cert/${esc(c.certificateId)}">${t('check')}</a></td></tr>`).join('') + `</table>` : `<p class="hint">${t('noCerts')}</p>`}</div>
      ${(d.schedule || []).filter(g => g.sessions.length).map(g => `<h2 style="margin-top:22px">${t('schedule')} — ${esc(g.name)}</h2><p class="hint">${t('theoretical')} ${g.hoursTheory} h · ${t('practical')} ${g.hoursPractical} h</p><div class="tablewrap">${scheduleTable(g.sessions, false)}</div>`).join('')}
      <h2 style="margin-top:22px">${t('codesTab')}</h2><div class="tablewrap"><table class="table"><tr><th>${t('accessCode')}</th><th>${t('seatsUsed')}</th><th>${t('days')}</th><th>${t('deadline')}</th><th>${t('status')}</th></tr>` +
        codes.map(k => `<tr><td class="mono"><b>${esc(k.code)}</b></td><td class="mono">${k.used}/${k.seats}</td><td class="mono">${esc(k.days)}</td><td>${k.validUntil ? fmtDate(k.validUntil) : '—'}</td>
          <td><span class="pill ${k.status === 'active' && k.used < k.seats ? 'ok' : 'bad'}">${k.status !== 'active' ? t('disabled') : k.used >= k.seats ? t('usedUp') : t('active')}</span></td></tr>`).join('') + `</table></div>`);
    const run = mode => async b => { const c = certOf(b.getAttribute(mode === 'print' ? 'data-mprint' : 'data-mpdf')); if (!c) return; busy(b, true); try { await certificatePdf(certData(c), mode); } finally { busy(b, false); } };
    app.querySelectorAll('[data-mpdf]').forEach(b => b.onclick = () => run()(b));
    app.querySelectorAll('[data-mprint]').forEach(b => b.onclick = () => run('print')(b));
    const all = mode => async e => { const b = e.target; busy(b, true); try { await certificatePdf(certs.map(certData), mode); } finally { busy(b, false); } };
    if ($('#mall')) { $('#mall').onclick = all(); $('#mallp').onclick = all('print'); }
    const parse = txt => txt.split(/\r?\n/).map(l => l.trim()).filter(Boolean).map(l => {
      const m = l.match(/[^\s,;\t<>]+@[^\s,;\t<>]+/); const email = m ? m[0] : '';
      return { email: email, name: l.replace(email, '').replace(/[<>]/g, '').replace(/^[\s,;\t]+|[\s,;\t]+$/g, '').replace(/\s*[,;\t]\s*/g, ' ') };
    });
    const addMany = async (list, b) => {
      if (!list.length) return;
      busy(b, true);
      try { const r = await api('managerAddTrainees', Object.assign({ trainees: list, lang: S.lang }, coArg)); S.flash = { ok: t('addedOk', { n: r.added.length }) + (r.skipped.length ? ' · ' + t('alreadyIn') + ': ' + r.skipped.join(', ') : '') }; viewManager(company); }
      catch (e) { alertless(errText(e)); busy(b, false); }
    };
    if ($('#atf')) {
      $('#atf').onsubmit = e => { e.preventDefault(); const f = e.target; addMany([{ name: f.name.value.trim(), email: f.email.value.trim().toLowerCase() }], f.querySelector('button')); };
      $('#atlb').onclick = e => { e.preventDefault(); const list = parse($('#atl').value); if (list.some(x => !x.email || x.name.length < 2)) return alertless(t('e_trainee_invalid')); addMany(list, e.target); };
    }
    app.querySelectorAll('[data-resend]').forEach(b => b.onclick = async () => { busy(b, true); try { await api('managerResendInvite', Object.assign({ email: b.dataset.resend }, coArg)); b.textContent = '✓'; } catch (e) { alertless(errText(e)); busy(b, false); } });
    app.querySelectorAll('[data-rmt]').forEach(b => b.onclick = async () => {
      if (!(await confirmDel(`${t('remove')} ${b.dataset.rmt}? ${t('freeSeat')}`))) return;
      busy(b, true); try { await api('managerRemoveTrainee', Object.assign({ email: b.dataset.rmt }, coArg)); S.flash = { ok: t('saved') }; viewManager(company); } catch (e) { alertless(errText(e)); busy(b, false); }
    });
    const sel = $('#cosel'); if (sel) sel.onchange = () => go('/manager/' + encodeURIComponent(sel.value));
    if ($('#atx')) {
      $('#atxt').onclick = async e => { busy(e.target, true); try { await excelTemplate(); } catch (err) { alertless(errText(err)); } busy(e.target, false); };
      $('#atx').onchange = async e => {
        const file = e.target.files[0]; e.target.value = ''; if (!file) return;
        let list;
        try { list = await excelRows(file); } catch (err) { return alertless(errText(err)); }
        const bad = list.filter(x => !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x.email) || x.name.length < 2);
        if (!list.length) return alertless(t('xl_empty'));
        if (bad.length) return alertless(t('xl_bad', { n: bad.length, rows: bad.slice(0, 5).map(x => x.name || x.email || '?').join(', ') }));
        const ok = await dialog(t('xl_upload'), [], { text: t('xl_confirm', { n: list.length, free: free }) + '\n' + list.slice(0, 8).map(x => x.name + ' <' + x.email + '>').join(' · ') + (list.length > 8 ? ' …' : ''), ok: t('addTrainees') });
        if (ok) addMany(list, $('#atxt'));
      };
    }
    $('#mrep').onclick = async e => {
      busy(e.target, true);
      const ss = (d.schedule || []).reduce((a, g) => a.concat(g.sessions), []).sort((a, b) => new Date(a.date) - new Date(b.date));
      const g0 = (d.schedule || [])[0];
      try {
        await reportPdf({ company: d.company.company, ref: d.company.requestRef, group: (d.schedule || []).map(g => g.name).join(', '), course: g0 ? g0.course : '', hours: g0 ? `${t('theoretical')} ${g0.hoursTheory} h · ${t('practical')} ${g0.hoursPractical} h` : '',
          period: ss.length ? fmtDate(ss[0].date) + ' – ' + fmtDate(ss[ss.length - 1].date) : '',
          rows: tr.map(x => ({ traineeNo: x.traineeNo, name: x.name, email: x.email, att: x.attendance ? x.attendance.pct : null, best: x.best ? x.best.percent : null, passed: !!(x.best && x.best.passed), cert: x.certificates.join(' '),
            status: st(x), note: x.certBlocked ? t(pendKey(x.blockReason)) : x.needFeedback ? t('fb_pending') : '' })) });
      } finally { busy(e.target, false); }
    };
    $('#mcsv').onclick = () => downloadCsv([['traineeNo', 'name', 'email', 'status', 'expires', 'modulesOpened', 'presentation', 'progressPercent', 'attempts', 'bestScore', 'bestPercent', 'passed', 'lastActivity', 'certificates', 'attendancePercent']]
      .concat(tr.map(x => [x.traineeNo, x.name, x.email, st(x), x.expires, x.modulesOpened, x.presentation, pct(x), x.attempts, x.best ? x.best.score + '/' + x.best.total : '', x.best ? x.best.percent : '', x.best ? x.best.passed : '', x.lastActivity, x.certificates.join(' '), x.attendance && x.attendance.pct !== null ? x.attendance.pct : ''])),
      `INOVEX_Academy_${d.company.company.replace(/[^\w]+/g, '_')}_${new Date().toISOString().slice(0, 10)}.csv`);
  }

  /* ---------------------------------------------------------------- shared: lazy scripts, feedback survey, reports */
  const LIBS = { h2c: 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js', jspdf: 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js', xlsx: 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js', qr: 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js' };
  const loaded = {};
  function loadScript(k) {
    if (!loaded[k]) loaded[k] = new Promise((res, rej) => { const s = document.createElement('script'); s.src = LIBS[k]; s.onload = res; s.onerror = () => { loaded[k] = null; rej(new Error('network')); }; document.head.appendChild(s); });
    return loaded[k];
  }
  async function qrData(text) {
    try {
      await loadScript('qr');
      const box = document.createElement('div');
      new QRCode(box, { text: text, width: 200, height: 200, colorDark: '#1C1C1C', colorLight: '#ffffff', correctLevel: QRCode.CorrectLevel.M });
      const cv = box.querySelector('canvas');
      return cv ? cv.toDataURL('image/png') : '';
    } catch (e) { return ''; }
  }
  const FB = ['content', 'trainer', 'practical', 'organisation', 'overall'];
  async function feedbackDialog(course) {
    if (window.IA_OPS) return IA_OPS.feedbackForm(course);
    const v = await dialog(t('fb_title') + ' — ' + course,
      FB.map(k => ({ name: k, type: 'rating', label: t('fb_' + k), na: k === 'trainer' || k === 'practical' })).concat([{ name: 'comment', type: 'textarea', label: t('fb_comment'), max: 1500 }]),
      { text: t('fb_intro'), ok: t('fb_send'), submit: async v => {
        if (FB.some(k => v[k] === '')) throw new Error('fb_all');
        const ratings = {}; FB.forEach(k => ratings[k] = v[k] === 'na' ? 0 : Number(v[k]));
        const r = await api('feedback', { course: course, ratings: ratings, comment: v.comment });
        S.feedback = r.feedback; return r;
      } });
    return !!v;
  }
  /** Run a certificate action; if the course feedback is still missing, ask for it first and try again. */
  async function withFeedback(course, fn) {
    try { return await fn(); }
    catch (e) {
      if (String(e.message).indexOf('feedback_needed') === 0 && await feedbackDialog(course)) return fn();
      throw e;
    }
  }
  /** A4 completion report (company or group): summary, then one row per trainee. */
  async function reportPdf(o) {
    const off = $('#offscreen'), dir = I18N[S.lang]._dir || 'ltr';
    const n = o.rows.length, passed = o.rows.filter(r => r.passed).length, certs = o.rows.filter(r => r.cert).length;
    const atts = o.rows.map(r => r.att).filter(x => x !== null && x !== undefined && x !== '');
    const avgAtt = atts.length ? Math.round(atts.reduce((a, x) => a + Number(x), 0) / atts.length) + '%' : '—';
    const head = (k, v) => `<div class="rk"><b>${v}</b><span>${esc(t(k))}</span></div>`;
    off.innerHTML = `<div class="reportpage" id="rpt" dir="${dir}">
      <div class="rhead"><img src="/img/inovex.png" alt=""><div><b>INOVEX ACADEMY</b><span>${esc(t('rp_title'))}</span></div><div class="pl"><img src="/img/wagner.jpg" alt=""><img src="/img/alqemma.png" alt=""></div></div>
      <h1 dir="auto">${esc(o.company)}</h1>
      <p class="rmeta">${[o.group, o.course, o.ref, o.period, o.hours].filter(Boolean).map(esc).join(' · ')}</p>
      <div class="rkpis">${head('trainees', n)}${head('passed', passed)}${head('certificates', certs)}${head('rp_avgAtt', avgAtt)}</div>
      <table><tr><th>#</th><th>${t('traineeNo')}</th><th>${t('fullName')}</th><th>${t('attendance')}</th><th>${t('best')}</th><th>${t('status')}</th><th>${t('certId')}</th></tr>
      ${o.rows.map((r, i) => `<tr><td>${i + 1}</td><td class="mono">${esc(r.traineeNo || '—')}</td><td dir="auto">${esc(r.name || r.email)}</td>
        <td class="mono" dir="ltr">${r.att === null || r.att === undefined || r.att === '' ? '—' : r.att + '%'}</td><td class="mono" dir="ltr">${r.best === null || r.best === undefined ? '—' : r.best + '%'}</td>
        <td>${r.passed ? '✓ ' + esc(t('passed')) : esc(t(r.status || 'notPassed'))}${r.note ? `<div class="sm">${esc(r.note)}</div>` : ''}</td><td class="mono">${esc(r.cert || '—')}</td></tr>`).join('')}</table>
      <div class="rfoot"><span>${esc(t('rp_note'))}</span><span dir="ltr">${new Date().toISOString().slice(0, 10)} · academy.inovex-group.com</span></div></div>`;
    try {
      await Promise.all([...off.querySelectorAll('img')].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
      const canvas = await snap($('#rpt'));
      const pdf = new jspdf.jsPDF({ unit: 'mm', format: 'a4' });
      const pw = 210, ph = 297, k = canvas.width / pw, pageH = Math.floor(ph * k);
      for (let y = 0, p = 0; y < canvas.height; y += pageH, p++) {
        const h = Math.min(pageH, canvas.height - y), c2 = document.createElement('canvas');
        c2.width = canvas.width; c2.height = h; c2.getContext('2d').drawImage(canvas, 0, y, canvas.width, h, 0, 0, canvas.width, h);
        if (p) pdf.addPage();
        pdf.addImage(c2.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, pw, h / k);
      }
      pdf.save(`INOVEX_Academy_Completion_${String(o.company).replace(/[^\w]+/g, '_')}_${new Date().toISOString().slice(0, 10)}.pdf`);
    } finally { off.innerHTML = ''; }
  }

  /* ---------------------------------------------------------------- company registration (public link, or admin) */
  const LOCS = ['INOVEX Academy / Institute', 'Client factory'];
  function regFields(courses) {
    return [
      ['rg_secCompany'], ['company', 'rg_company'], ['crNo', 'rg_cr', { opt: 1, ltr: 1 }], ['country', 'rg_country'], ['city', 'rg_city'], ['address', 'rg_address', { wide: 1 }],
      ['companyEmail', 'rg_companyEmail', { type: 'email', ltr: 1 }], ['companyPhone', 'rg_companyPhone', { type: 'tel', ltr: 1 }],
      ['rg_secManager'], ['managerName', 'managerName'], ['managerTitle', 'rg_title'], ['managerEmail', 'managerEmail', { type: 'email', ltr: 1, hint: 'rg_managerHint' }], ['managerMobile', 'rg_mobile', { type: 'tel', ltr: 1 }],
      ['rg_secTraining'], ['course', 'rg_course', { type: 'select', options: courses }], ['trainees', 'rg_trainees', { type: 'number' }], ['preferredDates', 'rg_dates'], ['location', 'rg_location', { list: LOCS }]
    ];
  }
  function regFormHtml(v, courses, terms) {
    v = v || {};
    return `<div class="rg-grid">${regFields(courses).map(f => {
      if (f.length === 1) return `<h3 class="rg-sec">${t(f[0])}</h3>`;
      const o = f[2] || {}, val = v[f[0]] == null ? '' : v[f[0]], lab = `<span>${t(f[1])}${o.opt ? ` <i class="hint">(${t('optional')})</i>` : ' <i class="req">*</i>'}</span>`;
      if (o.type === 'select') return `<label class="field" data-k="${f[0]}">${lab}<select name="${f[0]}" class="sel" required>${o.options.map(c => `<option ${c === val ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>`;
      return `<label class="field ${o.wide ? 'wide' : ''}" data-k="${f[0]}">${lab}<input name="${f[0]}" type="${o.type || 'text'}" value="${esc(val)}" ${o.opt ? '' : 'required'} ${o.type === 'number' ? 'min="1" max="1000"' : 'maxlength="300"'} ${o.ltr ? 'dir="ltr"' : ''} ${o.list ? `list="dl_${f[0]}"` : ''}>
        ${o.list ? `<datalist id="dl_${f[0]}">${o.list.map(x => `<option value="${esc(x)}">`).join('')}</datalist>` : ''}${o.hint ? `<small class="hint">${t(o.hint)}</small>` : ''}</label>`;
    }).join('')}</div>${terms ? `<label class="check rg-terms" data-k="terms"><input type="checkbox" name="terms" required> <span>${t('rg_terms')}</span></label>` : ''}`;
  }
  function regCollect(form) {
    const o = {};
    regFields([]).filter(f => f.length > 1).forEach(f => { o[f[0]] = (form.elements[f[0]].value || '').trim(); });
    if (form.elements.terms) o.terms = form.elements.terms.checked;
    return o;
  }
  function markBad(form, err) {
    form.querySelectorAll('.bad').forEach(x => x.classList.remove('bad'));
    const m = String(err && err.message || '');
    if (m.indexOf('missing_fields:') === 0) m.slice(15).split(',').forEach(k => { const el = form.querySelector(`[data-k="${k}"]`); if (el) el.classList.add('bad'); });
    const first = form.querySelector('.bad'); if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  async function viewCompanyReg(ref, tok) {
    view(`<p>${t('loading')}</p>`);
    let d;
    try { d = await api('regGet', { ref: ref, t: tok }); }
    catch (e) { return view(`<div class="card auth"><div class="msg err">${errText(e)}</div><a class="btn ghost" href="#/">${t('back')}</a></div>`); }
    view(`<div class="card regcard"><div class="pill gold">${t('rg_step')}</div><h1 style="margin:10px 0 4px">${t('rg_head')}</h1>
      <p class="hint">${t('rg_intro')} <b class="mono">${esc(d.ref)}</b></p>
      ${d.locked ? `<div class="msg ok">${t('rg_locked')}</div>` : d.registered ? `<div class="msg ok">${t('rg_already')}</div>` : ''}
      <form id="rgf" novalidate>${regFormHtml(d.form, d.courses, !d.locked)}<div class="msg err hidden" id="rgerr"></div>
      ${d.locked ? '' : `<button class="btn gold">${t(d.registered ? 'rg_update' : 'rg_submit')}</button>`}</form></div>`);
    if (d.locked) { $('#rgf').querySelectorAll('input,select').forEach(x => x.disabled = true); return; }
    $('#rgf').onsubmit = async e => {
      e.preventDefault(); const f = e.target, b = f.querySelector('button.gold'), m = $('#rgerr');
      const bad = [...f.querySelectorAll('[required]')].filter(x => x.type === 'checkbox' ? !x.checked : !x.value.trim()).map(x => x.name);
      if (bad.length) { markBad(f, { message: 'missing_fields:' + bad.join(',') }); m.textContent = t('e_missing_fields'); m.classList.remove('hidden'); return; }
      busy(b, true); m.classList.add('hidden');
      try {
        await api('regSubmit', Object.assign({ ref: d.ref, t: tok }, regCollect(f)));
        view(`<div class="card auth" style="max-width:560px;text-align:center"><div class="donecheck">✓</div><h2>${t('rg_doneT')}</h2><p>${t('rg_doneD')}</p>
          <p>Ref: <b class="mono">${esc(d.ref)}</b></p><a class="btn ghost" href="#/">${t('back')}</a></div>`);
      } catch (err) { markBad(f, err); m.textContent = errText(err); m.classList.remove('hidden'); busy(b, false); }
    };
  }

  /* ---------------------------------------------------------------- admin: one request — RFQ → registration → quote → PO → invoice → release */
  const STEPS = ['rfq', 'registered', 'quoted', 'po', 'invoiced', 'released'];
  const stagePill = s => `<span class="pill stg st-${esc(s || 'rfq')}">${t('st_' + (s || 'rfq'))}</span>`;
  function stepForm(id, fields, v, label, disabled) {
    return `<form class="stepform" id="${id}">${fields.map(f => {
      const val = v[f.name] == null ? '' : v[f.name];
      if (f.type === 'file') return `<label class="field"><span>${esc(f.label)}</span><input name="${f.name}" type="file" accept="${f.accept || ''}" ${disabled ? 'disabled' : ''}></label>`;
      return `<label class="field ${f.wide ? 'wide' : ''}" data-k="${f.name}"><span>${esc(f.label)}${f.required ? ' <i class="req">*</i>' : ''}</span><input name="${f.name}" type="${f.type || 'text'}" value="${esc(f.type === 'date' ? dateIn(val) : val)}"
        ${f.required ? 'required' : ''} ${f.min != null ? `min="${f.min}"` : ''} ${f.step ? `step="${f.step}"` : ''} ${f.ltr ? 'dir="ltr"' : ''} ${f.placeholder ? `placeholder="${esc(f.placeholder)}"` : ''} ${disabled ? 'disabled' : ''}></label>`;
    }).join('')}<div class="actions wide">${disabled ? '' : `<button class="btn gold small">${esc(label)}</button>`}</div></form>`;
  }
  function fileB64(file) {
    return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(file); });
  }
  async function viewRequest(ref) {
    view(`<p>${t('loading')}</p>`);
    if (ref === 'new') {
      const st = await api('adminSettings').catch(() => ({ courses: ['PC-101'] }));
      view(`${msgBox()}<div class="crumbs"><a href="#/admin/requests">${t('requests')}</a> / ${t('rg_adminNew')}</div><h1>${t('rg_adminNew')}</h1><p class="hint">${t('rg_adminNewD')}</p>
        <div class="card"><form id="rgf" novalidate>${regFormHtml({ country: 'Saudi Arabia', course: 'PC-101' }, st.courses || ['PC-101'], false)}<div class="msg err hidden" id="rgerr"></div><button class="btn gold">${t('rg_submit')}</button></form></div>`);
      $('#rgf').onsubmit = async e => {
        e.preventDefault(); const f = e.target, b = f.querySelector('button.gold'); busy(b, true);
        try { const r = await api('adminRegister', regCollect(f)); S.flash = { ok: t('saved') }; go('/admin-req/' + encodeURIComponent(r.ref)); }
        catch (err) { markBad(f, err); $('#rgerr').textContent = errText(err); $('#rgerr').classList.remove('hidden'); busy(b, false); }
      };
      return;
    }
    const d = await api('adminRequest', { ref: ref }), a = d.request, reg = d.registration, stage = a.stage, at = STEPS.indexOf(stage);
    const done = s => STEPS.indexOf(s) <= at;
    const max = Number(a.invSeats) || Number(a.poSeats) || 0, canRelease = !!(a.poNo || a.invNo) && !!reg;
    const wmsSt = String(a.wmsStatus || ''), wmsKey = wmsSt.split(':')[0].replace(/\s/g, '');
    const kv = (k, v) => v === '' || v === null || v === undefined ? '' : `<div><span>${esc(k)}</span><b dir="auto">${v}</b></div>`;
    const card = (n, s, title, body, extra) => `<section class="card step ${done(s) ? 'done' : STEPS.indexOf(s) === at + 1 ? 'next' : ''}" id="step-${s}">
      <div class="stephead"><span class="sn">${done(s) ? '✓' : n}</span><h2>${title}</h2>${extra || ''}</div>${body}</section>`;
    const rfq = `<div class="kv">${kv(t('certDate'), fmtDate(a.time))}${kv(t('fullName'), esc(a.contact))}${kv(t('email').replace(/\s*\(.*\)/, ''), `<span class="mono">${esc(a.email)}</span>`)}${kv(t('phone').replace(/\s*\(.*\)/, ''), `<span class="mono" dir="ltr">${esc(a.phone)}</span>`)}
      ${kv(t('trainees'), esc(a.trainees))}${kv(t('rq_source'), esc(a.source || 'web form'))}${a.pdf ? kv('PDF', `<a href="${esc(a.pdf)}" target="_blank" rel="noopener">${t('openLink')} ↗</a>`) : ''}</div>
      ${d.answers.length ? `<details class="paste"><summary>${t('rq_answers')}</summary><table class="table">${d.answers.map(x => `<tr><td class="hint">${esc(x.label)}</td><td dir="auto">${esc(x.value || '—')}</td></tr>`).join('')}</table></details>` : ''}`;
    const regBody = `${reg ? `<div class="kv">${regFields([]).filter(f => f.length > 1).map(f => kv(t(f[1]), esc(reg[f[0]]) || '—')).join('')}${kv(t('rq_regBy'), esc(reg.regBy) + (reg.regAt ? ' · ' + fmtDate(reg.regAt) : ''))}</div>`
        : `<p class="hint">${t('rq_waitReg')}</p>`}
      <div class="actions"><button class="btn small ghost" id="cplink">${t('rq_copyLink')}</button> <button class="btn small ${reg ? 'ghost' : 'gold'}" id="regtog">${reg ? t('edit') : t('rq_regFor')}</button></div>
      <form id="rgf" class="hidden" novalidate>${regFormHtml(reg || d.prefill, d.courses, false)}<div class="msg err hidden" id="rgerr"></div><button class="btn gold small">${t('save')}</button></form>`;
    const quoteBody = `${a.quoteNo ? `<div class="kv">${kv(t('rq_quoteNo'), `<span class="mono">${esc(a.quoteNo)}</span>`)}${kv(t('certDate'), fmtDate(a.quoteDate))}${a.quoteUrl ? kv(t('rq_quoteUrl'), `<a href="${esc(a.quoteUrl)}" target="_blank" rel="noopener">${t('openLink')} ↗</a>`) : ''}</div>` : `<p class="hint">${t('rq_quoteD')}</p>`}
      <p><a class="btn small ghost" href="https://sales.inovex-group.com" target="_blank" rel="noopener">${t('rq_openSales')} ↗</a></p>
      ${stepForm('qf', [{ name: 'quoteNo', label: t('rq_quoteNo'), required: true, ltr: true }, { name: 'quoteDate', label: t('certDate'), type: 'date' }, { name: 'quoteUrl', label: t('rq_quoteUrl'), type: 'url', ltr: true, wide: true, placeholder: 'https://sales.inovex-group.com/…' }], a, a.quoteNo ? t('save') : t('rq_saveQuote'))}`;
    const poBody = `${a.poNo ? `<div class="kv">${kv(t('rq_poNo'), `<span class="mono">${esc(a.poNo)}</span>`)}${kv(t('certDate'), fmtDate(a.poDate))}${kv(t('rq_amount'), `<span class="mono">${esc(a.poAmount)}</span>`)}${kv(t('seats'), `<span class="mono">${esc(a.poSeats)}</span>`)}${a.poPdf ? kv('PDF', `<a href="${esc(a.poPdf)}" target="_blank" rel="noopener">${t('openLink')} ↗</a>`) : ''}</div>` : `<p class="hint">${t('rq_poD')}</p>`}
      ${stepForm('pf', [{ name: 'poNo', label: t('rq_poNo'), required: true, ltr: true }, { name: 'poDate', label: t('certDate'), type: 'date', required: true }, { name: 'poAmount', label: t('rq_amount') + ' (SAR)', type: 'number', min: 0, step: '0.01', required: true },
        { name: 'poSeats', label: t('seats'), type: 'number', min: 1, required: true }, { name: 'pdf', label: t('rq_poPdf'), type: 'file', accept: 'application/pdf' }], Object.assign({ poSeats: a.poSeats || a.trainees }, a), a.poNo ? t('save') : t('rq_savePO'))}`;
    const wmsPill = a.invNo ? `<span class="pill ${wmsKey === 'posted' ? 'ok' : wmsKey === 'error' ? 'bad' : 'gold'}" title="${esc(wmsSt)}">WMS · ${t('wms_' + wmsKey) === 'wms_' + wmsKey ? esc(wmsSt) : t('wms_' + wmsKey)}</span>` : '';
    const invBody = `${a.invNo ? `<div class="kv">${kv(t('rq_invNo'), `<span class="mono">${esc(a.invNo)}</span>`)}${kv(t('certDate'), fmtDate(a.invDate))}${kv(t('rq_amount'), `<span class="mono">${esc(a.invAmount)}</span>`)}${kv(t('seats'), `<span class="mono">${esc(a.invSeats)}</span>`)}
        ${a.wmsRef ? kv(t('wmsMove'), `<span class="mono">${esc(a.wmsRef)}</span>`) : ''}${wmsKey === 'error' ? kv('WMS', esc(wmsSt)) : ''}</div>
        ${wmsKey !== 'posted' ? `<p class="hint">${t('wms_hint_' + (wmsKey === 'waiting_code' || wmsKey === 'not_connected' ? wmsKey : 'error'), { course: d.wms.course })} <a href="#/admin/settings">${t('settingsTab')}</a> · <button class="btn small ghost" id="wmsr">${t('wmsRetry')}</button></p>` : ''}`
        : `<p class="hint">${t('rq_invD')}</p>`}
      ${stepForm('if', [{ name: 'invNo', label: t('rq_invNo'), required: true, ltr: true }, { name: 'invDate', label: t('certDate'), type: 'date', required: true }, { name: 'invAmount', label: t('rq_amount') + ' (SAR)', type: 'number', min: 0, step: '0.01', required: true },
        { name: 'invSeats', label: t('seats'), type: 'number', min: 1, required: true }], Object.assign({}, a, { invSeats: a.invSeats || a.poSeats || a.trainees, invAmount: a.invNo ? a.invAmount : a.poAmount }), a.invNo ? t('save') : t('rq_saveInv'), wmsKey === 'posted')}
      ${wmsKey === 'posted' ? `<p class="hint">${t('rq_invLocked')}</p>` : ''}`;
    const relBody = `<p>${t('rq_released', { n: a.released || 0, m: max || '—' })}</p>
      ${canRelease ? `<p><button class="btn gold" id="relb">${t('rq_release')}</button></p>` : `<p class="hint">${!reg ? t('e_not_registered') : t('e_no_po')}</p>`}
      ${d.codes.length ? `<div class="tablewrap"><table class="table"><tr><th>${t('accessCode')}</th><th>${t('seatsUsed')}</th><th>${t('days')}</th><th>${t('courses')}</th><th>${t('notesLabel')}</th></tr>${d.codes.map(k => `<tr><td class="mono"><b>${esc(k.code)}</b></td><td class="mono">${k.used}/${k.seats}</td><td class="mono">${esc(k.days)}</td><td class="mono">${esc(k.courses)}</td><td class="hint">${esc(k.note || '')}</td></tr>`).join('')}</table></div>` : ''}
      ${reg ? `<p><a class="btn small ghost" href="#/manager/${encodeURIComponent(reg.company)}">${t('dashboard')}</a></p>` : ''}`;
    view(`${msgBox()}<div class="crumbs"><a href="#/admin/requests">${t('requests')}</a> / ${esc(a.ref)}</div>
      <div class="toolbar"><div style="flex:1"><h1 style="margin:0" dir="auto">${esc(a.company)}</h1><p class="hint mono" style="margin:4px 0 0">${esc(a.ref)} · ${esc(a.course || 'PC-101')}</p></div>${stagePill(stage)}</div>
      <ol class="stepper">${STEPS.map((s, i) => `<li class="${i <= at ? 'on' : ''} ${i === at + 1 ? 'next' : ''}"><a href="#step-${s}" data-jump="${s}">${t('st_' + s)}</a></li>`).join('')}</ol>
      ${card(1, 'rfq', t('st_rfq'), rfq)}${card(2, 'registered', t('st_registered'), regBody)}${card(3, 'quoted', t('st_quoted'), quoteBody)}
      ${card(4, 'po', t('st_po'), poBody)}${card(5, 'invoiced', t('st_invoiced'), invBody, wmsPill)}${card(6, 'released', t('st_released'), relBody)}`);
    const reload = msg => { if (msg) S.flash = { ok: msg }; viewRequest(a.ref); };
    app.querySelectorAll('[data-jump]').forEach(x => x.onclick = e => { e.preventDefault(); const el = $('#step-' + x.dataset.jump); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    $('#cplink').onclick = async e => { try { await navigator.clipboard.writeText(d.regLink); e.target.textContent = '✓ ' + t('copied'); } catch (x) { window.prompt(t('rq_copyLink'), d.regLink); } };
    $('#regtog').onclick = () => $('#rgf').classList.toggle('hidden');
    $('#rgf').onsubmit = async e => {
      e.preventDefault(); const f = e.target, b = f.querySelector('button.gold'); busy(b, true);
      try { await api('adminRegister', Object.assign({ ref: a.ref }, regCollect(f))); reload(t('saved')); }
      catch (err) { markBad(f, err); $('#rgerr').textContent = errText(err); $('#rgerr').classList.remove('hidden'); busy(b, false); }
    };
    const sub = (id, action, extra) => { const f = $('#' + id); if (!f) return; f.onsubmit = async e => {
      e.preventDefault(); const b = f.querySelector('button.gold'), v = {};
      [...f.elements].forEach(x => { if (x.name && x.type !== 'file') v[x.name] = x.value.trim(); });
      busy(b, true);
      try { if (extra) await extra(f, v); await api(action, Object.assign({ ref: a.ref }, v)); reload(t('saved')); }
      catch (err) { markBad(f, err); alertless(errText(err)); busy(b, false); }
    }; };
    sub('qf', 'adminQuote');
    sub('pf', 'adminPO', async (f, v) => { const file = f.elements.pdf.files[0]; if (file) { if (file.size > 10e6) throw new Error('file_too_big'); v.pdf = { data: await fileB64(file) }; } });
    sub('if', 'adminInvoice');
    if ($('#wmsr')) $('#wmsr').onclick = async e => { busy(e.target, true); try { const r = await api('adminWmsRetry', { ref: a.ref }); reload(r.request.wmsStatus === 'posted' ? t('wms_posted') : ''); } catch (err) { alertless(errText(err)); busy(e.target, false); } };
    if ($('#relb')) $('#relb').onclick = async () => {
      const left = Math.max(0, max - (a.released || 0));
      const fields = [
        { name: 'seats', label: t('rq_poolSeats'), type: 'number', min: 0, max: 500, value: left, hint: t('rq_poolSeatsD') },
        { name: 'codes', label: t('rq_singleCodes'), type: 'number', min: 0, max: 50, value: 0, hint: t('rq_singleCodesD') },
        { name: 'days', label: t('days'), type: 'number', min: 1, max: 365, value: 30 },
        { name: 'courses', label: t('courses'), type: 'select', value: (reg && reg.course) || '*', options: courseOpts() },
        { name: 'validUntil', label: t('deadline'), type: 'date', value: '' },
        { name: 'notify', label: t('rq_notifyRelease'), type: 'checkbox', value: true },
        { name: 'force', label: t('rq_force', { m: max }), type: 'checkbox', value: false }];
      const v = await dialog(t('rq_release') + ' — ' + a.ref, fields, { text: t('rq_releaseD', { m: left }), ok: t('rq_release'), submit: v => api('adminRelease', Object.assign({ ref: a.ref }, v)) });
      if (v && v.request) reload(t('rq_releasedOk', { s: v.seats, c: (v.codes || []).map(k => k.code).join('  ') || '—' }) + (v.notified ? ' ' + t('rq_mailed') : ''));
    };
  }

  /* ---------------------------------------------------------------- manager: Excel upload of trainees */
  async function excelRows(file) {
    await loadScript('xlsx');
    const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' });
    const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: '' }).map(r => r.map(c => String(c).trim()));
    let start = 0, ni = 0, ei = 1;
    const hdr = rows[0] || [];
    const e1 = hdr.findIndex(c => /mail|بريد|ای میل|ईमेल/i.test(c));
    if (e1 >= 0 && hdr.every(c => c.indexOf('@') < 0)) { start = 1; ei = e1; const n1 = hdr.findIndex(c => /name|اسم|الاسم|نام|नाम/i.test(c)); ni = n1 >= 0 ? n1 : (e1 === 0 ? 1 : 0); }
    return rows.slice(start).filter(r => r.some(Boolean)).map(r => {
      let email = r[ei] || '', name = r[ni] || '';
      if (email.indexOf('@') < 0) { email = r.filter(c => /@/.test(c))[0] || ''; name = r.filter(c => c && c !== email).join(' '); }
      return { name: name.replace(/\s+/g, ' ').trim(), email: email.toLowerCase().trim() };
    });
  }
  async function excelTemplate() {
    await loadScript('xlsx');
    const ws = XLSX.utils.aoa_to_sheet([['Full name / الاسم الكامل', 'Email / البريد الإلكتروني'], ['Ahmed Ali', 'ahmed@company.com'], ['Omar Saleh', 'omar@company.com']]);
    ws['!cols'] = [{ wch: 32 }, { wch: 36 }];
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Trainees');
    XLSX.writeFile(wb, 'INOVEX_Academy_trainees_template.xlsx');
  }

  /* ---------------------------------------------------------------- practical sign-off + printable practical sheets */
  const pendKey = r => r === 'signoff' ? 'so_pending' : 'certPending';
  async function practicalSheets(g, ms) {
    const course = (await loadCatalog()).filter(c => c.id === g.course)[0];
    const n = course ? course.modules.length : 8, key = ['m', g.course, S.lang, n].join('|');
    let m = S.cache[key] || ccGet(key);
    if (!m) { m = (await api('module', { course: g.course, n: n })).module; ccSet(key, m); }
    S.cache[key] = m;
    const doc = new DOMParser().parseFromString(m.html, 'text/html');
    const secs = [...doc.querySelectorAll('h2')].map(h => {
      let el = h.nextElementSibling, p = '', tb = null;
      while (el && el.tagName !== 'H2') { if (el.tagName === 'TABLE' && !tb) tb = el; else if (el.tagName === 'P' && !tb) p += el.outerHTML; el = el.nextElementSibling; }
      return { title: h.textContent, p: p, tb: tb };
    }).filter(x => x.tb);
    if (secs.length < 4) throw new Error('no_sheets');
    const check = secs[0], log = secs[secs.length - 2], sign = secs[secs.length - 1];
    const smalls = doc.querySelectorAll('p.small'), signFoot = smalls.length ? smalls[smalls.length - 1].innerHTML : '';
    const ct = check.tb.cloneNode(true);
    ct.querySelectorAll('tr').forEach((tr, i) => { const c = document.createElement(i ? 'td' : 'th'); c.textContent = i ? '☐' : '✓'; c.style.textAlign = 'center'; tr.appendChild(c); });
    const lt = log.tb.cloneNode(true), blankRow = lt.querySelectorAll('tr')[1];
    for (let i = lt.querySelectorAll('tr').length - 1; i < 14; i++) lt.appendChild(blankRow.cloneNode(true));
    const dir = I18N[S.lang]._dir;
    const head = (title, extra) => `<div class="shead"><img src="/img/inovex.png" alt=""><div><b>INOVEX ACADEMY</b><span>${esc(g.course)} · ${esc(g.name)} · ${esc(g.company)}</span></div></div>
      <h1>${esc(title)}</h1>${extra || ''}`;
    const line = labels => `<div class="sfields">${labels.map(k => `<span>${esc(t(k))}: <i></i></span>`).join('')}</div>`;
    const pages = [
      head(check.title, line(['ps_date', 'ps_shift', 'ps_line', 'ps_tech'])) + ct.outerHTML + `<div class="sfoot">${esc(t('ps_sign'))}: ____________________</div>`,
      head(log.title, log.p + line(['ps_line', 'ps_tech'])) + lt.outerHTML
    ];
    (ms.length ? ms : [{ name: '', traineeNo: '' }]).forEach(x => {
      const st = sign.tb.cloneNode(true);
      pages.push(head(sign.title, sign.p + `<div class="sfields"><span>${esc(t('ps_trainee'))}: <b>${esc(x.name || '')}</b>${x.name ? '' : '<i></i>'}</span><span>${esc(t('traineeNo'))}: <b class="mono">${esc(x.traineeNo || '')}</b>${x.traineeNo ? '' : '<i></i>'}</span></div>`) + st.outerHTML + `<p class="sfoot">${signFoot}</p>`);
    });
    await pdfLibs();
    const off = $('#offscreen'), pdf = new jspdf.jsPDF({ unit: 'mm', format: 'a4' });
    try {
      for (let i = 0; i < pages.length; i++) {
        off.innerHTML = `<div class="sheetpage" id="shp" dir="${dir}">${pages[i]}</div>`;
        await Promise.all([...off.querySelectorAll('img')].map(im => im.complete ? 0 : new Promise(r => { im.onload = im.onerror = r; })));
        const c = await snap($('#shp'));
        if (i) pdf.addPage();
        pdf.addImage(c.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 210, Math.min(297, 210 * c.height / c.width));
      }
      pdf.save(`INOVEX_Academy_Practical_Sheets_${String(g.name).replace(/[^\w]+/g, '_')}_${S.lang}.pdf`);
    } finally { off.innerHTML = ''; }
  }

  /* ---------------------------------------------------------------- start */
  window.IA_CORE = { S, startSession, api, t, esc, view, msgBox, busy, dialog, fmtDate, errText, go, loadScript, pdfLibs, snap, fileB64, excelRows, excelTemplate, alertless, downloadCsv, certificatePdf, route };
  applyLang();
  route();
})();
