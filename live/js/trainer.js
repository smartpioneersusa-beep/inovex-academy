// INOVEX Live Translation - trainer screen.
import { LANGS, Relay, newSession, qrSvg, keepAwake, store } from './common.js';
import { Mic, SentenceCutter, decodeFile, SR } from './audio.js';

const $ = id => document.getElementById(id);
const show = (id, on = true) => $(id).classList.toggle('hidden', !on);
const MB = b => (b / 1e6).toFixed(0);

const worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
let ready = false, jobId = 0, pending = 0;
const jobs = new Map();
const history = [];
let relay = null, mic = null, cutter = null, session = null;
let mainLang = store.get('mainLang', 'ar');
let targets = store.get('targets', ['bn']);

// ------------------------------------------------------------------ models
const files = {};
function onProgress(m) {
  const key = m.model + ':' + m.file;
  if (m.done) { if (files[key]) files[key].loaded = files[key].total; }
  else files[key] = { loaded: m.loaded, total: m.total, model: m.model };
  const all = Object.entries(files).filter(([k]) => /\.onnx$/.test(k)).map(([, f]) => f);
  const loaded = all.reduce((s, f) => s + f.loaded, 0);
  const total = Math.max(all.reduce((s, f) => s + f.total, 0), 1150e6);
  $('dlBar').style.width = Math.min(100, loaded / total * 100).toFixed(1) + '%';
  $('dlText').textContent = `Downloading ${m.model === 'speech' ? 'speech model' : 'translator'}… ${MB(loaded)} / ~${MB(total)} MB (saved for next time)`;
}

function loadModels() {
  $('btnLoad').disabled = true;
  $('btnLoad').textContent = store.get('downloaded') ? 'Loading…' : 'Downloading…';
  $('dlText').textContent = store.get('downloaded') ? 'Loading the saved models into memory (about 30 s)…' : 'Starting download…';
  worker.postMessage({ type: 'load', engine: store.get('engine', 'auto') });
}
$('btnLoad').onclick = loadModels;

worker.onerror = e => {
  e.preventDefault?.();
  onError({ msg: 'the translator could not start (' + (e.message || 'blocked or unsupported in this browser') + ')' });
};
worker.onmessage = e => {
  const m = e.data;
  if (m.type === 'progress') onProgress(m);
  else if (m.type === 'ready') onReady(m);
  else if (m.type === 'result') onResult(m);
  else if (m.type === 'skip') onDone(m);
  else if (m.type === 'log') $('advInfo').textContent = m.msg;
  else if (m.type === 'error') onError(m);
};

function onReady(m) {
  ready = true;
  store.set('downloaded', true);
  $('dlBar').style.width = '100%';
  $('dlText').textContent = 'Models ready on this phone.';
  $('btnLoad').classList.add('hidden');
  $('modelsIntro').textContent = 'The translator runs on this phone. Nothing you say leaves it except the finished, encrypted subtitles.';
  $('engineInfo').textContent = `Running on the ${m.device === 'webgpu' ? 'graphics chip' : 'processor'}` +
    (m.device === 'wasm' ? ` · ${m.threads} core${m.threads > 1 ? 's' : ''}` : '') +
    (m.isolated ? '' : ' · limited mode (single core, slower)');
  show('cardSpeed'); show('cardClass');
  speedTest();
}

function onError(m) {
  if (!ready) {
    $('dlText').innerHTML = '';
    $('dlText').append(Object.assign(document.createElement('span'), { className: 'err',
      textContent: 'Could not prepare the translator: ' + m.msg + '. This phone may not have enough memory; try closing other apps, or use the laptop version.' }));
    $('btnLoad').disabled = false; $('btnLoad').textContent = 'Try again';
    return;
  }
  onDone(m);
  $('perf').textContent = 'Error: ' + m.msg;
}

