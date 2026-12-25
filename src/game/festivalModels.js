// 聖誕老公公的雪橇與五隻馴鹿（正面朝 +z）。一般馴鹿只用 3 個網格，平板也跑得動
import * as THREE from 'three';
import { Part } from './villagerLook.js';

// 夜裡也看得清楚：不受光照影響，明暗直接寫進頂點顏色
const MAT = () => new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
function bake(part, mat) {
  const m = part.mesh(), c = m.geometry.attributes.color, n = m.geometry.attributes.normal;
  for (let i = 0; i < c.count; i++) { const k = 0.8 + n.getY(i) * 0.2 + n.getX(i) * 0.07 + n.getZ(i) * 0.05; c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k); }
  m.material = mat; return m;
}

function deer(mat) {
  const g = new THREE.Group(), b = new Part(), fur = 0x9a6a3e, dk = 0x6e4626, li = 0xe8d4b4, horn = 0xcaa878;
  b.box(0.62, 0.66, 1.4, fur, 0, 1.15, 0); b.box(0.5, 0.2, 1.1, li, 0, 0.84, 0.05); b.box(0.24, 0.24, 0.16, li, 0, 1.4, -0.75);
  b.box(0.36, 0.75, 0.38, fur, 0, 1.6, 0.72, 0.35); b.box(0.42, 0.3, 0.3, li, 0, 1.38, 0.86);
  b.box(0.38, 0.38, 0.46, fur, 0, 2.05, 0.98); b.box(0.26, 0.24, 0.3, dk, 0, 1.97, 1.32);
  b.box(0.14, 0.12, 0.12, 0x2a1c14, 0, 2.05, 1.5);
  for (const s of [-1, 1]) {
    b.box(0.05, 0.08, 0.08, 0x1a1210, s * 0.2, 2.12, 1.08); b.box(0.2, 0.1, 0.08, fur, s * 0.28, 2.16, 0.84);
    b.box(0.08, 0.55, 0.08, horn, s * 0.2, 2.5, 0.88, 0, 0, -s * 0.35); b.box(0.07, 0.34, 0.07, horn, s * 0.38, 2.86, 0.88, 0, 0, s * 0.25);
    b.box(0.07, 0.3, 0.07, horn, s * 0.3, 2.62, 1.02, 0.9); b.box(0.07, 0.3, 0.07, horn, s * 0.42, 2.72, 0.76, -0.9);
  }
  b.box(0.66, 0.12, 0.2, 0xd8343a, 0, 1.2, 0.42); b.box(0.42, 0.12, 0.44, 0xd8343a, 0, 1.62, 0.7); b.box(0.14, 0.14, 0.12, 0xffcf40, 0, 1.5, 0.98);
  g.add(bake(b, mat));
  const legs = [];
  for (const z of [0.5, -0.5]) {
    const l = new Part(0, 0.95, z);
    for (const s of [-1, 1]) { l.box(0.18, 0.75, 0.2, fur, s * 0.2, 0.58, z); l.box(0.2, 0.18, 0.24, 0x2a1c14, s * 0.2, 0.12, z + 0.02); }
    const m = bake(l, mat); g.add(m); legs.push(m);
  }
  return { g, legs };
}

