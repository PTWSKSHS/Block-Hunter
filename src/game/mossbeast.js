// 大型魔物：苔岩巨獸（衝撞、前爪拍擊、丟落石；部位破壞、憤怒、跛腳逃跑、剝取）
import * as THREE from 'three';
import { box } from './mobs.js';
import { BigMonster } from './bigmonster.js';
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

export class MossBeast extends BigMonster {
  constructor(game, def, nest) {
    super(game, def, 'mossbeast', nest);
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

  breakVisual(part) {
    if (part === 'backRock') {
      this.backRock.children.forEach((m, i) => { if (i > 0) m.visible = false; });
      this.backRock.children[0].scale.multiply(new THREE.Vector3(0.8, 0.5, 0.8));
      this.backRock.children[0].position.y = 2.6;
    } else this.claws.forEach((c) => { c.visible = false; });
  }

  pose(type, k) {
    if (type === 'charge') { this.root.rotation.x = 0.12; this.legs[0].rotation.x = Math.sin(k * 30) * 0.5; }
    else if (type === 'slam' || type === 'stomp' || type === 'leap') { this.root.rotation.x = -0.35 * k; this.legs[0].rotation.x = this.legs[1].rotation.x = -1.0 * k; }
    else if (type === 'tailSwipe') { this.root.rotation.y = -0.9 * k; }
    else { this.head.rotation.x = -0.6 * k; this.root.rotation.x = -0.1; }
  }

  animate(dt, speed) {
    this.head.rotation.x = this.state === 'roar' ? -0.5 : 0;
    this.head.rotation.z = this.state === 'recover' ? Math.sin(this.stateT * 12) * 0.2 : 0;
    const walk = speed > 0.1 ? 1 : 0;
    if (this.state !== 'wind') this.legs.forEach((l, i) => { l.rotation.x = walk ? Math.sin(this.walkT + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.5 : 0; });
    this.tail.rotation.y = Math.sin(this.t * 1.5) * 0.3;
  }
}

// 打倒後留下的「素材堆」，可以剝取
export class Carcass {
  constructor(game, def, pos) {
    this.game = game; this.def = def;
    this.left = def.carveTimes || 3;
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
    if (!ITEMS[pick]) pick = 'beast_bone';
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
