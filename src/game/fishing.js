// 釣魚：甩竿 → 等魚上鉤 → 浮標沉下去時按「使用」→ 指針走到綠色區塊時按「使用」拉線
import * as THREE from 'three';
import { B, BLOCKS } from '../engine/blocks.js';
import { FISH } from './fishData.js';

const CAST_R = 14;                 // 甩竿距離
const BITE_TIME = 1.5;             // 上鉤後多久內要按
const POND_MIN = 9;                // 附近至少要有幾格水，太小的水池沒有魚
const PLAY = { 1: { need: 2, zone: 0.32, speed: 0.55 }, 2: { need: 3, zone: 0.26, speed: 0.7 }, 3: { need: 4, zone: 0.2, speed: 0.85 } };
const MISS_MAX = 3;

export function setupFishing(game) {
  const F = game.fishing = { state: null };

  // 浮標與釣線
  const bob = new THREE.Group();
  const box = (w, h, c, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), new THREE.MeshBasicMaterial({ color: c })); m.position.y = y; bob.add(m); };
  box(0.2, 0.12, 0xffffff, 0); box(0.2, 0.12, 0xe83a3a, 0.12); box(0.05, 0.14, 0xffe060, 0.25);
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0xe8e8e8 }));
  line.frustumCulled = false; bob.visible = line.visible = false;
  game.scene.add(bob, line);

  // 畫面中間的提示與拉線條
  const ui = document.createElement('div');
  ui.id = 'fishUI';
  ui.innerHTML = '<div class="fs-msg"></div><div class="fs-bar"><i class="fs-zone"></i><b class="fs-mark"></b></div><div class="fs-sub"></div>';
  document.getElementById('hud').appendChild(ui);
  const el = (c) => ui.querySelector(c);
  let tapped = false, wasAttack = false;
  ui.addEventListener('touchstart', (e) => { e.preventDefault(); e.stopPropagation(); tapped = true; }, { passive: false });
  const show = (msg, cls = '') => { ui.className = 'on ' + cls; el('.fs-msg').textContent = msg; };
  const key = () => (game.input.isTouch ? '點這裡或按「使用」' : '按右鍵或左鍵');

  const liquidAt = (x, y, z) => { const id = game.world.getBlock(x, y, z); return id === B.WATER || id === B.LAVA ? id : 0; };

  // 從準心往前找第一格水面
  function aimWater() {
    const cam = game.camera, dir = new THREE.Vector3();
    cam.getWorldDirection(dir);
    const p = cam.position.clone();
    for (let t = 0; t < CAST_R; t += 0.1) {
      const x = Math.floor(p.x), y = Math.floor(p.y), z = Math.floor(p.z), id = game.world.getBlock(x, y, z);
      if (id === B.WATER || id === B.LAVA) {
        let top = y;
        while (liquidAt(x, top + 1, z)) top++;
        return { x, y: top, z, id };
      }
      if (id === B.ICE) return { ice: true };
      if (id > 0 && BLOCKS[id].solid) return null;
      p.addScaledVector(dir, 0.1);
    }
    return null;
  }

  function whereOf(h) {
    if (h.id === B.LAVA) return 'lava';
    if (game.world.surfaceY(h.x, h.z) > h.y + 7) return 'cave';
    return { 1: 'snow', 6: 'coast', 7: 'swamp' }[game.world.gen.biomeAt(h.x, h.z)] || 'grass';
  }

  function pickFish(where) {
    const night = game.isNight(), rain = game.weather && game.weather.kind !== 'clear';
    const pool = FISH.filter((f) => f.where.includes(where) && (!f.time || (f.time === 'night') === night) && (!f.rain || rain));
    const w = (f) => (f.rarity === 1 ? 10 : f.rarity === 2 ? 5 : 1.5) * (f.id === 'river_fish' && where !== 'grass' ? 0.5 : 1);
    let r = Math.random() * pool.reduce((a, f) => a + w(f), 0);
    for (const f of pool) { r -= w(f); if (r <= 0) return f; }
    return pool[pool.length - 1];
  }

  function stop(msg, kind) {
    F.state = null; F.cur = null;
    bob.visible = line.visible = false;
    ui.className = '';
    if (msg) game.hud.toast(msg, kind);
  }

  function toWait() {
    const rain = game.weather && game.weather.kind !== 'clear';
    F.state = 'wait';
    F.t = (3 + Math.random() * 6) * (rain ? 0.65 : 1);   // 下雨天魚比較容易上鉤
    F.nib = F.t * (0.3 + Math.random() * 0.4);
    show('等魚上鉤……浮標沉下去的時候再收線');
    el('.fs-sub').textContent = '';
  }

  // 甩竿（使用鍵）。回傳 true 表示處理完了
  F.use = () => {
    const it = game.inv.heldItem;
    if (!it || !it.rod) return false;
    if (F.state) return true;
    const h = aimWater();
    if (h && h.ice) { game.hud.toast('水面結冰了，先把冰敲開，再對著水面甩竿'); return true; }
    if (!h) { game.hud.toast('對著水面甩竿（水面要在 14 格以內）'); return true; }
    let n = 0;
    for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) if (liquidAt(h.x + dx, h.y, h.z + dz) === h.id) n++;
    if (n < POND_MIN) { game.hud.toast('這裡的水太小了，養不起魚，找大一點的湖吧'); return true; }
    F.pos = { x: h.x + 0.5, y: h.y + 0.92, z: h.z + 0.5 }; F.block = h; F.where = whereOf(h);
    F.state = 'fly'; F.t = 0.5; F.slot = game.inv.selected; F.tt = 0;
    F.from = game.camera.position.clone();
    tapped = false; wasAttack = true;
    game.hud.swing(); game.heldView && game.heldView.swing(); game.audio && game.audio.swing();
    return true;
  };

  function bite() {
    const r = Math.random(), canAsk = game.quiz && game.quiz.canAsk(performance.now());
    if (F.block.id === B.WATER && r < 0.07) F.cur = { trash: true };
    else if (F.block.id === B.WATER && r < 0.13 && canAsk) F.cur = { chest: true, rarity: 2 };
    else { const f = pickFish(F.where); F.cur = { fish: f, rarity: f.rarity }; }
    F.state = 'bite'; F.t = BITE_TIME;
    show(`❗ 上鉤了！快${key()}`, 'hot');
    game.particles && game.particles.colorBurst(F.pos.x, F.pos.y, F.pos.z, F.block.id === B.LAVA ? 0xff8a3a : 0xbfe4ff, 14, 2.2, 0.6);
    game.audio && game.audio.play('pickup', { pitch: 1.4 });
  }

  function startReel() {
    const P = PLAY[F.cur.rarity];
    F.state = 'reel'; F.P = P; F.hits = 0; F.miss = 0; F.m = 0; F.dir = 1; F.t = 20;
    newZone();
  }
  function newZone() {
    const w = F.P.zone;
    F.z = Math.random() * (1 - w);
    el('.fs-zone').style.left = (F.z * 100) + '%'; el('.fs-zone').style.width = (w * 100) + '%';
    show(`指針到綠色時${key()}！`, 'reel');
    el('.fs-sub').textContent = `${'🐟'.repeat(F.hits)}${'○'.repeat(F.P.need - F.hits)}　　可以失誤 ${MISS_MAX - 1 - F.miss} 次`;
  }

  async function finish() {
    const c = F.cur, st = game.stats;
    const broke = game.inv.wearHeld(1);
    stop();
    if (broke) game.hud.toast('釣魚竿壞掉了！');
    if (c.trash) {
      game.inv.add('gold_coin', 1); game.hud.pickup('gold_coin', 1);
      game.hud.toast('♻️ 釣到了水裡的垃圾！幫魚兒清理家園，得到 1 金幣', 'good');
      return;
    }
    if (c.chest) {
      const r = await game.ask('fish', { title: '🧰 沉在水底的寶箱', reward: '10 金幣、智慧晶石和地圖碎片' });
      if (r && r.correct) { game.treasure && game.treasure.givePiece(); for (const [id, n] of [['gold_coin', 10], ['wisdom_gem', 1]]) { game.inv.add(id, n); game.hud.pickup(id, n); } }
      else if (r) game.hud.toast('寶箱鎖得很緊，又沉回水底了');
      return;
    }
    const f = c.fish, cm = Math.round((f.size[0] + (f.size[1] - f.size[0]) * Math.pow(Math.random(), 1.6)) * 10) / 10;
    if (game.inv.add(f.id, 1) > 0) { game.hud.toast('背包滿了，只好把魚放回水裡'); return; }
    game.hud.pickup(f.id, 1);
    game.audio && game.audio.craft && game.audio.craft();
    const isNew = st && st.fished ? st.fished(f, cm) : {};
    game.hud.toast(`🎣 釣到了${f.name}（${cm} 公分）！${isNew.first ? '第一次釣到！' : isNew.record ? '打破自己的紀錄！' : ''}`, isNew.first || f.rarity === 3 ? 'big' : 'good');
    if (isNew.first) setTimeout(() => game.hud.toast(`🐟 ${f.fact}`, 'good'), 900);
    game.growth && game.growth.addXp && game.growth.addXp([0, 4, 8, 20][f.rarity], '釣魚');
    game.emit && game.emit('fish', { id: f.id, size: cm });
  }

  // 由 Interact 每幀呼叫：釣魚中回傳 true，挖掘與放置都先停下來
  F.handle = (dt, st) => {
    if (!F.state) return false;
    const it = game.inv.heldItem, pp = game.player.pos;
    const press = tapped || st.pressed.has('place') || st.pressed.has('use') || st.pressed.has('tap') || (st.attack && !wasAttack);
    wasAttack = st.attack; tapped = false;
    if (!it || !it.rod || game.inv.selected !== F.slot) { stop(); return false; }
    if (Math.hypot(F.pos.x - pp.x, F.pos.z - pp.z) > CAST_R + 4) { stop('走太遠，線收回來了'); return true; }
    if (!liquidAt(F.block.x, F.block.y, F.block.z)) { stop('水不見了，線收回來了'); return true; }
    F.t -= dt; F.tt += dt;
    let y = F.pos.y + Math.sin(F.tt * 2.2) * 0.03;

    if (F.state === 'fly') {
      const k = Math.max(0, Math.min(1, 1 - F.t / 0.5));
      bob.position.set(F.from.x + (F.pos.x - F.from.x) * k, F.from.y + (F.pos.y - F.from.y) * k + Math.sin(k * Math.PI) * 2, F.from.z + (F.pos.z - F.from.z) * k);
      if (F.t <= 0) { game.audio && game.audio.place && game.audio.place(); game.particles && game.particles.colorBurst(F.pos.x, F.pos.y, F.pos.z, 0xbfe4ff, 8, 1.6, 0.5); toWait(); }
    } else if (F.state === 'wait') {
      if (F.nib > 0 && F.t < F.nib) { y -= 0.08 * Math.abs(Math.sin(F.tt * 9)); if (F.t < F.nib - 0.6) F.nib = 0; }   // 魚在試探
      if (press) { stop('線收回來了。要等浮標整個沉下去再按喔'); return true; }
      if (F.t <= 0) bite();
    } else if (F.state === 'bite') {
      y -= 0.32 + Math.sin(F.tt * 26) * 0.05;
      if (press) { if (F.cur.trash) { finish(); return true; } startReel(); }
      else if (F.t <= 0) { game.hud.toast('魚跑掉了，再等下一條'); toWait(); }
    } else if (F.state === 'reel') {
      y -= 0.2 + Math.sin(F.tt * 18) * 0.08;
      F.m += F.dir * F.P.speed * dt;
      if (F.m > 1) { F.m = 1; F.dir = -1; } else if (F.m < 0) { F.m = 0; F.dir = 1; }
      el('.fs-mark').style.left = (F.m * 100) + '%';
      if (press) {
        if (F.m >= F.z - 0.02 && F.m <= F.z + F.P.zone + 0.02) {
          F.hits++; game.audio && game.audio.play('pickup', { pitch: 1 + F.hits * 0.12 });
          if (F.hits >= F.P.need) { finish(); return true; }
          newZone();
        } else {
          F.miss++; game.audio && game.audio.click();
          if (F.miss >= MISS_MAX) { stop('線鬆掉了，魚游走了……再試一次！'); return true; }
          newZone();
        }
      } else if (F.t <= 0) { stop('拉太久，魚游走了……'); return true; }
    }
    if (F.state !== 'fly') bob.position.set(F.pos.x, y, F.pos.z);
    bob.visible = line.visible = true;
    // 線從手上的竿尖連到浮標
    const cam = game.camera, tip = new THREE.Vector3(0.633, -0.233, -1.1).applyQuaternion(cam.quaternion).add(cam.position);
    const a = line.geometry.attributes.position;
    a.setXYZ(0, tip.x, tip.y, tip.z); a.setXYZ(1, bob.position.x, bob.position.y + 0.25, bob.position.z); a.needsUpdate = true;
    return true;
  };

  F.stop = stop; F.pickFish = pickFish; F.bite = bite;
  game.loadHandlers.push(() => stop());
  game.newGameHandlers.push(() => stop());
  return F;
}
