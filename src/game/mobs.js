// 魔物系統：小型魔物（絨角兔、泥團怪、暗影蝠）與魔物管理
import * as THREE from 'three';
import { SOLID, BLOCKS, SEA_LEVEL } from '../engine/blocks.js';

// 新地形還沒有自己的生物資料時，先借草原的（只算陸地上的生物）
function homeOf(defs, biome) {
  if (biome < 4) return biome;
  if (!defs.homes) defs.homes = new Set(Object.values(defs.small).filter((d) => !d.swim).flatMap((d) => d.biomes || []));
  return defs.homes.has(biome) ? biome : 0;
}
import { mastered } from './research.js';
import { ITEMS } from './items.js';

const _box = new THREE.Box3();
const _ray = new THREE.Ray();
const _v = new THREE.Vector3();

// 方塊組合模型的小工具
export function box(w, h, d, color, x = 0, y = 0, z = 0, emissive = 0x000000) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color, emissive }));
  m.position.set(x, y, z);
  m.userData.baseColor = new THREE.Color(color);
  m.userData.emissive = emissive;
  return m;
}

// 找地面高度（從 y+1.5 往下找實心方塊）
export function groundY(world, x, z, fromY) {
  const bx = Math.floor(x), bz = Math.floor(z);
  for (let y = Math.floor(fromY + 1.5); y > fromY - 8 && y > 0; y--) {
    const id = world.getBlock(bx, y, bz);
    if (id < 0) return fromY;
    if (SOLID[id] && BLOCKS[id].wall) return y + 2;   // 柵欄、關著的門：太高過不去
    if (SOLID[id] && BLOCKS[id].shape === 'cube') return y + 1;
  }
  return fromY - 8;
}

export class Mob {
  constructor(game, def, key) {
    this.game = game;
    this.def = def;
    this.key = key;
    this.name = def.name;
    this.group = new THREE.Group();
    this.hp = this.maxHp = def.hp;
    this.alive = true;
    this.yaw = Math.random() * Math.PI * 2;
    this.vel = new THREE.Vector3();
    this.flash = 0;
    this.hittables = [];
    this.radius = 0.5;
    this.height = 1;
    this.isBoss = false;
    game.scene.add(this.group);
  }
  get pos() { return this.group.position; }

  addPart(mesh, part = 'body', parent = this.group) {
    mesh.userData.part = part;
    parent.add(mesh);
    this.hittables.push(mesh);
    return mesh;
  }

