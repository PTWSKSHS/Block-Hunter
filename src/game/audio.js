// 音效：全部用 WebAudio 即時合成，不需要音檔
export class Audio {
  constructor() {
    this.ctx = null;
    this.volume = 0.5;
  }
  ensure() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }
  tone({ freq = 440, type = 'square', dur = 0.1, vol = 0.2, slide = 0, delay = 0 }) {
    const c = this.ensure(); if (!c || this.volume <= 0) return;
    const t = c.currentTime + delay;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(vol * this.volume, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t); o.stop(t + dur + 0.02);
  }
  noise({ dur = 0.1, vol = 0.2, freq = 1200, q = 1, delay = 0 }) {
    const c = this.ensure(); if (!c || this.volume <= 0) return;
    const t = c.currentTime + delay;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource(); src.buffer = buf;
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    const g = c.createGain(); g.gain.value = vol * this.volume;
    src.connect(f).connect(g).connect(c.destination);
    src.start(t);
  }
  matFreq(def) {
    if (!def) return 900;
    if (def.tool === 'shovel') return 500;
    if (def.tool === 'axe') return 700;
    if (def.tool === 'pickaxe') return 1800;
    return 1100;
  }
  dig(def) { this.noise({ dur: 0.06, vol: 0.15, freq: this.matFreq(def), q: 2 }); }
  breakBlock(def) { this.noise({ dur: 0.18, vol: 0.3, freq: this.matFreq(def) * 0.8, q: 1.2 }); }
  place() { this.noise({ dur: 0.08, vol: 0.25, freq: 600, q: 3 }); }
  hurt() { this.tone({ freq: 300, type: 'sawtooth', dur: 0.2, vol: 0.2, slide: -150 }); }
  hit() { this.noise({ dur: 0.08, vol: 0.35, freq: 400, q: 0.8 }); this.tone({ freq: 160, type: 'square', dur: 0.08, vol: 0.15, slide: -60 }); }
  bigHit() { this.noise({ dur: 0.25, vol: 0.5, freq: 250, q: 0.6 }); this.tone({ freq: 90, type: 'sawtooth', dur: 0.3, vol: 0.3, slide: -40 }); }
  pickup() { this.tone({ freq: 880, type: 'triangle', dur: 0.08, vol: 0.15, slide: 300 }); }
  eat() { this.noise({ dur: 0.1, vol: 0.2, freq: 900, q: 4 }); this.noise({ dur: 0.1, vol: 0.2, freq: 800, q: 4, delay: 0.15 }); }
  correct() { [523, 659, 784, 1047].forEach((f, i) => this.tone({ freq: f, type: 'triangle', dur: 0.15, vol: 0.2, delay: i * 0.08 })); }
  wrong() { this.tone({ freq: 220, type: 'square', dur: 0.25, vol: 0.15 }); this.tone({ freq: 165, type: 'square', dur: 0.35, vol: 0.15, delay: 0.2 }); }
  click() { this.tone({ freq: 1200, type: 'square', dur: 0.03, vol: 0.08 }); }
  swing() { this.noise({ dur: 0.12, vol: 0.12, freq: 1800, q: 0.7 }); }
  roll() { this.noise({ dur: 0.2, vol: 0.15, freq: 300, q: 0.5 }); }
  ult() { [262, 330, 392, 523, 659].forEach((f, i) => this.tone({ freq: f, type: 'sawtooth', dur: 0.2, vol: 0.12, delay: i * 0.05 })); }
  roar() { this.tone({ freq: 120, type: 'sawtooth', dur: 0.8, vol: 0.25, slide: -60 }); this.noise({ dur: 0.8, vol: 0.2, freq: 200, q: 0.5 }); }
  craft() { this.tone({ freq: 660, type: 'triangle', dur: 0.08, vol: 0.15 }); this.tone({ freq: 990, type: 'triangle', dur: 0.1, vol: 0.15, delay: 0.07 }); }
}
