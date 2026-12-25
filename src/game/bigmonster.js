// 大型／超大型魔物共用框架（規格十）
// 外型、招式組合、可破壞部位、巢穴都由資料決定：data/monsters.json 的 large（苔岩巨獸，手工模型）
// 與 data/bosses.json（Antigravity 設計，模型格式同規格八的 parts）。
// 招式種類由這裡實作；資料只能從 ATTACK_TYPES 裡挑、填數值。
import * as THREE from 'three';
import { norm, mobElement, itemElement } from './elements.js';
import { Mob, box, groundY } from './mobs.js';
import { ITEMS } from './items.js';
import { hash2 } from '../engine/noise.js';
import { B, SEA_LEVEL } from '../engine/blocks.js';
import { buildModel } from './creatures.js';

export const ATTACK_TYPES = ['bite', 'slam', 'stomp', 'tailSwipe', 'charge', 'leap', 'projectile', 'breath', 'rain', 'roar', 'summon'];
export const ELEMENT_COLOR = { none: 0xffd080, rock: 0x8a8a80, ice: 0x9fe8ff, fire: 0xff6020, thunder: 0xffe040, poison: 0x80d040, water: 0x4aa0ff, light: 0xfff6c0, dark: 0x8a5ad0 };
export { BIOME_ID as BIOME_NUM } from '../engine/worldgen.js';
import { BIOME_ID as BIOME_NUM } from '../engine/worldgen.js';
const _v = new THREE.Vector3();

function ring(radius, color) {
  const m = new THREE.Mesh(new THREE.RingGeometry(radius * 0.82, radius, 40), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  return m;
}
function disc(radius, color) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(radius, 40), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  return m;
}
// 這裡的水夠不夠深（深度 n 格以上）
const WATER_Y = SEA_LEVEL + 0.9;
function isDeep(w, x, z, n = 3) {
  const bx = Math.floor(x), bz = Math.floor(z);
  return w.getBlock(bx, SEA_LEVEL, bz) === B.WATER && w.getBlock(bx, SEA_LEVEL - n + 1, bz) === B.WATER;
}
const angDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; };

// 巢穴：依種子在指定區域、離出生點 nestDistance 格的地方找一塊陸地
export function findBossNest(gen, seed, def) {
  const want = BIOME_NUM[def.biome] ?? 0;
  const [dmin, dmax] = def.nestDistance || [150, 400];
  const salt = [...(def.id || def.name)].reduce((a, c) => a + c.charCodeAt(0), 0);
  for (let i = 0; i < 400; i++) {
    const ang = hash2(seed + salt, i, 7) * Math.PI * 2;
    const r = dmin + hash2(seed + salt, i, 13) * (dmax - dmin);
    const x = Math.round(Math.cos(ang) * r) + 0.5, z = Math.round(Math.sin(ang) * r) + 0.5;
    if (gen.biomeAt(x, z) !== want) continue;
    if (want !== 2 && gen.heightAt(x, z) <= SEA_LEVEL + 1) continue;
    if (want === 2 && gen.heightAt(x, z) < 26) continue;
    return { x, z };
  }
  return null;
}

export class BigMonster extends Mob {
  constructor(game, def, key, nest) {
    super(game, def, key);
    this.isBoss = true;
    this.nest = nest;
    this.S = def.scale || 1;
    this.state = 'idle'; this.stateT = 0;
    this.enraged = false; this.fled = false;
    this.partDmg = {}; this.broken = {};
    this.attackCd = 2; this.cds = {};
    this.projectiles = []; this.effects = []; this.markers = [];
    this.walkT = 0; this.t = 0;
    this.root = new THREE.Group(); this.group.add(this.root);
    this.eyeMats = [];
    this.build();
    this.group.scale.setScalar(this.S);
    const m = def.model || {};
    this.radius = (m.radius || 1.4) * this.S;
    this.height = (m.height || 3.2) * this.S;
    this.baseColors = this.hittables.map((h) => h.material.color.clone());
    this.attacks = (def.attacks || []).filter((a) => ATTACK_TYPES.includes(a.type));
    this.useElementColor();
    this.flyH = 0;
  }

  // 資料模型（規格八的 parts＋breakable）；苔岩巨獸會覆寫
  build() {
    this.anims = buildModel(this, this.def, this.root);
    for (const h of this.hittables) if (h.userData.emissive && /^eye/i.test(h.userData.id || '')) this.eyeMats.push(h.material);
  }

  useElementColor() { this.elemColor = ELEMENT_COLOR[this.def.element] || ELEMENT_COLOR.none; }

  get speedMul() { return this.enraged ? 1.35 : 1; }
  get windMul() { return this.enraged ? 0.75 : 1; }
  setState(s, t = 0) { this.state = s; this.stateT = t; }
  eyes(color) { for (const m of this.eyeMats) m.emissive.setHex(color); }
  glowAll(color) { for (const h of this.hittables) if (h.visible) h.material.emissive.setHex(color); }
  unglow() { for (const h of this.hittables) h.material.emissive.setHex(h.userData.emissive || 0); }

