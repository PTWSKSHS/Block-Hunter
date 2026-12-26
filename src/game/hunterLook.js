// 獵戶「大俠 福克斯」的外型：照家長給的圖描出側面輪廓，再做成有厚度的立體狐狸，外面加一圈黑色描邊
// 跟村民一樣正面朝 +z、腳底 y = 0；前腳用 armL／armR、後腳用 legL／legR，走路時對角的腳一起動
import * as THREE from 'three';

const Y = 0xffc844, Y2 = 0xd8902c, K = 0x0c080c, CREAM = 0xf8ecd2, BR = 0x7a4434, BR2 = 0x59302a, G = 0x74ac48, G2 = 0x4f8436, WHITE = 0xffffff, PINK = 0xe49a98, RED = 0xb8443c;
const S = 290, Z = (px) => (400 - px) / S, H = (py) => (572 - py) / S;   // 圖上的點 → 遊戲裡的位置（狐狸在圖上朝左）
const skin = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x1c1406, side: THREE.DoubleSide });
const ink = new THREE.MeshBasicMaterial({ color: K, side: THREE.BackSide });
const lerp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));

// 收集很多個形狀，合成「本體」和「黑色描邊」兩個網格；o 是轉軸位置
class Clay {
  constructor(x = 0, y = 0, z = 0) { this.o = [x, y, z]; this.p = []; this.n = []; this.c = []; this.lp = []; }
  add(geo, color, edge = 0.016) {
    const g = geo.index ? geo.toNonIndexed() : geo; g.computeVertexNormals();
    const pos = g.attributes.position, nor = g.attributes.normal, c = new THREE.Color(color), sum = new Map(), key = (i) => `${Math.round(pos.getX(i) * 500)},${Math.round(pos.getY(i) * 500)},${Math.round(pos.getZ(i) * 500)}`;
    for (let i = 0; i < pos.count; i++) { const k = key(i), v = sum.get(k) || new THREE.Vector3(); v.x += nor.getX(i); v.y += nor.getY(i); v.z += nor.getZ(i); sum.set(k, v); }
    for (const v of sum.values()) v.normalize();
    for (let i = 0; i < pos.count; i++) {
      const v = sum.get(key(i)), x = pos.getX(i) - this.o[0], y = pos.getY(i) - this.o[1], z = pos.getZ(i) - this.o[2];
      this.p.push(x, y, z); this.n.push(v.x, v.y, v.z); this.c.push(c.r, c.g, c.b);
      if (edge) this.lp.push(x + v.x * edge, y + v.y * edge, z + v.z * edge);
    }
    geo.dispose(); if (g !== geo) g.dispose();
    return this;
  }
  // 側面輪廓（圖上的點）做成厚片：half 是一半的厚度，可以給函式（依 z、y 決定，做出嘴巴尖、頭寬的樣子）
  side(pts, half, color, { x = 0, round = 0.05, curve = true, edge = 0.016 } = {}) {
    const v = pts.map(([a, b]) => new THREE.Vector2(Z(a), H(b)));
    const sh = new THREE.Shape(curve ? new THREE.SplineCurve([...v, v[0]]).getPoints(v.length * 3).slice(0, -1) : v);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 1, steps: 1, bevelEnabled: true, bevelThickness: 0.35, bevelSize: round, bevelOffset: -round, bevelSegments: 3, curveSegments: 1 });
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {   // 原本是 x-y 平面往 z 長厚，轉成 z-y 平面往 x 長厚
      const z = p.getX(i), y = p.getY(i), t = (p.getZ(i) - 0.5) / 0.85;
      p.setXYZ(i, x - t * (typeof half === 'function' ? half(z, y) : half), y, z);
    }
    return this.add(g, color, edge);
  }
  ball(rx, ry, rz, color, x, y, z, ang = 0, edge = 0.012) { const g = new THREE.SphereGeometry(1, 14, 10); g.scale(rx, ry, rz); g.rotateY(ang); g.translate(x, y, z); return this.add(g, color, edge); }
  tube(pts, r, color, x, edge = 0.012) { return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([a, b]) => new THREE.Vector3(x, H(b), Z(a)))), pts.length * 4, r, 6), color, edge); }
  // 從圖上一點到另一點的圓柱（r1 起點粗細、r2 終點粗細）
  rod(a, b, r1, r2, color, x, edge = 0.01) {
    const p = new THREE.Vector3(x, H(a[1]), Z(a[0])), q = new THREE.Vector3(x, H(b[1]), Z(b[0])), d = q.clone().sub(p);
    const g = new THREE.CylinderGeometry(r2, r1, d.length(), 10);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); g.translate((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2);
    return this.add(g, color, edge);
  }
  group() {
    const g = new THREE.Group(), a = new THREE.BufferGeometry(), b = new THREE.BufferGeometry();
    a.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); a.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); a.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    b.setAttribute('position', new THREE.Float32BufferAttribute(this.lp, 3));
    g.add(new THREE.Mesh(a, skin), new THREE.Mesh(b, ink)); g.position.set(...this.o); return g;
  }
}

