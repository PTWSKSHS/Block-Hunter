// 原創生物（data/creatures.json，由 Antigravity 設計）：
// 依資料組出方塊模型、播放動畫，依個性行動：
//   hostile 兇猛：看到玩家就主動攻擊
//   retaliate 被打反擊：平常溫和，被打後追著反擊，一陣子沒被打就冷靜
//   flee 被打逃跑：平常溫和，被打就逃
//   pack 群毆：平常溫和，打其中一隻，附近同種的會一起衝上來
// 模型部位可以用 shape（box 方塊、sphere 球、cylinder 圓柱、cone 圓錐）和 rot（[x, y, z] 角度）。
// 也把新素材、配方、雜貨攤收購價、新護符併進遊戲。
import * as THREE from 'three';
import { Mob, groundY } from './mobs.js';
import { SOLID, BLOCKS, SEA_LEVEL } from '../engine/blocks.js';
import { registerItems, ITEMS } from './items.js';
import { addRecipes } from './crafting.js';
import { CHARMS } from './growthData.js';

import { BIOME_ID as BIOME_NUM } from '../engine/worldgen.js';
const _v = new THREE.Vector3();

// 新護符的效果（效果寫在 growth.js／modules.js，這裡只放說明）
const CHARM_DESC = {
  charm_thorn: '被魔物打到時，反彈 2 點傷害給對方',
  charm_cold: '在雪原冰峰時，體力回復速度提升 30%',
  charm_heat: '踩到岩漿的灼傷從 3 點減為 1 點',
  charm_light: '夜晚看得比較清楚，像有月光照著',
  charm_guard: '受到的傷害再減少 8%',
};

// 讀取生物資料並併進遊戲；回傳轉換好的魔物定義 { id: def }
export async function loadCreatures(game) {
  let j;
  try { j = await (await fetch('data/creatures.json')).json(); } catch (e) { console.warn('讀不到生物資料', e); return {}; }
  // 新物品：裝備圖示依部位換成頭盔／鎧甲／護靴、武器換成劍，顏色沿用
  const SLOT_ICON = { head: 'helmet', body: 'chest_armor', feet: 'boots' };
  registerItems((j.newItems || []).map((it) => {
    const x = { ...it };
    if (x.type === 'armor' && SLOT_ICON[x.slot]) x.icon = { shape: SLOT_ICON[x.slot], color: (it.icon || {}).color || '#cccccc' };
    if (x.type === 'weapon' && x.weapon && x.weapon.kind === 'sword') x.icon = { shape: 'sword', color: (it.icon || {}).color || '#cccccc' };
    if (x.type === 'food' && !x.food) x.food = 2;
    delete x.edible;
    return x;
  }));
  for (const it of j.newItems || []) {
    if (it.type === 'charm' && !CHARMS[it.id]) CHARMS[it.id] = { name: it.name, desc: CHARM_DESC[it.id] || it.desc || '' };
  }
  addRecipes(j.recipes || {});
  if (game.shopData && j.shop && j.shop.sell) Object.assign(game.shopData.sell, j.shop.sell);

  const defs = {};
  for (const c of j.creatures || []) {
    const parts = (c.model && c.model.parts) || [];
    defs[c.id] = {
      ...c,
      creature: true,
      hostile: c.temper === 'hostile',
      biomes: c.biomes.filter((b) => b in BIOME_NUM && b !== 'cave').map((b) => BIOME_NUM[b]),
      cave: c.biomes.includes('cave'),
      color: parts.length ? parts[0].color : '#888888',
      produce: c.produce && ITEMS[c.produce.id] ? c.produce : null,   // 養的動物定時產出的東西
      drops: (c.drops || []).filter((d) => ITEMS[d.id]).map((d) => [d.id, d.min, d.max, d.chance]),
      weight: c.spawnWeight || 3,
      xp: Math.max(2, Math.round(c.hp / 4 + (c.temper === 'hostile' ? 2 : 0) + (c.damage || 0))),
    };
  }
  return defs;
}

