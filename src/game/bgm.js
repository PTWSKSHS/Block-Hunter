// 背景音樂控制：依情境（標題、白天、夜晚、雪原、熔岩、洞窟、魔物戰）切換
// 音樂本身由 src/audio/music.js（Antigravity 負責）程式即時合成，這裡只決定什麼時候放哪一首
import { MusicPlayer } from '../audio/music.js';
import { BIOME, BIOME_KEYS } from '../engine/worldgen.js';

export function setupBgm(game) {
  let player = null;
  let quizDepth = 0;

  const vol = () => {
    const s = game.settings;
    return s.musicVolume === undefined ? 0.4 : s.musicVolume;
  };

  // 瀏覽器規定要使用者先點一下或按鍵，才能開始播放聲音
  const ensure = () => {
    if (player) return player;
    const ctx = game.audio.ensure();
    if (!ctx) return null;
    try {
      player = new MusicPlayer(ctx);
      player.setVolume(vol());
      player.setScene(pickScene());
      player.start();
      if (document.hidden) player.pause();
    } catch (e) { console.warn('背景音樂無法啟動', e); player = null; }
    return player;
  };
  const kick = () => { if (vol() > 0) ensure(); };
  addEventListener('pointerdown', kick, true);
  addEventListener('keydown', kick, true);
  addEventListener('touchstart', kick, { capture: true, passive: true });

  // 依目前狀況決定情境
  function pickScene() {
    if (!game.running || !game.player || !game.world) return 'title';
    const p = game.player.pos;
    const b = game.boss;
    if (b && b.alive && b.state !== 'sleep' && b.pos.distanceTo(p) < 45) return b.enraged ? 'boss_rage' : 'boss';
    const x = Math.floor(p.x), z = Math.floor(p.z);
    const surface = game.world.isReady(x, z) ? game.world.surfaceY(x, z) : -1;
    if (surface > 0 && p.y < surface - 8) return 'cave';
    const biome = game.world.gen.biomeAt(x, z);
    if (biome === BIOME.SNOW) return 'snow';
    if (biome === BIOME.LAVA) return 'lava';
    const own = BIOME_KEYS[biome];                       // 新地形：有寫自己的曲子就用
    if (biome >= BIOME.FOREST && MusicPlayer.hasScene && MusicPlayer.hasScene(own)) return own;
    return game.isNight() ? 'night' : 'day';
  }
  game.bgmScene = pickScene;

  // 每秒檢查一次就夠了，不必每格畫面都算
  setInterval(() => { if (player && vol() > 0) player.setScene(pickScene()); }, 1000);

  // 切到別的分頁或縮小視窗就暫停
  document.addEventListener('visibilitychange', () => {
    if (!player) return;
    if (document.hidden) player.pause(); else if (vol() > 0) player.resume();
  });

  // 答題時把音樂轉小聲
  const ask = game.ask;
  game.ask = async (...args) => {
    quizDepth++; if (player) player.duck(true);
    try { return await ask(...args); }
    finally { quizDepth--; if (player && quizDepth === 0) player.duck(false); }
  };

  // 設定改變音樂音量（0 就暫停，避免空跑）
  game.applyMusicVolume = () => {
    const v = vol();
    if (!player) { if (v > 0 && navigator.userActivation && navigator.userActivation.hasBeenActive) ensure(); return; }
    player.setVolume(v);
    if (v <= 0) player.pause(); else if (!document.hidden) player.resume();
  };
  game.bgm = () => player;
}
