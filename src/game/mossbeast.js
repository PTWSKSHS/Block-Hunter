// 大型魔物：苔岩巨獸（衝撞、前爪拍擊、丟落石；部位破壞、憤怒、跛腳逃跑、剝取）
import * as THREE from 'three';
import { Mob, box, groundY } from './mobs.js';
import { ITEMS } from './items.js';
import { hash2 } from '../engine/noise.js';
import { SEA_LEVEL } from '../engine/blocks.js';

const _v = new THREE.Vector3();

// 低多邊形形狀（球、圓柱、圓錐、方塊），rot 用角度；平面著色看起來像雕刻的岩石
const GEO = {
  box: new THREE.BoxGeometry(1, 1, 1),
  sphere: new THREE.SphereGeometry(0.5, 10, 7),
  cylinder: new THREE.CylinderGeometry(0.42, 0.5, 1, 9),
  cone: new THREE.ConeGeometry(0.5, 1, 7),
};
for (const g of Object.values(GEO)) g.userData.shared = true;
function sh(shape, w, h, d, color, x, y, z, rot) {
  const m = new THREE.Mesh(GEO[shape], new THREE.MeshLambertMaterial({ color, flatShading: true }));
  m.scale.set(w, h, d);
  m.position.set(x, y, z);
  if (rot) m.rotation.set(rot[0] * Math.PI / 180, rot[1] * Math.PI / 180, rot[2] * Math.PI / 180);
  m.userData.baseColor = m.material.color.clone();
  return m;
}

// 依種子決定巢穴位置（草原、離出生點 70~120 格）
export function findNest(gen, seed) {
  const base = hash2(seed, 11, 22) * Math.PI * 2;
  for (let i = 0; i < 64; i++) {
    const a = base + i * 0.7, r = 75 + (i % 8) * 6;
    const x = Math.round(Math.cos(a) * r + 8), z = Math.round(Math.sin(a) * r + 8);
    if (gen.biomeAt(x, z) === 0 && gen.heightAt(x, z) > SEA_LEVEL + 2) return { x: x + 0.5, z: z + 0.5 };
  }
  return { x: 90.5, z: 8.5 };
}