export function buildHunter() {
  const b = new Clay();
  // 身體；肚子和胸口是米白色
  const bodyW = (z) => lerp(0.24, 0.31, (z + 0.8) / 0.6);
  b.side([[330, 215], [385, 252], [440, 270], [540, 272], [605, 288], [634, 335], [635, 400], [618, 452], [575, 468], [530, 455], [470, 466], [385, 468], [320, 438], [268, 402], [240, 370], [270, 290]], bodyW, Y, { round: 0.09 });
  b.side([[384, 446], [465, 442], [545, 430], [542, 458], [470, 473], [384, 474]], (z) => bodyW(z) * 1.03, CREAM, { round: 0.03, edge: 0 });
  b.side([[238, 372], [285, 384], [318, 412], [326, 446], [290, 428], [250, 396]], 0.3, CREAM, { round: 0.03, edge: 0 });

  // 頭：額頭斜斜連到長嘴巴，越往前越窄；下巴張開
  const headW = (z) => lerp(0.31, 0.115, (z - 0.32) / 0.8);
  b.side([[52, 283], [98, 263], [134, 236], [163, 202], [205, 180], [300, 170], [345, 200], [372, 250], [360, 330], [310, 372], [250, 352], [214, 308], [150, 322], [84, 326], [48, 308]], headW, Y, { round: 0.06 });
  b.side([[108, 376], [160, 369], [196, 344], [222, 312], [290, 330], [290, 380], [225, 384], [125, 391]], (z) => headW(z) * 0.86, Y, { round: 0.035 });
  b.side([[150, 318], [225, 296], [235, 340], [195, 356], [160, 372], [120, 376]], (z) => headW(z) * 0.6, RED, { round: 0.02, edge: 0 });
  b.ball(0.085, 0.07, 0.08, K, 0, H(284), Z(50));
  // 尖牙：上排往下、下排往上
  const tooth = (px, py, dir, s, k) => { const g = new THREE.ConeGeometry(0.03, 0.075, 4); if (dir < 0) g.rotateX(Math.PI); g.translate(s * headW(Z(px)) * k, H(py), Z(px)); b.add(g, WHITE, 0.006); };
  for (const s of [-1, 1]) { for (const [x, y] of [[82, 336], [104, 337], [126, 335], [148, 332], [170, 326]]) tooth(x, y, -1, s, 0.84); for (const [x, y] of [[122, 367], [142, 365], [161, 358], [179, 347]]) tooth(x, y, 1, s, 0.72); }
  for (const s of [-1, 1]) {
    // 大杏眼：白眼球稍微凸出來、朝前轉一點，正面也看得到
    const ex = headW(Z(250)) * 0.93, a = s * 0.6, dir = Math.PI / 2 * s - a, nx = Math.sin(dir), nz = Math.cos(dir), y = H(243), z = Z(244);
    b.ball(0.06, 0.108, 0.19, WHITE, s * ex, y, z, -a, 0.02);
    // 眼神呆滯又帶點邪惡：眼珠小小的直直盯著，上眼皮半垂、往鼻子那邊斜下去
    b.ball(0.022, 0.036, 0.034, K, s * ex + nx * 0.052, y - 0.024, z + nz * 0.052, -a, 0);
    const lid = (k, end, col) => { const g = new THREE.SphereGeometry(1, 18, 8, 0, Math.PI * 2, 0, end); g.scale(0.06 * k + 0.004, 0.108 * k, 0.19 * k); g.rotateX(0.13); g.rotateY(-a); g.translate(s * ex, y, z); b.add(g, col, 0); };
    lid(1.09, 1.27, K); lid(1.14, 1.12, Y);
    // 尖耳朵：裡面粉紅色
    const ear = (pts, w, col, x, e) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([u, v]) => new THREE.Vector2(u, v))), { depth: w, bevelEnabled: false }); g.rotateY(s * 0.6); g.rotateZ(-s * 0.16); g.translate(s * x, H(188), Z(322) - w / 2); b.add(g, col, e); };
    ear([[-0.13, -0.06], [0.13, -0.06], [0.02, 0.36]], 0.09, Y, 0.2, 0.016);
    ear([[-0.07, 0.0], [0.07, 0.0], [0.015, 0.23]], 0.105, PINK, 0.2, 0);
  }
  // 彼得潘帽：帽簷深綠、帽尖往後上方翹
  b.side([[206, 172], [226, 138], [252, 98], [299, 60], [300, 108], [308, 150], [262, 172]], (z, y) => lerp(0.2, 0.05, (y - H(160)) / 0.34), G, { round: 0.03 });
  b.side([[196, 160], [250, 157], [306, 134], [316, 158], [264, 184], [203, 184]], 0.235, G2, { round: 0.025 });

  // 箭筒（左側）與背帶：三枝箭朝前上方
  b.side([[395, 262], [415, 262], [392, 470], [372, 470]], (z) => bodyW(z) * 1.05, BR2, { round: 0.01, curve: false, edge: 0.006 });
  const qx = 0.4;
  b.rod([385, 322], [468, 384], 0.105, 0.095, BR, qx, 0.014); b.rod([380, 318], [394, 329], 0.118, 0.118, BR2, qx);
  for (const [x, dx, dy] of [[qx - 0.04, 6, -10], [qx + 0.045, 0, 0], [qx, -8, 12]]) { b.rod([385 + dx, 322 + dy], [352 + dx, 297 + dy], 0.012, 0.012, 0xb88a50, x); b.rod([360 + dx, 303 + dy], [336 + dx, 285 + dy], 0.036, 0.03, 0xf0dca0, x); }
  // 獵弓：斜掛在背上，搭著一枝紅羽毛的箭
  const bx = 0.36;
  b.tube([[368, 197], [395, 188], [450, 180], [505, 190], [545, 222], [568, 265], [576, 306], [590, 318]], 0.03, BR, bx);
  b.rod([372, 203], [584, 314], 0.008, 0.008, K, bx, 0); b.rod([462, 296], [512, 186], 0.012, 0.012, K, bx, 0);
  b.rod([508, 196], [522, 162], 0.05, 0.002, 0xd4d6da, bx); b.rod([452, 312], [468, 284], 0.045, 0.03, 0xc8383c, bx);

  // 腳：大腿粗、腳踝細，腳掌往前伸
  const leg = (s, px, back) => {
    const c = new Clay(s * 0.17, 0.52, Z(px)), P = (l) => l.map(([u, v]) => [px + u, v]);
    c.side(P(back ? [[-46, 415], [40, 412], [42, 455], [22, 500], [24, 550], [18, 571], [-34, 571], [-42, 556], [-12, 540], [-16, 498], [-38, 460]] : [[-36, 415], [36, 415], [34, 470], [20, 520], [20, 571], [-36, 571], [-44, 556], [-16, 540], [-20, 480]]), 0.1, Y, { x: s * 0.17, round: 0.035 });
    for (const u of [-36, -25]) c.rod([px + u, 570], [px + u - 1, 556], 0.007, 0.007, K, s * 0.268, 0);
    for (const x of [-0.035, 0.035]) c.rod([px - 47, 568], [px - 45, 552], 0.008, 0.008, K, s * 0.17 + x, 0);
    return c.group();
  };
  // 尾巴：往後翹起，尾巴尖是黑的
  const t = new Clay(0, H(303), Z(612));
  t.side([[600, 284], [650, 269], [700, 240], [738, 208], [752, 235], [742, 288], [700, 315], [650, 326], [604, 322]], (z) => lerp(0.13, 0.07, (z + 0.8) / 0.12), Y, { round: 0.05 });
  t.side([[728, 220], [776, 190], [771, 238], [742, 292], [729, 272], [740, 256], [724, 244]], (z) => lerp(0.05, 0.14, (z + 1.3) / 0.12), K, { round: 0.03, curve: false });

  const g = new THREE.Group(), armR = leg(1, 335, false), armL = leg(-1, 335, false), legR = leg(1, 585, true), legL = leg(-1, 585, true), tail = t.group();
  g.add(b.group(), armR, armL, legR, legL, tail);
  g.userData = { legL, legR, armL, armR, tail, armK: 1.3, legK: 1.3, top: 1.95, scale: 1, age: 'adult', ownHat: true };
  return g;
}
