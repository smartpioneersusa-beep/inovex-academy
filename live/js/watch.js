// INOVEX Live Translation - trainee / projector screen.
import { LANGS, Relay, keepAwake, store } from './common.js';

const $ = id => document.getElementById(id);
const P = new URLSearchParams(location.search);
const H = new URLSearchParams(location.hash.slice(1));
const sid = H.get('s'), key = H.get('k');
const screenMode = P.get('screen') === '1';
if (screenMode) document.body.classList.add('screen');

let lines = [], lang = null, follow = true;
let fs = store.get('fs', 22), showSrc = store.get('src', true);

function prefs() {
  document.documentElement.style.setProperty('--fs', fs + 'px');
  document.body.classList.toggle('hideSrc', !showSrc);
  $('srcBtn').classList.toggle('sel', showSrc);
}
$('plus').onclick = () => { fs = Math.min(40, fs + 2); store.set('fs', fs); prefs(); };
$('minus').onclick = () => { fs = Math.max(14, fs - 2); store.set('fs', fs); prefs(); };
$('srcBtn').onclick = () => { showSrc = !showSrc; store.set('src', showSrc); prefs(); };
prefs();

const rtl = c => !!LANGS[c]?.rtl;
const atBottom = () => window.innerHeight + window.scrollY >= document.body.scrollHeight - 80;
window.addEventListener('scroll', () => { follow = atBottom(); if (follow) $('jump').style.display = 'none'; });
$('jump').onclick = () => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });

// Language buttons: whatever languages the trainer is translating into.
function langButtons() {
  const avail = [...new Set(lines.flatMap(l => Object.keys(l.tr || {})))];
  if (!avail.length) return;
  if (!lang || !avail.includes(lang)) {
    const saved = store.get('lang', null);
    lang = avail.includes(saved) ? saved : avail.includes('bn') ? 'bn' : avail[0];
  }
  $('langs').innerHTML = '';
  if (avail.length < 2) return;
  for (const c of avail) {
    const b = Object.assign(document.createElement('button'), { textContent: LANGS[c]?.name || c });
    b.classList.toggle('sel', c === lang);
    b.onclick = () => { lang = c; store.set('lang', c); langButtons(); redraw(); };
    $('langs').append(b);
  }
}

function lineEl(ev, isNew) {
  const d = document.createElement('div'); d.className = 'line' + (isNew ? ' new' : '');
  const tm = Object.assign(document.createElement('span'), { className: 'tm', textContent: (ev.time || '').slice(0, 5) });
  const tr = Object.assign(document.createElement('div'), { className: 'tr', textContent: ev.tr?.[lang] ?? ev.text, dir: rtl(lang) ? 'rtl' : 'ltr' });
  const src = Object.assign(document.createElement('div'), { className: 'src', textContent: ev.text, dir: rtl(ev.lang) ? 'rtl' : 'ltr' });
  if (ev.lang === lang) src.style.display = 'none';
  d.append(tm, tr, src);
  return d;
}
function redraw() {
  $('lines').innerHTML = '';
  lines.slice(-100).forEach((l, i, a) => $('lines').append(lineEl(l, i === a.length - 1)));
  drawStage();
  if (follow) window.scrollTo({ top: document.body.scrollHeight });
}
function drawStage() {
  const st = $('stage'); st.innerHTML = '';
  if (lines.length) $('wait').style.display = 'none';
  lines.slice(-2).forEach((ev, i, a) => {
    const d = document.createElement('div'); if (i < a.length - 1) d.className = 'old';
    d.append(Object.assign(document.createElement('div'), { className: 'tr', textContent: ev.tr?.[lang] ?? ev.text, dir: rtl(lang) ? 'rtl' : 'ltr' }));
    if (ev.lang !== lang) d.append(Object.assign(document.createElement('div'), { className: 'src', textContent: ev.text, dir: rtl(ev.lang) ? 'rtl' : 'ltr' }));
    st.append(d);
  });
}

function onLine(ev) {
  if (ev.type === 'end') {
    const e = Object.assign(document.createElement('div'), { className: 'empty', textContent: 'ক্লাস শেষ হয়েছে · The class has ended.' });
    e.style.marginTop = '20px'; $('lines').append(e);
    return;
  }
  $('empty')?.remove();
  lines.push(ev);
  lines.sort((a, b) => (a.time || '').localeCompare(b.time || ''));
  if (lines.length > 300) lines.shift();
  const hadLang = lang;
  langButtons();
  if (hadLang !== lang || lines[lines.length - 1] !== ev) return redraw();
  document.querySelectorAll('#lines .line.new').forEach(x => x.classList.remove('new'));
  $('lines').append(lineEl(ev, true));
  drawStage();
  if (follow) window.scrollTo({ top: document.body.scrollHeight }); else $('jump').style.display = 'block';
}

if (!sid || !key) {
  $('noSession').classList.remove('hidden'); $('empty').remove();
} else {
  const relay = new Relay({ sid, key, onMessage: onLine, onStatus: (up) => {
    $('dot').className = 'dot ' + (up ? 'on' : '');
    $('st').style.color = up ? '#4CC37A' : '#B23A3A';
  } });
  relay.start();
  keepAwake(true);
}
document.addEventListener('keydown', e => {
  if (e.key.toLowerCase() === 'f') (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen());
});
