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
  }

  get volume() {
    return this._volume;
  }

  set volume(v) {
    this._volume = Math.max(0, Math.min(1, Number(v) || 0));
    if (this.sfx) this.sfx.setVolume(this._volume);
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
}
