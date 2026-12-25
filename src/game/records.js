// 個人紀錄挑戰：大型魔物討伐計時、村鎮外的競速賽道（跑步賽、騎乘賽），只跟自己以前的成績比
// 討伐計時的規則：從滿血時的第一下攻擊開始，到打倒為止。倒下、離開到魔物消失、關掉遊戲、有隊友幫忙 → 這次不列入紀錄
// 用遊戲時間計算，所以答題、開選單暫停時不計時
import * as THREE from 'three';
import { SEA_LEVEL } from '../engine/blocks.js';
import { hash2 } from '../engine/noise.js';
import { openPanel, esc } from '../ui/panel.js';
import { VARIANTS } from './variants.js';

export const fmtTime = (s) => { const m = Math.floor(s / 60), r = s - m * 60; return `${m}:${r < 10 ? '0' : ''}${r.toFixed(1)}`; };
const today = () => { const d = new Date(); return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`; };
const MODES = { run: { name: '跑步賽', icon: '🏃', sp: [4.6, 3.8, 2.8] }, ride: { name: '騎乘賽', icon: '🐾', sp: [8.2, 6.6, 4.8] } };
const MEDAL = ['🥇', '🥈', '🥉'], MEDAL_NAME = ['金牌', '銀牌', '銅牌'], MEDAL_GOLD = [40, 20, 10];
const RINGS = 10, GHOST_STEP = 0.5, GHOST_MAX = 480;

export function setupRecords(game) {
  const R = game.records = { d: { boss: {}, race: {} }, fight: null, race: null };
  const save = () => game.autoSave && game.autoSave();

  // ==================== 討伐計時 ====================
  let el = null;
  const clock = (html) => {
    if (!el) { el = document.createElement('div'); el.id = 'fightClock'; document.getElementById('bossBar').appendChild(el); }
    if (el.dataset.h !== html) { el.innerHTML = html; el.dataset.h = html; }
  };
  const keyOf = (b) => b.key + (b.variant ? ':' + b.variant : '');
  const mateNear = (b) => !!(b.puppet || (game.online && game.onlineState && [...game.onlineState.players.values()].some((o) => o.target && Math.hypot(o.target.x - b.pos.x, o.target.z - b.pos.z) < 40)));
  function spoil(why) {
    const f = R.fight; if (!f || f.void) return;
    f.void = true;
    game.hud.toast(`⏱ ${why}，這次不列入討伐紀錄`);
  }
  R.nameOf = (key) => {
    const [k, v] = key.split(':'), d = game.monsterDefs && game.monsterDefs.large[k], n = (game.nests || []).find((x) => x.key === k);
    return (v && VARIANTS[v] ? VARIANTS[v].name : '') + ((d && d.name) || (n && n.def.name) || k);
  };
  function tickFight(dt) {
    const b = game.boss;
    if (R.fight && R.fight.b !== b) { spoil(`${R.fight.b.name}離開了`); R.fight = null; }
    if (!b || !b.alive) { clock(''); return; }
    if (!R.fight) {
      if (b.hp >= b.maxHp) { b.wasFull = true; clock(''); return; }
      if (!b.wasFull) { clock(''); return; }                 // 遇到時就已經受傷：不計時
      b.wasFull = false;
      R.fight = { b, t: 0, key: keyOf(b), void: false };
    }
    const f = R.fight;
    if (!f.void) {
      f.t += dt;
      if (mateNear(b)) spoil('有隊友一起幫忙');
      else if (keyOf(b) !== f.key) f.key = keyOf(b);
    } else if (b.hp >= b.maxHp) { R.fight = null; b.wasFull = true; return; }
    const best = R.d.boss[f.key];
    clock(f.void ? '⏱ 這次不列入紀錄' : `⏱ <b>${fmtTime(f.t)}</b>${best ? `　最佳 ${fmtTime(best.t)}` : ''}`);
  }
  // 倒下：討伐計時作廢、比賽中斷（重新出發後魔物還帶著傷也不算）
  const prevDeath = game.onDeath.bind(game);
  game.onDeath = (src) => { spoil('你倒下了'); if (R.race) stop('🏁 比賽中斷'); return prevDeath(src); };
  const prevDown = game.onBossDefeated;
  game.onBossDefeated = (b) => {
    const f = R.fight && R.fight.b === b ? R.fight : null;
    R.fight = null;
    prevDown && prevDown(b);
    if (!f || f.void || f.t <= 0) return;
    if (mateNear(b)) return;
    const old = R.d.boss[f.key], held = game.inv.heldItem, w = held && held.weapon ? held.name : '';
    if (!old) {
      R.d.boss[f.key] = { t: +f.t.toFixed(1), n: 1, day: today(), w };
      game.hud.toast(`⏱ 討伐時間 ${fmtTime(f.t)}，記下第一筆紀錄！下次挑戰更快`, 'good');
    } else {
      old.n++;
      if (f.t < old.t - 0.05) {
        game.hud.toast(`🏅 新紀錄！打倒${b.name}只花了 ${fmtTime(f.t)}，快了 ${(old.t - f.t).toFixed(1)} 秒`, 'big');
        Object.assign(old, { t: +f.t.toFixed(1), day: today(), w });
        game.growth && game.growth.addXp(30, '打破紀錄');
        game.stats.unlock('record1');
      } else game.hud.toast(`⏱ 討伐時間 ${fmtTime(f.t)}（最佳 ${fmtTime(old.t)}）`);
    }
    save();
  };

  // ==================== 競速賽道 ====================
  const courses = new Map();
  // 繞著村鎮一圈的光圈，避開水、岩漿和太陡的地方；位置由世界種子決定，不改任何方塊
  function courseOf(t) {
    const sig = `${game.seed}:${t.id}:${t.x},${t.z}`;
    if (courses.has(sig)) return courses.get(sig);
    const gen = game.world.gen, s = game.seed + t.x * 7 + t.z * 13, pts = [], tw = game.tower && game.tower.site;
    let prev = t.y;
    // 水邊的村鎮陸地少：找不到 6 個光圈就放寬範圍、多找幾個方向
    for (const [N, W] of [[RINGS, 30], [18, 50], [28, 90]]) {
    pts.length = 0; prev = t.y;
    for (let i = 0; i < N; i++) {
      const a = Math.PI / 2 + i / N * Math.PI * 2;
      let best = null;
      for (let k = 0; k < 10; k++) {
        const r = i === 0 ? t.r + 9 + k : t.r + 12 + Math.floor(hash2(s, i, k) * W), x = Math.round(t.x + Math.cos(a) * r), z = Math.round(t.z + Math.sin(a) * r), h = gen.heightAt(x, z);
        if (h <= SEA_LEVEL || (gen.biomeAt(x, z) === 2 && h < 28) || (tw && Math.hypot(tw.x - x, tw.z - z) < 14)) continue;
        const cost = Math.abs(h - prev) * 3 + (i === 0 ? k : Math.abs(r - t.r - 24) * 0.2);
        if (!best || cost < best.cost) best = { x: x + 0.5, y: h + 1, z: z + 0.5, cost };
      }
      if (best) { prev = best.y; pts.push({ x: best.x, y: best.y, z: best.z }); }
    }
    if (pts.length >= 6) break;
    }
    if (pts.length > 12) pts.length = 12;
    let L = 0;
    for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; L += Math.hypot(a.x - b.x, a.z - b.z) + Math.abs(a.y - b.y) * 0.5; }
    const c = pts.length < 6 ? null : { id: t.id, name: t.name, pts, L, goal: Object.fromEntries(Object.entries(MODES).map(([m, M]) => [m, M.sp.map((v) => Math.round(L / v))])), sig };
    courses.set(sig, c);
    return c;
  }
  R.courseOf = courseOf;
  const recOf = (c, mode) => { const r = R.d.race[c.id + ':' + mode]; return r && r.sig === c.sig ? r : null; };
  const medalOf = (c, mode, t) => c.goal[mode].findIndex((g) => t <= g);

  // ---------- 起跑旗 ----------
  let flag = null;
  function makeFlag(c) {
    const g = new THREE.Group(), pole = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.2, 0.16), new THREE.MeshLambertMaterial({ color: 0xf0f0f0 }));
    pole.position.y = 1.6;
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 40;
    const x = cv.getContext('2d'); for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) { x.fillStyle = (i + j) % 2 ? '#111' : '#fff'; x.fillRect(i * 8, j * 8, 8, 8); }
    const tex = new THREE.CanvasTexture(cv); tex.magFilter = THREE.NearestFilter;
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.05), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
    cloth.position.set(0.95, 2.6, 0);
    g.add(pole, cloth); g.userData = { c, cloth };
    const p = c.pts[0]; g.position.set(p.x + 3.5, p.y, p.z);
    game.scene.add(g);
    return g;
  }
  const dropObj = (o) => { game.scene.remove(o); o.traverse((m) => { m.geometry && m.geometry.dispose(); if (m.material) { m.material.map && m.material.map.dispose(); m.material.dispose(); } }); };
  function clearFlag() { if (flag) dropObj(flag); flag = null; }

  // ---------- 光圈 ----------
  function makeRing(p, next) {
    const g = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: 0xffd84a, transparent: true, opacity: 0.9 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.2, 8, 28), mat);
    ring.position.y = 2.4; ring.rotation.y = Math.atan2(next.x - p.x, next.z - p.z);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 40, 8, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd84a, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false }));
    beam.position.y = 24;
    g.add(ring, beam); g.position.set(p.x, p.y, p.z); g.userData = { mat, beam };
    game.scene.add(g);
    return g;
  }
  function makeGhost() {
    const g = new THREE.Group(), m = () => new THREE.MeshBasicMaterial({ color: 0x8fd8ff, transparent: true, opacity: 0.4, depthWrite: false });
    for (const [w, h, d, y] of [[0.5, 0.5, 0.5, 1.6], [0.55, 0.7, 0.3, 1], [0.45, 0.65, 0.28, 0.33]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m()); b.position.y = y; g.add(b); }
    game.scene.add(g);
    return g;
  }

  function openFlag(c) {
    const row = (mode) => {
      const M = MODES[mode], r = recOf(c, mode), k = r ? medalOf(c, mode, r.t) : -1;
      return `<div class="book-item"><b>${M.icon} ${M.name}</b>　最佳：<b style="color:#ffd84a">${r ? `${fmtTime(r.t)} ${MEDAL[k] || ''}` : '還沒有紀錄'}</b>
        <div class="e">${c.goal[mode].map((g, i) => `${MEDAL[i]} ${fmtTime(g)}`).join('　')}</div><button class="btn small green" data-m="${mode}">開始${M.name}</button></div>`;
    };
    const p = openPanel(`<h2>🏁 ${esc(c.name)}賽道</h2><p>全長約 ${Math.round(c.L)} 格，依序穿過 ${c.pts.length} 個光圈，最後回到起點。跑過一次以後，藍色的影子就是你自己最快的那一次。</p>
      <p class="muted">騎乘賽要先騎上夥伴；跑步賽不能騎夥伴。</p><div class="col" style="gap:8px">${row('run')}${row('ride')}</div>
      <div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn gray" id="rcNo">先不要</button></div>`);
    p.querySelector('#rcNo').onclick = () => { p.close(); game.input.requestLock(); };
    p.querySelectorAll('[data-m]').forEach((b) => { b.onclick = () => { p.close(); game.input.requestLock(); start(c, b.dataset.m); }; });
  }
  const riding = () => !!(game.pets && game.pets.riding), inCart = () => !!(game.cart && game.cart.riding);
  function start(c, mode) {
    if (R.race) stop();
    if (mode === 'ride' && !riding()) { game.hud.toast('🐾 要先騎上夥伴，再來參加騎乘賽', 'warn'); return false; }
    if (mode === 'run' && (riding() || inCart())) { game.hud.toast('🏃 跑步賽要用自己的腳，先下來吧', 'warn'); return false; }
    const p = game.player, s = c.pts[0], n = c.pts[1];
    p.pos.set(s.x, Math.max(s.y, game.world.surfaceY(Math.floor(s.x), Math.floor(s.z))) + 0.05, s.z); p.vel.set(0, 0, 0); p.fallStart = null; p.gliding = false;
    p.yaw = Math.atan2(-(n.x - s.x), -(n.z - s.z)); p.pitch = 0;
    const rec = recOf(c, mode);
    R.race = { c, mode, i: 1, t: -3, trail: [], rec, hold: p.pos.clone(), last: p.pos.clone(), ring: null, ghost: rec && rec.g ? makeGhost() : null, said: 4, gap: null };
    aim();
    return true;
  }
  R.start = start;
  function aim() {
    const r = R.race, P = r.c.pts, n = P.length;
    if (r.ring) dropObj(r.ring);
    r.ring = makeRing(P[r.i % n], r.i >= n ? P[1] : P[(r.i + 1) % n]);
  }
  function stop(msg) {
    const r = R.race; if (!r) return;
    if (r.ring) dropObj(r.ring);
    if (r.ghost) dropObj(r.ghost);
    R.race = null; hud('');
    if (msg) game.hud.toast(msg, 'warn');
  }
  R.stop = stop;
  let hudEl = null;
  function hud(html) {
    if (!hudEl) { hudEl = document.createElement('div'); hudEl.id = 'raceHud'; document.getElementById('hud').appendChild(hudEl); }
    hudEl.style.display = html ? 'block' : 'none';
    if (html) hudEl.innerHTML = html;
  }
  // 影子在某個時間的位置
  function ghostAt(g, t) {
    const n = g.length / 3, k = Math.max(0, Math.min(n - 1, t / GHOST_STEP)), a = Math.floor(k), b = Math.min(n - 1, a + 1), f = k - a;
    return [0, 1, 2].map((j) => (g[a * 3 + j] * (1 - f) + g[b * 3 + j] * f) / 10);
  }
  function finish() {
    const r = R.race, c = r.c, mode = r.mode, t = +r.t.toFixed(1), k = medalOf(c, mode, t), old = r.rec, key = c.id + ':' + mode;
    const won = (old && old.m) || [];           // 拿過獎勵的獎牌（換世界重算）
    const fresh = !old || t < old.t;
    const rec = fresh ? { t, day: today(), n: (old ? old.n : 0) + 1, sig: c.sig, m: won, g: r.trail.length / 3 <= GHOST_MAX ? r.trail : null, split: r.split || [] } : { ...old, n: old.n + 1 };
    let gold = 0;
    if (k >= 0) for (let i = k; i < 3; i++) if (!won.includes(i)) { won.push(i); gold += MEDAL_GOLD[i]; }
    if (gold && k === 0) game.inv.add('wisdom_gem', 1);
    if (gold) game.inv.add('gold_coin', gold);
    rec.m = won;
    R.d.race[key] = rec;
    stop();
    game.audio.correct && game.audio.correct();
    game.growth && game.growth.addXp(fresh && old ? 30 : 10, fresh && old ? '打破紀錄' : '完成賽道');
    game.stats.unlock('race1');
    if (k === 0) game.stats.unlock('raceg');
    if (fresh && old) game.stats.unlock('record1');
    if (new Set(Object.keys(R.d.race).map((x) => x.split(':')[0])).size >= 5) game.stats.unlock('race5');
    save();
    const next = k === 0 ? null : c.goal[mode][k < 0 ? 2 : k - 1];
    const p = openPanel(`<h2>🏁 ${esc(c.name)}賽道．${MODES[mode].name}</h2>
      <p style="font-size:34px;text-align:center;margin:8px 0">${k >= 0 ? MEDAL[k] + ' ' : ''}<b>${fmtTime(t)}</b></p>
      <p style="text-align:center;font-size:18px">${!old ? '第一筆紀錄！下次會有藍色影子陪你跑' : fresh ? `<b style="color:#ffd84a">新紀錄！快了 ${(old.t - t).toFixed(1)} 秒</b>` : `最佳紀錄 ${fmtTime(old.t)}，差 ${(t - old.t).toFixed(1)} 秒`}</p>
      ${gold ? `<p style="text-align:center">第一次拿到${MEDAL_NAME[k]}：金幣 ×${gold}${k === 0 ? '、智慧晶石 ×1' : ''}</p>` : ''}
      ${next ? `<p class="muted" style="text-align:center">再快 ${(t - next).toFixed(1)} 秒就有${MEDAL_NAME[k < 0 ? 2 : k - 1]}</p>` : ''}
      <div class="row" style="justify-content:center"><button class="btn green" id="rcAgain">再跑一次</button><button class="btn gray" id="rcOk">結束</button></div>`);
    p.querySelector('#rcAgain').onclick = () => { p.close(); game.input.requestLock(); start(c, mode); };
    p.querySelector('#rcOk').onclick = () => { p.close(); game.input.requestLock(); };
  }
  const ARROW = ['⬆', '↗', '➡', '↘', '⬇', '↙', '⬅', '↖'];
  function tickRace(dt) {
    const r = R.race, p = game.player; if (!r) return;
    if (game.dead || p.hp <= 0) return stop('🏁 比賽中斷');
    if (p.pos.distanceTo(r.last) > 25) return stop('🏁 離開賽道，比賽取消');
    r.last.copy(p.pos);
    if (r.mode === 'ride' && !riding()) return stop('🏁 從夥伴身上下來了，騎乘賽取消');
    if (r.mode === 'run' && (riding() || inCart())) return stop('🏁 跑步賽不能騎夥伴，比賽取消');
    const was = r.t; r.t += dt;
    if (r.t < 0) {
      // 倒數時留在起點
      p.pos.x = r.hold.x; p.pos.z = r.hold.z; p.vel.x = p.vel.z = 0;
      const n = Math.ceil(-r.t); if (n !== r.said) { r.said = n; game.audio.pickup && game.audio.pickup(); }
      hud(`<b style="font-size:40px">${n}</b>`);
      return;
    }
    if (was < 0) game.audio.gate ? game.audio.gate() : 0;
    while (r.trail.length / 3 <= r.t / GHOST_STEP && r.trail.length / 3 <= GHOST_MAX) r.trail.push(Math.round(p.pos.x * 10), Math.round(p.pos.y * 10), Math.round(p.pos.z * 10));
    const n = r.c.pts.length, q = r.c.pts[r.i % n], dx = q.x - p.pos.x, dz = q.z - p.pos.z, d = Math.hypot(dx, dz);
    if (r.ring) r.ring.userData.mat.opacity = 0.7 + Math.sin(r.t * 6) * 0.25;
    if (r.ghost) { const g = ghostAt(r.rec.g, r.t); r.ghost.position.set(...g); r.ghost.visible = Math.hypot(g[0] - p.pos.x, g[2] - p.pos.z) > 1.2; }
    if (d < 3 && Math.abs(p.pos.y - q.y) < 7) {
      (r.split || (r.split = [])).push(+r.t.toFixed(1));
      const os = r.rec && r.rec.split && r.rec.split[r.i - 1];
      r.gap = os ? r.t - os : null;
      game.particles.colorBurst(q.x, q.y + 2.4, q.z, 0xffd84a, 24, 5, 1);
      game.audio.pickup && game.audio.pickup();
      if (r.i >= n) return finish();
      r.i++; aim();
    }
    if (r.t > Math.max(180, r.c.goal[r.mode][2] * 3)) return stop('🏁 時間太久了，比賽結束。隨時可以再來挑戰');
    // 方向箭頭：相對於玩家面向
    const rel = Math.atan2(dx, -dz) + p.yaw, k = ((Math.round(rel / (Math.PI / 4)) % 8) + 8) % 8;
    hud(`<b>${fmtTime(r.t)}</b>${r.rec ? `　<span style="font-size:15px">最佳 ${fmtTime(r.rec.t)}</span>` : ''}<br>光圈 ${r.i}／${n}　${ARROW[k]} ${Math.round(d)} 格${r.gap !== null ? `　<span style="color:${r.gap <= 0 ? '#7fe08a' : '#ff9a8a'}">${Math.abs(r.gap) < 0.05 ? '平手' : `${r.gap < 0 ? '領先' : '落後'} ${Math.abs(r.gap).toFixed(1)} 秒`}</span>` : ''}`);
  }

  // ---------- 旗子：靠近村鎮才放；對著它按「使用」 ----------
  const prevUse = game.tryUseEntity;
  game.tryUseEntity = () => {
    if (prevUse && prevUse()) return true;
    if (!flag || R.race) return false;
    const cam = game.camera, dir = cam.getWorldDirection(new THREE.Vector3()), to = flag.position.clone().setY(flag.position.y + 1.6).sub(cam.position), t = to.dot(dir);
    if (t < 0 || t > 5) return false;
    const off = to.addScaledVector(dir, -t);
    if (Math.hypot(off.x, off.z) > 1.1 || Math.abs(off.y) > 2) return false;
    openFlag(flag.userData.c);
    return true;
  };
  let chk = 0, told = null;
  game.addUpdater((dt) => {
    const p = game.player;
    if (!p || !game.world) return;
    tickFight(dt); tickRace(dt);
    if (flag) flag.userData.cloth.rotation.y = Math.sin(performance.now() / 300) * 0.25;
    if ((chk -= dt) > 0) return;
    chk = 1;
    const t = (game.towns || []).find((x) => Math.hypot(x.x - p.pos.x, x.z - p.pos.z) < x.r + 70), c = t ? courseOf(t) : null;
    if (flag && (!c || flag.userData.c !== c)) clearFlag();
    if (c && !flag && game.world.isReady(c.pts[0].x, c.pts[0].z)) flag = makeFlag(c);
    if (flag) {
      const y = game.world.surfaceY(Math.floor(flag.position.x), Math.floor(flag.position.z));
      if (y > 0 && Math.abs(y - c.pts[0].y) < 4) flag.position.y = y;
      if (told !== c.sig && !R.race && flag.position.distanceTo(p.pos) < 10) { told = c.sig; game.hud.toast(`🏁 這裡是${c.name}賽道的起跑旗，對著旗子按「使用」就能挑戰`, 'good'); }
    }
  });
  R.marks = () => {
    const out = [];
    if (flag) out.push({ x: flag.position.x, z: flag.position.z, icon: '🏁', name: flag.userData.c.name + '賽道' });
    if (R.race) { const q = R.race.c.pts[R.race.i % R.race.c.pts.length]; out.push({ x: q.x, z: q.z, icon: '⭕', name: '下一個光圈' }); }
    return out;
  };

  // ==================== 紀錄頁 ====================
  R.html = () => {
    const boss = Object.entries(R.d.boss).sort((a, b) => a[1].t - b[1].t);
    const races = (game.towns || []).map((t) => courseOf(t)).filter(Boolean);
    const q = (game.quiz && game.quiz.record.best) || {}, S = { chinese: '國語', math: '數學', science: '自然', social: '社會', english: '英語' };
    const tw = game.tower && game.tower.d, rd = game.raid && game.raid.d;
    const td = 'style="padding:5px 10px 5px 0"';
    return `<h3>⚔ 討伐計時</h3><p class="muted">從魔物滿血時的第一下攻擊開始，到打倒為止。倒下、離開太遠讓魔物消失、關掉遊戲，或有隊友幫忙，就不列入紀錄。答題和暫停時不計時。</p>
      ${boss.length ? `<table style="width:100%;font-size:17px">${boss.map(([k, r]) => `<tr><td ${td}><b>${esc(R.nameOf(k))}</b></td><td ${td} align="right"><b style="color:#ffd84a">${fmtTime(r.t)}</b></td><td ${td} class="muted">${esc(r.w || '')}</td><td class="muted">${r.day}</td></tr>`).join('')}</table>` : '<p>還沒有紀錄。一口氣打倒一隻大型魔物，就會記下時間。</p>'}
      <h3>🏁 競速賽道</h3><p class="muted">每座村鎮外面都有起跑旗，地圖上靠近村鎮時會顯示 🏁。</p>
      <table style="width:100%;font-size:17px"><tr class="muted"><td></td><td>🏃 跑步賽</td><td>🐾 騎乘賽</td></tr>${races.map((c) => `<tr><td ${td}><b>${esc(c.name)}</b></td>${Object.keys(MODES).map((m) => { const r = recOf(c, m); return `<td ${td}>${r ? `${MEDAL[medalOf(c, m, r.t)] || ''} <b style="color:#ffd84a">${fmtTime(r.t)}</b>` : `<span class="muted">金牌 ${fmtTime(c.goal[m][0])}</span>`}</td>`; }).join('')}</tr>`).join('')}</table>
      <h3>🏆 其他紀錄</h3><p>🗼 試煉之塔最高：<b>${(tw && tw.all) || 0} 層</b>　🛡 守住夜襲：<b>${(rd && rd.wins) || 0} 次</b></p>
      <p>📚 最高連續答對：${Object.entries(S).map(([k, n]) => `${n} <b>${q[k] || 0}</b>`).join('　')}</p>`;
  };

  // ==================== 存檔 ====================
  const reset = () => { stop(); clearFlag(); R.fight = null; told = null; courses.clear(); };
  const prevCreated = game.onWorldCreated;
  game.onWorldCreated = () => { reset(); prevCreated && prevCreated(); };
  game.saveHandlers.push((d) => { d.records = R.d; });
  game.loadHandlers.push((d) => { const r = d.records || {}; R.d = { boss: r.boss || {}, race: r.race || {} }; });
  game.newGameHandlers.push(() => { R.d = { boss: {}, race: {} }; });
  return R;
}
