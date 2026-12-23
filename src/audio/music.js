// 背景音樂模組（純 WebAudio 程式即時合成原創旋律，不載入任何音檔與外部資源）

// MIDI 音高轉頻率（Hz）
function midiToFreq(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// 各情境音樂風格設定（9 種固定情境，全部原創和弦進行與音階）
const SCENES = {
  title: {
    label: '標題畫面',
    tempo: 96,
    scale: [60, 62, 64, 67, 69, 72, 74, 76], // C 大調五聲音階延伸（溫暖冒險感）
    chords: [[48, 55, 60], [45, 52, 57], [41, 48, 53], [43, 50, 55]],
    wave: 'triangle',
    bassWave: 'sine',
    gain: 0.75,
    density: 0.78,
    stepBeats: 0.5,
    release: 0.75,
    echo: 0.18,
  },
  day: {
    label: '草原白天',
    tempo: 112,
    scale: [62, 64, 66, 69, 71, 74, 76, 78], // D 大調五聲音階（輕快明亮）
    chords: [[50, 57, 62], [47, 54, 59], [43, 50, 55], [45, 52, 57]],
    wave: 'triangle',
    bassWave: 'sine',
    gain: 0.7,
    density: 0.72,
    stepBeats: 0.5,
    release: 0.55,
    echo: 0.12,
  },
  night: {
    label: '夜晚',
    tempo: 68,
    scale: [57, 60, 62, 64, 67, 69, 72], // A 小調五聲（安靜緩慢）
    chords: [[45, 52, 57], [41, 48, 53], [48, 55, 60], [43, 50, 55]],
    wave: 'sine',
    bassWave: 'sine',
    gain: 0.45,
    density: 0.48,
    stepBeats: 1.0,
    release: 1.3,
    echo: 0.25,
  },
  snow: {
    label: '雪原冰峰',
    tempo: 88,
    scale: [72, 74, 76, 79, 81, 84, 86], // 高音區清亮鈴聲感
    chords: [[53, 60, 65], [55, 62, 67], [52, 59, 64], [48, 55, 60]],
    wave: 'sine',
    bassWave: 'triangle',
    gain: 0.62,
    density: 0.6,
    stepBeats: 0.5,
    release: 1.1,
    echo: 0.3,
    bell: true,
  },
  lava: {
    label: '熔岩荒地',
    tempo: 104,
    scale: [48, 49, 52, 55, 56, 60, 61], // 低沉具張力的弗里吉亞音階
    chords: [[36, 43, 48], [37, 44, 49], [34, 41, 46], [36, 43, 48]],
    wave: 'sawtooth',
    bassWave: 'triangle',
    gain: 0.55,
    density: 0.75,
    stepBeats: 0.5,
    release: 0.4,
    cutoff: 900,
    echo: 0.1,
  },
  cave: {
    label: '幽暗洞窟',
    tempo: 72,
    scale: [52, 55, 57, 59, 62, 64, 67], // 空曠神祕水滴感
    chords: [[40, 47, 52], [38, 45, 50], [43, 50, 55], [40, 47, 52]],
    wave: 'sine',
    bassWave: 'sine',
    gain: 0.55,
    density: 0.45,
    stepBeats: 0.75,
    release: 1.4,
    echo: 0.38,
  },
  boss: {
    label: '大型魔物戰',
    tempo: 136,
    scale: [57, 59, 60, 62, 64, 65, 67, 69], // A 自然小調（緊張快速）
    chords: [[45, 52, 57], [41, 48, 53], [43, 50, 55], [40, 47, 52]],
    wave: 'sawtooth',
    bassWave: 'sawtooth',
    gain: 0.65,
    density: 0.88,
    stepBeats: 0.5,
    release: 0.32,
    cutoff: 1600,
    pulse: true,
    echo: 0.08,
  },
  boss_rage: {
    label: '魔物憤怒',
    tempo: 160,
    scale: [57, 58, 61, 62, 64, 65, 68, 69], // 緊迫加速版
    chords: [[45, 52, 57], [46, 53, 58], [43, 50, 55], [40, 47, 52]],
    wave: 'square',
    bassWave: 'sawtooth',
    gain: 0.68,
    density: 0.94,
    stepBeats: 0.5,
    release: 0.24,
    cutoff: 2000,
    pulse: true,
    echo: 0.06,
  },
  village: {
    label: '村莊',
    tempo: 92,
    scale: [65, 67, 69, 72, 74, 77, 79], // F 大調五聲音階（悠閒溫馨）
    chords: [[53, 60, 65], [50, 57, 62], [46, 53, 58], [48, 55, 60]],
    wave: 'triangle',
    bassWave: 'sine',
    gain: 0.65,
    density: 0.65,
    stepBeats: 0.5,
    release: 0.7,
    echo: 0.15,
  },
  forest: {
    label: '茂密森林',
    tempo: 96,
    scale: [67, 69, 71, 74, 76, 79, 81], // G 大調五聲音階（清新林間木笛感）
    chords: [[55, 62, 67], [52, 59, 64], [48, 55, 60], [50, 57, 62]],
    wave: 'triangle',
    bassWave: 'sine',
    gain: 0.64,
    density: 0.68,
    stepBeats: 0.5,
    release: 0.75,
    echo: 0.2,
  },
  coast: {
    label: '蔚藍海岸',
    tempo: 102,
    scale: [60, 64, 66, 67, 71, 72, 76, 79], // C 利底亞音階（開闊海風浪花感）
    chords: [[48, 55, 60], [50, 57, 62], [45, 52, 57], [43, 50, 55]],
    wave: 'sine',
    bassWave: 'triangle',
    gain: 0.66,
    density: 0.7,
    stepBeats: 0.5,
    release: 0.9,
    echo: 0.24,
  },
  desert: {
    label: '黃沙大漠',
    tempo: 84,
    scale: [62, 63, 66, 67, 69, 70, 73, 74], // D 雙重和聲小調（異域沙丘感）
    chords: [[50, 57, 62], [51, 58, 63], [48, 55, 60], [50, 57, 62]],
    wave: 'triangle',
    bassWave: 'sawtooth',
    gain: 0.58,
    density: 0.62,
    stepBeats: 0.5,
    release: 0.65,
    cutoff: 1100,
    echo: 0.22,
  },
  swamp: {
    label: '沼澤濕地',
    tempo: 74,
    scale: [59, 62, 64, 66, 67, 71, 74], // E 小調迷霧水滴感
    chords: [[47, 54, 59], [48, 55, 60], [45, 52, 57], [47, 54, 59]],
    wave: 'sine',
    bassWave: 'sine',
    gain: 0.56,
    density: 0.52,
    stepBeats: 0.75,
    release: 1.2,
    echo: 0.34,
  },
};

const MAX_VOICES = 8;
const FADE_SEC = 1.4;

export class MusicPlayer {
  /** 檢查是否支援指定的情境音樂名稱 */
  static hasScene(name) {
    return Object.prototype.hasOwnProperty.call(SCENES, name);
  }

  constructor(audioContext) {
    this.ctx = audioContext;
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.5;

    this.duckGain = this.ctx.createGain();
    this.duckGain.gain.value = 1.0;

    // 簡易回音匯流排（洞窟、雪原等情境使用，不消耗多餘發聲數）
    this.echoInput = this.ctx.createGain();
    this.echoDelay = this.ctx.createDelay(1.0);
    this.echoDelay.delayTime.value = 0.28;
    this.echoFeedback = this.ctx.createGain();
    this.echoFeedback.gain.value = 0.28;

    this.duckGain.connect(this.masterGain);
    this.echoInput.connect(this.echoDelay);
    this.echoDelay.connect(this.echoFeedback);
    this.echoFeedback.connect(this.echoDelay);
    this.echoDelay.connect(this.duckGain);
    this.masterGain.connect(this.ctx.destination);

    this._volume = 0.5;
    this._ducked = false;
    this._started = false;
    this._paused = false;
    this._disposed = false;
    this._sceneName = 'title';
    this._activeScene = null; // { name, gain, step, nextTime, restSteps }
    this._timer = null;
    this._voices = new Set();
  }

  start() {
    if (this._disposed || this._started) return;
    this._started = true;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this._activateScene(this._sceneName, false);
    this._startLoop();
  }

  setScene(name) {
    if (this._disposed || !SCENES[name]) return; // 不認識的情境維持原音樂、不報錯
    if (this._sceneName === name && this._activeScene) return;
    this._sceneName = name;
    if (!this._started) return;
    this._activateScene(name, true);
  }

  duck(on) {
    if (this._disposed) return;
    this._ducked = Boolean(on);
    const now = this.ctx.currentTime;
    const target = this._ducked ? 0.15 : 1.0;
    this.duckGain.gain.cancelScheduledValues(now);
    this.duckGain.gain.setValueAtTime(this.duckGain.gain.value, now);
    this.duckGain.gain.linearRampToValueAtTime(target, now + 0.25);
  }

  setVolume(v) {
    if (this._disposed) return;
    this._volume = Math.max(0, Math.min(1, Number(v) || 0));
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(this._volume, now + 0.08);
  }

  pause() {
    if (this._disposed || this._paused) return;
    this._paused = true;
    if (this._timer) {
      clearInterval(this._timer);
      this._timer = null;
    }
    const now = this.ctx.currentTime;
    if (this._activeScene) {
      this._activeScene.gain.gain.cancelScheduledValues(now);
      this._activeScene.gain.gain.setValueAtTime(this._activeScene.gain.gain.value, now);
      this._activeScene.gain.gain.linearRampToValueAtTime(0.0001, now + 0.2);
    }
  }

  resume() {
    if (this._disposed || !this._paused) return;
    this._paused = false;
    if (!this._started) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    const now = this.ctx.currentTime;
    if (this._activeScene) {
      const cfg = SCENES[this._activeScene.name];
      this._activeScene.nextTime = now + 0.05;
      this._activeScene.gain.gain.cancelScheduledValues(now);
      this._activeScene.gain.gain.setValueAtTime(0.0001, now);
      this._activeScene.gain.gain.linearRampToValueAtTime(cfg.gain, now + 0.4);
    }
    this._startLoop();
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    if (this._timer) {
      clearInterval(this._timer);
      this._timer = null;
    }
    for (const v of this._voices) {
      try { v.stop(); } catch (_) {}
      try { v.disconnect(); } catch (_) {}
    }
    this._voices.clear();
    try { this.echoInput.disconnect(); } catch (_) {}
    try { this.echoDelay.disconnect(); } catch (_) {}
    try { this.echoFeedback.disconnect(); } catch (_) {}
    try { this.duckGain.disconnect(); } catch (_) {}
    try { this.masterGain.disconnect(); } catch (_) {}
  }

  // ---------- 內部排程與合成 ----------

  _activateScene(name, crossfade) {
    const now = this.ctx.currentTime;
    const cfg = SCENES[name];

    // 淡出舊情境
    if (this._activeScene) {
      const oldGain = this._activeScene.gain;
      oldGain.gain.cancelScheduledValues(now);
      oldGain.gain.setValueAtTime(oldGain.gain.value, now);
      oldGain.gain.linearRampToValueAtTime(0.0001, now + FADE_SEC);
      setTimeout(() => {
        try { oldGain.disconnect(); } catch (_) {}
      }, (FADE_SEC + 0.2) * 1000);
    }

    const newGain = this.ctx.createGain();
    newGain.gain.setValueAtTime(crossfade ? 0.0001 : cfg.gain * 0.2, now);
    newGain.gain.linearRampToValueAtTime(cfg.gain, now + (crossfade ? FADE_SEC : 0.6));
    newGain.connect(this.duckGain);

    this._activeScene = {
      name,
      gain: newGain,
      step: 0,
      nextTime: now + 0.06,
      restSteps: 0,
      motifOffset: Math.floor(Math.random() * cfg.scale.length),
    };
  }

  _startLoop() {
    if (this._timer || this._paused || this._disposed) return;
    this._timer = setInterval(() => this._tick(), 80);
  }

  _tick() {
    if (this._paused || this._disposed || !this._activeScene) return;
    const sc = this._activeScene;
    const cfg = SCENES[sc.name];
    const stepSec = (60 / cfg.tempo) * cfg.stepBeats;
    const horizon = this.ctx.currentTime + 0.22;

    while (sc.nextTime < horizon) {
      this._scheduleStep(sc, cfg, sc.nextTime, stepSec);
      sc.nextTime += stepSec;
      sc.step++;
    }
  }

  _scheduleStep(sc, cfg, time, stepSec) {
    // 每隔 32～48 步偶爾留白幾拍，聽久不膩（戰鬥情境除外）
    if (!cfg.pulse && sc.step > 0 && sc.step % 32 === 0 && Math.random() < 0.45) {
      sc.restSteps = 4;
      sc.motifOffset = (sc.motifOffset + pick([1, 2, -1])) % cfg.scale.length;
    }
    if (sc.restSteps > 0) {
      sc.restSteps--;
      return;
    }

    const barStep = sc.step % 8;
    const chord = cfg.chords[Math.floor(sc.step / 8) % cfg.chords.length];

    // 每小節第一拍（或戰鬥節奏半小節）彈低音根音
    if (barStep === 0 || (cfg.pulse && barStep % 2 === 0)) {
      const bassNote = barStep === 0 ? chord[0] : chord[1];
      this._playTone(sc.gain, cfg, {
        freq: midiToFreq(bassNote),
        time,
        dur: cfg.pulse ? stepSec * 0.9 : stepSec * 3.2,
        wave: cfg.bassWave,
        amp: cfg.pulse ? 0.22 : 0.18,
        cutoff: cfg.cutoff || 1200,
      });
    }

    // 第 4 拍偶爾加入和弦內音點綴
    if (barStep === 4 && Math.random() < 0.75) {
      this._playTone(sc.gain, cfg, {
        freq: midiToFreq(chord[2]),
        time,
        dur: stepSec * 2.4,
        wave: 'sine',
        amp: 0.1,
        cutoff: 1800,
      });
    }

    // 主旋律（依情境密度決定是否發聲）
    if (Math.random() < cfg.density) {
      const idx = Math.abs(sc.motifOffset + sc.step + pick([0, 1, 2, -1])) % cfg.scale.length;
      const note = cfg.scale[idx];
      this._playTone(sc.gain, cfg, {
        freq: midiToFreq(note),
        time,
        dur: cfg.release,
        wave: cfg.wave,
        amp: cfg.bell ? 0.14 : 0.16,
        cutoff: cfg.cutoff || 2600,
        echo: cfg.echo || 0,
      });
      // 雪原鈴聲泛音
      if (cfg.bell && Math.random() < 0.5) {
        this._playTone(sc.gain, cfg, {
          freq: midiToFreq(note + 12),
          time: time + 0.015,
          dur: cfg.release * 0.7,
          wave: 'sine',
          amp: 0.06,
          cutoff: 4000,
          echo: cfg.echo || 0,
        });
      }
    }
  }

  _playTone(targetGain, cfg, { freq, time, dur, wave, amp, cutoff, echo = 0 }) {
    if (this._voices.size >= MAX_VOICES) return;

    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    let lastNode = osc;

    osc.type = wave;
    osc.frequency.setValueAtTime(freq, time);

    if (wave === 'sawtooth' || wave === 'square') {
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(cutoff, time);
      osc.connect(filter);
      lastNode = filter;
    }

    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(amp, time + 0.025);
    env.gain.exponentialRampToValueAtTime(0.0001, time + Math.max(0.08, dur));

    lastNode.connect(env);
    env.connect(targetGain);

    if (echo > 0) {
      const send = this.ctx.createGain();
      send.gain.value = echo;
      env.connect(send);
      send.connect(this.echoInput);
    }

    this._voices.add(osc);
    osc.onended = () => {
      this._voices.delete(osc);
      try { osc.disconnect(); } catch (_) {}
      try { env.disconnect(); } catch (_) {}
    };

    osc.start(time);
    osc.stop(time + Math.max(0.1, dur) + 0.04);
  }
}