  onHurt(amount, part) {
    const g = this.game, d = this.def;
    if (this.state === 'sleep') { this.setState('chase'); g.hud.toast(`${this.name}醒來了！`, 'warn'); }
    if (this.state === 'idle') this.setState('roar', 1.2);
    const pd = d.parts && d.parts[part];
    if (pd && !this.broken[part]) {
      this.partDmg[part] = (this.partDmg[part] || 0) + amount;
      if (this.partDmg[part] >= pd.hp) this.breakPart(part);
    }
    const r = this.hp / this.maxHp;
    if (!this.enraged && r < (d.enrageAt || 0.4) && this.hp > 0) {
      this.enraged = true;
      g.hud.toast(`${this.name}生氣了！動作變快，還會用新的招式！`, 'warn');
      g.audio.roar();
      const rage = new THREE.Color(d.rageColor || '#c04a2a');
      this.hittables.forEach((m, i) => { m.material.color.copy(this.baseColors[i]).lerp(rage, 0.35); m.userData.baseColor = m.material.color.clone(); });
    }
    if (!this.fled && r < (d.fleeAt || 0.15) && this.hp > 0 && this.nest) {
      this.fled = true;
      this.clearMarkers();
      this.setState('limp');
      g.hud.toast(`${this.name}跛腳了，牠要逃回巢穴！`, 'big');
    }
  }

  breakPart(part) {
    const g = this.game, pd = this.def.parts[part];
    this.broken[part] = true;
    this.breakVisual(part);
    g.particles.colorBurst(this.pos.x, this.pos.y + this.height * 0.7, this.pos.z, this.elemColor, 28, 6, 1.6);
    g.audio.bigHit();
    if (ITEMS[pd.drop]) { g.inv.add(pd.drop, 1); g.hud.toast(`破壞了「${pd.name}」！得到 ${ITEMS[pd.drop].name}`, 'big'); }
    g.stats && g.stats.partBroken && g.stats.partBroken(this.key, part);
    this.clearMarkers();
    this.knocked = true;
    this.setState('recover', 2.2);
  }
  breakVisual(part) { for (const h of this.hittables) if (h.userData.part === part) h.visible = false; }