// ------------------------------------------------------------------ speed check
let speedId = null;
async function speedTest() {
  try {
    const audio = await decodeFile(await (await fetch('samples/speedtest_ar.mp3')).arrayBuffer());
    speedId = send(audio, 'ar', ['bn'], true);
  } catch (err) { $('speedText').textContent = 'Speed check skipped: ' + err.message; }
}
function speedResult(m) {
  const secs = (m.asrMs + m.mtMs) / 1000, ratio = secs / m.seconds;
  $('speedText').innerHTML = '';
  $('speedText').append(`A ${m.seconds.toFixed(1)} s Arabic sentence took ${secs.toFixed(1)} s to translate. `,
    Object.assign(document.createElement('span'), { className: 'muted', textContent: `(heard: “${m.text}” → ${m.tr.bn})` }));
  const v = ratio <= 1.2 ? ['ok', 'Fast enough: subtitles will keep up with the trainer.']
    : ratio <= 2.2 ? ['warn', 'Borderline: subtitles will lag during long talks. Pause briefly between sentences.']
      : ['bad', 'Too slow for live class subtitles on this phone. Use a newer phone or the laptop version.'];
  $('speedVerdict').innerHTML = `<span class="pill ${v[0]}">${v[1]}</span>`;
}

// ------------------------------------------------------------------ class settings
function renderSettings() {
  document.querySelectorAll('#mainLang button').forEach(b => b.classList.toggle('sel', b.dataset.v === mainLang));
  $('targets').innerHTML = '';
  for (const [code, l] of Object.entries(LANGS)) {
    const lab = document.createElement('label');
    const cb = Object.assign(document.createElement('input'), { type: 'checkbox', checked: targets.includes(code) });
    cb.onchange = () => {
      targets = Object.keys(LANGS).filter(c => c === code ? cb.checked : targets.includes(c));
      if (!targets.length) { targets = ['bn']; renderSettings(); }
      store.set('targets', targets);
    };
    lab.append(cb, l.name);
    $('targets').append(lab);
  }
}
document.querySelectorAll('#mainLang button').forEach(b => b.onclick = () => { mainLang = b.dataset.v; store.set('mainLang', mainLang); renderSettings(); });
renderSettings();
$('engine').value = store.get('engine', 'auto');
$('engine').onchange = () => { store.set('engine', $('engine').value); location.reload(); };

// ------------------------------------------------------------------ class
$('btnStart').onclick = startClass;
$('btnStop').onclick = endClass;

