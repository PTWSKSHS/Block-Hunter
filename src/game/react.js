// 元素互動：屬性攻擊、元素瓶和環境會互相影響（火燒草、冰結水面、雷電在水裡導電……）
// 所有地形變化都是暫時的：冰會融化、燒掉的草會長回來；只燒野外花草，不會燒到玩家蓋的東西
// 暫時的方塊不寫進存檔，線上世界也只有自己看得到（world.setTemp）
import * as THREE from 'three';
import { B, BLOCKS } from '../engine/blocks.js';
import { matchup, mobElement, itemElement } from './elements.js';
import { esc } from '../ui/panel.js';

// 每一種互動附一句自然小知識，第一次發生時顯示；圖鑑「屬性」頁可以複習
export const REACTIONS = {
  burn: { icon: '🔥', name: '野草燃燒', how: '火＋花草', fact: '燃燒要有三個條件：可燃物、氧氣，還有夠高的溫度。少了一個，火就燒不起來。' },
  douse: { icon: '💧', name: '清水滅火', how: '水＋火焰', fact: '水能讓溫度降低，火就熄了。但是油鍋起火不能潑水，要蓋上鍋蓋隔絕空氣。' },
  blow: { icon: '🌪', name: '強風吹熄', how: '風＋火焰', fact: '風會把小火苗的熱帶走，所以蠟燭吹得熄；但大火遇到風反而會燒得更旺。' },
  freeze: { icon: '❄', name: '水面結冰', how: '冰＋水面', fact: '水的溫度降到 0°C 會開始結冰。冰比水輕，所以會浮在水面上。' },
  melt: { icon: '♨', name: '冰塊融化', how: '火＋冰塊', fact: '冰受熱會融化成水，水再受熱會變成水蒸氣，這就是水的三態變化。' },
  cool: { icon: '🌋', name: '岩漿冷卻', how: '冰或水＋岩漿', fact: '岩漿冷卻後會變成堅硬的火成岩，玄武岩就是其中一種。' },
  shock: { icon: '⚡', name: '水面導電', how: '雷＋水裡', fact: '自然界的水裡溶有礦物質，所以會導電。打雷時要趕快離開水邊！' },
  chain: { icon: '💦', name: '濕身觸電', how: '雷＋淋濕的魔物', fact: '身體濕了更容易觸電，所以手濕的時候不可以碰插座和電器。' },
  water: { icon: '🌱', name: '灌溉田地', how: '水＋耕地', fact: '植物的根會吸收土壤裡的水分和養分，再由莖運送到葉子。' },
};
const ICE_TIME = 40, GROW_TIME = 90, MAX_FIRE = 40;
const COLOR = { fire: 0xff6a20, ice: 0xbff4ff, thunder: 0xffe14a, water: 0x4aa0ff, wind: 0xb8f0e0 };
const BOTTLE_R = 3;

export function reactionsHTML(game) {
  const d = (game.stats.d.react) || {};
  return `<h3>🧪 元素互動 ${Object.keys(REACTIONS).filter((k) => d[k]).length}／${Object.keys(REACTIONS).length}</h3>
    <p class="muted">用有屬性的武器、魔法，或丟出元素瓶來試試看。冰會融化、草會長回來，也不會燒到你蓋的房子。</p>`
    + Object.entries(REACTIONS).map(([k, r]) => `<div class="book-item" style="opacity:${d[k] ? 1 : 0.6}">${d[k] ? r.icon : '❔'} <b>${esc(r.name)}</b> <span class="muted">${esc(r.how)}</span><div class="e">${d[k] ? esc(r.fact) : '還沒有發現。'}</div></div>`).join('');
}