  // 射線檢查：回傳 { dist, part }
  hitTest(origin, dir, maxDist) {
    _ray.set(origin, dir);
    let best = null;
    this.group.updateMatrixWorld(true);
    for (const m of this.hittables) {
      if (!m.visible) continue;
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
      _box.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld).expandByScalar(0.05);
      const hit = _ray.intersectBox(_box, _v);
      if (hit) {
        const d = hit.distanceTo(origin);
        if (d <= maxDist && (!best || d < best.dist)) best = { dist: d, part: m.userData.part, mesh: m };
      }
    }
    return best;
  }

  setFlash(on) {
    for (const m of this.hittables) {
      if (on) m.material.emissive.setHex(0xff4444);
      else m.material.emissive.setHex(m.userData.emissive || 0);
    }
  }

  damage(amount, part, game) {
    if (!this.alive) return;
    this.hp -= amount;
    this.flash = 0.12;
    this.setFlash(true);
    this.onHurt && this.onHurt(amount, part);
    if (this.hp <= 0) this.die(game);
  }

  die(game) {
    this.alive = false;
    const c = this.hittables[0] ? this.hittables[0].userData.baseColor.getHex() : 0xffffff;
    game.particles.colorBurst(this.pos.x, this.pos.y + this.height / 2, this.pos.z, c, 16 + (this.isBoss ? 40 : 0), this.isBoss ? 8 : 5, this.isBoss ? 2 : 1);
    game.audio.breakBlock(null);
    // 掉落物直接進背包
    const luck = (game.growth ? game.growth.extraDropChance() : 0) + (mastered(game, this.key) ? 0.2 : 0);   // 研究完成：更容易多掉
    for (const [id, min, max, chance] of this.def.drops || []) {
      if (Math.random() > chance) continue;
      let n = min + Math.floor(Math.random() * (max - min + 1));
      if (!this.isBoss && Math.random() < luck) n++;   // 幸運：多掉一個
      if (n > 0 && ITEMS[id]) { game.inv.add(id, n); game.hud.pickup(id, n); }
    }
    game.stats && game.stats.killed && game.stats.killed(this);
    if (!this.isBoss && game.growth) game.growth.onKill(this);
    this.remove();
  }

  remove() {
    this.alive = false;
    this.game.scene.remove(this.group);
    this.group.traverse((o) => { if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); if (o.material) o.material.dispose(); });
  }

  knockback(dir, power) {
    this.vel.x += dir.x * power; this.vel.z += dir.z * power;
    this.vel.y = Math.max(this.vel.y, 3);
  }

  // 基本移動：走路＋重力＋擋牆
  move(dt, wantX, wantZ, flying = false) {
    const w = this.game.world;
    const k = Math.min(1, 8 * dt);
    this.vel.x += (wantX - this.vel.x) * k;
    this.vel.z += (wantZ - this.vel.z) * k;
    const nx = this.pos.x + this.vel.x * dt, nz = this.pos.z + this.vel.z * dt;
    if (flying) {
      this.pos.x = nx; this.pos.z = nz;
      this.pos.y += this.vel.y * dt;
      return;
    }
    const gy = groundY(w, nx, nz, this.pos.y);
    if (gy - this.pos.y > 1.1) {
      // 太高，跳一下或轉向
      if (this.onGround && gy - this.pos.y < 1.6) this.vel.y = 7;
      else { this.vel.x *= -0.3; this.vel.z *= -0.3; this.blocked = true; }
    } else { this.pos.x = nx; this.pos.z = nz; this.blocked = false; }
    this.vel.y -= 25 * dt;
    this.pos.y += this.vel.y * dt;
    const g2 = groundY(w, this.pos.x, this.pos.z, this.pos.y + 0.5);
    if (this.pos.y <= g2) { this.pos.y = g2; this.vel.y = 0; this.onGround = true; } else this.onGround = false;
    // 水中漂浮
    const id = w.getBlock(Math.floor(this.pos.x), Math.floor(this.pos.y + 0.3), Math.floor(this.pos.z));
    if (id > 0 && BLOCKS[id].liquid) { this.vel.y = Math.min(this.vel.y + 40 * dt, 2); }
  }

  baseUpdate(dt) {
    if (this.flash > 0) { this.flash -= dt; if (this.flash <= 0) this.setFlash(false); }
    this.group.rotation.y = this.yaw;
  }
}

// ---------- 小型魔物 ----------
export class SmallMob extends Mob {
  constructor(game, def, key) {
    super(game, def, key);
    this.t = Math.random() * 10;
    this.wanderT = 0;
    this.attackCd = 0;
    this.fleeT = 0;
    this.restT = 0;
    this.build();
  }

  build() {
    const c = this.def.color;
    if (this.key === 'fluffbun') {
      this.addPart(box(0.5, 0.45, 0.65, c, 0, 0.3, 0));
      this.head = this.addPart(box(0.4, 0.38, 0.38, c, 0, 0.6, 0.35), 'head');
      // 角與耳朵
      this.group.add(box(0.08, 0.3, 0.08, 0xd8b070, -0.1, 0.9, 0.35), box(0.08, 0.3, 0.08, 0xd8b070, 0.1, 0.9, 0.35));
      this.group.add(box(0.06, 0.06, 0.02, 0x222222, -0.1, 0.65, 0.55), box(0.06, 0.06, 0.02, 0x222222, 0.1, 0.65, 0.55));
      this.group.add(box(0.2, 0.2, 0.15, 0xffffff, 0, 0.35, -0.38));
      this.radius = 0.35; this.height = 0.9;
    } else if (this.key === 'mudblob') {
      this.body = this.addPart(box(0.9, 0.8, 0.9, c, 0, 0.4, 0));
      this.group.add(box(0.14, 0.18, 0.02, 0x111111, -0.2, 0.55, 0.46), box(0.14, 0.18, 0.02, 0x111111, 0.2, 0.55, 0.46));
      this.group.add(box(0.3, 0.06, 0.02, 0x3a2a1a, 0, 0.3, 0.46));
      this.radius = 0.5; this.height = 0.8;
    } else if (this.key === 'shadebat') {
      this.addPart(box(0.4, 0.4, 0.4, c, 0, 0, 0));
      this.wingL = box(0.6, 0.05, 0.35, 0x2a1a4a, -0.45, 0.05, 0); this.wingR = box(0.6, 0.05, 0.35, 0x2a1a4a, 0.45, 0.05, 0);
      this.addPart(this.wingL); this.addPart(this.wingR);
      this.group.add(box(0.08, 0.08, 0.02, 0xff3a3a, -0.1, 0.05, 0.21, 0xff3a3a), box(0.08, 0.08, 0.02, 0xff3a3a, 0.1, 0.05, 0.21, 0xff3a3a));
      this.radius = 0.4; this.height = 0.5;
      this.flyH = 2.5 + Math.random() * 1.5;
    }
  }