// ---------- 依資料組模型 ----------
// 形狀共用同一份單位大小的幾何體，再用 scale 拉成 size（省記憶體）
const DEG = Math.PI / 180;
const GEO = {};
function unitGeo(p) {
  const shape = p.shape || 'box';
  const top = shape === 'cylinder' && typeof p.top === 'number' ? Math.max(0, Math.min(1, p.top)) : 1;
  const k = shape + top;
  if (GEO[k]) return GEO[k];
  if (shape === 'sphere') GEO[k] = new THREE.SphereGeometry(0.5, 12, 8);
  else if (shape === 'cylinder') GEO[k] = new THREE.CylinderGeometry(0.5 * top, 0.5, 1, 12);
  else if (shape === 'cone') GEO[k] = new THREE.ConeGeometry(0.5, 1, 12);
  else GEO[k] = new THREE.BoxGeometry(1, 1, 1);
  GEO[k].userData.shared = true;
  return GEO[k];
}

export function buildModel(mob, def, root = mob.group) {
  const parts = (def.model && def.model.parts) || [];
  const nodes = {};
  const anims = [];
  const byId = Object.fromEntries(parts.map((p) => [p.id, p]));
  const make = (p) => {
    if (nodes[p.id]) return nodes[p.id];
    const [w, h, d] = p.size;
    const color = new THREE.Color(p.color || '#888888');
    const emissive = p.glow ? color.getHex() : 0x000000;
    const mesh = new THREE.Mesh(unitGeo(p), new THREE.MeshLambertMaterial({ color, emissive }));
    mesh.scale.set(w, h, d);
    if (Array.isArray(p.rot)) mesh.rotation.set(p.rot[0] * DEG, (p.rot[1] || 0) * DEG, (p.rot[2] || 0) * DEG);
    mesh.userData.baseColor = color.clone();
    mesh.userData.id = p.id;
    mesh.userData.emissive = emissive;
    // 部位：大型魔物可用 breakable 標記可破壞部位（子部位跟著父部位）
    const brk = p.breakable || (p.parent && byId[p.parent] && byId[p.parent].breakable);
    mesh.userData.part = brk || (p.id === 'head' || (p.parent && byId[p.parent] && byId[p.parent].id === 'head') ? 'head' : 'body');
    // 轉軸：腿在上緣、翅膀在靠身體那側、尾巴在靠身體那端
    const pivot = new THREE.Group();
    const [px, py, pz] = p.pos;
    let off = [0, 0, 0];
    const anim = p.anim || 'none';
    if (anim === 'legSwing') off = [0, -h / 2, 0];
    else if (anim === 'wingFlap') off = [Math.sign(px || 1) * w / 2, 0, 0];
    else if (anim === 'tailWag') {
      // 圓柱、圓錐做的尾巴會轉 90 度躺平：用轉完之後的前後長度找靠身體那一端
      const rx = (Array.isArray(p.rot) ? p.rot[0] : 0) * DEG, len = Math.abs(Math.sin(rx)) * h + Math.abs(Math.cos(rx)) * d;
      off = [0, 0, pz < 0 ? -len / 2 : len / 2];
    }
    pivot.position.set(px - off[0], py - off[1], pz - off[2]);
    // holder 在部位中心、不縮放：子部位掛在這裡，才不會跟著父部位的 scale 變形
    const holder = new THREE.Group();
    holder.position.set(off[0], off[1], off[2]);
    holder.rotation.copy(mesh.rotation); mesh.rotation.set(0, 0, 0);
    holder.add(mesh);
    pivot.add(holder);
    const parent = p.parent && byId[p.parent] ? make(byId[p.parent]).holder : root;
    parent.add(pivot);
    mob.hittables.push(mesh);
    if (anim !== 'none') anims.push({ anim, pivot, side: Math.sign(px || 1), phase: (p.phase || 0) * Math.PI * 2, baseY: pivot.position.y });
    nodes[p.id] = { mesh, pivot, holder };
    return nodes[p.id];
  };
  for (const p of parts) make(p);
  if (!parts.length) make({ id: 'body', size: [0.6, 0.6, 0.6], pos: [0, 0.3, 0], color: def.color });
  return anims;
}

// ---------- 生物 ----------
export class Creature extends Mob {
  constructor(game, def, key) {
    super(game, def, key);
    this.anims = buildModel(this, def);
    this.radius = (def.model && def.model.radius) || 0.4;
    this.height = (def.model && def.model.height) || 0.8;
    this.t = Math.random() * 10;
    this.wanderT = 0; this.walking = false;
    this.attackCd = 1; this.windup = 0;
    this.fleeT = 0; this.angryT = 0;
    this.flyH = 2 + Math.random() * 2;
    this.swimY = SEA_LEVEL - 1 - Math.random() * 3;
    this.walkAmt = 0;
  }