// 帶頭的魯道夫：照孩子畫的圖做（大圓臉、粗長的鹿角、圈圈眼、大紅鼻子、笑臉、細脖子、橢圓短腿，其中一隻腳塗了顏色）
// 每個部位外面多包一層深色，看起來像手繪的線條；頭會轉向玩家，和畫裡一樣「身體側面、臉朝正面」
function rudolph() {
  const g = new THREE.Group(), head = new THREE.Group(), legs = [], geo = new THREE.SphereGeometry(0.5, 16, 12), tube = new THREE.CapsuleGeometry(0.5, 1, 4, 10);
  const mat = {}, col = (c, side) => (mat[c + '|' + side] ||= new THREE.MeshBasicMaterial({ color: c, fog: false, side: side ? THREE.BackSide : THREE.FrontSide }));
  const INK = 0x5a2436, FUR = 0xd8a06a, HORN = 0xf2dcb4;
  // w 寬、h 高、d 深；cap：膠囊形（h 是總高）；ink：線條粗細
  const part = (to, w, h, d, c, x, y, z, { rx = 0, rz = 0, cap = false, ink = 0.05 } = {}) => {
    const G = cap ? tube : geo, sy = cap ? h / 2 : h;
    const p = new THREE.Group(); p.position.set(x, y, z); p.rotation.set(rx, 0, rz); to.add(p);
    const m = new THREE.Mesh(G, col(c, 0)); m.scale.set(w, sy, d); p.add(m);
    if (ink) { const o = new THREE.Mesh(G, col(INK, 1)); o.scale.set(w + ink * 2, sy + (cap ? ink : ink * 2), d + ink * 2); p.add(o); }
    return p;
  };
  // 身體：背從肩膀往屁股斜下去；細脖子接在最前面；短短的小尾巴
  part(g, 0.82, 0.86, 1.75, FUR, 0, 1.2, -0.12, { rx: -0.16 });
  part(g, 0.36, 1.35, 0.38, FUR, 0, 1.85, 0.56, { cap: true, rx: 0.1 });
  part(g, 0.1, 0.3, 0.1, FUR, 0, 1.12, -1.06, { cap: true, rx: -1.3, ink: 0.03 });
  part(g, 0.46, 0.16, 0.48, 0x2f8a3c, 0, 1.72, 0.54, { ink: 0.03 }); part(g, 0.18, 0.18, 0.18, 0xffcf40, 0, 1.58, 0.8, { ink: 0.03 });   // 領結鈴鐺
  // 四隻橢圓短腿，第三隻塗了顏色
  [[-0.2, 0.55, FUR], [0.2, 0.42, FUR], [-0.2, -0.5, 0x8a3a3a], [0.2, -0.62, FUR]].forEach(([x, z, c]) => { const l = new THREE.Group(); l.position.set(x, 0.92, z); g.add(l); part(l, 0.26, 0.86, 0.28, c, 0, -0.4, 0); legs.push(l); });
  // 頭
  head.position.set(0, 2.95, 0.62); g.add(head);
  part(head, 1.24, 1.38, 0.95, FUR, 0, 0, 0, { ink: 0.055 });
  for (const s of [-1, 1]) { part(head, 0.28, 0.28, 0.1, 0xffffff, s * 0.26, 0.24, 0.41, { ink: 0.035 }); part(head, 0.12, 0.13, 0.08, INK, s * 0.25, 0.23, 0.47, { ink: 0 }); }
  part(head, 0.42, 0.38, 0.34, 0xe8201c, 0, -0.06, 0.52, { ink: 0.035 });
  // U 形笑臉，繞在鼻子下面
  for (let i = 0; i <= 34; i++) { const a = Math.PI * (1.04 + i / 34 * 0.92), x = Math.cos(a) * 0.36, y = -0.1 + Math.sin(a) * 0.38; part(head, 0.075, 0.075, 0.075, INK, x, y, Math.sqrt(Math.max(0, 1 - (x / 0.62) ** 2 - (y / 0.69) ** 2)) * 0.475 + 0.015, { ink: 0 }); }
  // 鹿角：和頭一樣高，左邊那支直直的、外側分岔；右邊那支往外斜、分岔低一點
  part(head, 0.3, 1.5, 0.28, HORN, -0.26, 1.22, 0, { cap: true, rz: 0.03 }); part(head, 0.24, 0.5, 0.24, HORN, -0.5, 1.22, 0, { cap: true, rz: 1.15 }); part(head, 0.22, 0.34, 0.22, HORN, -0.64, 1.36, 0, { cap: true, rz: 0.35 });
  part(head, 0.3, 0.42, 0.28, HORN, -0.2, 1.9, 0, { cap: true, rz: -0.9 });
  part(head, 0.27, 1.2, 0.26, HORN, 0.3, 1.06, 0, { cap: true, rz: -0.2 }); part(head, 0.26, 0.6, 0.25, HORN, 0.52, 1.68, 0, { cap: true, rz: -0.65 }); part(head, 0.23, 0.5, 0.23, HORN, 0.58, 1.08, 0, { cap: true, rz: -1.35 });
  // 分岔的地方補上同色的小塊，蓋掉中間的線條
  for (const [x, y] of [[-0.28, 1.22], [-0.6, 1.28], [-0.25, 1.84], [0.4, 1.5], [0.38, 1.05]]) part(head, 0.27, 0.27, 0.29, HORN, x, y, 0.005, { ink: 0 });
  const glow = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xff3020, transparent: true, opacity: 0.22, depthWrite: false, fog: false })); glow.position.set(0, -0.06, 0.56); head.add(glow);
  return { g, head, legs, glow };
}