  // ---- 地面記號與特效 ----
  addMarker(x, z, radius, life, color = 0xff3030) {
    const y = Math.max(groundY(this.game.world, x, z, this.pos.y + 3), isDeep(this.game.world, x, z) ? WATER_Y : 0) + 0.06;   // 在水上時畫在水面
    const m = ring(radius, color); m.position.set(x, y, z);
    const f = disc(radius, color); f.position.set(x, y - 0.01, z);
    this.game.scene.add(m); this.game.scene.add(f);
    const e = { mesh: m, fill: f, life, max: life, marker: true };
    this.effects.push(e);
    return { x, y, z, radius };
  }
  clearMarkers() {
    for (const e of this.effects) if (e.marker) { this.game.scene.remove(e.mesh); this.game.scene.remove(e.fill); }
    this.effects = this.effects.filter((e) => !e.marker);
  }
  shockwave(x, y, z, radius, color) {
    const m = ring(radius, color || 0xffd080); m.position.set(x, y + 0.1, z); m.scale.setScalar(0.2);
    this.game.scene.add(m);
    this.effects.push({ mesh: m, life: 0.45, max: 0.45, grow: true });
  }
  updateEffects(dt) {
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const e = this.effects[i];
      e.life -= dt;
      if (e.grow) { const k = 1 - e.life / e.max; e.mesh.scale.setScalar(0.2 + k); e.mesh.material.opacity = 0.8 * (1 - k); }
      else if (e.marker) { e.mesh.material.opacity = 0.35 + 0.45 * Math.abs(Math.sin(e.life * 12)); e.fill.material.opacity = 0.15 + 0.3 * (1 - e.life / e.max); }
      if (e.life <= 0) {
        this.game.scene.remove(e.mesh); e.mesh.geometry.dispose();
        if (e.fill) { this.game.scene.remove(e.fill); e.fill.geometry.dispose(); }
        this.effects.splice(i, 1);
      }
    }
  }

  facePlayer(turn, dt) {
    const p = this.game.player.pos;
    const d = angDiff(Math.atan2(p.x - this.pos.x, p.z - this.pos.z), this.yaw);
    this.yaw += Math.max(-turn * dt, Math.min(turn * dt, d));
    return Math.abs(d);
  }

  // ---------- 飛行魔物：天上盤旋 → 預告 → 俯衝 → 地上停留 → 再飛起來 ----------
  wingsBroken() { return Object.keys(this.broken).some((k) => /wing|翼/.test(k)); }
  inAir() { return this.def.flying && this.airMode === 'air'; }
  groundTime() {
    if (this.wingsBroken()) return 9999;                // 翅膀被打壞：再也飛不起來
    let t = 5;
    if (this.enraged) t += 2;                           // 生氣、受傷：在地上待更久
    if (this.hp / this.maxHp < 0.4) t += 1.5;
    return t;
  }
  updateAir(dt) {
    const g = this.game, H = this.def.flyHeight || 5;
    if (this.airMode === undefined) { this.airMode = 'ground'; this.airT = 4; }
    this.airT -= dt;
    // 被打暈、部位被破壞（recover）時從天上摔下來
    if (this.airMode === 'air' && this.knocked) { this.airMode = 'ground'; this.airT = this.groundTime() + 1; if (!this.hintFall) { this.hintFall = true; g.hud.toast(`${this.name}摔下來了！快攻擊！`, 'big'); } }
    if (this.state === 'chase') {
      if (this.airMode === 'air' && this.airT <= 0) { this.diveStarted = false; this.diveHit = false; this.setState('dive', 3.2); }
      else if (this.airMode === 'ground' && this.airT <= 0) {
        this.airMode = 'air'; this.airT = 4 + Math.random() * 2;
        if (!this.hintAir) { this.hintAir = true; g.hud.toast(`${this.name}飛上天了！注意牠閃白光，那是要俯衝下來了，躲開後趁牠落地攻擊`, 'warn'); }
      }
    }
    if (this.state === 'dive') return;   // 俯衝時高度由 dive 自己控制
    if (this.knocked && this.state !== 'recover') this.knocked = false;
    this.flyH = this.airMode === 'air' && ['chase', 'wind', 'breath', 'roar', 'recover'].includes(this.state) ? H : 0;
  }

  // ---------- 水裡的魔物（海龍、海獸）：平常在水裡游，看準時機衝上岸撲擊，擱淺幾秒後游回水裡 ----------
  floatY() { return WATER_Y - this.height * 0.38 + Math.sin(this.t * 1.6) * 0.12; }
  updateSwim(dt) {
    const w = this.game.world, p = this.game.player.pos, g = this.game;
    this.inWater = isDeep(w, this.pos.x, this.pos.z);
    if (this.inWater) { this.waterAt = this.waterAt || new THREE.Vector3(); if (isDeep(w, this.pos.x, this.pos.z, 4)) this.waterAt.copy(this.pos); }
    if (this.landT > 0) this.landT -= dt;
    this.lungeCd = (this.lungeCd ?? 5) - dt;
    if (this.state !== 'chase') return;
    const d = Math.hypot(p.x - this.pos.x, p.z - this.pos.z), dry = !g.player.inWater;
    if (this.inWater && dry && this.lungeCd <= 0 && d < 26 + this.radius && d > Math.min(this.radius, 3)) {
      this.lungeStarted = false; this.lungeHit = false;
      this.setState('lunge', 3);
      if (!this.hintLunge) { this.hintLunge = true; g.hud.toast(`${this.name}閃白光了！牠要衝上岸，快往旁邊閃開！`, 'warn'); }
    } else if (!this.inWater && !(this.landT > 0)) this.setState('return', 9);
  }
  // 岸上的地面高度（不要爬到椰子樹上）
  shoreY(x, z) {
    const w = this.game.world;
    return Math.min(groundY(w, x, z, this.pos.y + 6), w.gen.heightAt(Math.floor(x), Math.floor(z)) + 2.2);
  }
  moveSwim(dt, wx, wz) {
    const w = this.game.world, k = Math.min(1, 5 * dt);
    this.vel.x += (wx - this.vel.x) * k; this.vel.z += (wz - this.vel.z) * k;
    const nx = this.pos.x + this.vel.x * dt, nz = this.pos.z + this.vel.z * dt;
    const free = this.state === 'lunge' || this.state === 'return' || this.state === 'limp' || !isDeep(w, this.pos.x, this.pos.z);
    // 平常只在夠深的水裡游，碰到岸邊就停下
    if (!free && !isDeep(w, nx + Math.sign(this.vel.x) * this.radius * 0.5, nz + Math.sign(this.vel.z) * this.radius * 0.5)) { this.vel.x *= -0.2; this.vel.z *= -0.2; this.blocked = true; return this.settle(dt); }
    const gy = this.shoreY(nx, nz);
    if (isDeep(w, nx, nz) || gy - this.pos.y < 5.5) { this.pos.x = nx; this.pos.z = nz; this.blocked = false; } else { this.vel.x = this.vel.z = 0; this.blocked = true; }
    this.settle(dt);
  }
  settle(dt) {
    const w = this.game.world, deep = isDeep(w, this.pos.x, this.pos.z);
    const want = (deep ? this.floatY() : this.shoreY(this.pos.x, this.pos.z)) + (this.hop || 0);
    this.pos.y += (want - this.pos.y) * Math.min(1, 7 * dt);
    this.vel.y = 0; this.onGround = !deep;
    if (deep && Math.hypot(this.vel.x, this.vel.z) > 1 && Math.random() < dt * 14) this.game.particles.colorBurst(this.pos.x, WATER_Y + 0.1, this.pos.z, 0xbfe8ff, 2, 3, 0.7);   // 水花
  }

  // 大隻的走路：可以跨上比較高的台階
  moveBig(dt, wx, wz) {
    if (this.def.swim) return this.moveSwim(dt, wx, wz);
    const w = this.game.world;
    const k = Math.min(1, 6 * dt);
    this.vel.x += (wx - this.vel.x) * k; this.vel.z += (wz - this.vel.z) * k;
    const nx = this.pos.x + this.vel.x * dt, nz = this.pos.z + this.vel.z * dt;
    const step = Math.max(1.1, 0.55 * this.S);
    if (this.def.flying && this.state !== 'sleep' && this.state !== 'limp') {
      // 往下找地面（groundY 一次只找 8 格，飛高了要多找幾次，不然會以為下面沒地面而一直往上飛）
      let from = this.pos.y + 4, gy = groundY(w, nx, nz, from);
      for (let n = 0; n < 6 && gy <= from - 8 + 0.01; n++) { from -= 8; gy = groundY(w, nx, nz, from); }
      // 底下的地形還沒載入時，groundY 會回傳起點高度；這時沿用上次的地面高度
      if (gy >= from - 0.01) gy = this.lastGy ?? this.pos.y - this.flyH;
      else this.lastGy = gy;
      // 在天上（或還沒降落）時用飛的；落地後就跟一般魔物一樣走路
      if (this.flyH > 0.05 || this.pos.y - gy > 0.3) {
        this.pos.x = nx; this.pos.z = nz;
        const want = gy + this.flyH;
        this.pos.y += (want - this.pos.y) * Math.min(1, (this.state === 'dive' ? 7 : this.flyH > 0.05 ? 2.5 : 4) * dt);
        this.blocked = false; this.onGround = this.flyH < 0.3;
        return;
      }
    }
    const gy = groundY(w, nx, nz, this.pos.y + step);
    if (gy - this.pos.y <= step + 0.05) { this.pos.x = nx; this.pos.z = nz; this.blocked = false; }
    else { this.vel.x *= -0.2; this.vel.z *= -0.2; this.blocked = true; }
    this.vel.y -= 25 * dt;
    this.pos.y += this.vel.y * dt;
    const g2 = groundY(w, this.pos.x, this.pos.z, this.pos.y + step);
    if (this.pos.y <= g2) { this.vel.y = 0; this.pos.y = Math.min(g2, this.pos.y + 10 * dt + 0.15); this.onGround = true; } else this.onGround = false;
  }

  hurtPlayer(dmg, knock) {
    const g = this.game;
    // 防具屬性抗性：每穿一件跟這招同屬性的防具，傷害少 7.5%（整套四件少 30%）
    const el = norm((this.atk && this.atk.element) || null) || mobElement(this);
    let res = 0;
    if (el) for (const s of ['head', 'body', 'legs', 'feet']) { const st = g.inv.armor[s]; if (st && itemElement(ITEMS[st.id]) === el) res += 0.075; }
    const ok = g.player.damage(dmg * (this.enraged ? 1.15 : 1) * (1 - res) * (g.cards ? g.cards.hurtMul(this, el) : 1), this.name);
    if (ok && knock && g.armorSet !== this.def.knockImmuneSet) {
      _v.set(g.player.pos.x - this.pos.x, 0, g.player.pos.z - this.pos.z).normalize();
      g.player.vel.x += _v.x * knock; g.player.vel.z += _v.z * knock; g.player.vel.y = Math.max(g.player.vel.y, 6);
    }
    return ok;
  }

  // ---- 選招 ----
  pickAttack(dist) {
    const ok = this.attacks.filter((a) => (this.cds[a.name || a.type] || 0) <= 0 && (!a.enragedOnly || this.enraged)
      && dist >= (a.minDist || 0) && dist <= (a.maxDist || 99) && !(a.needPart && this.broken[a.needPart])
      && (!this.inAir() || ['projectile', 'breath', 'rain', 'roar', 'summon'].includes(a.type)));
    if (!ok.length) return null;
    let r = Math.random() * ok.reduce((s, a) => s + (a.weight || 1), 0);
    for (const a of ok) { r -= a.weight || 1; if (r <= 0) return a; }
    return ok[0];
  }

  beginAttack(a) {
    const g = this.game, p = g.player.pos;
    this.atk = a;
    const w = (a.windup || 0.9) * this.windMul;
    this.windMax = w;
    this.setState('wind', w);
    const col = ELEMENT_COLOR[a.element] || this.elemColor;
    const f = _v.set(Math.sin(this.yaw), 0, Math.cos(this.yaw));
    this.hits = [];
    if (a.name && (a.announce !== false)) g.hud.toast(`${this.name}準備使出「${a.name}」！`, 'warn');
    switch (a.type) {
      case 'slam': { const off = a.offset ?? (this.radius + (a.radius || 3) * 0.6); this.hits.push(this.addMarker(this.pos.x + f.x * off, this.pos.z + f.z * off, a.radius || 3.5, w, col)); break; }
      case 'stomp': this.hits.push(this.addMarker(this.pos.x, this.pos.z, a.radius || 5, w, col)); break;
      case 'tailSwipe': this.hits.push(this.addMarker(this.pos.x, this.pos.z, a.radius || (this.radius + 3), w, col)); break;
      case 'leap': this.leapFrom = this.pos.clone(); this.hits.push(this.addMarker(p.x, p.z, a.radius || 4, w + 0.8, col)); break;
      case 'projectile': {
        const n = a.count || 1;
        for (let i = 0; i < n; i++) {
          const sp = n > 1 ? (a.spread || 4) : 0;
          const tx = p.x + (i === 0 ? 0 : (Math.random() - 0.5) * 2 * sp), tz = p.z + (i === 0 ? 0 : (Math.random() - 0.5) * 2 * sp);
          this.hits.push(this.addMarker(tx, tz, a.radius || 1.8, w + 1.1, col));
        }
        break;
      }
      case 'rain': {
        const n = a.count || 5, sp = a.spread || 7;
        for (let i = 0; i < n; i++) {
          const tx = p.x + (i === 0 ? 0 : (Math.random() - 0.5) * 2 * sp), tz = p.z + (i === 0 ? 0 : (Math.random() - 0.5) * 2 * sp);
          this.hits.push(this.addMarker(tx, tz, a.radius || 2.2, w + (a.delay || 0.6), col));
        }
        break;
      }
      case 'roar': this.hits.push(this.addMarker(this.pos.x, this.pos.z, a.radius || 8, w, col)); g.audio.roar(); break;
      case 'charge': g.audio.roar(); break;
      default:
    }
  }

  doAttack() {
    const g = this.game, a = this.atk, p = g.player.pos;
    const col = ELEMENT_COLOR[a.element] || this.elemColor;
    this.unglow();
    this.cds[a.name || a.type] = (a.cooldown || 4) * (this.enraged ? 0.7 : 1);
    this.attackCd = (this.enraged ? 0.8 : 1.4) + Math.random() * 0.8;
    const rec = a.recover ?? 1.0;
    const dist = Math.hypot(p.x - this.pos.x, p.z - this.pos.z);
    const ground = (h) => g.player.onGround && Math.abs(p.y - h.y) < 1.6;   // 跳起來可以躲震波
    const inCircle = (h) => Math.hypot(p.x - h.x, p.z - h.z) < h.radius;
    switch (a.type) {
      case 'bite': {
        const front = Math.abs(angDiff(Math.atan2(p.x - this.pos.x, p.z - this.pos.z), this.yaw)) < (a.angle || 60) * Math.PI / 180;
        if (front && dist < this.radius + (a.range || 2.5) && Math.abs(p.y - this.pos.y) < this.height) this.hurtPlayer(a.damage || 4, a.knock ?? 6);
        g.audio.bigHit();
        this.setState('recover', rec); break;
      }
      case 'slam': case 'stomp': case 'tailSwipe': {
        const h = this.hits[0];
        this.shockwave(h.x, h.y, h.z, h.radius, col);
        g.audio.bigHit(); g.shake = Math.max(g.shake, 0.35 + this.S * 0.05);
        g.particles.colorBurst(h.x, h.y + 0.2, h.z, col, 16, 5);
        if (inCircle(h) && (a.type === 'tailSwipe' ? Math.abs(p.y - h.y) < this.height * 0.6 : ground(h))) this.hurtPlayer(a.damage || 5, a.knock ?? 8);
        this.setState('recover', rec); break;
      }
      case 'charge': {
        this.chargeDir = new THREE.Vector3(p.x - this.pos.x, 0, p.z - this.pos.z).normalize();
        this.yaw = Math.atan2(this.chargeDir.x, this.chargeDir.z);
        this.chargeHit = false;
        this.setState('charge', a.duration || 1.3); break;
      }
      case 'leap': this.setState('leap', a.duration || 0.8); this.leapT = 0; break;
      case 'projectile': {
        const start = this.pos.clone(); start.y += this.height * 0.75;
        for (const h of this.hits) {
          const T = 1.0;
          const vel = new THREE.Vector3((h.x - start.x) / T, 0, (h.z - start.z) / T);
          vel.y = (h.y + 0.5 - start.y + 0.5 * 20 * T * T) / T;
          const s = a.size || 0.9;
          const mesh = box(s, s, s, col, 0, 0, 0, a.element && a.element !== 'rock' ? col : 0);
          mesh.position.copy(start);
          g.scene.add(mesh);
          this.projectiles.push({ mesh, vel, life: T + 0.6, a, h });
        }
        g.audio.hit();
        this.setState('recover', rec); break;
      }
      case 'breath': this.setState('breath', a.duration || 2); this.tickT = 0; break;
      case 'rain': this.rainT = a.delay || 0.6; this.rainHits = this.hits; this.rainAtk = a; this.setState('recover', rec); break;
      case 'roar': {
        const h = this.hits[0];
        this.shockwave(h.x, h.y, h.z, h.radius, col);
        g.shake = Math.max(g.shake, 0.5);
        if (inCircle(h)) this.hurtPlayer(a.damage || 2, a.knock ?? 14);
        this.setState('recover', rec); break;
      }
      case 'summon': {
        const def = g.monsterDefs && g.monsterDefs.small[a.creature];
        if (def && g.CreatureClass) {
          for (let i = 0; i < (a.count || 2); i++) {
            const m = new g.CreatureClass(g, def, a.creature);
            const ang = Math.random() * Math.PI * 2;
            m.pos.set(this.pos.x + Math.cos(ang) * (this.radius + 1.5), this.pos.y + 1, this.pos.z + Math.sin(ang) * (this.radius + 1.5));
            m.angryT = 30;
            g.mobs.add(m);
          }
          g.particles.colorBurst(this.pos.x, this.pos.y + 1, this.pos.z, col, 20, 5);
        }
        this.setState('recover', rec); break;
      }
      default: this.setState('recover', rec);
    }
  }

  // 攻擊預兆時的姿勢（資料模型：整隻往前或往後傾）
  pose(type, k) {
    if (type === 'charge' || type === 'bite' || type === 'breath') this.root.rotation.x = 0.15 * k;
    else if (type === 'slam' || type === 'leap' || type === 'stomp') { this.root.rotation.x = -0.3 * k; this.root.position.y = 0.2 * k; }
    else if (type === 'tailSwipe') this.root.rotation.y = -0.8 * k;
    else if (type === 'roar' || type === 'rain' || type === 'projectile' || type === 'summon') this.root.rotation.x = -0.25 * k;
  }

  animate(dt, speed) {
    const t = this.t;
    const walk = Math.min(1, speed / 2);
    for (const a of this.anims || []) {
      switch (a.anim) {
        case 'legSwing': a.pivot.rotation.x = Math.sin(this.walkT + a.phase) * 0.5 * walk; break;
        case 'wingFlap': a.pivot.rotation.z = Math.sin(t * (this.def.flying ? 6 : 3) + a.phase) * 0.5 * a.side; break;
        case 'tailWag': a.pivot.rotation.y = Math.sin(t * 2.5 + a.phase) * 0.35; break;
        case 'headLook': a.pivot.rotation.y = Math.sin(t * 0.6 + a.phase) * 0.25 * (1 - walk * 0.7); break;
        case 'bob': a.pivot.position.y = a.baseY + Math.abs(Math.sin(t * 3 + a.phase)) * 0.06; break;
        default:
      }
    }
  }

  update(dt) {
    const g = this.game, d = this.def;
    this.baseUpdate(dt);
    this.t += dt;
    this.stateT -= dt;
    if (this.attackCd > 0) this.attackCd -= dt;
    for (const k in this.cds) this.cds[k] -= dt;
    const p = g.player.pos;
    const dist = Math.hypot(p.x - this.pos.x, p.z - this.pos.z);
    const fwd = new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw));
    let wx = 0, wz = 0, speed = 0;
    this.root.rotation.set(0, 0, this.state === 'limp' ? this.root.rotation.z : 0);
    this.root.position.y = 0;
    if (d.swim) this.updateSwim(dt);
    if (d.flying) this.updateAir(dt); else this.flyH = 0;
    const reach = this.radius + 1.5;
    // 玩家不會被擠進魔物身體裡
    if (dist < this.radius * 0.85 && Math.abs(p.y - this.pos.y) < this.height && this.state !== 'sleep') {
      const k = (this.radius * 0.85 - dist) / Math.max(dist, 0.01);
      const nx = p.x + (p.x - this.pos.x) * k, nz = p.z + (p.z - this.pos.z) * k;
      if (dist < 0.05) { p.x += this.radius; } else if (!g.world.isSolid || !g.world.isSolid(nx, p.y + 0.5, nz)) { p.x = nx; p.z = nz; }
    }

    switch (this.state) {
      case 'idle': {
        const nx = this.nest ? this.nest.x - this.pos.x : 0, nz = this.nest ? this.nest.z - this.pos.z : 0;
        if (this.stateT <= 0) { this.stateT = 3 + Math.random() * 4; this.wanderYaw = Math.hypot(nx, nz) > 12 ? Math.atan2(nx, nz) : Math.random() * Math.PI * 2; this.walking = Math.random() < 0.6; }
        if (this.walking) { this.yaw += Math.max(-dt, Math.min(dt, angDiff(this.wanderYaw, this.yaw))); wx = fwd.x * 1.2; wz = fwd.z * 1.2; speed = 1.2; }
        if (dist < (d.aggroRange || 22) + this.radius && g.player.hp > 0) this.setState('roar', 1.4);
        break;
      }
      case 'roar':
        this.facePlayer(3, dt);
        this.root.rotation.x = -0.3;
        if (!this.roared) { this.roared = true; g.audio.roar(); g.shake = Math.max(g.shake, 0.3); g.hud.toast(`${this.name}發現你了！`, 'warn'); }
        if (this.stateT <= 0) this.setState('chase');
        break;
      case 'chase': {
        if (g.player.hp <= 0 || dist > 55 + this.radius) { this.setState('idle'); this.roared = false; break; }
        const ang = this.facePlayer(2.0 * this.speedMul, dt);
        if (dist > reach + 0.5) { const sp = (d.speed || 2.4) * this.speedMul * (d.swim && !this.inWater ? 0.4 : 1); wx = fwd.x * sp; wz = fwd.z * sp; speed = sp; }
        if (this.attackCd <= 0 && ang < 0.6) { const a = this.pickAttack(Math.max(0, dist - this.radius)); if (a) this.beginAttack(a); }
        break;
      }
      case 'wind': {
        const k = 1 - this.stateT / this.windMax;
        const col = ELEMENT_COLOR[this.atk.element] || this.elemColor;
        this.glowAll(Math.floor(k * 10) % 2 ? col : 0x000000);   // 一閃一閃：要出招了
        this.pose(this.atk.type, k);
        if (['bite', 'charge', 'breath', 'projectile'].includes(this.atk.type)) this.facePlayer(1.6, dt);
        if (this.stateT <= 0) this.doAttack();
        break;
      }
      case 'charge': {
        const a = this.atk, sp = (a.speed || 12) * this.speedMul;
        wx = this.chargeDir.x * sp; wz = this.chargeDir.z * sp; speed = sp;
        this.root.rotation.x = 0.15;
        if (!this.chargeHit && dist < this.radius + 1 && Math.abs(p.y - this.pos.y) < this.height) { this.chargeHit = true; this.hurtPlayer(a.damage || 6, a.knock ?? 14); }
        if (this.stateT <= 0 || this.blocked) {
          if (this.blocked) { g.shake = Math.max(g.shake, 0.35); g.audio.bigHit(); }
          this.setState('recover', this.blocked ? 2.4 : (a.recover ?? 1.2));
        }
        break;
      }
      case 'leap': {
        const a = this.atk, h = this.hits[0], T = a.duration || 0.8;
        this.leapT += dt;
        const k = Math.min(1, this.leapT / T);
        this.pos.x = this.leapFrom.x + (h.x - this.leapFrom.x) * k;
        this.pos.z = this.leapFrom.z + (h.z - this.leapFrom.z) * k;
        this.pos.y = this.leapFrom.y + (h.y - this.leapFrom.y) * k + Math.sin(k * Math.PI) * (3 + this.S);
        this.root.rotation.x = -0.3 + k * 0.5;
        if (k >= 1) {
          this.shockwave(h.x, h.y, h.z, h.radius, this.elemColor);
          g.audio.bigHit(); g.shake = Math.max(g.shake, 0.5);
          g.particles.colorBurst(h.x, h.y + 0.2, h.z, 0x8a6a4a, 20, 6);
          if (Math.hypot(p.x - h.x, p.z - h.z) < h.radius && g.player.onGround) this.hurtPlayer(a.damage || 7, a.knock ?? 12);
          this.vel.set(0, 0, 0);
          this.setState('recover', a.recover ?? 1.3);
        }
        this.updateEffects(dt); this.updateProjectiles(dt);
        this.animate(dt, 0);
        return;
      }
      case 'breath': {
        const a = this.atk, col = ELEMENT_COLOR[a.element] || this.elemColor;
        this.facePlayer(0.8, dt);
        this.root.rotation.x = 0.1;
        const mouth = this.pos.clone().addScaledVector(fwd, this.radius * 0.9); mouth.y += this.height * 0.6;
        if (Math.random() < dt * 30) {
          const r = (a.range || 9) * Math.random();
          g.particles.colorBurst(mouth.x + fwd.x * r, mouth.y - r * 0.15, mouth.z + fwd.z * r, col, 2, 2, 0.8);
        }
        this.tickT -= dt;
        if (this.tickT <= 0) {
          this.tickT = 0.3;
          { const r = 2 + Math.random() * ((a.range || 9) - 2); this.envHit(a, { x: this.pos.x + fwd.x * (this.radius + r), y: this.pos.y + 0.5, z: this.pos.z + fwd.z * (this.radius + r) }); }
          const front = Math.abs(angDiff(Math.atan2(p.x - this.pos.x, p.z - this.pos.z), this.yaw)) < (a.angle || 30) * Math.PI / 180;
          if (front && dist < this.radius + (a.range || 9) && Math.abs(p.y - this.pos.y) < this.height + 2) this.hurtPlayer(a.damage || 2, 2);
        }
        if (this.stateT <= 0) this.setState('recover', a.recover ?? 1.2);
        break;
      }
      case 'dive': {
        // 俯衝：先在空中閃白光預告，再朝玩家衝下來，落地後停一下（近戰的好機會）
        const H = d.flyHeight || 5, el = 3.2 - this.stateT;
        if (el < 0.7) {
          this.facePlayer(3, dt);
          this.glowAll(Math.floor(el * 12) % 2 ? 0xffffff : 0x000000);
          this.flyH = H;
          this.diveTarget = p.clone();
          this.root.rotation.x = -0.25;
          break;
        }
        if (!this.diveStarted) {
          this.diveStarted = true; this.glowAll(0x000000); g.audio.roar();
          this.diveDist0 = Math.max(4, Math.hypot(this.diveTarget.x - this.pos.x, this.diveTarget.z - this.pos.z));
        }
        const tx = this.diveTarget.x - this.pos.x, tz = this.diveTarget.z - this.pos.z, hd = Math.hypot(tx, tz) || 0.01;
        const sp = 15 * this.speedMul;
        this.yaw = Math.atan2(tx, tz);
        wx = tx / hd * sp; wz = tz / hd * sp; speed = sp;
        this.flyH = Math.max(0, H * Math.min(1, (hd - this.radius * 0.5) / this.diveDist0));
        this.root.rotation.x = 0.4;
        if (!this.diveHit && dist < this.radius + 1.2 && Math.abs(p.y - this.pos.y) < this.height + 1) {
          this.diveHit = true;
          const ch = this.attacks.find((a) => a.type === 'charge');
          this.hurtPlayer((ch && ch.damage) || 6, 12);
        }
        if (hd < this.radius * 0.6 + 0.6 || this.stateT <= 0) {
          this.flyH = 0;
          this.shockwave(this.pos.x, this.pos.y, this.pos.z, this.radius + 1.5, this.elemColor);
          g.particles.colorBurst(this.pos.x, this.pos.y + 0.3, this.pos.z, 0x8a7a6a, 24, 6, 1.2);
          g.shake = Math.max(g.shake, 0.35); g.audio.bigHit();
          this.airMode = 'ground'; this.airT = this.groundTime();
          if (!this.hintLand) { this.hintLand = true; g.hud.toast(`${this.name}落地了！趁牠在地上，用近戰武器攻擊！`, 'big'); }
          this.setState('recover', 1.8);
        }
        break;
      }
      case 'lunge': {
        // 衝上岸：先閃白光預告，再撲向玩家，落地後擱淺（近戰的好機會）
        const el = 3 - this.stateT;
        if (el < 0.9) {
          this.facePlayer(3, dt);
          this.glowAll(Math.floor(el * 12) % 2 ? 0xffffff : 0x000000);
          this.root.rotation.x = -0.3 * el;
          this.lungeAt = p.clone();
          break;
        }
        if (!this.lungeStarted) {
          this.lungeStarted = true; this.glowAll(0x000000); g.audio.roar();
          g.particles.colorBurst(this.pos.x, WATER_Y + 0.3, this.pos.z, 0xbfe8ff, 40, 8, 1.4);
          this.lungeD0 = Math.max(3, Math.hypot(this.lungeAt.x - this.pos.x, this.lungeAt.z - this.pos.z));
        }
        const tx = this.lungeAt.x - this.pos.x, tz = this.lungeAt.z - this.pos.z, hd = Math.hypot(tx, tz) || 0.01, sp = 15 * this.speedMul;
        this.yaw = Math.atan2(tx, tz);
        wx = tx / hd * sp; wz = tz / hd * sp; speed = sp;
        this.hop = Math.sin(Math.max(0, Math.min(1, 1 - hd / this.lungeD0)) * Math.PI) * 3;
        if (!this.lungeHit && dist < this.radius + 1 && Math.abs(p.y - this.pos.y) < this.height + 1) {
          this.lungeHit = true;
          const ch = this.attacks.find((a) => a.type === 'charge');
          this.hurtPlayer((ch && ch.damage) || 6, 12);
        }
        if (hd < 1.4 || this.blocked || this.stateT <= 0) {
          this.hop = 0; this.lungeCd = this.enraged ? 9 : 13;
          this.vel.set(0, 0, 0);
          this.shockwave(this.pos.x, this.pos.y, this.pos.z, this.radius + 1.5, this.elemColor);
          g.shake = Math.max(g.shake, 0.35); g.audio.bigHit();
          if (!isDeep(g.world, this.pos.x, this.pos.z)) {
            this.landT = this.enraged ? 8 : 6;
            if (!this.hintLand) { this.hintLand = true; g.hud.toast(`${this.name}擱淺了！趁牠還沒回到水裡，用近戰武器攻擊！`, 'big'); }
          }
          this.setState('recover', 2);
        }
        break;
      }
      case 'return': {
        // 游回水裡
        const to = this.waterAt || (this.nest ? this.nest : this.pos), rx = to.x - this.pos.x, rz = to.z - this.pos.z;
        this.yaw = Math.atan2(rx, rz);
        const sp = 6 * this.speedMul;
        wx = Math.sin(this.yaw) * sp; wz = Math.cos(this.yaw) * sp; speed = sp;
        this.root.rotation.z = Math.sin(this.walkT * 2) * 0.12;
        if (isDeep(g.world, this.pos.x, this.pos.z, 4) || Math.hypot(rx, rz) < 1) this.setState('chase');
        else if (this.stateT <= 0 && this.nest) { this.pos.set(this.nest.x, WATER_Y, this.nest.z); this.setState('chase'); }
        break;
      }
      case 'recover':
        this.eyes(0x000000);
        this.root.rotation.z = Math.sin(this.stateT * 10) * 0.05;
        if (this.stateT <= 0) this.setState('chase');
        break;
      case 'limp': {
        const nx = this.nest.x - this.pos.x, nz = this.nest.z - this.pos.z;
        this.yaw = Math.atan2(nx, nz);
        const sp = 1.8 * (0.6 + 0.4 * Math.abs(Math.sin(this.walkT * 3)));
        wx = Math.sin(this.yaw) * sp; wz = Math.cos(this.yaw) * sp; speed = sp;
        this.root.rotation.z = Math.sin(this.walkT * 3) * 0.08;
        if (Math.hypot(nx, nz) < 3) { this.setState('sleep'); g.hud.toast(`${this.name}回到巢穴睡著了……趁現在！`, 'good'); }
        break;
      }
      case 'sleep':
        this.root.position.y = -0.3;
        this.hp = Math.min(this.maxHp * 0.35, this.hp + dt * 3);
        if (Math.random() < dt * 0.8) g.particles.colorBurst(this.pos.x, this.pos.y + this.height, this.pos.z, 0xffffff, 1, 1);
        break;
    }
    // 落雷／隕石等延遲攻擊
    if (this.rainT !== undefined && this.rainT !== null) {
      this.rainT -= dt;
      if (this.rainT <= 0) {
        const a = this.rainAtk, col = ELEMENT_COLOR[a.element] || this.elemColor;
        for (const h of this.rainHits) {
          this.shockwave(h.x, h.y, h.z, h.radius, col);
          g.particles.colorBurst(h.x, h.y + 3, h.z, col, 14, 4, 1.4);
          this.envHit(a, h);
          if (Math.hypot(p.x - h.x, p.z - h.z) < h.radius && Math.abs(p.y - h.y) < 3) this.hurtPlayer(a.damage || 4, 4);
        }
        g.audio.bigHit(); g.shake = Math.max(g.shake, 0.3);
        this.rainT = null;
      }
    }
    if (this.state !== 'wind' && this.state !== 'recover' && this.state !== 'sleep') this.eyes(this.enraged ? 0xff5000 : 0xffc800);
    if (this.aura) this.aura.rotation.y += dt * 1.2;
    this.walkT += dt * speed * 1.6;
    this.moveBig(dt, wx, wz);
    this.animate(dt, speed);
    if (speed > 6 && Math.random() < dt * 8) g.particles.colorBurst(this.pos.x, this.pos.y + 0.2, this.pos.z, 0x8a6a4a, 2, 2);
    this.updateProjectiles(dt);
    this.updateEffects(dt);
  }

  // 元素互動：招式打到地面或水面
  envHit(a, at) { const g = this.game, el = norm(a.element) || mobElement(this); if (g.react && el) g.react.at(el, at, { boss: this }); }

  updateProjectiles(dt) {
    const g = this.game;
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.vel.y -= 20 * dt;
      pr.mesh.position.addScaledVector(pr.vel, dt);
      pr.mesh.rotation.x += dt * 5; pr.mesh.rotation.z += dt * 3;
      pr.life -= dt;
      const mp = pr.mesh.position, pp = g.player.pos;
      const gy = groundY(g.world, mp.x, mp.z, mp.y);
      const near = Math.hypot(pp.x - mp.x, pp.z - mp.z) < 1.2 && mp.y > pp.y - 0.5 && mp.y < pp.y + 2.2;
      if (mp.y <= gy || near || pr.life <= 0) {
        const r = (pr.a && pr.a.radius) || 1.8;
        if (Math.hypot(pp.x - mp.x, pp.z - mp.z) < r && Math.abs(pp.y - mp.y) < 2.4) this.hurtPlayer((pr.a && pr.a.damage) || 4, 4);
        g.particles.colorBurst(mp.x, mp.y, mp.z, pr.mesh.material.color.getHex(), 12, 5);
        g.audio.breakBlock(null);
        if (pr.a) this.envHit(pr.a, mp);
        g.scene.remove(pr.mesh); pr.mesh.geometry.dispose();
        this.projectiles.splice(i, 1);
      }
    }
  }

  die(game) {
    if (this.def.swim) this.pos.y = Math.max(this.pos.y, isDeep(game.world, this.pos.x, this.pos.z) ? WATER_Y - 0.4 : 0);   // 素材堆浮在水面上
    this.alive = false;
    for (const pr of this.projectiles) game.scene.remove(pr.mesh);
    for (const e of this.effects) { game.scene.remove(e.mesh); if (e.fill) game.scene.remove(e.fill); }
    const c = this.baseColors[0] ? this.baseColors[0].getHex() : 0x888888;
    game.particles.colorBurst(this.pos.x, this.pos.y + this.height * 0.5, this.pos.z, c, 60, 9, 2.5 + this.S * 0.3);
    game.particles.colorBurst(this.pos.x, this.pos.y + this.height * 0.8, this.pos.z, this.elemColor, 30, 7, 2);
    game.audio.roar();
    game.shake = 0.6;
    game.onBossDefeated && game.onBossDefeated(this);
    this.remove();
  }
}