  onHurt() {
    this.fleeT = this.def.hostile ? 0 : 2.5;
    const p = this.game.player.pos;
    _v.set(this.pos.x - p.x, 0, this.pos.z - p.z).normalize();
    this.knockback(_v, 6);
  }

  update(dt) {
    const g = this.game;
    this.baseUpdate(dt);
    this.t += dt;
    if (this.attackCd > 0) this.attackCd -= dt;
    const p = g.player.pos;
    const dx = p.x - this.pos.x, dz = p.z - this.pos.z, dy = p.y - this.pos.y;
    const dist = Math.hypot(dx, dz);
    let wx = 0, wz = 0;
    const sp = this.def.speed;

    if (this.key === 'shadebat') {
      // 飛行：在地面上方盤旋，靠近玩家時俯衝
      const gy = groundY(g.world, this.pos.x, this.pos.z, this.pos.y);
      let targetY = gy + this.flyH;
      if (dist < 14 && g.player.hp > 0) {
        this.yaw = Math.atan2(dx, dz);
        wx = dx / (dist || 1) * sp; wz = dz / (dist || 1) * sp;
        targetY = p.y + 1.2 + Math.sin(this.t * 3) * 0.8;
      } else {
        if ((this.wanderT -= dt) <= 0) { this.yaw = Math.random() * Math.PI * 2; this.wanderT = 1 + Math.random() * 2; }
        wx = Math.sin(this.yaw) * sp * 0.5; wz = Math.cos(this.yaw) * sp * 0.5;
      }
      // 不要穿進方塊
      const ahead = g.world.getBlock(Math.floor(this.pos.x + wx * 0.2), Math.floor(this.pos.y), Math.floor(this.pos.z + wz * 0.2));
      if (ahead > 0 && SOLID[ahead]) { targetY += 2; wx *= -0.5; wz *= -0.5; }
      this.vel.y += ((targetY - this.pos.y) * 2 - this.vel.y) * Math.min(1, 3 * dt);
      this.move(dt, wx, wz, true);
      const f = Math.sin(this.t * 18) * 0.6;
      this.wingL.rotation.z = f; this.wingR.rotation.z = -f;
      this.contactAttack(dist, dy + 1.0);
      return;
    }

    if (this.def.hostile && dist < 18 && g.player.hp > 0) {
      this.yaw = Math.atan2(dx, dz);
      // 泥團怪：跳躍前進
      if (this.onGround && (this.t % 1.2) < dt * 2) this.vel.y = 6;
      if (!this.onGround) { wx = dx / (dist || 1) * sp; wz = dz / (dist || 1) * sp; }
      this.contactAttack(dist, dy);
    } else if (this.fleeT > 0) {
      this.fleeT -= dt;
      this.yaw = Math.atan2(-dx, -dz);
      const fm = this.def.hostile ? 1.4 : 1.0;
      wx = Math.sin(this.yaw) * sp * fm; wz = Math.cos(this.yaw) * sp * fm;
      if (this.fleeT <= 0 && !this.def.hostile) this.restT = 3;
      if (this.onGround && this.blocked) this.vel.y = 6;
    } else {
      if (this.restT > 0) this.restT -= dt;
      else if (!this.def.hostile && dist < 2.5) this.fleeT = 1.2;
      if ((this.wanderT -= dt) <= 0) { this.wanderT = 2 + Math.random() * 4; this.walking = Math.random() < 0.6; this.yaw = Math.random() * Math.PI * 2; }
      if (this.walking) { wx = Math.sin(this.yaw) * sp * 0.4; wz = Math.cos(this.yaw) * sp * 0.4; }
    }
    // 兔子一跳一跳
    if (this.key === 'fluffbun' && this.onGround && (Math.abs(wx) + Math.abs(wz)) > 0.3 && Math.random() < dt * 4) this.vel.y = 4.5;
    if (this.key === 'mudblob' && this.body) { const s = this.onGround ? 1 : 1.15; this.body.scale.set(2 - s, s, 2 - s); }
    this.move(dt, wx, wz);
  }

