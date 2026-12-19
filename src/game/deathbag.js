// 遺落包：倒下時依「倒下懲罰」把部分物品留在原地，走回去就能撿回來
import * as THREE from 'three';
import { ITEMS } from './items.js';

const KEEP_TYPES = ['tool', 'armor', 'weapon'];   // 裝備類永遠不會掉

// 依難度從背包取出要掉落的物品
function takeDrops(inv, mode) {
  const drops = [];
  if (mode === 'easy') return drops;
  for (let i = 0; i < inv.slots.length; i++) {
    const s = inv.slots[i];
    if (!s || s.dur) continue;
    const type = ITEMS[s.id] && ITEMS[s.id].type;
    if (KEEP_TYPES.includes(type)) continue;
    const isCoin = s.id === 'gold_coin';
    if (mode === 'normal' && !isCoin) continue;
    const n = Math.floor(s.count / 2);
    if (n <= 0) continue;
    s.count -= n;
    if (s.count <= 0) inv.slots[i] = null;
    const d = drops.find((x) => x.id === s.id);
    if (d) d.count += n; else drops.push({ id: s.id, count: n });
  }
  inv.changed();
  return drops;
}

function dirText(from, to) {
  const dx = to.x - from.x, dz = to.z - from.z;
  const dist = Math.round(Math.hypot(dx, dz));
  if (dist < 4) return '';            // 會馬上自動撿回，不用提示
  if (dist < 8) return '就在附近';
  // 畫面座標：-z 是北
  const ang = (Math.atan2(dx, -dz) * 180 / Math.PI + 360) % 360;
  const names = ['北', '東北', '東', '東南', '南', '西南', '西', '西北'];
  return `在${names[Math.round(ang / 45) % 8]}方約 ${dist} 格`;
}

export function setupDeathBag(game) {
  let mesh = null;
  const clear = () => {
    if (mesh) { game.scene.remove(mesh); mesh.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); mesh = null; }
  };
  const build = () => {
    clear();
    const b = game.deathBag;
    if (!b) return;
    const g = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.45, 0.4), new THREE.MeshBasicMaterial({ color: 0x9a6a3a }));
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.08, 0.42), new THREE.MeshBasicMaterial({ color: 0xffd24a }));
    band.position.y = 0.1;
    // 光柱：遠遠就看得到
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 30, 8, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    beam.position.y = 15;
    g.add(box, band, beam);
    g.position.set(b.x, b.y + 0.25, b.z);
    game.scene.add(g);
    mesh = g;
  };

  // 倒下時呼叫：回傳給倒下畫面顯示的說明
  game.dropOnDeath = () => {
    const mode = (game.options && game.options.deathMode) || 'easy';
    const drops = takeDrops(game.inv, mode);
    // 挑戰：還沒用掉的經驗值也掉一半
    let xp = 0;
    if (mode === 'hard' && game.growth && game.growth.d.xp >= 2) { xp = Math.floor(game.growth.d.xp / 2); game.growth.d.xp -= xp; drops.push({ id: '__xp', count: xp }); }
    if (!drops.length) return mode === 'easy' ? '別擔心，背包裡的東西都還在。' : '這次身上沒有東西掉落。';
    const p = game.player.pos;
    let lostOld = false;
    if (game.deathBag && mode === 'normal') {
      // 標準：和還沒撿的遺落包合併
      for (const d of drops) { const o = game.deathBag.items.find((x) => x.id === d.id); if (o) o.count += d.count; else game.deathBag.items.push(d); }
      Object.assign(game.deathBag, { x: p.x, y: p.y, z: p.z });
    } else {
      lostOld = !!game.deathBag;   // 挑戰：舊的遺落包消失
      game.deathBag = { x: p.x, y: p.y, z: p.z, items: drops };
    }
    build();
    const list = game.deathBag.items.map((d) => d.id === '__xp' ? `經驗值 ${d.count}` : `${ITEMS[d.id] ? ITEMS[d.id].name : d.id} ×${d.count}`).join('、');
    return `${lostOld ? '上一個遺落包來不及撿，消失了……<br>' : ''}掉落的東西放在「遺落包」裡：${list}<br>回到倒下的地方（有光柱）就能撿回來。`;
  };

  game.addUpdater(() => {
    const b = game.deathBag;
    if (!b || !game.player || game.dead) return;
    if (mesh) mesh.children[0].rotation.y += 0.02;
    const p = game.player.pos;
    if (Math.hypot(p.x - b.x, p.y - b.y, p.z - b.z) > 1.8) return;
    const left = [];
    for (const d of b.items) {
      if (d.id === '__xp') { game.growth && game.growth.addXp(d.count, '撿回遺落包'); continue; }
      const r = game.inv.add(d.id, d.count); if (r > 0) left.push({ id: d.id, count: r });
    }
    if (left.length) { b.items = left; game.hud.toast('背包滿了，遺落包裡還有東西', 'warn'); return; }
    game.deathBag = null; clear();
    game.hud.toast('撿回遺落包了！', 'good');
    game.audio.pickup && game.audio.pickup();
  });

  game.deathBagHint = () => (game.deathBag && game.player ? dirText(game.player.pos, game.deathBag) : '');

  game.saveHandlers.push((d) => { d.deathBag = game.deathBag || null; });
  game.loadHandlers.push((d) => { game.deathBag = d.deathBag || null; build(); });
  game.newGameHandlers.push(() => { game.deathBag = null; clear(); });
}
