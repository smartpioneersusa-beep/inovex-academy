// INOVEX Live Translation - AI worker.
// Speech to text (Whisper small) and translation (NLLB-200), both running on this device.
// Models download once (~1.15 GB) and stay in the browser's cache.
import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/+esm';

const ASR_ID = 'onnx-community/whisper-small';
const MT_ID = 'Xenova/nllb-200-distilled-600M';
const NLLB = { bn: 'ben_Beng', en: 'eng_Latn', ar: 'arb_Arab', hi: 'hin_Deva', ur: 'urd_Arab' };
// Things Whisper "hears" in silence or noise.
const FILLERS = new Set(['', '.', 'you', 'thank you', 'thank you.', 'thanks for watching', 'thanks for watching!',
  'شكرا', 'شكرا لكم', 'شكرا للمشاهدة', 'اشتركوا في القناة', 'ترجمة نانسي قنقر']);

env.allowLocalModels = false;
env.useBrowserCache = true;
env.backends.onnx.wasm.numThreads = self.crossOriginIsolated
  ? Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 4) - 1)) : 1;

let asr = null, mt = null, device = 'wasm', glossary = [];
const post = (type, data = {}) => self.postMessage({ type, ...data });

function progressFor(model) {
  return p => {
    if (p.status === 'progress' && p.total) post('progress', { model, file: p.file, loaded: p.loaded, total: p.total });
    else if (p.status === 'done') post('progress', { model, file: p.file, done: true });
  };
}

async function hasWebGPU() {
  try { return !!(navigator.gpu && await navigator.gpu.requestAdapter()); } catch { return false; }
}

async function load({ engine }) {
  device = engine !== 'cpu' && await hasWebGPU() ? 'webgpu' : 'wasm';
  const cpuOpts = { dtype: 'q8', progress_callback: progressFor('speech') };
  if (device === 'webgpu') {
    try {
      asr = await pipeline('automatic-speech-recognition', ASR_ID, {
        device: 'webgpu', dtype: { encoder_model: 'fp32', decoder_model_merged: 'q4' },
        progress_callback: progressFor('speech') });
    } catch (e) {
      post('log', { msg: 'Graphics chip not usable (' + e.message + '), using the processor.' });
      device = 'wasm';
    }
  }
  if (!asr) asr = await pipeline('automatic-speech-recognition', ASR_ID, cpuOpts);
  mt = await pipeline('translation', MT_ID, { dtype: 'q8', progress_callback: progressFor('translator') });
  try { buildGlossary(await (await fetch(new URL('../glossary.json', import.meta.url))).json()); } catch { /* optional */ }
  post('ready', { device, threads: env.backends.onnx.wasm.numThreads, isolated: self.crossOriginIsolated });
}

// ---- technical terms stay in English inside translations
function buildGlossary(g) {
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  glossary = [];
  for (const t of g.terms || []) {
    const keep = t.keep || t.en;
    for (const w of [t.en, ...(t.ar || [])].filter(Boolean)) {
      const latin = /[A-Za-z]/.test(w);
      glossary.push({ keep, len: w.length,
        src: latin ? `(^|[^A-Za-z])${esc(w)}(?![A-Za-z])` : `()${esc(w)}`, flags: latin ? 'gi' : 'g' });
    }
  }
  glossary.sort((a, b) => b.len - a.len);
}
function protect(text) {
  const found = [];
  for (const g of glossary) {
    text = text.replace(new RegExp(g.src, g.flags), (m, pre) => { found.push(g.keep); return `${pre} ZQX${found.length} `; });
  }
  return [text.replace(/\s+/g, ' ').trim(), found];
}
function restore(text, found) {
  for (let i = found.length; i >= 1; i--) {  // high numbers first: ZQX1 must not eat ZQX10
    const rx = new RegExp(`ZQX\\s?${i}(?!\\d)`, 'g');
    if (!rx.test(text)) return null;
    text = text.replace(new RegExp(`ZQX\\s?${i}(?!\\d)`, 'g'), found[i - 1]);
  }
  return text.replace(/\s{2,}/g, ' ').replace(/\s+([,.!?;:،؛؟।])/g, '$1').trim();
}

async function mtRaw(text, src, tgt) {
  const out = await mt(text, { src_lang: NLLB[src], tgt_lang: NLLB[tgt], max_new_tokens: 200 });
  return (out[0]?.translation_text || '').trim();
}
async function translate(text, src, tgt) {
  if (src === tgt) return text;
  const [p, found] = protect(text);
  if (found.length) {
    const r = restore(await mtRaw(p, src, tgt), found);
    if (r) return r;
  }
  return mtRaw(text, src, tgt);
}

const isArabicScript = s => {
  const ar = (s.match(/[\u0600-\u06FF]/g) || []).length;
  return ar > 0 && ar >= (s.match(/[A-Za-z]/g) || []).length;
};

async function processAudio({ id, audio, language, targets }) {
  const t0 = performance.now();
  const r = await asr(audio, { language: language === 'en' ? 'english' : 'arabic', task: 'transcribe' });
  const text = (r.text || '').trim();
  const asrMs = performance.now() - t0;
  if (FILLERS.has(text.toLowerCase())) return post('skip', { id, asrMs, text });
  const lang = isArabicScript(text) ? 'ar' : 'en';
  const t1 = performance.now();
  const tr = {};
  for (const t of targets) tr[t] = await translate(text, lang, t);
  post('result', { id, text, lang, tr, asrMs, mtMs: performance.now() - t1, seconds: audio.length / 16000 });
}

// One job at a time, in order.
let chain = Promise.resolve();
self.onmessage = e => {
  const m = e.data;
  chain = chain.then(async () => {
    try {
      if (m.type === 'load') await load(m);
      else if (m.type === 'process') await processAudio(m);
    } catch (err) {
      post('error', { id: m.id, msg: err?.message || String(err) });
    }
  });
};