  get angry() { return this.def.temper === 'hostile' || this.angryT > 0; }

  onHurt() {
    if (this.def.size === 'medium') this.game.lastBigHit = { mob: this, t: performance.now() };
    const t = this.def.temper;
    if (t === 'flee') this.fleeT = 4;
    else if (t === 'retaliate') this.angryT = this.def.calmAfter || 8;
    else if (t === 'pack') {
      // 群毆：附近 12 格內同種的一起生氣
      const calm = this.def.calmAfter || 10;
      for (const m of this.game.mobs.list) {
        if (m.alive && m.key === this.key && m.pos.distanceTo(this.pos) < 12) m.angryT = calm;
      }
    }
    const p = this.game.player.pos;
    _v.set(this.pos.x - p.x, 0, this.pos.z - p.z).normalize();
    this.knockback(_v, 5);
    this.windup = 0;
  }

  tint(hex) { for (const m of this.hittables) m.material.emissive.setHex(hex); }

  update(dt) {
    const g = this.game, def = this.def;
    this.baseUpdate(dt);
    this.t += dt;
    if (this.attackCd > 0) this.attackCd -= dt;
    if (this.angryT > 0) this.angryT -= dt;
    const p = g.player.pos;
    const dx = p.x - this.pos.x, dz = p.z - this.pos.z, dy = p.y - this.pos.y;
    const dist = Math.hypot(dx, dz);
    const sp = def.speed || 2;
    const atk = def.attack || { range: 1.5, cooldown: 1.5, windup: 0.5 };
    let wx = 0, wz = 0;
    const alivePlayer = g.player.hp > 0 && !g.dead;
    const chase = alivePlayer && def.damage > 0 && this.angry && dist < (def.temper === 'hostile' ? (def.aggroRange || 10) : 20);

    if (this.windup > 0) {
      // 出手預兆：停下來、身體發白光閃爍，讓孩子來得及閃
      this.windup -= dt;
      this.yaw = Math.atan2(dx, dz);
      this.tint(Math.sin(this.t * 30) > 0 ? 0xffffff : 0x666666);
      if (this.windup <= 0) {
        this.tint(0); for (const m of this.hittables) m.material.emissive.setHex(m.userData.emissive || 0);
        this.attackCd = atk.cooldown || 1.5;
        if (alivePlayer && dist < (atk.range || 1.5) + this.radius + 0.6 && Math.abs(dy + (def.flying ? 1 : 0)) < 2) {
          if (g.player.damage(def.damage * (g.cards ? g.cards.hurtMul(this) : 1), this.name)) {
            _v.set(dx, 0, dz).normalize();
            g.player.vel.x += _v.x * 6; g.player.vel.z += _v.z * 6; g.player.vel.y = 3.5;
            if (g.onPlayerHitBy) g.onPlayerHitBy(this);
          }
        }
      }
    } else if (chase) {
      this.yaw = Math.atan2(dx, dz);
      if (dist > (atk.range || 1.5) + this.radius * 0.5) { wx = dx / (dist || 1) * sp; wz = dz / (dist || 1) * sp; }
      else if (this.attackCd <= 0) this.windup = atk.windup || 0.5;
      if (!def.flying && this.onGround && this.blocked) this.vel.y = 6;
    } else if (this.fleeT > 0) {
      this.fleeT -= dt;
      this.yaw = Math.atan2(-dx, -dz);
      const fm = def.fleeSpeedMul || 1.5;
      wx = Math.sin(this.yaw) * sp * fm; wz = Math.cos(this.yaw) * sp * fm;
      if (!def.flying && this.onGround && this.blocked) this.vel.y = 6;
    } else {
      if ((this.wanderT -= dt) <= 0) { this.wanderT = 2 + Math.random() * 4; this.walking = Math.random() < 0.6; this.yaw = Math.random() * Math.PI * 2; }
      if (this.walking) { wx = Math.sin(this.yaw) * sp * 0.4; wz = Math.cos(this.yaw) * sp * 0.4; }
      if (!def.flying && this.walking && this.blocked) this.wanderT = 0;
    }

    if (def.swim) {
      // 水裡的生物：不會離開水，在水面下慢慢游
      const w = g.world, bx = Math.floor(this.pos.x + Math.sign(wx) * 0.7), bz = Math.floor(this.pos.z + Math.sign(wz) * 0.7);
      const wet = (x, y, z) => { const id = w.getBlock(x, y, z); return id > 0 && BLOCKS[id].liquid; };
      const iy = Math.floor(this.pos.y + 0.2);
      if (!wet(bx, iy, bz)) { wx = -wx * 0.5; wz = -wz * 0.5; this.yaw += Math.PI; this.wanderT = 1.5; }
      let ty = chase ? Math.min(SEA_LEVEL - 0.2, p.y) : this.swimY + Math.sin(this.t * 0.8) * 0.4;
      ty = Math.min(ty, SEA_LEVEL + 0.8 - this.height);
      const vy = Math.max(-1.5, Math.min(1.5, (ty - this.pos.y) * 2));
      this.vel.y = vy > 0 || wet(Math.floor(this.pos.x), Math.floor(this.pos.y - 0.2), Math.floor(this.pos.z)) ? vy : 0;
      this.move(dt, wx, wz, true);
    } else if (def.flying) {
      const gy = groundY(g.world, this.pos.x, this.pos.z, this.pos.y);
      let targetY = chase || this.windup > 0 ? p.y + 1.0 + Math.sin(this.t * 2) * 0.4 : gy + this.flyH;
      const ahead = g.world.getBlock(Math.floor(this.pos.x + wx * 0.25), Math.floor(this.pos.y + 0.3), Math.floor(this.pos.z + wz * 0.25));
      if (ahead > 0 && SOLID[ahead]) { targetY += 2; wx *= -0.4; wz *= -0.4; }
      if (this.pos.y < gy + 0.3) targetY = Math.max(targetY, gy + 1);
      this.vel.y += ((targetY - this.pos.y) * 2 - this.vel.y) * Math.min(1, 3 * dt);
      this.move(dt, wx, wz, true);
    } else this.move(dt, wx, wz);
    this.animate(dt, Math.hypot(this.vel.x, this.vel.z));
  }