async function startClass() {
  $('btnStart').disabled = true;
  try {
    session = JSON.parse(sessionStorage.getItem('ilt_session') || 'null') || newSession();
    sessionStorage.setItem('ilt_session', JSON.stringify(session));
    const url = new URL('watch.html', location.href);
    url.hash = `s=${session.sid}&k=${session.key}`;
    $('qr').innerHTML = $('qrBig').innerHTML = qrSvg(url.href);
    $('watchUrl').textContent = url.href.replace(/#.*/, '#…');
    $('btnScreen').href = url.href.replace('watch.html', 'watch.html?screen=1');
    $('btnCopy').onclick = async () => { try { await navigator.clipboard.writeText(url.href); $('btnCopy').textContent = 'Copied'; } catch { prompt('Link', url.href); } };

    relay = new Relay({ ...session, onStatus: (up, all) => {
      $('netDot').className = 'dot ' + (up === 0 ? '' : up < all ? 'mid' : 'on');
      $('netDot').title = `Broadcasting through ${up} of ${all} servers`;
      if (!up) status('bad', 'No internet: subtitles show here only');
    } });
    await relay.start();

    mic = new Mic();
    const info = await mic.start(chunk => cutter.push(chunk));
    cutter = new SentenceCutter(info.rate, {
      onSentence: a => send(a, mainLang, targets),
      onLevel: (rms, thr) => {
        const scale = v => Math.min(100, Math.sqrt(v / 0.3) * 100);
        $('lvl').style.width = scale(rms) + '%'; $('thr').style.left = scale(thr) + '%';
        $('lvl').style.background = rms >= thr ? '#4CC37A' : '#BBB';
      },
    });
    $('micInfo').textContent = `· ${info.label}`;
    await keepAwake(true);
    show('cardClass', false); show('cardLive');
    status('ok', 'Listening');
  } catch (err) {
    $('btnStart').disabled = false;
    alert(err.name === 'NotAllowedError'
      ? 'Microphone permission was refused. Allow the microphone for this site in the browser settings, then try again.'
      : 'Could not start: ' + err.message);
  }
}

async function endClass() {
  if (!confirm('End the class? Trainees will see that the session ended.')) return;
  cutter?.flush(); mic?.stop(); mic = null;
  await relay?.end(); setTimeout(() => relay?.stop(), 1500);
  sessionStorage.removeItem('ilt_session');
  await keepAwake(false);
  show('cardLive', false); show('cardClass'); $('btnStart').disabled = false;
}

function status(kind, text) { const p = $('statusPill'); p.className = 'pill ' + kind; p.textContent = text; }

// ------------------------------------------------------------------ jobs
function send(audio, language, tgts, isSpeed = false) {
  const id = ++jobId;
  jobs.set(id, { t: performance.now(), isSpeed });
  pending++; updatePending();
  worker.postMessage({ type: 'process', id, audio, language, targets: tgts }, [audio.buffer]);
  return id;
}
function onDone(m) {
  jobs.delete(m.id); pending = Math.max(0, pending - 1); updatePending();
}
function updatePending() {
  if (!mic) return;
  if (pending >= 3) status('warn', `Falling behind: ${pending} sentences waiting`);
  else if (pending > 0) status('ok', 'Translating…');
  else status('ok', 'Listening');
}

function onResult(m) {
  const job = jobs.get(m.id);
  onDone(m);
  if (m.id === speedId) return speedResult(m);
  const wait = job ? (performance.now() - job.t) / 1000 : 0;
  $('perf').textContent = `Last sentence: ${m.seconds.toFixed(1)} s of speech, subtitle ready ${wait.toFixed(1)} s after you stopped (speech ${(m.asrMs / 1000).toFixed(1)} s + translation ${(m.mtMs / 1000).toFixed(1)} s).`;
  const line = { type: 'line', id: session ? session.sid.slice(0, 4) + '-' + m.id + '-' + Date.now().toString(36) : 'local-' + m.id,
    time: new Date().toTimeString().slice(0, 8), lang: m.lang, text: m.text, tr: m.tr };
  history.push(line); if (history.length > 200) history.shift();
  render(line);
  relay?.publish(line, history);
}

// ------------------------------------------------------------------ display
function render(ev) {
  const t = targets.find(c => ev.tr[c]) || Object.keys(ev.tr)[0];
  const d = document.createElement('div'); d.className = 'line new';
  const tm = Object.assign(document.createElement('span'), { className: 'tm', textContent: ev.time.slice(0, 5) });
  const tr = Object.assign(document.createElement('div'), { className: 'tr', textContent: ev.tr[t] ?? ev.text, dir: LANGS[t]?.rtl ? 'rtl' : 'ltr' });
  const src = Object.assign(document.createElement('div'), { className: 'src', textContent: ev.text, dir: ev.lang === 'ar' ? 'rtl' : 'ltr' });
  d.append(tm, tr, src);
  document.querySelectorAll('#lines .line.new').forEach(x => x.classList.remove('new'));
  $('lines').prepend(d);   // newest on top on the trainer's screen
  while ($('lines').children.length > 30) $('lines').lastChild.remove();
}

// ------------------------------------------------------------------ QR full screen
$('qr').onclick = () => $('qrFull').classList.add('show');
$('qrFull').onclick = () => $('qrFull').classList.remove('show');

// ------------------------------------------------------------------ test with a file
$('testFile').onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  if (!ready) { $('advInfo').textContent = 'Prepare the translator first.'; return; }
  $('advInfo').textContent = 'Reading file…';
  try {
    const audio = await decodeFile(f);
    let n = 0;
    const c = new SentenceCutter(SR, { onSentence: a => { n++; send(a, mainLang, targets); } });
    c.noise = 0.001;  // a file has no "quiet first second" to measure
    for (let i = 0; i < audio.length; i += 2048) c.push(audio.subarray(i, i + 2048));
    c.flush();
    $('advInfo').textContent = `${(audio.length / SR).toFixed(0)} s of audio → ${n} sentences sent for translation.`;
  } catch (err) { $('advInfo').textContent = 'Could not read the file: ' + err.message; }
  e.target.value = '';
};

// Returning user: models are already saved, load them straight away.
if (store.get('downloaded')) loadModels();
