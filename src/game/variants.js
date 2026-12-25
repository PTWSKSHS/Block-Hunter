// 強化個體：打倒過的大型魔物，再次出現時有機會變成強化版（更壯、更快、多兩個招式、屬性不同），可以剝到「結晶」
// 結晶用途：打造護符，或在鍛造台「重煉」把裝備提升成精良／傳說
import * as THREE from 'three';
import { hash2 } from '../engine/noise.js';
import { ITEMS } from './items.js';

export const VARIANTS = {
  rage: { name: '狂暴', el: null, color: 0xff3a3a, drop: 'rage_crystal', cool: 0.7, attacks: [
    { type: 'leap', name: '狂暴連躍', damage: 7, radius: 4.5, windup: 0.7, cooldown: 7, minDist: 4, maxDist: 18, recover: 0.8 },
    { type: 'roar', name: '震天怒吼', damage: 3, radius: 9, knock: 14, windup: 0.8, cooldown: 11, maxDist: 8, recover: 0.8 }] },
  frost: { name: '冰原', el: 'ice', color: 0x9fe8ff, drop: 'tundra_crystal', attacks: [
    { type: 'breath', name: '極寒吐息', element: 'ice', damage: 2, range: 11, angle: 30, duration: 2, windup: 0.9, cooldown: 8, maxDist: 11, recover: 1 },
    { type: 'rain', name: '冰柱墜落', element: 'ice', damage: 5, count: 6, spread: 8, radius: 2.2, windup: 1, delay: 0.9, cooldown: 10, maxDist: 28, recover: 1 }] },
  magma: { name: '熔岩', el: 'fire', color: 0xff7020, drop: 'magma_crystal', attacks: [
    { type: 'projectile', name: '熔岩連彈', element: 'fire', damage: 5, count: 4, spread: 5, radius: 2, size: 0.8, windup: 0.9, cooldown: 7, minDist: 5, maxDist: 26, recover: 0.9 },
    { type: 'rain', name: '火山落石', element: 'fire', damage: 5, count: 6, spread: 9, radius: 2.3, windup: 1.1, delay: 0.9, cooldown: 11, maxDist: 28, recover: 1 }] },
  storm: { name: '雷霆', el: 'thunder', color: 0xffe040, drop: 'storm_crystal', attacks: [
    { type: 'rain', name: '雷霆連落', element: 'thunder', damage: 5, count: 8, spread: 9, radius: 1.9, windup: 0.9, delay: 0.8, cooldown: 9, maxDist: 28, recover: 0.9 },
    { type: 'roar', name: '放電衝擊', element: 'thunder', damage: 4, radius: 8, knock: 10, windup: 0.8, cooldown: 9, maxDist: 7, recover: 0.9 }] },
  shade: { name: '暗影', el: 'dark', color: 0x9a5ae0, drop: 'shade_crystal', attacks: [
    { type: 'projectile', name: '暗影飛刃', element: 'dark', damage: 5, count: 5, spread: 6, radius: 1.8, size: 0.7, windup: 0.8, cooldown: 7, minDist: 5, maxDist: 26, recover: 0.8 },
    { type: 'breath', name: '吞光黑霧', element: 'dark', damage: 2, range: 10, angle: 36, duration: 1.8, windup: 0.9, cooldown: 9, maxDist: 10, recover: 1 }] },
};
export const CRYSTALS = Object.values(VARIANTS).map((v) => v.drop);
const CHANCE = 0.4;

// 這個巢穴現在的魔物是哪一種強化個體（沒有就是 null）。打倒過才會出現；同一輪不會變來變去
// 線上世界用共同的日期決定，大家看到的才會一樣
export function variantOf(game, key, def) {
  if (!game.stats || !(game.stats.d.kills[key] > 0) || !def || def.special) return null;
  const st = (game.bossState || {})[key] || {}, salt = [...key].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7) % 99991;
  const round = game.online ? Math.floor(game.day / 2) : (st.defeatedDay || 0) + game.stats.d.kills[key] * 13;
  if (hash2(game.seed + salt, round, 501) >= CHANCE) return null;
  const list = Object.keys(VARIANTS).filter((k) => VARIANTS[k].el !== def.element);
  return list[Math.floor(hash2(game.seed + salt, round, 502) * list.length)];
}