  animate(dt, speed) {
    this.walkAmt += ((speed > 0.3 ? 1 : 0) - this.walkAmt) * Math.min(1, 6 * dt);
    const t = this.t;
    for (const a of this.anims) {
      switch (a.anim) {
        case 'legSwing': a.pivot.rotation.x = Math.sin(t * 9 + a.phase) * 0.6 * this.walkAmt; break;
        case 'wingFlap': a.pivot.rotation.z = Math.sin(t * (this.def.flying ? 14 : 6) + a.phase) * 0.55 * a.side; break;
        case 'tailWag': a.pivot.rotation.y = Math.sin(t * 6 + a.phase) * 0.45; break;
        case 'headLook': a.pivot.rotation.y = Math.sin(t * 0.7 + a.phase) * 0.35 * (1 - this.walkAmt * 0.6); break;
        case 'bob': a.pivot.position.y = a.baseY + Math.abs(Math.sin(t * 5 + a.phase)) * 0.06 * (0.4 + this.walkAmt); break;
        default:
      }
    }
  }
}

// 地底：在玩家附近找一塊「腳下是實心、身體位置是空氣」的洞穴空間
export function findCaveSpot(world, p) {
  for (let tries = 0; tries < 6; tries++) {
    const ang = Math.random() * Math.PI * 2, r = 8 + Math.random() * 14;
    const x = Math.floor(p.x + Math.cos(ang) * r), z = Math.floor(p.z + Math.sin(ang) * r);
    if (!world.isReady(x, z)) continue;
    const surface = world.surfaceY(x, z);
    for (let y = Math.floor(p.y) + 4; y > Math.floor(p.y) - 6 && y > 1; y--) {
      if (y >= surface - 3) continue;
      const below = world.getBlock(x, y - 1, z), here = world.getBlock(x, y, z), above = world.getBlock(x, y + 1, z);
      if (here === 0 && above === 0 && below > 0 && SOLID[below]) return { x: x + 0.5, y, z: z + 0.5 };
    }
  }
  return null;
}
