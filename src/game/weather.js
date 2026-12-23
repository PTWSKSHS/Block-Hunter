// 天氣：晴天、下雨（雪原下雪、熔岩地帶落灰）、雷雨。每 3 分鐘換一次，由種子和時間決定（線上世界大家看到一樣的天氣）
// 只在頭上看得到天空時顯示；室內、洞窟裡看不到雨
import * as THREE from 'three';
import { hash2 } from '../engine/noise.js';

const SEG = 180;                       // 每段天氣長度（秒，遊戲時間：一天 600 秒）
const KINDS = { clear: '晴天', rain: '下雨', storm: '雷雨' };

export function setupWeather(game) {
  const W = game.weather = { kind: 'clear', dim: 0, cover: false, flashT: 0 };
  const touch = game.input && game.input.isTouch;
  const N = touch ? 500 : 1400;
  const BOX = 26, HGT = 22;

  // 雨：線段；雪／灰：點
  const rainPos = new Float32Array(N * 6);
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: 0xa8c8f0, transparent: true, opacity: 0.55, depthWrite: false }));
  const dotPos = new Float32Array(N * 3);
  const dotGeo = new THREE.BufferGeometry();
  dotGeo.setAttribute('position', new THREE.BufferAttribute(dotPos, 3));
  const dotMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.16, transparent: true, opacity: 0.9, depthWrite: false });
  const dots = new THREE.Points(dotGeo, dotMat);
  rain.frustumCulled = dots.frustumCulled = false;
  rain.visible = dots.visible = false;
  game.scene.add(rain, dots);
  const drops = [];
  for (let i = 0; i < N; i++) drops.push({ x: (Math.random() - 0.5) * BOX * 2, y: Math.random() * HGT, z: (Math.random() - 0.5) * BOX * 2, s: 0.7 + Math.random() * 0.6, ph: Math.random() * 6 });

  function kindAt() {
    const t = (game.day || 1) * 600 + (game.time || 0) * 600;
    const seg = Math.floor(t / SEG);
    const r = hash2((game.seed | 0) + 4242, seg, 7);
    // 第 1 天上午固定晴天，讓剛開始玩的孩子先熟悉
    if ((game.day || 1) === 1 && (game.time || 0) < 0.4) return 'clear';
    return r < 0.62 ? 'clear' : r < 0.88 ? 'rain' : 'storm';
  }

  let rainT = 0, coverT = 0, center = new THREE.Vector3(), lastKind = null, boltT = 5;
  game.addUpdater((dt) => {
    const p = game.player;
    if (!p || !game.world) return;
    const kind = kindAt();
    if (kind !== lastKind) {
      if (lastKind !== null) {
        const biome = game.world.gen.biomeAt(Math.floor(p.pos.x), Math.floor(p.pos.z));
        const what = kind === 'clear' ? '天氣放晴了 ☀️' : biome === 1 ? (kind === 'storm' ? '暴風雪來了！❄️' : '開始下雪了 ❄️') : biome === 2 ? '天空開始落下火山灰 🌋' : biome === 5 ? '沙塵暴來了！🏜️' : kind === 'storm' ? '雷雨來了！小心閃電 ⛈️' : '開始下雨了 🌧️';
        game.hud.toast(what);
      }
      lastKind = kind; W.kind = kind;
      game.emit && game.emit('weather', { kind });
    }
    // 頭上有沒有屋頂（每 0.3 秒檢查一次）
    coverT -= dt;
    if (coverT <= 0) {
      coverT = 0.3;
      const sy = game.world.surfaceY(Math.floor(p.pos.x), Math.floor(p.pos.z));
      W.cover = sy > p.pos.y + 2.2 || p.headInWater;
    }
    const biome = game.world.gen.biomeAt(Math.floor(p.pos.x), Math.floor(p.pos.z));
    const wet = kind !== 'clear';
    // 天色變暗（雷雨更暗）
    const targetDim = !wet ? 0 : kind === 'storm' ? 1 : 0.55;
    W.dim += (targetDim - W.dim) * Math.min(1, dt * 0.5);
    const show = wet && !W.cover;
    const mode = biome === 1 ? 'snow' : biome === 2 ? 'ash' : biome === 5 ? 'sand' : 'rain';
    rain.visible = show && mode === 'rain';
    dots.visible = show && mode !== 'rain';
    if (show) {
      center.copy(p.pos);
      const fall = mode === 'rain' ? (kind === 'storm' ? 22 : 16) : mode === 'snow' ? (kind === 'storm' ? 4 : 2.2) : 1.4;
      const wind = mode === 'sand' ? 9 : kind === 'storm' ? 4 : 1;
      const count = kind === 'storm' ? N : Math.floor(N * 0.6);
      if (mode !== 'rain') { dotMat.color.setHex(mode === 'snow' ? 0xffffff : mode === 'sand' ? 0xe0c078 : 0x9a8a80); dotMat.size = mode === 'snow' ? 0.16 : 0.11; }
      for (let i = 0; i < N; i++) {
        const d = drops[i];
        d.y -= fall * d.s * dt;
        d.x += wind * dt * (mode === 'rain' ? 1 : Math.sin(d.ph + d.y * 0.5) * 0.6 + 0.4);
        if (d.y < -4 || d.x > BOX) { d.y = HGT; d.x = (Math.random() - 0.5) * BOX * 2; d.z = (Math.random() - 0.5) * BOX * 2; }
        const on = i < count;
        const x = center.x + d.x, y = on ? center.y - 3 + d.y : -999, z = center.z + d.z;
        if (mode === 'rain') {
          const j = i * 6;
          rainPos[j] = x; rainPos[j + 1] = y; rainPos[j + 2] = z;
          rainPos[j + 3] = x - wind * 0.04; rainPos[j + 4] = y - 0.7; rainPos[j + 5] = z;
        } else { const j = i * 3; dotPos[j] = x; dotPos[j + 1] = y; dotPos[j + 2] = z; }
      }
      if (mode === 'rain') rainGeo.attributes.position.needsUpdate = true; else dotGeo.attributes.position.needsUpdate = true;
    }
    // 雷雨：遠方閃電（不會打到人）
    if (kind === 'storm' && mode === 'rain' && !p.headInWater) {
      boltT -= dt;
      if (boltT <= 0) {
        boltT = 6 + Math.random() * 10;
        const a = Math.random() * Math.PI * 2, r = 25 + Math.random() * 25;
        const bx = p.pos.x + Math.cos(a) * r, bz = p.pos.z + Math.sin(a) * r;
        const by = game.world.surfaceY(Math.floor(bx), Math.floor(bz));
        if (game.effects && by > 0) game.effects.pillar(new THREE.Vector3(bx, by, bz), 0xe8f0ff, 40, 0.25, 0.5);
        if (!W.cover) W.flashT = 0.18;
        setTimeout(() => { game.audio && game.audio.thunder ? game.audio.thunder() : null; game.shake = Math.max(game.shake || 0, 0.08); }, 400 + r * 20);
      }
    }
    W.flashT = Math.max(0, W.flashT - dt);
    // 雨聲（音效由 audio.js 提供，沒有就不出聲）
    rainT -= dt;
    if (rainT <= 0) { rainT = 1; const lv = !wet || W.cover || mode !== 'rain' ? 0 : kind === 'storm' ? 1 : 0.5; if (game.audio && game.audio.rain) game.audio.rain(lv); }
  });

  // 給 main.js：天色與霧
  game.weatherLight = (dl) => {
    const f = W.flashT > 0 ? 0.6 : 0;
    return Math.min(1, dl * (1 - W.dim * 0.4) + f);
  };
  game.weatherFog = (u) => {
    if (W.dim < 0.02 || W.cover) return;
    u.fogColor.value.lerp(new THREE.Color(0x6a7280), W.dim * 0.6);
    u.fogFar.value = Math.min(u.fogFar.value, u.fogFar.value * (1 - W.dim * 0.35));
    u.fogNear.value = Math.min(u.fogNear.value, u.fogFar.value * 0.5);
  };
  game.weatherText = () => KINDS[W.kind] || '';
  return W;
}
