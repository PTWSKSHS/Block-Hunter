// 試煉之塔：青苔村外的高塔。一樓大廳就是試煉場，每通過一層就換下一層的內容
// 內容由「這一週＋樓層」決定，每週一重置；記錄本週與歷史最高樓層
import * as THREE from 'three';
import { placeTower, towerFrom } from '../engine/layout.js';
import { WorldGen } from '../engine/worldgen.js';
import { applyTerrain } from '../engine/terrain.js';
import { hash2 } from '../engine/noise.js';
import { openPanel, esc } from '../ui/panel.js';
import { ITEMS } from './items.js';

const TOP = 30;
// 每週第一次通過這些樓層的獎勵
const PRIZE = {
  5: [['gold_coin', 30], ['wisdom_gem', 1]], 10: [['gold_coin', 50], ['diamond', 2], ['wisdom_gem', 1]], 15: [['gold_coin', 80], ['gold_ingot', 5], ['wisdom_gem', 2]],
  20: [['gold_coin', 100], ['diamond', 4], ['wisdom_gem', 2]], 25: [['gold_coin', 130], ['diamond', 5], ['wisdom_gem', 3]], 30: [['gold_coin', 200], ['diamond', 8], ['wisdom_gem', 5]],
};
const KIND = { battle: '⚔ 打倒所有魔物', trap: '💎 躲開機關，收集光球', quiz: '📖 智慧之門', elite: '👑 打倒守層魔物' };

// 從某個星期一算起的週數（當地時間）
export function weekNo(t = Date.now()) {
  const d = new Date(t);
  return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000 + 3) / 7);
}

// 會在地上打架的小型、中型魔物，由弱到強（夜襲也用）
let pool = null;
export function groundPool(game) {
  if (!pool) pool = Object.entries(game.monsterDefs.small).filter(([, d]) => d.creature && !d.swim && !d.flying && d.temper !== 'flee' && d.damage).sort((a, b) => a[1].hp * a[1].damage - b[1].hp * b[1].damage);
  return pool;
}

