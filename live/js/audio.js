// Mic capture + sentence cutting (same rules as the laptop version).
export const SR = 16000;

// Downsample to 16 kHz by averaging (also removes high-pitched noise).
export function to16k(x, rate) {
  if (rate === SR) return x;
  const ratio = rate / SR, n = Math.floor(x.length / ratio), out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = Math.floor(i * ratio), b = Math.min(x.length, Math.floor((i + 1) * ratio));
    let s = 0; for (let j = a; j < b; j++) s += x[j];
    out[i] = s / Math.max(1, b - a);
  }
  return out;
}

export class SentenceCutter {
  // onSentence(float32 @16k), onLevel(rms, threshold)
  constructor(rate, { onSentence, onLevel, pause = 0.6, maxSec = 8, minRms = 0.003 }) {
    Object.assign(this, { rate, onSentence, onLevel, pause, maxSec, minRms });
    this.block = Math.round(rate * 0.03); this.blockSec = this.block / rate;
    this.rest = new Float32Array(0); this.buf = []; this.pre = [];
    this.silent = 0; this.speaking = false; this.cal = []; this.noise = null; this.tick = 0;
  }
  push(chunk) {
    let x = chunk;
    if (this.rest.length) { x = new Float32Array(this.rest.length + chunk.length); x.set(this.rest); x.set(chunk, this.rest.length); }
    let i = 0;
    for (; i + this.block <= x.length; i += this.block) this.step(x.subarray(i, i + this.block));
    this.rest = x.slice(i);
  }
  step(b) {
    let mean = 0; for (const v of b) mean += v; mean /= b.length;
    let e = 0; for (const v of b) e += (v - mean) ** 2;
    const rms = Math.sqrt(e / b.length);
    if (this.noise === null) {           // first second: measure the room
      this.cal.push(rms);
      if (this.cal.length >= Math.round(1 / this.blockSec)) {
        const s = [...this.cal].sort((p, q) => p - q);
        this.noise = s[Math.floor(s.length * 0.25)];
      }
      return;
    }
    const thr = Math.max(this.noise * 2.5, this.minRms);
    if (++this.tick % 3 === 0 && this.onLevel) this.onLevel(rms, thr);
    const copy = b.slice(0);
    if (rms >= thr) {
      if (!this.speaking) { this.buf = this.pre.slice(); this.speaking = true; }
      this.buf.push(copy); this.silent = 0;
    } else if (this.speaking) {
      this.buf.push(copy); this.silent += this.blockSec;
    } else {
      this.noise = 0.97 * this.noise + 0.03 * rms;
      this.pre.push(copy); if (this.pre.length > 10) this.pre.shift();
    }
    const dur = this.buf.length * this.blockSec;
    if (this.speaking && (this.silent >= this.pause || dur >= this.maxSec)) {
      if (dur - this.silent >= 0.4) this.emit();
      this.buf = []; this.pre = []; this.silent = 0; this.speaking = false;
    }
  }
  flush() { if (this.speaking && this.buf.length * this.blockSec - this.silent >= 0.4) this.emit(); this.buf = []; this.speaking = false; }
  emit() {
    const n = this.buf.reduce((s, a) => s + a.length, 0), all = new Float32Array(n);
    let o = 0; for (const a of this.buf) { all.set(a, o); o += a.length; }
    this.onSentence(to16k(all, this.rate));
  }
}

export class Mic {
  async start(onChunk) {
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    await this.ctx.resume();
    await this.ctx.audioWorklet.addModule(new URL('./capture-worklet.js', import.meta.url));
    const src = this.ctx.createMediaStreamSource(this.stream);
    this.node = new AudioWorkletNode(this.ctx, 'capture');
    this.node.port.onmessage = e => onChunk(e.data);
    const mute = this.ctx.createGain(); mute.gain.value = 0;   // keeps the graph running, plays nothing
    src.connect(this.node); this.node.connect(mute); mute.connect(this.ctx.destination);
    const track = this.stream.getAudioTracks()[0];
    return { rate: this.ctx.sampleRate, label: track?.label || 'mic' };
  }
  stop() {
    this.stream?.getTracks().forEach(t => t.stop());
    this.ctx?.close();
  }
}

// Any audio/video file -> 16 kHz mono
export async function decodeFile(blobOrBuf) {
  const buf = blobOrBuf instanceof ArrayBuffer ? blobOrBuf : await blobOrBuf.arrayBuffer();
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const ab = await ctx.decodeAudioData(buf);
  ctx.close();
  const ch = ab.getChannelData(0);
  return to16k(ch, ab.sampleRate);
}