export function santaTeam() {
  const group = new THREE.Group(), mat = MAT(), all = [];
  // 雪橇
  const s = new Part(), R = 0xc8262c, Y = 0xffcf40, W = 0xf6f2ea;
  s.box(1.9, 0.3, 3, R, 0, 0.6, -3.2); s.box(1.9, 0.9, 0.2, R, 0, 1.1, -1.75, -0.25); s.box(1.9, 1.5, 0.22, R, 0, 1.4, -4.7, -0.12);
  for (const x of [-1, 1]) {
    s.box(0.16, 0.8, 2.9, R, x * 0.95, 1.05, -3.2); s.box(0.2, 0.1, 3, Y, x * 0.95, 1.48, -3.2); s.box(0.2, 0.7, 0.9, R, x * 0.95, 1.6, -4.3);
    s.box(0.12, 0.12, 4, Y, x * 0.8, 0.05, -3); s.box(0.12, 0.7, 0.12, Y, x * 0.8, 0.32, -0.95, 0.5); s.box(0.1, 0.45, 0.1, Y, x * 0.8, 0.28, -2.2); s.box(0.1, 0.45, 0.1, Y, x * 0.8, 0.28, -4.2);
  }
  s.box(1.96, 0.12, 0.26, Y, 0, 2.18, -4.8);
  // 禮物袋
  s.box(1.4, 1.2, 1.1, 0x8a5a30, 0, 1.4, -4.1); s.box(1.1, 0.5, 0.9, 0x9a6a3a, 0, 2.15, -4.1);
  for (const [x, y, z, c, r] of [[-0.35, 2.55, -4.0, 0x3a7ae0, 0.3], [0.3, 2.6, -4.2, 0x2f9a4a, -0.4], [0, 2.75, -3.9, 0xf0a0c0, 0.7]]) { s.box(0.46, 0.4, 0.46, c, x, y, z, 0, r); s.box(0.48, 0.42, 0.1, Y, x, y, z, 0, r); }
  // 聖誕老公公：坐著，紅衣白鬍子
  const z = -2.75;
  s.box(0.95, 0.95, 0.75, R, 0, 1.5, z); s.box(0.99, 0.16, 0.8, 0x2a2024, 0, 1.3, z); s.box(0.2, 0.18, 0.04, Y, 0, 1.3, z + 0.41); s.box(0.2, 0.9, 0.04, W, 0, 1.6, z + 0.39);
  s.box(0.6, 0.52, 0.55, 0xf4c8a4, 0, 2.25, z); s.box(0.7, 0.42, 0.24, W, 0, 2.02, z + 0.3); s.box(0.5, 0.3, 0.2, W, 0, 1.75, z + 0.34); s.box(0.44, 0.1, 0.12, W, 0, 2.24, z + 0.33); s.box(0.12, 0.12, 0.12, 0xe88a78, 0, 2.32, z + 0.32);
  for (const x of [-1, 1]) { s.box(0.08, 0.09, 0.03, 0x201818, x * 0.15, 2.38, z + 0.28); s.box(0.14, 0.05, 0.05, W, x * 0.15, 2.48, z + 0.28); s.box(0.3, 0.3, 0.8, R, x * 0.28, 1.1, z + 0.5); s.box(0.3, 0.42, 0.3, 0x201818, x * 0.28, 0.98, z + 0.9); }
  s.box(0.72, 0.16, 0.68, W, 0, 2.55, z); s.box(0.58, 0.26, 0.54, R, 0, 2.74, z); s.box(0.4, 0.24, 0.38, R, 0.06, 2.96, z - 0.05); s.box(0.24, 0.2, 0.24, R, 0.2, 3.1, z - 0.12); s.box(0.2, 0.2, 0.2, W, 0.34, 3.06, z - 0.16);
  s.box(0.28, 0.3, 0.75, R, -0.58, 1.68, z + 0.35); s.box(0.24, 0.24, 0.2, 0x2f8a3c, -0.58, 1.68, z + 0.8);
  // 韁繩
  for (const x of [-1, 1]) s.box(0.05, 0.05, 8.3, 0x5a3a20, x * 0.4, 1.52, 2.05);
  group.add(bake(s, mat));
  // 揮手的手臂
  const a = new Part(0.55, 1.8, z); a.box(0.28, 0.75, 0.28, R, 0.55, 2.1, z); a.box(0.32, 0.12, 0.32, W, 0.55, 2.46, z); a.box(0.26, 0.26, 0.26, 0x2f8a3c, 0.55, 2.64, z);
  const arm = bake(a, mat); group.add(arm);
  // 兩隻一排共兩排，最前面是紅鼻子魯道夫帶頭
  [[-0.95, 1.2], [0.95, 1.2], [-0.95, 4], [0.95, 4]].forEach(([x, dz]) => { const d = deer(mat); d.g.position.set(x, 0, dz); group.add(d.g); all.push(d); });
  const ru = rudolph(), v = new THREE.Vector3(); ru.g.position.set(0, 0, 7); ru.g.scale.setScalar(1.25); group.add(ru.g);
  const inner = new THREE.Group(); inner.add(group); group.position.set(0, -1.2, -1.5); group.scale.setScalar(1.05);
  return {
    group: inner,
    update(t, look) {
      all.forEach((d, i) => { const w = Math.sin(t * 7 + i * 0.9); d.legs[0].rotation.x = -0.5 + w * 0.6; d.legs[1].rotation.x = 0.5 - w * 0.6; d.g.position.y = Math.sin(t * 7 + i * 0.9 + 1) * 0.14; d.g.rotation.x = Math.cos(t * 7 + i * 0.9) * 0.06; });
      arm.rotation.z = -0.35 + Math.sin(t * 5) * 0.3;
      ru.legs.forEach((l, i) => { l.rotation.x = (i < 2 ? -0.35 : 0.3) + Math.sin(t * 7 + i * 1.7) * 0.4; });
      ru.g.position.y = Math.sin(t * 7) * 0.16; ru.glow.scale.setScalar(0.5 + Math.sin(t * 6) * 0.08);
      if (look) {      // 轉頭看玩家
        ru.g.updateWorldMatrix(true, false); ru.g.worldToLocal(v.copy(look)).sub(ru.head.position);
        ru.head.rotation.set(Math.max(-0.2, Math.min(0.55, -Math.atan2(v.y, Math.hypot(v.x, v.z)))), Math.max(-1.35, Math.min(1.35, Math.atan2(v.x, v.z))), 0, 'YXZ');
      }
    },
  };
}