// 把一隻大型魔物變成強化個體（id 是 null 就變回普通）；打到一半換也可以，血量比例不變
export function setVariant(b, id) {
  if ((b.variant || null) === (id || null)) return;
  const base = b.baseDef || (b.baseDef = b.def), ratio = b.hp / b.maxHp, V = id && VARIANTS[id];
  if (b.aura) { b.group.remove(b.aura); b.aura.traverse((o) => { if (o.material) { o.material.dispose(); o.geometry.dispose(); } }); b.aura = null; }
  if (!b.plainColors) b.plainColors = b.baseColors.map((c) => c.clone());
  b.variant = V ? id : null;
  if (!V) {
    b.def = base; b.variantEl = null; b.cool = 1;
  } else {
    const up = (a) => ({ ...a, damage: a.damage ? Math.round(a.damage * 1.3 * 10) / 10 : a.damage, cooldown: (a.cooldown || 4) * (V.cool || 0.9) });
    // 在水裡的魔物不會跳；撲擊換成咆哮以外的招式就好
    const extra = V.attacks.filter((a) => !(base.swim && a.type === 'leap')).map((a) => ({ ...a, weight: 1.3 }));
    b.def = { ...base, name: V.name + base.name, hp: Math.round(base.hp * 1.6), speed: (base.speed || 2.4) * 1.12, enrageAt: Math.min(0.7, (base.enrageAt || 0.4) + 0.15), element: V.el || base.element,
      attacks: [...(base.attacks || []).map(up), ...extra], carve: [[V.drop, 0.4], ...(base.carve || [])], carveTimes: (base.carveTimes || 3) + 1,
      parts: base.parts && Object.fromEntries(Object.entries(base.parts).map(([k, p]) => [k, { ...p, hp: Math.round(p.hp * 1.3) }])) };
    b.variantEl = V.el;
    // 身邊繞著發光的結晶，遠遠就看得出來
    b.aura = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.16), new THREE.MeshBasicMaterial({ color: V.color })), a = i / 6 * Math.PI * 2;
      m.scale.y = 1.7; m.position.set(Math.cos(a) * (b.radius / b.S + 0.5), b.height / b.S * (0.45 + (i % 3) * 0.2), Math.sin(a) * (b.radius / b.S + 0.5));
      b.aura.add(m);
    }
    b.group.add(b.aura);
  }
  b.name = b.def.name; b.maxHp = b.def.hp; b.hp = b.maxHp * ratio;
  b.attacks = b.def.attacks.slice();
  b.useElementColor();
  const tint = V && new THREE.Color(V.color);
  b.baseColors = b.plainColors.map((c) => (V ? c.clone().lerp(tint, 0.38) : c.clone()));
  b.hittables.forEach((m, i) => { m.material.color.copy(b.baseColors[i]); m.userData.baseColor = m.material.color.clone(); });
}

// 打倒強化個體的獎勵
export function variantDefeated(game, b) {
  const V = VARIANTS[b.variant]; if (!V) return;
  const d = game.stats.d.variants || (game.stats.d.variants = {});
  d[b.variant] = (d[b.variant] || 0) + 1;
  game.inv.add(V.drop, 1); game.hud.pickup(V.drop, 1);
  game.growth && game.growth.addXp(80, '打倒強化個體');
  game.hud.toast(`💠 打倒強化個體「${b.name}」！得到${ITEMS[V.drop].name}，素材堆裡還可能剝到更多`, 'big');
  game.stats.unlock('variant1');
  if (Object.keys(VARIANTS).every((k) => d[k])) game.stats.unlock('variant5');
}

// ---------- 重煉：普通 → 精良 → 傳說 ----------
export const REFINE = [{ n: 2, gold: 20 }, { n: 4, gold: 50 }];
const fineOf = (s) => (s.fine ? (s.fine === 2 ? 2 : 1) : 0);
const isGear = (it) => !!(it && (it.weapon || it.armor || it.shield || it.type === 'shield') && it.durability);
export function refineList(inv) {
  const all = [...inv.slots.map((s, i) => [s, 'inv:' + i]), ...Object.entries(inv.armor).map(([k, s]) => [s, 'armor:' + k])];
  return all.filter(([s]) => s && isGear(ITEMS[s.id]) && fineOf(s) < 2);
}
export const crystalCount = (inv) => CRYSTALS.reduce((n, id) => n + inv.count(id), 0);
export const refineCost = (s) => REFINE[fineOf(s)];
export const canRefine = (inv, s) => { const c = refineCost(s); return !!c && crystalCount(inv) >= c.n && inv.count('gold_coin') >= c.gold; };
export function doRefine(game, ref) {
  const [k, v] = ref.split(':'), inv = game.inv, s = k === 'armor' ? inv.armor[v] : inv.slots[+v];
  if (!s || !isGear(ITEMS[s.id]) || !canRefine(inv, s)) return false;
  const c = refineCost(s);
  // 先用數量最多的結晶，把少的留下來做護符
  for (let n = c.n; n > 0; n--) inv.remove(CRYSTALS.reduce((a, b) => (inv.count(b) > inv.count(a) ? b : a)), 1);
  inv.remove('gold_coin', c.gold);
  s.fine = fineOf(s) + 1;
  inv.changed(); game.updateArmor && game.updateArmor();
  game.audio.craft(); game.audio.bigHit();
  game.hud.toast(`✨ 重煉成功！${ITEMS[s.id].name}變成「${s.fine === 2 ? '傳說' : '精良'}」品質`, 'big');
  if (s.fine === 2 && game.stats) game.stats.unlock('legend');
  return true;
}