  contactAttack(dist, dy) {
    const g = this.game;
    if (!this.def.hostile || this.attackCd > 0) return;
    if (dist < this.radius + 0.6 && dy > -1.6 && dy < 1.2) {
      if (g.player.damage(this.def.damage * (g.cards ? g.cards.hurtMul(this) : 1), this.name)) {
        _v.set(g.player.pos.x - this.pos.x, 0, g.player.pos.z - this.pos.z).normalize();
        g.player.vel.x += _v.x * 7; g.player.vel.z += _v.z * 7; g.player.vel.y = 4;
      }
      this.attackCd = 1.2;
    }
  }
}

// ---------- 魔物管理 ----------
export class MobManager {
  constructor(game, defs) {
    this.game = game;
    this.defs = defs;
    this.list = [];
    this.spawnT = 0;
    // 魔物用的光源（世界方塊用自訂著色器，不受影響）
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x445533, 1.6);
    this.sun = new THREE.DirectionalLight(0xffffff, 1.2);
    this.sun.position.set(0.5, 1, 0.3);
    game.scene.add(this.hemi, this.sun);
  }

  add(mob) { this.list.push(mob); return mob; }

  hostileNear(pos, r) {
    return this.list.some((m) => m.alive && (m.def.hostile || m.isBoss || m.angryT > 0) && m.pos.distanceTo(pos) < r && !(m.isBoss && m.state === 'sleep'));
  }

  blockOverlapsMob(x, y, z) {
    return this.list.some((m) => m.alive && x + 1 > m.pos.x - m.radius && x < m.pos.x + m.radius && z + 1 > m.pos.z - m.radius && z < m.pos.z + m.radius && y + 1 > m.pos.y && y < m.pos.y + m.height);
  }

  raycast(origin, dir, maxDist) {
    let best = null;
    for (const m of this.list) {
      if (!m.alive || m.pos.distanceTo(origin) > maxDist + 6) continue;
      const h = m.hitTest(origin, dir, maxDist);
      if (h && (!best || h.dist < best.dist)) best = { ...h, mob: m };
    }
    return best;
  }

  update(dt) {
    const g = this.game;
    const dl = g.daylight();
    this.hemi.intensity = 0.5 + dl * 1.2;
    this.sun.intensity = dl * 1.2;
    for (const m of this.list) {
      if (!m.alive) continue;
      // 被武器打暈：只受重力影響、原地搖晃
      if (m.stunT > 0) { m.stunT -= dt; m.baseUpdate(dt); if (m.group) m.group.rotation.z = Math.sin(m.stunT * 25) * 0.12; if (m.stunT <= 0 && m.group) m.group.rotation.z = 0; continue; }
      m.update(dt);
    }
    // 移除死亡或太遠的
    const p = g.player.pos;
    for (let i = this.list.length - 1; i >= 0; i--) {
      const m = this.list[i];
      const far = !m.isBoss && !m.owned && m.pos.distanceTo(p) > 64;   // 自己養的動物不會消失
      const fallen = m.pos.y < -20;
      // 白天時，地表的夜行魔物慢慢消失
      const sunburn = !m.isBoss && !m.owned && m.def.time === 'night' && dl > 0.9 && Math.random() < dt * 0.1;
      if (!m.alive || far || fallen || sunburn) {
        if (m.alive) { if (sunburn) g.particles.colorBurst(m.pos.x, m.pos.y + 0.4, m.pos.z, 0x998866, 8); m.remove(); }
        this.list.splice(i, 1);
      }
    }
    this.spawnT -= dt;
    if (this.spawnT <= 0) { this.spawnT = 1.5; this.trySpawn(); }
  }

  trySpawn() {
    const g = this.game, w = g.world, p = g.player.pos;
    if (g.tower && g.tower.inside(p)) return;   // 試煉之塔裡只有試煉的魔物
    const small = this.list.filter((m) => !m.isBoss && !m.owned);
    const night = g.isNight();
    const hostileCount = small.filter((m) => m.def.hostile).length;
    const passiveCount = small.length - hostileCount;
    const px = Math.floor(p.x), pz = Math.floor(p.z);
    if (!w.isReady(px, pz)) return;
    const underground = p.y < w.surfaceY(px, pz) - 8;
    const maxHostile = night || underground ? 6 : 2;
    // 中型生物很強：附近最多白天 1 隻、晚上或地底 2 隻，才不會一次圍上來一群
    const mediumFull = small.filter((m) => m.def.size === 'medium').length >= (night || underground ? 2 : 1);
    // 地表：在玩家周圍 18～40 格；地底：在玩家附近的洞穴空間
    let x, z, y, biome, wet = false;
    if (underground) {
      const spot = this.game.findCaveSpot ? this.game.findCaveSpot(w, p) : null;
      if (!spot) return;
      ({ x, y, z } = spot);
      biome = w.gen.biomeAt(Math.floor(x), Math.floor(z));
    } else {
      const ang = Math.random() * Math.PI * 2, r = 18 + Math.random() * 22;
      x = Math.floor(p.x + Math.cos(ang) * r) + 0.5; z = Math.floor(p.z + Math.sin(ang) * r) + 0.5;
      if (!w.isReady(x, z)) return;
      y = w.surfaceY(Math.floor(x), Math.floor(z));
      if (y < 0) return;
      if (g.safeZone && g.safeZone(x, z)) return;   // 村莊修好圍牆後，村子裡不會生出魔物
      const top = w.getBlock(Math.floor(x), y - 1, Math.floor(z));
      const wy = w.getBlock(Math.floor(x), SEA_LEVEL, Math.floor(z));
      wet = wy > 0 && BLOCKS[wy].liquid && y < SEA_LEVEL;      // 水深至少 2 格（沼澤就是 2 格）
      if (top < 0 || (BLOCKS[top].liquid && !wet)) return;
      if (wet) y = y + Math.random() * (SEA_LEVEL - 1 - y);
      biome = w.gen.biomeAt(Math.floor(x), Math.floor(z));
    }
    const choices = [];
    let total = 0;
    for (const [key, d] of Object.entries(this.defs.small)) {
      // 地底只出「洞窟」生物（舊的暗影蝠也算）；地表只出該區域的生物
      const cave = d.creature ? d.cave : key === 'shadebat';
      if (underground ? !cave : !d.biomes.includes(d.swim ? biome : homeOf(this.defs, biome))) continue;
      if (!underground && !!d.swim !== wet) continue;   // 會游泳的只在水裡，其他的只在陸地
      if (!underground) {
        if (d.time === 'day' && night) continue;
        if (d.time === 'night' && !night) continue;
        if (d.time === 'dark' && !night) continue;
      } else if (d.time === 'day') continue;
      if (mediumFull && d.size === 'medium') continue;
      if (d.hostile && hostileCount >= maxHostile) continue;
      if (!d.hostile && passiveCount >= 6) continue;
      const wgt = d.creature ? (d.weight || 3) : 6;
      choices.push([key, wgt]); total += wgt;
    }
    if (!choices.length) return;
    let r = Math.random() * total, key = choices[0][0];
    for (const [k, wgt] of choices) { r -= wgt; if (r <= 0) { key = k; break; } }
    const def = this.defs.small[key];
    const [gmin, gmax] = def.group || [1, 1];
    const n = Math.max(1, Math.min(4, gmin + Math.floor(Math.random() * (gmax - gmin + 1))));
    for (let i = 0; i < n; i++) {
      const m = def.creature && this.game.CreatureClass ? new this.game.CreatureClass(g, def, key) : new SmallMob(g, def, key);
      const ox = i ? (Math.random() - 0.5) * 2 : 0, oz = i ? (Math.random() - 0.5) * 2 : 0;
      let yy = y;
      if (def.swim) yy = y; else if (key === 'shadebat' || (def.flying && underground)) yy = y + 1;
      if (i && !underground && !def.swim) yy = Math.max(y, w.surfaceY(Math.floor(x + ox), Math.floor(z + oz)));
      m.pos.set(x + ox, yy, z + oz);
      this.add(m);
    }
    g.stats && g.stats.seen && g.stats.seen(key);
  }

  clear() { for (const m of this.list) m.remove(); this.list = []; }
}