// 村鎮廣場的大聖誕樹：六層樹葉、吊飾、雪邊、星星
export function bigTree() {
  const b = new Part(), G = [0x2a7a38, 0x2f8a40, 0x35984a], O = [0xe8343a, 0xffcf40, 0x4a9ae8, 0xf58ab4, 0xf6f2ea];
  b.box(0.6, 1.2, 0.6, 0x7a4a28, 0, 0.6, 0);
  for (let i = 0; i < 6; i++) {
    const w = 3.5 - i * 0.55, y = 1.3 + i * 0.72;
    b.box(w, 0.42, w, G[i % 3], 0, y, 0); b.box(w * 0.78, 0.34, w * 0.78, G[(i + 1) % 3], 0, y + 0.37, 0); b.box(w + 0.04, 0.08, w + 0.04, 0xe8f4f0, 0, y - 0.2, 0);
    const n = Math.max(1, 4 - Math.floor(i / 1.6));
    for (let k = 0; k < n; k++) for (let s = 0; s < 4; s++) {
      const u = ((k + 0.5 + (i % 2) * 0.22) / n - 0.5) * w * 0.9, a = s * Math.PI / 2, r = w / 2 + 0.07, x = Math.cos(a) * r - Math.sin(a) * u, z = Math.sin(a) * r + Math.cos(a) * u;
      b.box(0.24, 0.24, 0.24, O[(i * 2 + k + s) % 5], x, y - 0.06 + (k % 2) * 0.1, z);
    }
  }
  b.box(0.24, 0.9, 0.24, 0xffdc50, 0, 5.95, 0); b.box(0.86, 0.24, 0.24, 0xffdc50, 0, 6.02, 0); b.box(0.24, 0.24, 0.86, 0xffdc50, 0, 6.02, 0); b.box(0.5, 0.5, 0.26, 0xfff0a0, 0, 6.02, 0);
  const g = new THREE.Group(); g.add(bake(b, MAT())); return g;
}