export function setupReact(game) {
  const R = game.react = { fires: [], temps: [], shots: [] };
  const W = () => game.world;
  const isPlant = (id) => id > 0 && !!BLOCKS[id].plant && !BLOCKS[id].light;     // 會發光的花草不怕火
  const kOf = (x, y, z) => x + ',' + y + ',' + z;
  const raining = (p) => {
    const w = game.weather;
    if (!w || w.kind === 'clear') return false;
    const b = W().gen.biomeAt(Math.floor(p.x), Math.floor(p.z));
    return ![1, 2, 5].includes(b) && W().surfaceY(Math.floor(p.x), Math.floor(p.z)) <= p.y + 2.2;     // 雪原、熔岩、沙漠不下雨；有屋頂淋不到
  };
  const inWater = (m) => { const x = Math.floor(m.pos.x), y = Math.floor(m.pos.y + 0.2), z = Math.floor(m.pos.z); return W().getBlock(x, y, z) === B.WATER || W().getBlock(x, y - 1, z) === B.WATER; };
  const foes = () => game.mobs.list.filter((m) => m.alive && !m.owned);
  const burst = (x, y, z, el, n = 8) => game.particles.colorBurst(x, y, z, COLOR[el], n, 3, 0.8);

  // 發現新的互動
  function found(id) {
    const d = game.stats.d.react || (game.stats.d.react = {}), first = !d[id];
    d[id] = (d[id] || 0) + 1;
    if (!first) return;
    const r = REACTIONS[id];
    game.hud.toast(`🧪 發現元素互動「${r.name}」！${r.fact}`, 'big');
    game.growth && game.growth.addXp(20, '發現元素互動');
    game.stats.unlock('react1');
    if (Object.keys(REACTIONS).every((k) => d[k])) game.stats.unlock('react9');
  }

  // ---------- 暫時的方塊 ----------
  const inPlayer = (x, y, z) => { const p = game.player.pos; return Math.abs(p.x - x - 0.5) < 0.82 && Math.abs(p.z - z - 0.5) < 0.82 && p.y < y + 1 && p.y + 1.8 > y; };
  function temp(x, y, z, id, time) {
    if (!W().setTemp(x, y, z, id)) return false;
    const old = R.temps.find((t) => t.x === x && t.y === y && t.z === z);
    if (old) old.t = time; else R.temps.push({ x, y, z, t: time });
    return true;
  }
  function tickTemps(dt) {
    const done = [];
    const p = game.player.pos;
    for (const t of R.temps) {
      if ((t.t -= dt) > 0) continue;
      const cur = W().temp.get(kOf(t.x, t.y, t.z));
      if (cur) {
        // 站在冰上時先不融化；要變回實心方塊時，玩家在裡面也先等一等
        if (BLOCKS[cur.id].solid && Math.abs(p.x - t.x - 0.5) < 1.3 && Math.abs(p.z - t.z - 0.5) < 1.3 && Math.abs(p.y - t.y - 1) < 1.2) { t.t = 2; continue; }
        if (BLOCKS[cur.orig].solid && inPlayer(t.x, t.y, t.z)) { t.t = 2; continue; }
      }
      done.push(t);
    }
    if (!done.length) return;
    R.temps = R.temps.filter((t) => !done.includes(t));
    W().batch(() => { for (const t of done) W().clearTemp(t.x, t.y, t.z); });
  }

  // ---------- 火 ----------
  const flameGeo = new THREE.ConeGeometry(0.34, 1, 5), coreGeo = new THREE.ConeGeometry(0.2, 0.6, 5);
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xff7a20, transparent: true, opacity: 0.85 }), coreMat = new THREE.MeshBasicMaterial({ color: 0xffe070 });
  function ignite(x, y, z, gen) {
    if (R.fires.length >= MAX_FIRE || R.fires.some((f) => f.x === x && f.y === y && f.z === z)) return false;
    if (!isPlant(W().getBlock(x, y, z))) return false;
    const mesh = new THREE.Group(), a = new THREE.Mesh(flameGeo, flameMat), b = new THREE.Mesh(coreGeo, coreMat);
    a.position.y = 0.45; b.position.y = 0.3; mesh.add(a, b); mesh.position.set(x + 0.5, y, z + 0.5);
    game.scene.add(mesh);
    R.fires.push({ x, y, z, t: 0, gen, mesh, spread: false });
    return true;
  }
  const putOut = (f) => { game.scene.remove(f.mesh); R.fires.splice(R.fires.indexOf(f), 1); };
  let hurtT = 0;
  function tickFires(dt) {
    if (!R.fires.length) return;
    hurtT -= dt;
    const bite = hurtT <= 0; if (bite) hurtT = 0.8;
    const p = game.player.pos, ends = [];
    for (const f of [...R.fires]) {
      f.t += dt;
      const s = 0.8 + Math.sin(f.t * 14 + f.x) * 0.2; f.mesh.scale.set(s, 0.8 + Math.sin(f.t * 11 + f.z) * 0.3, s);
      if (!f.spread && f.t > 0.7) {
        f.spread = true;
        // 下雨時花草是濕的，火傳不出去
        if (f.gen > 0 && !raining({ x: f.x, y: f.y, z: f.z })) for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let dy = -1; dy <= 1; dy++) if (Math.random() < 0.75) ignite(f.x + dx, f.y + dy, f.z + dz, f.gen - 1);
      }
      if (bite) {
        for (const m of foes()) if (Math.hypot(m.pos.x - f.x - 0.5, m.pos.z - f.z - 0.5) < 0.9 + m.radius && Math.abs(m.pos.y - f.y) < 1.5 && mobElement(m) !== 'fire') { m.burnT = Math.max(m.burnT || 0, 2); m.burnDmg = Math.max(m.burnDmg || 0, 2); }
        if (Math.hypot(p.x - f.x - 0.5, p.z - f.z - 0.5) < 0.8 && Math.abs(p.y - f.y) < 1.2) game.player.damage(1, '野火');
      }
      if (f.t > 2.6) { putOut(f); ends.push(f); }
    }
    if (ends.length) W().batch(() => { for (const f of ends) if (isPlant(W().getBlock(f.x, f.y, f.z))) temp(f.x, f.y, f.z, B.AIR, GROW_TIME + Math.random() * 30); });
  }
  function fire(pos, r, gen) {
    const bx = Math.floor(pos.x), by = Math.floor(pos.y), bz = Math.floor(pos.z), n = Math.ceil(r);
    let lit = 0, melted = 0;
    W().batch(() => {
      for (let dx = -n; dx <= n; dx++) for (let dz = -n; dz <= n; dz++) {
        if (Math.hypot(dx, dz) > r) continue;
        for (let dy = -2; dy <= 1; dy++) {
          const x = bx + dx, y = by + dy, z = bz + dz, id = W().getBlock(x, y, z);
          if (id === B.ICE) {
            if (W().temp.has(kOf(x, y, z))) { W().clearTemp(x, y, z); melted++; } else if (temp(x, y, z, B.WATER, ICE_TIME)) melted++;
            game.particles.colorBurst(x + 0.5, y + 1, z + 0.5, 0xffffff, 3, 1.5, 0.6);
          } else if (isPlant(id) && ignite(x, y, z, gen)) lit++;
        }
      }
    });
    if (lit) { found('burn'); if (raining(pos)) R.tell('rain', '🌧 下雨天花草濕濕的，火傳不出去'); }
    if (melted) found('melt');
  }
  function extinguish(pos, r, id) {
    let n = 0;
    for (const f of [...R.fires]) if (Math.hypot(f.x + 0.5 - pos.x, f.z + 0.5 - pos.z) <= r + 0.5) { game.particles.colorBurst(f.x + 0.5, f.y + 0.6, f.z + 0.5, 0xe8f0f8, 4, 2, 0.6); putOut(f); n++; }
    if (n) found(id);
  }
  R.told = {};
  R.tell = (k, msg) => { if (!R.told[k]) { R.told[k] = 1; game.hud.toast(msg); } };

  // ---------- 冰、水 ----------
  function chill(pos, r, el) {
    const bx = Math.floor(pos.x), by = Math.floor(pos.y), bz = Math.floor(pos.z), n = Math.ceil(r);
    const big = game.boss && game.boss.alive && game.boss.def.swim ? game.boss : null;       // 不把會游泳的大型魔物凍在水裡
    let ice = 0, rock = 0, wet = 0;
    W().batch(() => {
      for (let dx = -n; dx <= n; dx++) for (let dz = -n; dz <= n; dz++) {
        if (Math.hypot(dx, dz) > r) continue;
        const x = bx + dx, z = bz + dz;
        for (let y = by + 1; y >= by - 2; y--) {
          const id = W().getBlock(x, y, z);
          if (el === 'water' && (id === B.SOIL || id === B.SOIL_WET)) { if (id === B.SOIL) wet++; game.farming.wet(x, y, z); break; }
          if ((id !== B.WATER && id !== B.LAVA) || W().getBlock(x, y + 1, z) !== B.AIR || inPlayer(x, y, z)) continue;
          if (id === B.LAVA) { if (temp(x, y, z, B.BASALT, ICE_TIME)) rock++; }
          else if (el === 'ice' && !(big && Math.hypot(big.pos.x - x, big.pos.z - z) < big.radius + 3) && !W().temp.has(kOf(x, y, z)) && temp(x, y, z, B.ICE, ICE_TIME)) ice++;
          break;
        }
      }
    });
    if (ice) { found('freeze'); burst(pos.x, pos.y + 0.5, pos.z, 'ice', 14); }
    if (rock) { found('cool'); game.particles.colorBurst(pos.x, pos.y + 1, pos.z, 0xe0e0e0, 16, 3, 1); }
    if (wet) found('water');
  }

  // ---------- 雷：在同一片水裡傳開 ----------
  function shock(pos, power, byBoss) {
    const bx = Math.floor(pos.x), by = Math.floor(pos.y), bz = Math.floor(pos.z);
    let start = null;
    for (let y = by + 1; y >= by - 2 && !start; y--) for (const [dx, dz] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (W().getBlock(bx + dx, y, bz + dz) === B.WATER) { start = [bx + dx, y, bz + dz]; break; }
    if (!start) return false;
    const y = start[1], seen = new Set([start[0] + ',' + start[2]]), q = [[start[0], start[2]]];
    for (let i = 0; i < q.length && q.length < 200; i++) {
      const [x, z] = q[i];
      if (Math.random() < 0.3) burst(x + 0.5, y + 0.95, z + 0.5, 'thunder', 2);
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, nz = z + dz, k = nx + ',' + nz;
        if (seen.has(k) || Math.hypot(nx - bx, nz - bz) > 7 || W().getBlock(nx, y, nz) !== B.WATER) continue;
        seen.add(k); q.push([nx, nz]);
      }
    }
    const inside = (p) => seen.has(Math.floor(p.x) + ',' + Math.floor(p.z)) && Math.abs(p.y - y) < 3;
    let n = 0;
    if (!byBoss) for (const m of foes()) if (inWater(m) && inside(m.pos)) { zap(m, power); n++; }
    if (game.player.inWater && inside(game.player.pos)) { if (game.player.damage(byBoss ? 4 : 2, '水裡的電流')) { n++; game.hud.toast('⚡ 水會導電！打雷時快離開水裡', 'warn'); } }
    found('shock');
    return true;
  }
  function zap(m, power) {
    const pt = m.pos.clone(); pt.y += m.height * 0.6;
    const dmg = Math.max(1, Math.round(power * matchup('thunder', mobElement(m)).mult));
    burst(pt.x, pt.y, pt.z, 'thunder', 10);
    m.damage(dmg, 'body', game);
    game.combat.damageNumber(pt, dmg, 'weak');
    if (m.alive && !m.isBoss) m.stunT = Math.max(m.stunT || 0, 1);
  }

  // ---------- 對外：某個地方發生了某種屬性的攻擊 ----------
  // o.r 範圍、o.power 雷電傷害、o.mob 被打到的魔物、o.boss 大型魔物使出的（只影響環境和玩家）
  let busy = false;
  const cds = {};
  R.at = (el, pos, o = {}) => {
    if (!COLOR[el] || busy || !game.world || !game.stats) return;
    const now = performance.now(), ck = el + (o.boss ? 'b' : '') + (o.mob ? 'm' : '');
    if (!o.free && now - (cds[ck] || 0) < 250) return;
    cds[ck] = now;
    busy = true;
    try {
      const r = o.r || 1.6, m = o.mob && o.mob.alive ? o.mob : null, power = o.power || 5;
      if (el === 'fire') fire(pos, r, o.boss ? 1 : 4);
      else if (el === 'ice') { extinguish(pos, r, 'douse'); if (!(o.boss && o.boss.def.swim)) chill(pos, r, 'ice'); if (m && m.wetT > 0 && !m.isBoss) { m.stunT = Math.max(m.stunT || 0, 2); m.wetT = 0; } }
      else if (el === 'water') {
        extinguish(pos, r + 1, 'douse'); chill(pos, r, 'water');
        if (!o.boss) for (const x of foes()) if (x === m || Math.hypot(x.pos.x - pos.x, x.pos.z - pos.z) < r + x.radius) { x.wetT = 8; x.burnT = 0; }
      } else if (el === 'wind') extinguish(pos, r + 2, 'blow');
      else if (el === 'thunder') {
        const wet = m && (m.wetT > 0 || (raining(m.pos) && !inWater(m)));
        if (!shock(pos, power, o.boss) && wet) {
          // 濕掉的魔物：電流傳給旁邊也濕掉的
          let n = 0;
          for (const x of foes()) if ((x === m || ((x.wetT > 0 || raining(x.pos)) && x.pos.distanceTo(m.pos) < 5 + x.radius)) && n < 6) { zap(x, power); n++; }
          found('chain');
        }
      }
    } finally { busy = false; }
  };

  // ---------- 元素瓶：丟出去，碰到東西就破掉 ----------
  R.use = () => {
    const it = game.inv.heldItem;
    if (!it || !it.bottle) return false;
    const dir = game.camera.getWorldDirection(new THREE.Vector3()), pos = game.camera.position.clone().addScaledVector(dir, 0.6);
    const mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.17), new THREE.MeshBasicMaterial({ color: COLOR[it.bottle] }));
    mesh.position.copy(pos); game.scene.add(mesh);
    const vel = dir.multiplyScalar(15); vel.y += 3;
    R.shots.push({ el: it.bottle, pos, vel, mesh, t: 4 });
    game.inv.consumeHeld(1);
    game.heldView && game.heldView.swing(); game.audio.swing && game.audio.swing();
    return true;
  };
  function tickShots(dt) {
    const d = new THREE.Vector3();
    for (const s of [...R.shots]) {
      s.t -= dt; s.vel.y -= 16 * dt;
      const len = s.vel.length() * dt; d.copy(s.vel).normalize();
      const hit = game.mobs.raycast(s.pos, d, len), wb = !hit && W().raycast(s.pos, d, len);
      s.pos.addScaledVector(d, hit ? hit.dist : wb ? Math.max(0, wb.dist - 0.1) : len);
      s.mesh.position.copy(s.pos); s.mesh.rotation.x += dt * 9; s.mesh.rotation.z += dt * 6;
      const id = W().getBlock(Math.floor(s.pos.x), Math.floor(s.pos.y), Math.floor(s.pos.z));
      if (!hit && !wb && s.t > 0 && !(id > 0 && BLOCKS[id].liquid)) continue;
      R.shots.splice(R.shots.indexOf(s), 1);
      game.scene.remove(s.mesh); s.mesh.geometry.dispose(); s.mesh.material.dispose();
      burst(s.pos.x, s.pos.y + 0.2, s.pos.z, s.el, 26);
      game.audio.breakBlock && game.audio.breakBlock(null);
      const mob = hit ? hit.mob : null;
      for (const m of foes()) if (m === mob || m.pos.distanceTo(s.pos) < 2 + m.radius) {
        const mu = matchup(s.el, mobElement(m)), dmg = Math.round((s.el === 'water' ? 2 : 8) * mu.mult), pt = m.pos.clone(); pt.y += m.height * 0.6;
        m.damage(dmg, 'body', game); game.combat.damageNumber(pt, dmg, mu.kind === 'weak' ? 'weak' : '');
        if (m.alive && s.el === 'ice' && !m.isBoss) m.stunT = Math.max(m.stunT || 0, 1.5);
        if (m.alive && s.el === 'fire' && mobElement(m) !== 'fire') { m.burnT = 3; m.burnDmg = Math.max(m.burnDmg || 0, 2); }
      }
      R.at(s.el, s.pos, { r: BOTTLE_R, power: 12, mob: mob || foes().find((m) => m.pos.distanceTo(s.pos) < 2 + m.radius), free: true });
    }
  }

  // 揮空的屬性近戰武器，也能影響前面的地面或水面
  R.swing = (w, dir) => {
    if (!w.weapon || (w.cls && w.cls.ranged)) return;
    const el = itemElement(w.it), p = game.camera.position;
    if (el) R.at(el, { x: p.x + dir.x * 2.6, y: p.y + dir.y * 2.6 - 0.4, z: p.z + dir.z * 2.6 }, { power: w.damage * 0.5 });
  };

  game.addUpdater((dt) => {
    if (!game.world || !game.player) return;
    tickShots(dt); tickFires(dt); tickTemps(dt);
    for (const m of game.mobs.list) if (m.wetT > 0) { m.wetT -= dt; if (Math.random() < dt * 5) game.particles.colorBurst(m.pos.x, m.pos.y + m.height * 0.7, m.pos.z, COLOR.water, 1, 1, 0.5); }
  });
  const reset = () => {
    for (const f of [...R.fires]) putOut(f);
    for (const s of R.shots) game.scene.remove(s.mesh);
    R.shots = []; R.temps = []; R.told = {};
  };
  const prev = game.onWorldCreated;
  game.onWorldCreated = () => { reset(); prev && prev(); };
  return R;
}