export function setupTower(game) {
  const T = game.tower = { site: null, run: null, d: { week: 0, best: 0, all: 0, got: {} } };
  const rnd = (f, k) => hash2(weekNo() * 131 + f * 17, k, 77);
  const week = () => { const w = weekNo(); if (T.d.week !== w) { T.d.week = w; T.d.best = 0; T.d.got = {}; } return T.d; };

  // ---------- 位置 ----------
  function plan() {
    const L = game.layout; if (!L) return null;
    const home = (L.towns || []).find((t) => t.id === 'spawn') || game.spawn || { x: 8, z: 8 };
    // 線上世界不看玩家蓋了什麼，大家算出來才會一樣
    const gen = new WorldGen(game.seed);
    if (game.world.terrain) applyTerrain(gen, game.world.terrain);
    return placeTower(gen, game.seed, L, home, game.findSpawn(gen), game.online ? null : game.world.diffs);
  }
  const apply = (s) => { T.site = s; game.temple && game.temple.refresh(); };
  const prevCreated = game.onWorldCreated;
  game.onWorldCreated = () => { T.site = null; prevCreated && prevCreated(); stop(); apply(plan()); };
  game.saveHandlers.push((d) => { d.tower = { ...T.d, site: T.site && { x: T.site.x, z: T.site.z, y: T.site.y } }; });
  game.loadHandlers.push((d) => {
    const t = d.tower || {};
    T.d = { week: t.week || 0, best: t.best || 0, all: t.all || 0, got: t.got || {} };
    if (!game.online && t.site && (!T.site || t.site.x !== T.site.x || t.site.z !== T.site.z || t.site.y !== T.site.y)) apply(towerFrom(t.site));
  });
  game.newGameHandlers.push(() => { T.d = { week: 0, best: 0, all: 0, got: {} }; });
  T.inside = (p) => { const s = T.site; return !!s && Math.abs(p.x - s.x - 0.5) < 8.2 && Math.abs(p.z - s.z - 0.5) < 8.2 && p.y > s.y - 1 && p.y < s.y + 9; };

  // ---------- 場景裡的東西（光球、機關、樓梯光柱、樓層牌） ----------
  const props = [];
  const put = (m) => { props.push(m); game.scene.add(m); return m; };
  const drop = (m) => { const i = props.indexOf(m); if (i >= 0) props.splice(i, 1); game.scene.remove(m); m.traverse((o) => { o.geometry && o.geometry.dispose(); if (o.material) { o.material.map && o.material.map.dispose(); o.material.dispose(); } }); };
  const clearProps = () => { while (props.length) drop(props[0]); };
  const glow = (color, op = 1) => new THREE.MeshBasicMaterial({ color, transparent: op < 1, opacity: op, side: THREE.DoubleSide, depthWrite: op >= 1 });
  function sign(text) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128;
    const x = c.getContext('2d'); x.font = 'bold 84px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 12; x.strokeStyle = '#1a1030'; x.fillStyle = '#ffd84a';
    x.strokeText(text, 256, 66); x.fillText(text, 256, 66);
    const s = put(new THREE.Mesh(new THREE.PlaneGeometry(6, 1.5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true })));
    s.position.set(T.site.x + 0.5, T.site.y + 6.4, T.site.z - 6.3);
  }

  // ---------- 介面 ----------
  let hudEl = null;
  function hud(html) {
    if (!hudEl) { hudEl = document.createElement('div'); hudEl.id = 'towerHud'; document.getElementById('hud').appendChild(hudEl); }
    hudEl.style.display = html ? 'block' : 'none';
    if (html && hudEl.dataset.h !== html) { hudEl.innerHTML = html; hudEl.dataset.h = html; }
  }
  const gives = (list) => list.map(([id, n]) => `${ITEMS[id] ? ITEMS[id].name : id} ×${n}`).join('、');
  function openStone() {
    const d = week(), from = Math.floor(d.best / 5) * 5 + 1;
    if (T.run) { game.hud.toast('試煉正在進行！離開大門就是放棄'); return; }
    const next = Object.keys(PRIZE).map(Number).find((f) => !d.got[f]);
    const p = openPanel(`<h2>🗼 試煉之塔</h2><p>每層有不同的考驗：打魔物、躲機關、答題，每 5 層有一隻守層魔物。<br>在塔裡倒下不會掉東西，只會被送出塔外。每週一重置，內容也會換。</p>
      <p>本週最高：<b style="color:#ffd84a">${d.best} 層</b>　歷史最高：<b>${d.all} 層</b></p>
      <p class="muted">${next ? `本週第一次通過第 ${next} 層：${esc(gives(PRIZE[next]))}` : '本週的樓層獎勵都拿到了！'}</p>
      <div class="menu-col"><button class="btn green" data-f="1">從第 1 層開始</button>${from > 1 && from <= TOP ? `<button class="btn" data-f="${from}">從第 ${from} 層繼續</button>` : ''}<button class="btn gray" data-f="0">先不要</button></div>`);
    p.querySelectorAll('[data-f]').forEach((b) => { b.onclick = () => { p.close(); const f = Number(b.dataset.f); if (f) start(f); game.input.requestLock(); }; });
  }

  // ---------- 試煉流程 ----------
  function start(f) { stop(); T.run = { floor: f, mobs: [], phase: 'floor', gold: 0, cleared: 0 }; enter(); }
  T.start = start;
  const kindOf = (f) => (f % 5 === 0 ? 'elite' : f % 5 === 3 ? 'quiz' : f % 5 === 1 ? 'battle' : rnd(f, 1) < 0.5 ? 'trap' : 'battle');

  function enter() {
    const R = T.run, s = T.site, p = game.player, f = R.floor;
    clearProps(); clearMobs();
    R.kind = kindOf(f); R.phase = 'floor'; R.t = 0; R.orbs = []; R.zones = []; R.zoneT = 1.5; R.busy = false;
    p.pos.set(s.x + 0.5, s.y + 1.01, s.z + 5.5); p.vel.set(0, 0, 0); p.yaw = 0; p.pitch = 0; p.fallStart = null; p.gliding = false;
    sign(`第 ${f} 層`);
    game.hud.toast(`🗼 第 ${f} 層：${KIND[R.kind]}`, 'big');
    game.audio.gate && game.audio.gate();
    if (R.kind === 'battle') wave(Math.min(5, 2 + Math.floor(f / 6) + (rnd(f, 2) < 0.4 ? 1 : 0)));
    else if (R.kind === 'elite') elite();
    else if (R.kind === 'trap') { R.limit = 45; orbs(); }
    else R.wait = 1.2;
  }

  // 依樓層挑魔物：越高層越強；飛行與水裡的不適合室內
  function pick(f, k) {
    const pool = groundPool(game);
    const mid = Math.min(0.92, 0.06 + f / 34) * pool.length, i = Math.round(mid + (rnd(f, k) - 0.5) * pool.length * 0.2);
    return pool[Math.max(0, Math.min(pool.length - 1, i))];
  }
  function spawn(key, d, x, z, big) {
    const f = T.run.floor, def = { ...d, hostile: true, temper: 'hostile', time: 'any', aggroRange: 40, hp: Math.round(d.hp * (1 + f * 0.05) * (big ? (d.size === 'medium' ? 4 : 7) : 1)), damage: Math.max(1, Math.round(d.damage * (1 + f * 0.03) * (big ? 1.4 : 1))), speed: Math.min(d.speed * (big ? 0.9 : 1), 4.2) };
    const m = new game.CreatureClass(game, def, key);
    if (big) { m.group.scale.multiplyScalar(1.9); m.radius *= 1.7; m.height *= 1.9; m.name = def.name = '守層' + d.name; }
    m.pos.set(T.site.x + 0.5 + x, T.site.y + 1.05, T.site.z + 0.5 + z);
    m.towerMob = true; m.angryT = 9999;
    game.mobs.add(m); T.run.mobs.push(m);
    game.stats.seen(key);
    game.particles.colorBurst(m.pos.x, m.pos.y + 0.8, m.pos.z, 0xb07ae0, 16, 4, 1);
    return m;
  }
  function wave(n) {
    const f = T.run.floor;
    for (let i = 0; i < n; i++) { const [k, d] = pick(f, 10 + (i % 2)), a = Math.PI + (i + 0.5) / n * Math.PI; spawn(k, d, Math.cos(a) * 5, Math.sin(a) * 4); }
  }
  function elite() { const [k, d] = pick(Math.min(TOP, T.run.floor + 3), 30); T.run.boss = spawn(k, d, 0, -4, true); game.audio.roar && game.audio.roar(); }
  function clearMobs() { if (!T.run) return; for (const m of T.run.mobs) if (m.alive) m.remove(); T.run.mobs = []; T.run.boss = null; }

  function orbs() {
    const R = T.run, n = Math.min(8, 4 + Math.floor(R.floor / 8));
    R.orbs.forEach((o) => drop(o));
    R.orbs = Array.from({ length: n }, (_, i) => {
      const m = put(new THREE.Mesh(new THREE.OctahedronGeometry(0.32), glow([0xffe27a, 0x8fe0ff, 0xb0ffa0, 0xffa0d0][i % 4])));
      const a = (i + rnd(R.floor, 40 + i) * 0.7) / n * Math.PI * 2, r = 3 + rnd(R.floor, 60 + i) * 3;
      m.position.set(T.site.x + 0.5 + Math.cos(a) * r, T.site.y + 2, T.site.z + 0.5 + Math.sin(a) * r);
      return m;
    });
    R.need = n; R.t = 0;
  }
  // 地上的紅圈：時間到就噴出火花
  function zone(x, z, r) {
    const m = put(new THREE.Mesh(new THREE.CircleGeometry(r, 28), glow(0xff4030, 0.35)));
    m.rotation.x = -Math.PI / 2; m.position.set(x, T.site.y + 1.04, z);
    T.run.zones.push({ m, x, z, r, t: 1.05 });
  }
  function trapTick(dt) {
    const R = T.run, p = game.player, f = R.floor;
    for (const o of [...R.orbs]) {
      o.rotation.y += dt * 2; o.position.y = T.site.y + 1.9 + Math.sin(R.t * 3 + o.position.x) * 0.15;
      if (Math.hypot(o.position.x - p.pos.x, o.position.z - p.pos.z) < 0.95) { game.particles.colorBurst(o.position.x, o.position.y, o.position.z, 0xffe27a, 14, 3, 1); game.audio.pickup && game.audio.pickup(); R.orbs.splice(R.orbs.indexOf(o), 1); drop(o); }
    }
    if ((R.zoneT -= dt) <= 0) {
      R.zoneT = Math.max(0.55, 1.25 - f * 0.022);
      zone(p.pos.x, p.pos.z, 1.7);                          // 一個瞄準玩家，其他的隨機
      for (let i = 0; i < 2 + Math.floor(f / 7); i++) zone(T.site.x + 0.5 + (Math.random() - 0.5) * 12, T.site.z + 0.5 + (Math.random() - 0.5) * 12, 1.4 + Math.random() * 0.8);
    }
    for (const Z of [...R.zones]) {
      Z.t -= dt; Z.m.material.opacity = 0.25 + (1.05 - Z.t) * 0.5;
      if (Z.t > 0) continue;
      game.particles.colorBurst(Z.x, T.site.y + 1.4, Z.z, 0xff7030, 12, 5, 0.9);
      if (Math.hypot(Z.x - p.pos.x, Z.z - p.pos.z) < Z.r + 0.2 && p.pos.y < T.site.y + 2.2) p.damage(2 + Math.floor(f / 6), '機關火花');
      R.zones.splice(R.zones.indexOf(Z), 1); drop(Z.m);
    }
    if (!R.orbs.length) return clear();
    if (R.t > R.limit) { game.hud.toast('⏳ 時間到！光球重新排列，再試一次', 'warn'); p.damage(3, '機關火花'); orbs(); }
  }
  async function quizTick(dt) {
    const R = T.run;
    if (R.busy || (R.wait -= dt) > 0) return;
    R.busy = true;
    const total = R.floor > 15 ? 2 : 1;
    let ok = true;
    for (let i = 1; i <= total && ok; i++) {
      const r = await game.ask('ruin', { title: `🗼 智慧之門（第 ${i}／${total} 題）`, reward: '安全通過這一層，並回復生命' });
      if (T.run !== R) return;
      if (!r) break;                 // 沒有題目可出：直接通過
      ok = r.correct;
    }
    if (ok) { game.player.hp = Math.min(game.player.maxHp, game.player.hp + 8); game.hud.toast('📖 答對了！生命回復，智慧之門打開', 'good'); clear(); }
    else { R.kind = 'battle'; R.busy = false; game.hud.toast('🚨 答錯了，守衛出現！打倒牠們一樣能通過', 'warn'); wave(Math.min(5, 2 + Math.floor(R.floor / 7))); }
  }

  function clear() {
    const R = T.run, f = R.floor, d = week(), p = game.player;
    R.phase = 'done'; R.cleared++;
    R.zones.forEach((Z) => drop(Z.m)); R.zones = [];
    const gold = 2 + Math.floor(f / 3);
    R.gold += gold; game.inv.add('gold_coin', gold);
    if (game.growth) game.growth.addXp(6 + f * 2);
    p.hp = Math.min(p.maxHp, p.hp + 3);
    if (f > d.best) d.best = f;
    const record = f > d.all; if (record) d.all = f;
    game.audio.correct();
    game.hud.toast(`✅ 通過第 ${f} 層！金幣 +${gold}${record && f > 1 ? '　🏅 新紀錄！' : ''}`, 'big');
    if (PRIZE[f] && !d.got[f]) {
      d.got[f] = 1;
      for (const [id, n] of PRIZE[f]) { const left = game.inv.add(id, n); if (n > left) game.hud.pickup(id, n - left); if (left > 0) game.hud.toast(`背包滿了，${ITEMS[id].name}少拿 ${left} 個`, 'warn'); }
      game.hud.toast(`🎁 本週第一次通過第 ${f} 層：${gives(PRIZE[f])}`, 'big');
    }
    for (const n of [5, 15, 30]) if (f >= n) game.stats.unlock('tower' + n);
    game.autoSave();
    if (f >= TOP) { game.hud.toast('🏆 你爬到塔頂了！整座塔的試煉都通過了！', 'big'); return end(); }
    // 往上的光柱
    R.stair = put(new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 7, 20, 1, true), glow(0x9fe0ff, 0.35)));
    R.stair.position.set(T.site.x + 0.5, T.site.y + 4.5, T.site.z + 0.5);
    R.t = 0;
  }

  function stop() { clearProps(); clearMobs(); T.run = null; hud(''); }
  function end(msg, outside) {
    const R = T.run; if (!R) return;
    stop();
    const p = game.player, s = T.site;
    if (outside) { p.pos.set(s.x + 0.5, s.y + 1.05, s.z + 12.5); p.vel.set(0, 0, 0); p.fallStart = null; p.yaw = 0; }
    game.hud.toast(`${msg ? msg + '　' : ''}這次通過 ${R.cleared} 層，得到 ${R.gold} 枚金幣`, 'good');
  }
  T.end = end;

  // 在塔裡倒下：不掉東西，送到塔外
  const prevDeath = game.onDeath.bind(game);
  game.onDeath = (src) => {
    if (!T.run) return prevDeath(src);
    const p = game.player;
    p.hp = Math.ceil(p.maxHp / 2); p.invuln = 2;
    end('💫 試煉失敗，被送到塔外了。', true);
  };

  const prevSpecial = game.onUseSpecial;
  game.onUseSpecial = (special, hit) => {
    const s = T.site;
    if (special === 'ruin_gate' && s && hit && hit.x === s.x && hit.z === s.z - 7) { openStone(); return; }
    return prevSpecial && prevSpecial(special, hit);
  };

  let hinted = false;
  game.addUpdater((dt) => {
    const s = T.site, p = game.player;
    if (!s || !p || !game.world) return;
    const R = T.run;
    if (!R) {
      const near = Math.hypot(p.pos.x - s.x, p.pos.z - s.z) < 22;
      if (near && !hinted) { hinted = true; game.hud.toast('🗼 這裡是「試煉之塔」！走進大門，對著最裡面發亮的挑戰石按「使用」', 'good'); }
      return;
    }
    if (!T.inside(p.pos)) return end('離開了試煉之塔。');
    R.t += dt;
    if (R.phase === 'done') {
      R.stair.rotation.y += dt; R.stair.material.opacity = 0.3 + Math.sin(R.t * 4) * 0.1;
      hud(`<b>第 ${R.floor} 層 通過！</b><br>走進光柱到下一層，走出大門就離開`);
      if (R.t > 0.8 && Math.hypot(p.pos.x - s.x - 0.5, p.pos.z - s.z - 0.5) < 1) { R.floor++; enter(); }
      return;
    }
    const left = R.mobs.filter((m) => m.alive);
    if (R.kind === 'battle' || R.kind === 'elite') {
      // 卡進牆裡或跑出去的拉回來
      for (const m of left) if (Math.abs(m.pos.x - s.x - 0.5) > 7.4 || Math.abs(m.pos.z - s.z - 0.5) > 7.4 || m.pos.y < s.y) { m.pos.set(s.x + 0.5, s.y + 1.05, s.z - 2.5); m.vel.set(0, 0, 0); }
      const b = R.boss;
      hud(`<b>第 ${R.floor} 層</b>　${KIND[R.kind]}${b && b.alive ? `<div>${esc(b.name)}</div><div class="hpb"><i style="width:${Math.max(0, b.hp / b.maxHp * 100).toFixed(0)}%"></i></div>` : `<br>還有 ${left.length} 隻`}`);
      if (!left.length) clear();
    } else if (R.kind === 'trap') { trapTick(dt); if (T.run === R && R.phase === 'floor') hud(`<b>第 ${R.floor} 層</b>　${KIND.trap}<br>還差 ${R.orbs.length} 顆　剩 ${Math.max(0, Math.ceil(R.limit - R.t))} 秒`); }
    else { hud(`<b>第 ${R.floor} 層</b>　${KIND.quiz}`); quizTick(dt); }
  });
  return T;
}
