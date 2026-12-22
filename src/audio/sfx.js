// 音效模組（純 WebAudio 程式即時合成 28 種原創音效與 9 種材質差異，不載入外部音檔）

const MAX_ACTIVE_VOICES = 6;

// 9 種材質的聲學特徵（基頻、濾波頻率、噪音比例、清脆度、殘響長度）
const MAT_PROFILE = {
  stone: { freq: 190, filter: 900, q: 2.2, noise: 0.45, decay: 0.11, chime: 0 },
  wood:  { freq: 270, filter: 720, q: 4.5, noise: 0.25, decay: 0.13, chime: 0 },
  dirt:  { freq: 120, filter: 480, q: 1.4, noise: 0.65, decay: 0.12, chime: 0 },
  sand:  { freq: 420, filter: 3200, q: 1.2, noise: 0.92, decay: 0.14, chime: 0 },
  leaf:  { freq: 520, filter: 2600, q: 1.0, noise: 0.85, decay: 0.11, chime: 0 },
  glass: { freq: 1450, filter: 4800, q: 6.0, noise: 0.35, decay: 0.22, chime: 2180 },
  snow:  { freq: 340, filter: 2100, q: 1.5, noise: 0.88, decay: 0.15, chime: 0 },
  metal: { freq: 760, filter: 3600, q: 8.0, noise: 0.18, decay: 0.28, chime: 1520 },
  ore:   { freq: 230, filter: 1400, q: 3.0, noise: 0.4,  decay: 0.18, chime: 1760 },
};

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export class Sfx {
  constructor(audioContext) {
    this.ctx = audioContext;
    this.gain = this.ctx.createGain();
    this.gain.gain.value = 0.7;
    this.gain.connect(this.ctx.destination);
    this._noiseBuf = null;
    this._voices = []; // 目前正在發聲的群組，最多 6 個
  }

  setVolume(v) {
    const val = clamp(Number(v) || 0, 0, 1);
    const now = this.ctx.currentTime;
    this.gain.gain.cancelScheduledValues(now);
    this.gain.gain.setValueAtTime(this.gain.gain.value, now);
    this.gain.gain.linearRampToValueAtTime(val, now + 0.04);
  }

  play(name, opts = {}) {
    const handler = this._handlers[name];
    if (!handler) return; // 不認識的名稱安靜略過、不報錯
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const pitch = clamp(Number(opts.pitch) || 1, 0.8, 1.2);
    const mat = MAT_PROFILE[opts.mat] ? opts.mat : 'stone';

    // 同時最多 6 個聲音，超過就停止並移除最舊的
    while (this._voices.length >= MAX_ACTIVE_VOICES) {
      const oldest = this._voices.shift();
      this._stopVoice(oldest);
    }

    const voice = { nodes: [], timer: null };
    this._voices.push(voice);
    const durSec = handler.call(this, voice, { pitch, mat });
    const lifeMs = Math.min(2100, Math.max(120, (durSec || 0.4) * 1000 + 80));
    voice.timer = setTimeout(() => this._removeVoice(voice), lifeMs);
  }

  _removeVoice(voice) {
    const idx = this._voices.indexOf(voice);
    if (idx !== -1) this._voices.splice(idx, 1);
    this._stopVoice(voice);
  }

  _stopVoice(voice) {
    if (!voice) return;
    if (voice.timer) {
      clearTimeout(voice.timer);
      voice.timer = null;
    }
    for (const n of voice.nodes) {
      try { if (n.stop) n.stop(); } catch (_) {}
      try { n.disconnect(); } catch (_) {}
    }
    voice.nodes.length = 0;
  }

  _getNoiseBuffer() {
    if (this._noiseBuf) return this._noiseBuf;
    const len = Math.floor(this.ctx.sampleRate * 1.5);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    this._noiseBuf = buf;
    return buf;
  }

  _tone(voice, { wave = 'sine', f0, f1 = f0, start = 0, dur = 0.15, vol = 0.3, filterHz = 0, q = 1 }) {
    const t0 = this.ctx.currentTime + start;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(Math.max(20, f0), t0);
    if (f1 !== f0) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    }

    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.015, dur * 0.2));
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    if (filterHz > 0) {
      const flt = this.ctx.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(filterHz, t0);
      flt.Q.setValueAtTime(q, t0);
      osc.connect(flt);
      flt.connect(env);
      voice.nodes.push(flt);
    } else {
      osc.connect(env);
    }
    env.connect(this.gain);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
    voice.nodes.push(osc, env);
  }

  _noise(voice, { start = 0, dur = 0.12, vol = 0.25, filterType = 'bandpass', freq = 1200, q = 1.2 }) {
    const t0 = this.ctx.currentTime + start;
    const src = this.ctx.createBufferSource();
    src.buffer = this._getNoiseBuffer();
    const flt = this.ctx.createBiquadFilter();
    flt.type = filterType;
    flt.frequency.setValueAtTime(freq, t0);
    flt.Q.setValueAtTime(q, t0);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.01, dur * 0.15));
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    src.connect(flt);
    flt.connect(env);
    env.connect(this.gain);
    src.start(t0);
    src.stop(t0 + dur + 0.02);
    voice.nodes.push(src, flt, env);
  }

  _matSound(voice, mat, pitch, scale = 1.0, extraDecay = 1.0) {
    const m = MAT_PROFILE[mat] || MAT_PROFILE.stone;
    const d = Math.min(0.9, m.decay * extraDecay);
    const bodyVol = (1 - m.noise * 0.65) * 0.35 * scale;
    const noiseVol = m.noise * 0.36 * scale;

    if (bodyVol > 0.04) {
      this._tone(voice, {
        wave: mat === 'glass' || mat === 'metal' ? 'sine' : 'triangle',
        f0: m.freq * pitch,
        f1: m.freq * pitch * (mat === 'glass' ? 0.98 : 0.65),
        dur: d,
        vol: bodyVol,
      });
    }
    if (noiseVol > 0.04) {
      this._noise(voice, {
        dur: d * 0.95,
        vol: noiseVol,
        filterType: mat === 'sand' || mat === 'leaf' || mat === 'snow' ? 'highpass' : 'bandpass',
        freq: m.filter * pitch,
        q: m.q,
      });
    }
    if (m.chime > 0) {
      this._tone(voice, {
        wave: 'sine',
        f0: m.chime * pitch,
        f1: m.chime * pitch * 1.02,
        start: 0.01,
        dur: d * 1.25,
        vol: 0.18 * scale,
      });
    }
    return d * 1.3;
  }

  _handlers = {
    // ---------- 材質相關（4 種） ----------
    dig(v, { pitch, mat }) {
      return this._matSound(v, mat, pitch, 0.85, 0.85);
    },
    break(v, { pitch, mat }) {
      const d1 = this._matSound(v, mat, pitch * 0.95, 1.1, 1.2);
      this._matSound(v, mat, pitch * 1.18, 0.75, 0.8);
      return d1 + 0.06;
    },
    place(v, { pitch, mat }) {
      return this._matSound(v, mat, pitch * 1.12, 0.9, 0.75);
    },
    step(v, { pitch, mat }) {
      return this._matSound(v, mat, pitch * 0.9, 0.48, 0.65);
    },

    // ---------- 戰鬥與動作（10 種） ----------
    hurt(v, { pitch }) {
      this._tone(v, { wave: 'sawtooth', f0: 260 * pitch, f1: 95 * pitch, dur: 0.22, vol: 0.3, filterHz: 900 });
      this._noise(v, { dur: 0.14, vol: 0.22, freq: 550 });
      return 0.25;
    },
    hit(v, { pitch }) {
      this._tone(v, { wave: 'triangle', f0: 320 * pitch, f1: 110 * pitch, dur: 0.13, vol: 0.35 });
      this._noise(v, { dur: 0.08, vol: 0.28, freq: 1400 });
      return 0.15;
    },
    bigHit(v, { pitch }) {
      this._tone(v, { wave: 'sawtooth', f0: 190 * pitch, f1: 52 * pitch, dur: 0.34, vol: 0.38, filterHz: 1100 });
      this._noise(v, { dur: 0.24, vol: 0.34, filterType: 'lowpass', freq: 950 });
      return 0.36;
    },
    swing(v, { pitch }) {
      this._noise(v, { dur: 0.15, vol: 0.24, filterType: 'bandpass', freq: 950 * pitch, q: 1.8 });
      this._tone(v, { wave: 'sine', f0: 260 * pitch, f1: 150 * pitch, dur: 0.12, vol: 0.12 });
      return 0.16;
    },
    roll(v, { pitch }) {
      this._noise(v, { dur: 0.22, vol: 0.25, filterType: 'lowpass', freq: 650 * pitch });
      this._tone(v, { wave: 'sine', f0: 150 * pitch, f1: 220 * pitch, dur: 0.18, vol: 0.16 });
      return 0.24;
    },
    ult(v, { pitch }) {
      this._tone(v, { wave: 'triangle', f0: 330 * pitch, f1: 660 * pitch, dur: 0.32, vol: 0.32 });
      this._tone(v, { wave: 'sawtooth', f0: 495 * pitch, f1: 990 * pitch, start: 0.12, dur: 0.42, vol: 0.24, filterHz: 2400 });
      return 0.56;
    },
    roar(v, { pitch }) {
      this._tone(v, { wave: 'sawtooth', f0: 115 * pitch, f1: 58 * pitch, dur: 1.35, vol: 0.36, filterHz: 620, q: 2.5 });
      this._noise(v, { start: 0.05, dur: 1.15, vol: 0.28, filterType: 'lowpass', freq: 520 });
      return 1.45;
    },
    shield(v, { pitch }) {
      this._tone(v, { wave: 'sine', f0: 520 * pitch, f1: 780 * pitch, dur: 0.28, vol: 0.26 });
      this._tone(v, { wave: 'triangle', f0: 1040 * pitch, f1: 1560 * pitch, start: 0.06, dur: 0.32, vol: 0.18 });
      return 0.4;
    },
    thrust(v, { pitch }) {
      this._noise(v, { dur: 0.1, vol: 0.3, filterType: 'highpass', freq: 1800 * pitch });
      this._tone(v, { wave: 'triangle', f0: 520 * pitch, f1: 240 * pitch, dur: 0.1, vol: 0.24 });
      return 0.12;
    },
    whirl(v, { pitch }) {
      this._noise(v, { dur: 0.42, vol: 0.28, filterType: 'bandpass', freq: 1350 * pitch, q: 2.0 });
      this._tone(v, { wave: 'sine', f0: 320 * pitch, f1: 680 * pitch, dur: 0.38, vol: 0.22 });
      return 0.45;
    },

    // ---------- 物品、生活與環境（7 種） ----------
    pickup(v, { pitch }) {
      this._tone(v, { wave: 'sine', f0: 660 * pitch, f1: 990 * pitch, dur: 0.12, vol: 0.24 });
      return 0.14;
    },
    eat(v, { pitch }) {
      for (let i = 0; i < 3; i++) {
        this._noise(v, { start: i * 0.09, dur: 0.06, vol: 0.24, freq: (900 + i * 160) * pitch, q: 2.2 });
      }
      return 0.32;
    },
    craft(v, { pitch }) {
      this._tone(v, { wave: 'triangle', f0: 440 * pitch, dur: 0.12, vol: 0.24 });
      this._tone(v, { wave: 'sine', f0: 660 * pitch, start: 0.1, dur: 0.16, vol: 0.26 });
      this._tone(v, { wave: 'sine', f0: 880 * pitch, start: 0.2, dur: 0.25, vol: 0.28 });
      return 0.48;
    },
    coin(v, { pitch }) {
      this._tone(v, { wave: 'sine', f0: 1180 * pitch, dur: 0.09, vol: 0.22 });
      this._tone(v, { wave: 'sine', f0: 1580 * pitch, start: 0.07, dur: 0.24, vol: 0.24 });
      return 0.33;
    },
    camp(v, { pitch }) {
      this._tone(v, { wave: 'sine', f0: 392 * pitch, dur: 0.28, vol: 0.2 });
      this._tone(v, { wave: 'sine', f0: 494 * pitch, start: 0.18, dur: 0.3, vol: 0.2 });
      this._tone(v, { wave: 'sine', f0: 587 * pitch, start: 0.36, dur: 0.45, vol: 0.22 });
      return 0.85;
    },
    splash(v, { pitch }) {
      this._noise(v, { dur: 0.38, vol: 0.34, filterType: 'lowpass', freq: 1450 * pitch });
      this._tone(v, { wave: 'sine', f0: 280 * pitch, f1: 130 * pitch, dur: 0.24, vol: 0.18 });
      return 0.4;
    },
    door(v, { pitch }) {
      this._tone(v, { wave: 'triangle', f0: 110 * pitch, f1: 165 * pitch, dur: 0.55, vol: 0.28 });
      this._noise(v, { dur: 0.48, vol: 0.22, filterType: 'lowpass', freq: 480 });
      return 0.6;
    },

    // ---------- 介面、答題與成長（7 種） ----------
    click(v, { pitch }) {
      this._tone(v, { wave: 'sine', f0: 780 * pitch, f1: 520 * pitch, dur: 0.05, vol: 0.2 });
      return 0.07;
    },
    correct(v, { pitch }) {
      this._tone(v, { wave: 'sine', f0: 523 * pitch, dur: 0.14, vol: 0.24 });
      this._tone(v, { wave: 'sine', f0: 659 * pitch, start: 0.1, dur: 0.14, vol: 0.24 });
      this._tone(v, { wave: 'sine', f0: 784 * pitch, start: 0.2, dur: 0.3, vol: 0.26 });
      return 0.52;
    },
    wrong(v, { pitch }) {
      this._tone(v, { wave: 'sawtooth', f0: 240 * pitch, f1: 210 * pitch, dur: 0.18, vol: 0.2, filterHz: 800 });
      this._tone(v, { wave: 'sawtooth', f0: 185 * pitch, f1: 150 * pitch, start: 0.16, dur: 0.28, vol: 0.2, filterHz: 700 });
      return 0.46;
    },
    levelup(v, { pitch }) {
      const notes = [523, 659, 784, 1046];
      notes.forEach((f, i) => {
        this._tone(v, { wave: 'triangle', f0: f * pitch, start: i * 0.11, dur: i === 3 ? 0.65 : 0.18, vol: 0.24 });
      });
      return 1.05;
    },
    learn(v, { pitch }) {
      this._tone(v, { wave: 'sine', f0: 587 * pitch, dur: 0.16, vol: 0.22 });
      this._tone(v, { wave: 'sine', f0: 880 * pitch, start: 0.12, dur: 0.35, vol: 0.24 });
      return 0.5;
    },
    enhance(v, { pitch }) {
      this._tone(v, { wave: 'triangle', f0: 740 * pitch, dur: 0.12, vol: 0.24 });
      this._tone(v, { wave: 'sine', f0: 1110 * pitch, start: 0.08, dur: 0.34, vol: 0.26 });
      return 0.45;
    },
    deathbag(v, { pitch }) {
      this._tone(v, { wave: 'sine', f0: 440 * pitch, dur: 0.14, vol: 0.22 });
      this._tone(v, { wave: 'sine', f0: 554 * pitch, start: 0.1, dur: 0.14, vol: 0.22 });
      this._tone(v, { wave: 'sine', f0: 659 * pitch, start: 0.2, dur: 0.32, vol: 0.25 });
      return 0.55;
    },
    // ---------- 天氣與遺跡音效（A27） ----------
    thunder(v, { pitch }) {
      // 遠方雷聲：低頻轟鳴與雙段滾雷噪音
      this._noise(v, { dur: 1.35, vol: 0.32, filterHz: 320 * pitch, type: 'lowpass', q: 0.9 });
      this._noise(v, { start: 0.22, dur: 1.05, vol: 0.24, filterHz: 220 * pitch, type: 'lowpass', q: 1.1 });
      this._tone(v, { wave: 'triangle', f0: 78 * pitch, f1: 36 * pitch, dur: 1.2, vol: 0.28 });
      return 1.45;
    },
    gate(v, { pitch }) {
      // 機關石門打開：沉重石塊摩擦聲＋共振門鎖開啟音
      this._noise(v, { dur: 0.85, vol: 0.26, filterHz: 480 * pitch, type: 'bandpass', q: 1.6 });
      this._tone(v, { wave: 'sawtooth', f0: 110 * pitch, f1: 72 * pitch, dur: 0.78, vol: 0.2, filterHz: 420 });
      this._tone(v, { wave: 'sine', f0: 440 * pitch, start: 0.52, dur: 0.35, vol: 0.2 });
      this._tone(v, { wave: 'sine', f0: 660 * pitch, start: 0.65, dur: 0.42, vol: 0.22 });
      return 1.1;
    },
  };
}