function ring(radius, color) {
  const m = new THREE.Mesh(new THREE.RingGeometry(radius * 0.82, radius, 40), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  return m;
}

export class MossBeast extends Mob {
  constructor(game, def, nest) {
    super(game, def, 'mossbeast');
    this.isBoss = true;
    this.nest = nest;
    this.radius = 1.4; this.height = 3.2;
    this.state = 'idle'; this.stateT = 0;
    this.enraged = false; this.fled = false;
    this.partDmg = { backRock: 0, claws: 0 };
    this.broken = {};
    this.attackCd = 2;
    this.projectiles = [];
    this.effects = [];
    this.walkT = 0;
    this.build();
  }

  build() {
    const G = this.group;
    this.root = new THREE.Group(); G.add(this.root);
    const body = 0x77705e, belly = 0x9a917a, dark = 0x55503f, moss = 0x4f8f3a, moss2 = 0x6fb04a, rock = 0x8a8a80, rock2 = 0x6e6e66, bone = 0xeee6c8;
    const P = (part, parent, ...a) => this.addPart(sh(...a), part, parent);
    // 身體：低多邊形的圓胖軀幹，肩膀隆起
    P('body', this.root, 'sphere', 2.0, 1.5, 2.8, body, 0, 1.8, 0);
    P('body', this.root, 'sphere', 1.6, 0.9, 2.2, belly, 0, 1.3, 0.1);
    for (const x of [-0.6, 0.6]) P('body', this.root, 'sphere', 1.0, 1.0, 1.1, body, x, 2.15, 0.75);
    // 背上的青苔毯與肩上的苔
    P('body', this.root, 'sphere', 1.9, 0.75, 2.6, moss, 0, 2.5, -0.05);
    for (const x of [-0.6, 0.6]) P('body', this.root, 'sphere', 0.8, 0.35, 0.8, moss2, x, 2.62, 0.8);
    // 垂下來的青苔
    for (const [x, z, h] of [[-0.95, 0.4, 0.6], [-0.9, -0.5, 0.45], [0.95, 0.1, 0.55], [0.92, -0.7, 0.4], [-0.5, -1.25, 0.4], [0.4, -1.3, 0.5]]) {
      P('body', this.root, 'box', 0.12, h, 0.3, moss, x, 1.75 - h / 2, z);
    }
    // 背岩（可破壞）：第 0 塊是主岩，破壞後只留它（縮小）
    this.backRock = new THREE.Group(); this.root.add(this.backRock);
    P('backRock', this.backRock, 'box', 1.5, 0.8, 1.9, rock, 0, 2.75, -0.1, [0, 12, 4]);
    P('backRock', this.backRock, 'box', 0.9, 0.7, 1.0, rock2, 0.25, 3.3, -0.3, [10, -20, 8]);
    P('backRock', this.backRock, 'box', 0.7, 0.5, 0.8, rock, -0.4, 3.15, 0.45, [-8, 30, -10]);
    for (const [x, z, h, rz, rx] of [[0.1, 0.0, 0.9, 6, 0], [-0.45, -0.5, 0.7, -18, -10], [0.5, 0.35, 0.6, 22, 8], [0.45, -0.8, 0.55, 15, -15], [-0.2, 0.75, 0.5, -10, 20]]) {
      P('backRock', this.backRock, 'cone', 0.32, h, 0.32, rock2, x, 3.35 + h / 2 - 0.15, z, [rx, 0, rz]);
    }
    for (const [x, z, sz] of [[-0.5, 0.5, 0.55], [0.45, -0.6, 0.65], [0.65, 0.55, 0.45], [-0.45, -0.3, 0.5], [0, 0.15, 0.6], [-0.1, -0.9, 0.45]]) {
      P('backRock', this.backRock, 'sphere', sz, 0.22, sz, moss, x, 3.2, z);
      P('backRock', this.backRock, 'sphere', sz * 0.55, 0.16, sz * 0.55, moss2, x + 0.05, 3.3, z - 0.04);
    }
    // 頭
    this.head = new THREE.Group(); this.head.position.set(0, 1.95, 1.45); this.root.add(this.head);
    P('head', this.head, 'box', 1.1, 0.85, 1.0, body, 0, 0.05, 0.4);
    P('head', this.head, 'box', 0.9, 0.55, 0.65, body, 0, -0.12, 1.0, [8, 0, 0]);
    P('head', this.head, 'box', 0.85, 0.25, 0.85, dark, 0, -0.5, 0.75);
    P('head', this.head, 'box', 1.2, 0.22, 0.32, rock, 0, 0.36, 0.86, [-6, 0, 0]);
    P('head', this.head, 'sphere', 0.8, 0.25, 0.7, moss, 0, 0.5, 0.3);
    for (const x of [-0.32, 0.32]) {
      P('head', this.head, 'cone', 0.12, 0.34, 0.12, bone, x, -0.3, 1.18, [-15, 0, 0]);                 // 下顎獠牙
      P('head', this.head, 'cone', 0.3, 0.9, 0.3, rock, x * 1.5, 0.72, 0.15, [-40, 0, x < 0 ? 28 : -28]); // 岩角
      P('head', this.head, 'box', 0.1, 0.08, 0.05, dark, x * 0.5, -0.05, 1.33);                          // 鼻孔
    }
    this.eyeMats = [];
    for (const x of [-0.3, 0.3]) {
      const e = box(0.2, 0.13, 0.05, 0xffe24a, x, 0.18, 0.92, 0xffc800);
      this.head.add(e); this.eyeMats.push(e.material);
    }
    // 腳（前腳 = 前爪，可破壞）
    this.legs = [];
    this.claws = [];
    for (const [x, z, front] of [[-0.8, 0.9, true], [0.8, 0.9, true], [-0.8, -0.9, false], [0.8, -0.9, false]]) {
      const pivot = new THREE.Group(); pivot.position.set(x, 1.35, z); this.root.add(pivot);
      const part = front ? 'claws' : 'body';
      P(part, pivot, 'sphere', front ? 0.85 : 0.75, 0.85, front ? 0.85 : 0.75, body, 0, -0.2, 0);
      P(part, pivot, 'cylinder', front ? 0.6 : 0.52, 0.8, front ? 0.6 : 0.52, front ? body : dark, 0, -0.75, 0);
      P(part, pivot, 'box', front ? 0.75 : 0.65, 0.28, front ? 0.85 : 0.75, dark, 0, -1.2, 0.08);
      if (front) {
        P(part, pivot, 'sphere', 0.5, 0.18, 0.5, moss, x < 0 ? -0.15 : 0.15, 0.15, 0.1);
        const c = new THREE.Group(); pivot.add(c);
        for (const cx of [-0.24, 0, 0.24]) P('claws', c, 'cone', 0.16, 0.38, 0.16, bone, cx, -1.22, 0.62, [90, 0, 0]);
        this.claws.push(c);
      }
      this.legs.push(pivot);
    }
    // 尾巴：一節節變細，尾端是岩錘
    this.tail = new THREE.Group(); this.tail.position.set(0, 1.75, -1.3); this.root.add(this.tail);
    P('body', this.tail, 'sphere', 0.75, 0.65, 0.8, body, 0, 0, -0.3);
    P('body', this.tail, 'sphere', 0.55, 0.5, 0.65, dark, 0, -0.08, -0.8);
    P('body', this.tail, 'box', 0.6, 0.5, 0.55, rock, 0, -0.12, -1.25, [8, 25, 10]);
    for (const x of [-0.2, 0.2]) P('body', this.tail, 'cone', 0.16, 0.35, 0.16, rock2, x, 0.2, -1.25, [-20, 0, x < 0 ? 30 : -30]);
    this.baseColors = this.hittables.map((m) => m.material.color.clone());
  }

  get speedMul() { return this.enraged ? 1.4 : 1; }
  get windMul() { return this.enraged ? 0.75 : 1; }

  setState(s, t = 0) { this.state = s; this.stateT = t; }

  eyes(color) { for (const m of this.eyeMats) m.emissive.setHex(color); }

  onHurt(amount, part) {
    const g = this.game;
    if (this.state === 'sleep') { this.setState('chase'); g.hud.toast('苔岩巨獸醒來了！', 'warn'); }
    if (this.state === 'idle') { this.setState('roar', 1.0); }
    if (part === 'backRock' || part === 'claws') {
      this.partDmg[part] += amount;
      const pd = this.def.parts[part];
      if (!this.broken[part] && this.partDmg[part] >= pd.hp) this.breakPart(part);
    }
    const r = this.hp / this.maxHp;
    if (!this.enraged && r < this.def.enrageAt && this.hp > 0) {
      this.enraged = true;
      g.hud.toast('苔岩巨獸生氣了！動作變快了！', 'warn');
      g.audio.roar();
      this.hittables.forEach((m, i) => { m.material.color.copy(this.baseColors[i]).lerp(new THREE.Color(0xc04a2a), 0.35); m.userData.baseColor = m.material.color.clone(); });
    }
    if (!this.fled && r < this.def.fleeAt && this.hp > 0) {
      this.fled = true;
      this.setState('limp');
      g.hud.toast('苔岩巨獸跛腳了，牠要逃回巢穴！', 'big');
    }
  }

  breakPart(part) {
    const g = this.game;
    this.broken[part] = true;
    const pd = this.def.parts[part];
    if (part === 'backRock') {
      this.backRock.children.forEach((m, i) => { if (i > 0) m.visible = false; });
      this.backRock.children[0].scale.multiply(new THREE.Vector3(0.8, 0.5, 0.8));
      this.backRock.children[0].position.y = 2.6;
    } else {
      this.claws.forEach((c) => { c.visible = false; });
    }
    g.particles.colorBurst(this.pos.x, this.pos.y + 2.5, this.pos.z, part === 'backRock' ? 0x85857c : 0xe8e0c0, 24, 6, 1.4);
    g.audio.bigHit();
    g.inv.add(pd.drop, 1);
    g.hud.toast(`破壞了「${pd.name}」！得到 ${ITEMS[pd.drop].name}`, 'big');
    g.stats && g.stats.partBroken && g.stats.partBroken(this.key, part);
    // 破壞部位會讓魔物踉蹌
    this.clearMarkers();
    this.setState('recover', 2.0);
  }

  clearMarkers() {
    for (const e of this.effects) if (e.marker) { this.game.scene.remove(e.mesh); }
    this.effects = this.effects.filter((e) => !e.marker);
  }

  addMarker(x, y, z, radius, life) {
    const m = ring(radius, 0xff3030);
    m.position.set(x, y + 0.05, z);
    this.game.scene.add(m);
    this.effects.push({ mesh: m, life, max: life, marker: true });
    return m;
  }

  shockwave(x, y, z, radius) {
    const m = ring(radius, 0xffd080);
    m.position.set(x, y + 0.1, z);
    m.scale.setScalar(0.2);
    this.game.scene.add(m);
    this.effects.push({ mesh: m, life: 0.4, max: 0.4, grow: true });
  }

  facePlayer(turnSpeed, dt) {
    const p = this.game.player.pos;
    const target = Math.atan2(p.x - this.pos.x, p.z - this.pos.z);
    let d = target - this.yaw;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    this.yaw += Math.max(-turnSpeed * dt, Math.min(turnSpeed * dt, d));
    return Math.abs(d);
  }

  update(dt) {
    const g = this.game;
    this.baseUpdate(dt);
    this.stateT -= dt;
    if (this.attackCd > 0) this.attackCd -= dt;
    const p = g.player.pos;
    const dx = p.x - this.pos.x, dz = p.z - this.pos.z;
    const dist = Math.hypot(dx, dz);
    const fwd = _v.set(Math.sin(this.yaw), 0, Math.cos(this.yaw)).clone();
    let wx = 0, wz = 0;
    let animSpeed = 0;
    this.root.rotation.x = 0;
    if (this.state !== 'limp') this.root.rotation.z = 0;
    this.head.rotation.x = 0;

    switch (this.state) {
      case 'idle': {
        // 在巢穴附近散步
        const nx = this.nest.x - this.pos.x, nz = this.nest.z - this.pos.z;
        if (this.stateT <= 0) { this.stateT = 3 + Math.random() * 4; this.wanderYaw = Math.hypot(nx, nz) > 10 ? Math.atan2(nx, nz) : Math.random() * Math.PI * 2; this.walking = Math.random() < 0.6; }
        if (this.walking) {
          let d = this.wanderYaw - this.yaw;
          while (d > Math.PI) d -= Math.PI * 2;
          while (d < -Math.PI) d += Math.PI * 2;
          this.yaw += Math.max(-dt, Math.min(dt, d));
          wx = fwd.x * 1.2; wz = fwd.z * 1.2; animSpeed = 1;
        }
        if (dist < 20 && g.player.hp > 0) { this.setState('roar', 1.3); }
        break;
      }
      case 'roar':
        this.facePlayer(3, dt);
        this.head.rotation.x = -0.5;
        if (!this.roared) { this.roared = true; g.audio.roar(); g.shake = Math.max(g.shake, 0.25); g.hud.toast('苔岩巨獸發現你了！', 'warn'); }
        if (this.stateT <= 0) this.setState('chase');
        break;
      case 'chase': {
        if (g.player.hp <= 0 || dist > 45) { this.setState('idle'); this.roared = false; break; }
        const ang = this.facePlayer(2.2 * this.speedMul, dt);
        if (dist > 3.2) { wx = fwd.x * this.def.speed * this.speedMul; wz = fwd.z * this.def.speed * this.speedMul; animSpeed = 1.4; }
        if (this.attackCd <= 0 && ang < 0.5) {
          if (dist < 4.8) this.beginAttack('slam');
          else if (dist > 7 && dist < 24) this.beginAttack(Math.random() < (this.broken.backRock ? 0.75 : 0.5) ? 'charge' : 'rock');
        }
        break;
      }
      case 'wind': {
        // 攻擊預兆：眼睛發紅、動作明顯
        const k = 1 - this.stateT / this.windMax;
        this.eyes(Math.floor(k * 8) % 2 ? 0xff2020 : 0xff8000);
        if (this.attack === 'charge') { this.facePlayer(1.5, dt); this.root.rotation.x = 0.12; this.legs[0].rotation.x = Math.sin(k * 30) * 0.5; }
        else if (this.attack === 'slam') { this.root.rotation.x = -0.35 * k; this.legs[0].rotation.x = this.legs[1].rotation.x = -1.0 * k; }
        else if (this.attack === 'rock') { this.head.rotation.x = -0.6 * k; this.root.rotation.x = -0.1; }
        if (this.stateT <= 0) this.doAttack();
        break;
      }
      case 'charge': {
        wx = this.chargeDir.x * this.def.chargeSpeed * this.speedMul; wz = this.chargeDir.z * this.def.chargeSpeed * this.speedMul;
        animSpeed = 3;
        this.root.rotation.x = 0.15;
        if (!this.chargeHit && dist < 2.2 && Math.abs(p.y - this.pos.y) < 2.5) {
          this.chargeHit = true;
          const mossSet = g.armorSet === 'moss';
          if (g.player.damage(this.def.attacks.charge, '苔岩巨獸') && !mossSet) {
            g.player.vel.x += this.chargeDir.x * 14; g.player.vel.z += this.chargeDir.z * 14; g.player.vel.y = 7;
          }
        }
        if (this.stateT <= 0 || this.blocked) {
          if (this.blocked) { g.shake = Math.max(g.shake, 0.3); g.audio.bigHit(); }
          this.setState('recover', this.blocked ? 2.2 : 1.2);
        }
        break;
      }
      case 'recover':
        this.eyes(0xffc800);
        // 踉蹌、搖頭（玩家的攻擊好時機）
        this.head.rotation.z = Math.sin(this.stateT * 12) * 0.2;
        if (this.stateT <= 0) { this.head.rotation.z = 0; this.setState('chase'); }
        break;
      case 'limp': {
        const nx = this.nest.x - this.pos.x, nz = this.nest.z - this.pos.z;
        const nd = Math.hypot(nx, nz);
        this.yaw = Math.atan2(nx, nz);
        const sp = 1.6 * (0.6 + 0.4 * Math.abs(Math.sin(this.walkT * 3)));
        wx = Math.sin(this.yaw) * sp; wz = Math.cos(this.yaw) * sp;
        animSpeed = 0.8;
        this.root.rotation.z = Math.sin(this.walkT * 3) * 0.08;
        if (nd < 2) { this.setState('sleep'); g.hud.toast('苔岩巨獸回到巢穴睡著了……趁現在！', 'good'); this.root.rotation.z = 0; }
        break;
      }
      case 'sleep':
        this.eyes(0x000000);
        this.root.position.y = -0.4;
        this.hp = Math.min(this.maxHp * 0.35, this.hp + dt * 1.5);
        if (Math.random() < dt * 0.8) g.particles.colorBurst(this.pos.x, this.pos.y + 3.5, this.pos.z, 0xffffff, 1, 1);
        break;
    }
    if (this.state !== 'sleep') this.root.position.y = 0;
    if (this.state !== 'wind' && this.state !== 'recover' && this.state !== 'sleep') this.eyes(this.enraged ? 0xff5000 : 0xffc800);

    // 腳步動畫
    this.walkT += dt * animSpeed * 4;
    if (this.state !== 'wind') this.legs.forEach((l, i) => { l.rotation.x = animSpeed ? Math.sin(this.walkT + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.5 : 0; });
    this.tail.rotation.y = Math.sin(this.walkT * 0.5) * 0.3;

    this.move(dt, wx, wz);
    if (animSpeed > 1.5 && Math.random() < dt * 6) g.particles.colorBurst(this.pos.x, this.pos.y + 0.2, this.pos.z, 0x8a6a4a, 2, 2);

    this.updateProjectiles(dt);
    this.updateEffects(dt);
  }

  beginAttack(type) {
    this.attack = type;
    const w = { charge: 1.0, slam: 0.75, rock: 0.9 }[type] * this.windMul;
    this.windMax = w;
    this.setState('wind', w);
    const g = this.game, p = g.player.pos;
    if (type === 'slam') {
      const f = new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw));
      this.slamPos = this.pos.clone().addScaledVector(f, 2.2);
      this.addMarker(this.slamPos.x, groundY(g.world, this.slamPos.x, this.slamPos.z, this.pos.y), this.slamPos.z, 3.6, w);
    } else if (type === 'rock') {
      this.rockTarget = p.clone();
      this.addMarker(p.x, groundY(g.world, p.x, p.z, p.y), p.z, 1.8, w + 1.0);
    } else if (type === 'charge') {
      g.audio.roar();
    }
  }

  doAttack() {
    const g = this.game;
    this.eyes(0xffc800);
    this.attackCd = (this.enraged ? 1.4 : 2.2) + Math.random();
    if (this.attack === 'charge') {
      const p = g.player.pos;
      this.chargeDir = new THREE.Vector3(p.x - this.pos.x, 0, p.z - this.pos.z).normalize();
      this.yaw = Math.atan2(this.chargeDir.x, this.chargeDir.z);
      this.chargeHit = false;
      this.setState('charge', 1.3);
    } else if (this.attack === 'slam') {
      const sp = this.slamPos;
      const gy = groundY(g.world, sp.x, sp.z, this.pos.y);
      this.shockwave(sp.x, gy, sp.z, 3.8);
      g.audio.bigHit();
      g.shake = Math.max(g.shake, 0.35);
      g.particles.colorBurst(sp.x, gy + 0.2, sp.z, 0x8a6a4a, 14, 5);
      const p = g.player.pos;
      // 跳起來或翻滾可以躲過震波
      if (Math.hypot(p.x - sp.x, p.z - sp.z) < 3.8 && g.player.onGround && Math.abs(p.y - gy) < 1.5) {
        g.player.damage(this.def.attacks.slam * (this.broken.claws ? 0.6 : 1), '苔岩巨獸');
      }
      this.setState('recover', 0.9);
    } else if (this.attack === 'rock') {
      const start = this.pos.clone(); start.y += 3.6;
      const t = this.rockTarget;
      const T = 1.0;
      const vel = new THREE.Vector3((t.x - start.x) / T, 0, (t.z - start.z) / T);
      vel.y = (t.y + 0.5 - start.y + 0.5 * 20 * T * T) / T;
      const mesh = box(0.9, 0.9, 0.9, 0x85857c);
      mesh.position.copy(start);
      g.scene.add(mesh);
      this.projectiles.push({ mesh, vel, life: T + 0.6 });
      g.audio.hit();
      this.setState('recover', 0.8);
    }
  }

  updateProjectiles(dt) {
    const g = this.game;
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.vel.y -= 20 * dt;
      pr.mesh.position.addScaledVector(pr.vel, dt);
      pr.mesh.rotation.x += dt * 5; pr.mesh.rotation.z += dt * 3;
      pr.life -= dt;
      const mp = pr.mesh.position;
      const gy = groundY(g.world, mp.x, mp.z, mp.y);
      const pp = g.player.pos;
      const nearPlayer = Math.hypot(pp.x - mp.x, pp.z - mp.z) < 1.4 && mp.y > pp.y - 0.5 && mp.y < pp.y + 2.2;
      if (mp.y <= gy || nearPlayer || pr.life <= 0) {
        if (Math.hypot(pp.x - mp.x, pp.z - mp.z) < 1.8 && Math.abs(pp.y - mp.y) < 2.2) g.player.damage(this.def.attacks.rock, '苔岩巨獸');
        g.particles.colorBurst(mp.x, mp.y, mp.z, 0x85857c, 12, 5);
        g.audio.breakBlock(null);
        g.scene.remove(pr.mesh); pr.mesh.geometry.dispose();
        this.projectiles.splice(i, 1);
      }
    }
  }

  updateEffects(dt) {
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const e = this.effects[i];
      e.life -= dt;
      if (e.grow) { const k = 1 - e.life / e.max; e.mesh.scale.setScalar(0.2 + k); e.mesh.material.opacity = 0.8 * (1 - k); }
      else if (e.marker) e.mesh.material.opacity = 0.3 + 0.4 * Math.abs(Math.sin(e.life * 12));
      if (e.life <= 0) { this.game.scene.remove(e.mesh); e.mesh.geometry.dispose(); this.effects.splice(i, 1); }
    }
  }

  die(game) {
    this.alive = false;
    for (const pr of this.projectiles) game.scene.remove(pr.mesh);
    for (const e of this.effects) game.scene.remove(e.mesh);
    game.particles.colorBurst(this.pos.x, this.pos.y + 1.5, this.pos.z, 0x77705e, 50, 8, 2.5);
    game.particles.colorBurst(this.pos.x, this.pos.y + 2.5, this.pos.z, 0x4f8f3a, 30, 7, 2);
    game.audio.roar();
    game.shake = 0.5;
    game.onBossDefeated && game.onBossDefeated(this);
    this.remove();
  }
}

