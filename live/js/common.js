// INOVEX Live Translation - shared code: languages, encryption, broadcast relay, QR, screen wake.
import mqtt from 'https://cdn.jsdelivr.net/npm/mqtt@5.18.0/dist/mqtt.esm.js';
import qrcode from 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/+esm';

export const LANGS = {
  bn: { name: 'বাংলা', rtl: false },
  en: { name: 'English', rtl: false },
  ar: { name: 'العربية', rtl: true },
  hi: { name: 'हिन्दी', rtl: false },
  ur: { name: 'اردو', rtl: true },
};

// Free public MQTT servers (no account). Subtitles go to all of them, so one being down doesn't matter.
// They only ever see encrypted text: the key travels in the QR link after '#', which browsers never send.
export const BROKERS = [
  'wss://broker.emqx.io:8084/mqtt',
  'wss://broker.hivemq.com:8884/mqtt',
  'wss://test.mosquitto.org:8081/mqtt',
];
const TOPIC = sid => `inovex-academy/live/v1/${sid}`;

const b64u = {
  enc: buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
  dec: s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0)),
};

export function newSession() {
  const sid = b64u.enc(crypto.getRandomValues(new Uint8Array(9)));
  const key = b64u.enc(crypto.getRandomValues(new Uint8Array(16)));
  return { sid, key };
}

async function importKey(k) {
  return crypto.subtle.importKey('raw', b64u.dec(k), 'AES-GCM', false, ['encrypt', 'decrypt']);
}
async function seal(key, obj) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(obj)));
  return b64u.enc(iv) + '.' + b64u.enc(ct);
}
async function open(key, text) {
  const [iv, ct] = text.split('.');
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64u.dec(iv) }, key, b64u.dec(ct));
  return JSON.parse(new TextDecoder().decode(pt));
}

export class Relay {
  constructor({ sid, key, onMessage, onStatus }) {
    this.sid = sid; this.keyText = key; this.onMessage = onMessage; this.onStatus = onStatus || (() => {});
    this.clients = []; this.up = new Set(); this.seen = new Set();
  }
  async start() {
    this.key = await importKey(this.keyText);
    const topic = TOPIC(this.sid);
    for (const url of BROKERS) {
      const c = mqtt.connect(url, {
        clientId: 'inx_' + Math.random().toString(36).slice(2, 12),
        clean: true, keepalive: 30, connectTimeout: 8000, reconnectPeriod: 4000, protocolVersion: 4,
      });
      c.on('connect', () => {
        this.up.add(url); this.report();
        if (this.onMessage) c.subscribe([topic + '/l', topic + '/h'], { qos: 0 });
      });
      const down = () => { if (this.up.delete(url)) this.report(); };
      c.on('close', down); c.on('offline', down); c.on('error', down);
      c.on('message', async (_t, payload) => {
        try { await this.receive(await open(this.key, payload.toString())); } catch { /* not ours / corrupted */ }
      });
      this.clients.push(c);
    }
  }
  async receive(msg) {
    const lines = msg.type === 'history' ? msg.lines : msg.type === 'line' ? [msg] : [];
    for (const l of lines) {
      if (this.seen.has(l.id)) continue;   // same line arrives once per server
      this.seen.add(l.id);
      this.onMessage(l);
    }
    if (msg.type === 'end') this.onMessage(msg);
  }
  report() { this.onStatus(this.up.size, BROKERS.length); }
  async publish(line, history) {
    const topic = TOPIC(this.sid);
    const l = await seal(this.key, line);
    const h = await seal(this.key, { type: 'history', lines: history.slice(-30) });
    for (const c of this.clients) {
      if (!c.connected) continue;
      c.publish(topic + '/l', l, { qos: 0 });
      c.publish(topic + '/h', h, { qos: 0, retain: true }); // late joiners get the last 30 lines
    }
  }
  async end() {
    const topic = TOPIC(this.sid);
    const e = await seal(this.key, { type: 'end' });
    for (const c of this.clients) {
      if (!c.connected) continue;
      c.publish(topic + '/l', e, { qos: 0 });
      c.publish(topic + '/h', '', { qos: 0, retain: true }); // clear the stored lines
    }
  }
  stop() { for (const c of this.clients) c.end(true); }
}

export function qrSvg(text) {
  const q = qrcode(0, 'M');
  q.addData(text);
  q.make();
  return q.createSvgTag({ cellSize: 8, margin: 2, scalable: true });
}

// Keep the screen on (and so the mic running) during a class.
let wakeLock = null;
export async function keepAwake(on) {
  try {
    if (on && 'wakeLock' in navigator) {
      wakeLock = await navigator.wakeLock.request('screen');
      document.addEventListener('visibilitychange', async () => {
        if (wakeLock && document.visibilityState === 'visible') wakeLock = await navigator.wakeLock.request('screen');
      });
    } else if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch { /* not supported */ }
}

export const store = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem('ilt_' + k)) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem('ilt_' + k, JSON.stringify(v)); } catch { } },
};
