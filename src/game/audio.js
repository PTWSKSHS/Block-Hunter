// 音效接入層：保留原有對外介面，內部改由 src/audio/sfx.js 的 Sfx 合成 28 種原創音效
import { Sfx } from '../audio/sfx.js';

// 依方塊定義判斷材質分類（對應 Sfx 的 9 種材質）
function blockMat(def) {
  if (!def) return 'stone';
  const k = def.key || '';
  if (k.includes('snow')) return 'snow';
  if (k === 'glass' || k === 'ice') return 'glass';
  if (k.includes('leaves')) return 'leaf';
  if (k === 'sand' || k === 'ash' || k === 'gravel') return 'sand';
  if (k === 'dirt' || k === 'grass') return 'dirt';
  if (k.endsWith('_ore')) return 'ore';
  if (k === 'forge') return 'metal';
  if (def.tool === 'axe') return 'wood';
  if (def.tool === 'shovel') return 'dirt';
  return 'stone';
}

export class Audio {
  constructor() {
    this.ctx = null;
    this._volume = 0.5;
    this.sfx = null;
    this._rainNode = null;
    this._rainGain = null;
    this._rainLevel = 0;
  }

  get volume() {
    return this._volume;
  }

  set volume(v) {
    this._volume = Math.max(0, Math.min(1, Number(v) || 0));
    if (this.sfx) this.sfx.setVolume(this._volume);
    if (this._rainLevel > 0) this.rain(this._rainLevel);
  }

  ensure() {
    if (!this.ctx) {
      try {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.sfx) {
      this.sfx = new Sfx(this.ctx);
      this.sfx.setVolume(this._volume);
    }
    return this.ctx;
  }

  play(name, opts = {}) {
    if (!this.ensure() || !this.sfx || this._volume <= 0) return;
    this.sfx.play(name, opts);
  }

  // ---------- 遊戲既有的 16 個音效方法 ----------
  dig(def) { this.play('dig', { mat: blockMat(def), pitch: 0.94 + Math.random() * 0.12 }); }
  breakBlock(def) { this.play('break', { mat: blockMat(def), pitch: 0.95 + Math.random() * 0.1 }); }
  place(def) { this.play('place', { mat: blockMat(def), pitch: 0.95 + Math.random() * 0.1 }); }
  hurt() { this.play('hurt'); }
  hit() { this.play('hit', { pitch: 0.92 + Math.random() * 0.16 }); }
  bigHit() { this.play('bigHit'); }
  pickup() { this.play('pickup', { pitch: 0.95 + Math.random() * 0.12 }); }
  eat() { this.play('eat'); }
  correct() { this.play('correct'); }
  wrong() { this.play('wrong'); }
  click() { this.play('click'); }
  swing() { this.play('swing', { pitch: 0.92 + Math.random() * 0.16 }); }
  roll() { this.play('roll'); }
  ult() { this.play('ult'); }
  roar() { this.play('roar'); }
  craft() { this.play('craft'); }

  // ---------- A27：天氣與遺跡音效（遵守音量設定與答題降音） ----------
  _quizDuck() {
    const ov = typeof document !== 'undefined' && document.getElementById('quizOverlay');
    return ov && !ov.classList.contains('hide') ? 0.3 : 1;
  }

  thunder() {
    if (!this.ensure() || !this.sfx || this._volume <= 0) return;
    this.sfx.play('thunder', { pitch: 0.92 + Math.random() * 0.14 });
  }

  gate() {
    this.play('gate');
  }

  rain(level = 0) {
    const lv = Math.max(0, Math.min(1, Number(level) || 0));
    this._rainLevel = lv;
    if (lv <= 0 || this._volume <= 0) {
      if (this._rainGain && this.ctx) {
        const now = this.ctx.currentTime;
        this._rainGain.gain.cancelScheduledValues(now);
        this._rainGain.gain.setValueAtTime(this._rainGain.gain.value, now);
        this._rainGain.gain.linearRampToValueAtTime(0, now + 0.35);
      }
      if (this._rainNode) {
        const src = this._rainNode;
        this._rainNode = null;
        this._rainGain = null;
        setTimeout(() => { try { src.stop(); src.disconnect(); } catch (_) {} }, 400);
      }
      return;
    }
    if (!this.ensure() || !this.sfx) return;
    const ctx = this.ctx;
    if (!this._rainNode) {
      const src = ctx.createBufferSource();
      src.buffer = this.sfx._getNoiseBuffer();
      src.loop = true;
      const lp = ctx.createBiquadFilter();
      lp.type = 'bandpass';
      lp.frequency.value = 1600;
      lp.Q.value = 0.65;
      const g = ctx.createGain();
      g.gain.value = 0;
      src.connect(lp);
      lp.connect(g);
      g.connect(this.sfx.gain);
      src.start();
      this._rainNode = src;
      this._rainGain = g;
    }
    const target = lv * 0.22 * this._quizDuck();
    const now = ctx.currentTime;
    this._rainGain.gain.cancelScheduledValues(now);
    this._rainGain.gain.setValueAtTime(this._rainGain.gain.value, now);
    this._rainGain.gain.linearRampToValueAtTime(target, now + 0.35);
  }
}