// 打倒後留下的「素材堆」，可以剝取
export class Carcass {
  constructor(game, def, pos) {
    this.game = game; this.def = def;
    this.left = def.carveTimes;
    this.group = new THREE.Group();
    this.group.position.copy(pos);
    this.mesh = box(1.6, 0.6, 2.0, 0x6a6050, 0, 0.3, 0, 0x203010);
    this.group.add(this.mesh);
    for (let i = 0; i < 6; i++) this.group.add(box(0.4, 0.4, 0.4, [0x77705e, 0x4f8f3a, 0x85857c][i % 3], (Math.random() - 0.5) * 1.8, 0.2, (Math.random() - 0.5) * 2.2));
    this.glow = box(0.3, 0.3, 0.3, 0xffe27a, 0, 1.2, 0, 0xffe27a);
    this.group.add(this.glow);
    game.scene.add(this.group);
    this.life = 120;
    this.t = 0;
  }
  get pos() { return this.group.position; }
  hitTest(origin, dir, maxDist) {
    const b = new THREE.Box3(new THREE.Vector3(this.pos.x - 1, this.pos.y, this.pos.z - 1.2), new THREE.Vector3(this.pos.x + 1, this.pos.y + 1.4, this.pos.z + 1.2));
    const hit = new THREE.Ray(origin, dir).intersectBox(b, _v);
    return hit && hit.distanceTo(origin) <= maxDist ? hit.distanceTo(origin) : null;
  }
  carve() {
    const g = this.game;
    if (this.left <= 0) return;
    this.left--;
    let r = Math.random(), pick = this.def.carve[0][0];
    for (const [id, w] of this.def.carve) { r -= w; if (r <= 0) { pick = id; break; } }
    g.inv.add(pick, 1);
    g.hud.toast(`剝取到 ${ITEMS[pick].name}！（還可以剝 ${this.left} 次）`, 'good');
    g.audio.pickup();
    g.particles.colorBurst(this.pos.x, this.pos.y + 0.6, this.pos.z, 0xffe27a, 8, 3);
    if (this.left <= 0) this.remove();
  }
  update(dt) {
    this.t += dt; this.life -= dt;
    this.glow.position.y = 1.2 + Math.sin(this.t * 3) * 0.15;
    this.glow.rotation.y += dt * 2;
    if (this.life <= 0) this.remove();
  }
  remove() { this.left = 0; this.game.scene.remove(this.group); }
}
