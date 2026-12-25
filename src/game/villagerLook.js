// 村民外貌：依名字決定膚色、髮型、髮色、身高；依職業穿衣服、拿道具；依村鎮氣候加圍巾或護目鏡；劇情角色有專屬造型
// 每個人只用 5 個網格（身體、兩手、兩腳），顏色寫在頂點上，平板也跑得動。正面朝 +z，腳底 y = 0
import * as THREE from 'three';

const SKIN = [0xf6d2ae, 0xf0c090, 0xdca070, 0xb87a4c];
const HAIR = [0x2a2020, 0x4a2e1e, 0x7a4a26, 0xa86a30, 0x3a3a4a, 0xc89040];
const SHIRT = [0x4a9ad8, 0xd86a5a, 0x5ab87a, 0xe0a040, 0x9a70c8, 0x50b0b0, 0xd880a8];
const PANTS = [0x3a3a5a, 0x4a3a2a, 0x30504a, 0x5a4a6a];
const FEM = /[花晴琳玲婷穎涵怡彤芳琪珠香葉米禾娘]/;

export function hashName(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

const material = new THREE.MeshLambertMaterial({ vertexColors: true });

// 把很多個方塊合成一個網格
export class Part {
  constructor(px = 0, py = 0, pz = 0) { this.o = [px, py, pz]; this.p = []; this.n = []; this.c = []; this.i = []; }
  box(w, h, d, color, x, y, z, rx = 0, ry = 0, rz = 0) {
    const g = new THREE.BoxGeometry(w, h, d);
    if (rx || ry || rz) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)));
    const c = new THREE.Color(color), base = this.p.length / 3, pos = g.attributes.position, nor = g.attributes.normal;
    for (let k = 0; k < pos.count; k++) {
      this.p.push(pos.getX(k) + x - this.o[0], pos.getY(k) + y - this.o[1], pos.getZ(k) + z - this.o[2]);
      this.n.push(nor.getX(k), nor.getY(k), nor.getZ(k)); this.c.push(c.r, c.g, c.b);
    }
    for (const k of g.index.array) this.i.push(base + k);
    g.dispose();
    return this;
  }
  mesh() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setIndex(this.i);
    const m = new THREE.Mesh(g, material); m.position.set(...this.o); return m;
  }
}
const dark = (c, k = 0.75) => new THREE.Color(c).multiplyScalar(k).getHex();

// ---------- 臉與頭髮 ----------
function face(b, L) {
  b.box(0.44, 0.44, 0.44, L.skin, 0, 1.5, 0);
  if (L.eyes === 'glow') { for (const s of [-1, 1]) b.box(0.09, 0.05, 0.02, 0x7af0ff, s * 0.1, 1.52, 0.226); return; }
  for (const s of [-1, 1]) {
    b.box(0.05, 0.1, 0.05, dark(L.skin, 0.94), s * 0.235, 1.49, 0);                                   // 耳朵
    b.box(0.1, 0.09, 0.02, 0xffffff, s * 0.105, 1.53, 0.224); b.box(0.055, 0.08, 0.02, L.eye || 0x2a2a3a, s * 0.095, 1.527, 0.231);   // 眼睛
    b.box(0.11, 0.028, 0.02, L.hair, s * 0.105, 1.605, 0.228, 0, 0, s * (L.brow || 0));               // 眉毛
    if (L.blush) b.box(0.07, 0.04, 0.012, 0xf09a8a, s * 0.16, 1.44, 0.222);
  }
  b.box(0.06, 0.07, 0.05, dark(L.skin, 0.9), 0, 1.47, 0.24);
  b.box(0.13, 0.03, 0.02, 0xb0544a, 0, 1.38, 0.224);
}
const HAIRS = {
  short: (b, c) => { b.box(0.48, 0.14, 0.48, c, 0, 1.73, -0.01); b.box(0.48, 0.24, 0.12, c, 0, 1.58, -0.2); b.box(0.46, 0.06, 0.05, c, 0, 1.68, 0.23); },
  spiky: (b, c) => { b.box(0.47, 0.1, 0.47, c, 0, 1.73, 0); for (const [x, z, r] of [[-0.14, 0.1, 0.3], [0.05, 0.12, -0.2], [0.16, -0.02, -0.4], [-0.1, -0.1, 0.35], [0.04, -0.14, -0.1]]) b.box(0.13, 0.17, 0.13, c, x, 1.83, z, 0, 0, r); b.box(0.47, 0.2, 0.1, c, 0, 1.6, -0.2); },
  side: (b, c) => { b.box(0.49, 0.13, 0.48, c, 0, 1.73, 0); b.box(0.3, 0.12, 0.06, c, -0.09, 1.66, 0.235, 0, 0, 0.18); b.box(0.06, 0.2, 0.36, c, -0.23, 1.6, -0.04); b.box(0.06, 0.2, 0.36, c, 0.23, 1.6, -0.04); b.box(0.48, 0.26, 0.1, c, 0, 1.57, -0.2); },
  long: (b, c) => { b.box(0.5, 0.13, 0.5, c, 0, 1.73, 0); b.box(0.48, 0.07, 0.06, c, 0, 1.67, 0.235); b.box(0.52, 0.62, 0.12, c, 0, 1.4, -0.22); for (const s of [-1, 1]) b.box(0.07, 0.46, 0.3, c, s * 0.245, 1.48, -0.06); },
  tail: (b, c) => { b.box(0.49, 0.13, 0.49, c, 0, 1.73, 0); b.box(0.48, 0.08, 0.06, c, 0, 1.67, 0.235); b.box(0.48, 0.24, 0.1, c, 0, 1.58, -0.21); b.box(0.12, 0.08, 0.1, 0xe05a6a, 0, 1.68, -0.29); b.box(0.15, 0.46, 0.13, c, 0, 1.45, -0.34, -0.2); },
  twin: (b, c) => { b.box(0.49, 0.13, 0.49, c, 0, 1.73, 0); b.box(0.48, 0.08, 0.06, c, 0, 1.67, 0.235); b.box(0.48, 0.24, 0.1, c, 0, 1.58, -0.21); for (const s of [-1, 1]) { b.box(0.09, 0.08, 0.1, 0xffc040, s * 0.28, 1.6, -0.04); b.box(0.13, 0.36, 0.13, c, s * 0.33, 1.42, -0.04, 0, 0, s * 0.25); } },
  bun: (b, c) => { b.box(0.49, 0.13, 0.49, c, 0, 1.73, 0); b.box(0.48, 0.07, 0.06, c, 0, 1.67, 0.235); b.box(0.48, 0.24, 0.1, c, 0, 1.58, -0.21); b.box(0.22, 0.2, 0.22, c, 0, 1.87, -0.12); },
  bald: (b, c) => { b.box(0.48, 0.14, 0.14, c, 0, 1.53, -0.18); for (const s of [-1, 1]) b.box(0.05, 0.14, 0.24, c, s * 0.235, 1.55, -0.1); },
};
function beard(b, c, long) { b.box(0.34, 0.12, 0.08, c, 0, 1.31, 0.21); b.box(0.24, 0.05, 0.05, c, 0, 1.42, 0.24); if (long) { b.box(0.28, 0.24, 0.08, c, 0, 1.17, 0.21); b.box(0.16, 0.16, 0.07, c, 0, 1.0, 0.2); } }
const glasses = (b, c = 0x3a2a20) => { for (const s of [-1, 1]) { b.box(0.15, 0.025, 0.02, c, s * 0.105, 1.6, 0.245); b.box(0.15, 0.025, 0.02, c, s * 0.105, 1.465, 0.245); b.box(0.02, 0.15, 0.02, c, s * 0.18, 1.53, 0.245); b.box(0.02, 0.15, 0.02, c, s * 0.035, 1.53, 0.245); b.box(0.02, 0.025, 0.24, c, s * 0.23, 1.56, 0.12); } b.box(0.06, 0.02, 0.02, c, 0, 1.55, 0.245); };
const apron = (b, c) => { b.box(0.4, 0.42, 0.03, c, 0, 0.98, 0.175); b.box(0.5, 0.36, 0.03, c, 0, 0.62, 0.185); b.box(0.54, 0.05, 0.36, dark(c), 0, 0.82, 0); b.box(0.16, 0.1, 0.02, dark(c, 0.85), 0, 0.66, 0.205); };
const overalls = (b, c) => { b.box(0.38, 0.32, 0.03, c, 0, 0.98, 0.165); for (const s of [-1, 1]) { b.box(0.07, 0.28, 0.33, c, s * 0.15, 1.13, 0); b.box(0.05, 0.05, 0.02, 0xffd84a, s * 0.14, 1.1, 0.185); } b.box(0.54, 0.18, 0.32, c, 0, 0.68, 0); };
const robe = (b, c, trim) => { b.box(0.58, 0.62, 0.4, c, 0, 0.42, 0); b.box(0.6, 0.06, 0.42, trim, 0, 0.14, 0); b.box(0.09, 1.1, 0.02, trim, 0, 0.68, 0.206); b.box(0.56, 0.07, 0.34, trim, 0, 0.8, 0); };
const skirt = (b, c) => { b.box(0.54, 0.14, 0.34, c, 0, 0.6, 0); b.box(0.62, 0.2, 0.42, c, 0, 0.46, 0); };
const scarf = (b, c) => { b.box(0.46, 0.12, 0.46, c, 0, 1.25, 0); b.box(0.13, 0.36, 0.05, c, 0.12, 1.05, 0.19, 0, 0, 0.08); };
const brim = (b, c, w, y = 1.79) => b.box(w, 0.05, w, c, 0, y, 0);

// ---------- 職業：衣服顏色、頭飾、道具（R、L = 右手、左手，手掌大約在 y 0.66） ----------
const JOB = {
  村長: { shirt: 0x7a4ac8, beard: 1, hair: 0xb8b0a8, build(b) { brim(b, 0x3a2a5a, 0.62); b.box(0.4, 0.3, 0.4, 0x3a2a5a, 0, 1.95, 0); b.box(0.42, 0.07, 0.42, 0xe8c040, 0, 1.85, 0); b.box(0.11, 0.78, 0.02, 0xe8c040, 0, 0.95, 0.165, 0, 0, 0.62); b.box(0.12, 0.12, 0.03, 0xffe070, 0.14, 1.08, 0.18); }, top: 2.12 },
  鐵匠: { shirt: 0x8a4a3a, beard: 1, big: 1.08, bald: 1, build(b, R) { b.box(0.48, 0.09, 0.48, 0xc03a30, 0, 1.7, 0); b.box(0.1, 0.16, 0.05, 0xc03a30, 0.1, 1.62, -0.26); apron(b, 0x5a4030); R.box(0.05, 0.5, 0.05, 0x8a5a30, 0.36, 0.64, 0.14, 1.2); R.box(0.17, 0.17, 0.26, 0x6a6e78, 0.36, 0.73, 0.38); } },
  廚師: { shirt: 0xf4f0ea, blush: 1, build(b, R) { b.box(0.46, 0.12, 0.46, 0xffffff, 0, 1.77, 0); b.box(0.54, 0.24, 0.54, 0xffffff, 0, 1.95, 0); apron(b, 0xffffff); b.box(0.24, 0.08, 0.06, 0xe05040, 0, 1.24, 0.17); R.box(0.035, 0.46, 0.035, 0xb8bcc8, 0.36, 0.72, 0.16, 0.7); R.box(0.15, 0.09, 0.15, 0xb8bcc8, 0.36, 0.53, 0.0); }, top: 2.1 },
  學者: { shirt: 0x3a6ab8, glasses: 1, build(b, R, L) { robe(b, 0x2f5494, 0xe8c040); b.box(0.44, 0.1, 0.44, 0x22305a, 0, 1.79, 0); b.box(0.62, 0.04, 0.62, 0x22305a, 0, 1.86, 0); b.box(0.03, 0.2, 0.03, 0xffd84a, 0.28, 1.76, 0.2); L.box(0.09, 0.3, 0.24, 0xa83a3a, -0.4, 0.7, 0.1); L.box(0.06, 0.26, 0.22, 0xfaf0d8, -0.4, 0.71, 0.115); }, top: 1.95 },
  飼育員: { shirt: 0xf0d890, blush: 1, build(b, R, L) { overalls(b, 0x5ab868); b.box(0.5, 0.13, 0.5, 0x5ab868, 0, 1.79, 0); b.box(0.36, 0.05, 0.2, 0x5ab868, 0, 1.75, 0.32); for (const s of [-1, 1]) b.box(0.12, 0.16, 0.08, 0xa8e070, s * 0.15, 1.92, 0); L.box(0.2, 0.26, 0.2, 0xfff2d8, -0.36, 0.66, 0.2); L.box(0.21, 0.07, 0.21, 0x8ad070, -0.36, 0.68, 0.2); } },
  商人: { shirt: 0xc85a3a, moustache: 1, build(b, R) { brim(b, 0x6a3a22, 0.66); b.box(0.42, 0.18, 0.42, 0x6a3a22, 0, 1.9, 0); b.box(0.44, 0.06, 0.44, 0xe8c040, 0, 1.84, 0); b.box(0.52, 0.66, 0.34, 0x9a6a3a, 0, 1.0, -0.34); b.box(0.56, 0.12, 0.38, 0x7a4e28, 0, 1.36, -0.34); b.box(0.6, 0.16, 0.16, 0x4a8ac0, 0, 1.52, -0.34); for (const s of [-1, 1]) b.box(0.07, 0.6, 0.02, 0x5a3a1e, s * 0.17, 1.0, 0.165); R.box(0.15, 0.17, 0.15, 0xd8b050, 0.36, 0.56, 0.04); R.box(0.08, 0.05, 0.08, 0x8a5a20, 0.36, 0.66, 0.04); }, top: 1.99 },
  旅館老闆: { shirt: 0xf0e6d0, build(b, R) { b.box(0.17, 0.6, 0.33, 0x7a4a2a, -0.18, 0.96, 0); b.box(0.17, 0.6, 0.33, 0x7a4a2a, 0.18, 0.96, 0); b.box(0.16, 0.08, 0.04, 0xc03a40, 0, 1.22, 0.17); R.box(0.12, 0.03, 0.03, 0xffd84a, 0.36, 0.58, 0.08); R.box(0.03, 0.18, 0.03, 0xffd84a, 0.33, 0.49, 0.08); R.box(0.03, 0.14, 0.03, 0xd8a030, 0.39, 0.51, 0.08); } },
  農夫: { shirt: 0xc85048, build(b, R) { overalls(b, 0x4a6aa0); brim(b, 0xe8c870, 0.86); b.box(0.42, 0.16, 0.42, 0xe8c870, 0, 1.88, 0); b.box(0.44, 0.05, 0.44, 0xb05030, 0, 1.83, 0); R.box(0.05, 1.3, 0.05, 0x8a5a30, 0.4, 0.8, 0.14); R.box(0.3, 0.05, 0.08, 0x8a8e98, 0.34, 1.42, 0.16); for (const x of [0.24, 0.34, 0.44]) R.box(0.035, 0.18, 0.04, 0x8a8e98, x, 1.52, 0.16); }, top: 1.96 },
  牧場主人: { shirt: 0x6a8a3a, build(b, R) { brim(b, 0x9a6a3a, 0.74); for (const s of [-1, 1]) b.box(0.08, 0.1, 0.62, 0x9a6a3a, s * 0.35, 1.84, 0); b.box(0.4, 0.2, 0.4, 0x9a6a3a, 0, 1.9, 0); scarf(b, 0xd04a3a); b.box(0.54, 0.08, 0.32, 0x4a2e1a, 0, 0.62, 0); b.box(0.1, 0.09, 0.02, 0xffd84a, 0, 0.62, 0.17); R.box(0.24, 0.22, 0.24, 0xa8b0bc, 0.38, 0.46, 0.04); R.box(0.2, 0.03, 0.2, 0xffffff, 0.38, 0.57, 0.04); }, top: 2.0 },
  獵戶: { shirt: 0x5a7040, beard: 1, hair: 0x5a3a22, fem: false, brow: 0.12, build(b, R) {
    b.box(0.17, 0.62, 0.33, 0x8a5e36, -0.18, 0.95, 0); b.box(0.17, 0.62, 0.33, 0x8a5e36, 0.18, 0.95, 0);                    // 皮背心
    b.box(0.62, 0.15, 0.42, 0xd8c4a0, 0, 1.25, -0.02); b.box(0.54, 0.08, 0.32, 0x4a2e1a, 0, 0.62, 0); b.box(0.1, 0.09, 0.02, 0xd8b050, 0, 0.62, 0.17);   // 毛領、腰帶
    brim(b, 0x4a5a30, 0.6); b.box(0.42, 0.18, 0.42, 0x4a5a30, 0, 1.9, 0); b.box(0.44, 0.05, 0.44, 0x8a5e36, 0, 1.83, 0); b.box(0.04, 0.3, 0.09, 0xe0503a, 0.23, 1.98, -0.06, -0.4);   // 羽毛帽
    b.box(0.17, 0.5, 0.15, 0x7a4a28, 0.14, 1.05, -0.25, 0, 0, -0.25); for (const x of [0.16, 0.22, 0.28]) b.box(0.03, 0.2, 0.03, 0xf4f0e0, x, 1.38, -0.25, 0, 0, -0.25);   // 箭筒
    R.box(0.05, 0.5, 0.06, 0x9a6230, 0.4, 0.74, 0.22); for (const s of [-1, 1]) R.box(0.05, 0.42, 0.06, 0x9a6230, 0.4, 0.74 + s * 0.4, 0.14, s * -0.45); R.box(0.015, 1.12, 0.015, 0xf4f0e0, 0.4, 0.74, 0.05);   // 弓
  }, top: 2.02 },
  外國商人: { shirt: 0x2a8a8a, hair: 0xe8c060, eye: 0x3a80c0, skin: 0xf8dcc4, style: 'side', build(b, R) { b.box(0.54, 0.09, 0.5, 0xb83a4a, 0.03, 1.8, 0, 0, 0, -0.12); b.box(0.06, 0.06, 0.06, 0xb83a4a, 0.03, 1.87, 0); b.box(0.14, 0.6, 0.02, 0xf0f0f0, 0, 0.95, 0.156); b.box(0.07, 0.34, 0.02, 0xe0a030, 0, 1.03, 0.17); R.box(0.12, 0.28, 0.4, 0x7a4a28, 0.38, 0.46, 0.04); R.box(0.13, 0.04, 0.41, 0xe0c070, 0.38, 0.47, 0.04); } },
};

// ---------- 劇情角色 ----------
const STORY = {
  elder: { skin: SKIN[1], hair: 0xf0f0ec, style: 'bald', beard: 2, shirt: 0x4a7a4a, brow: -0.2, build(b, R) { robe(b, 0x4a7a4a, 0xd8c070); for (const s of [-1, 1]) b.box(0.18, 0.08, 0.36, 0x6a9a4a, s * 0.24, 1.26, 0); for (const [x, y, c] of [[-0.24, 1.33, 0x8ad060], [0.26, 1.33, 0xf0a0b8]]) b.box(0.09, 0.07, 0.09, c, x, y, 0.08); R.box(0.06, 1.5, 0.06, 0x7a5230, 0.42, 0.78, 0.16); R.box(0.2, 0.07, 0.07, 0x7a5230, 0.36, 1.55, 0.16); R.box(0.13, 0.13, 0.13, 0x7af0a0, 0.42, 1.64, 0.16); } },
  smith: { skin: SKIN[2], hair: 0x3a2018, style: 'spiky', beard: 1, shirt: 0x5a5a64, big: 1.12, brow: 0.15, build(b, R, L) { apron(b, 0x6a4a30); b.box(0.5, 0.07, 0.5, 0x4a3020, 0, 1.68, 0); for (const s of [-1, 1]) { b.box(0.15, 0.12, 0.06, 0xc89040, s * 0.1, 1.7, 0.26); b.box(0.1, 0.07, 0.02, 0x7ad0f0, s * 0.1, 1.7, 0.295); } for (const A of [[R, 1], [L, -1]]) A[0].box(0.2, 0.16, 0.22, 0x8a5a30, A[1] * 0.36, 0.72, 0); R.box(0.05, 0.62, 0.05, 0x8a5a30, 0.36, 0.7, 0.2, 1.2); R.box(0.24, 0.22, 0.34, 0x5a6070, 0.36, 0.82, 0.5); R.box(0.25, 0.23, 0.06, 0xff9a40, 0.36, 0.82, 0.68); } },
  chef: { skin: SKIN[0], hair: 0x8a4a22, style: 'twin', shirt: 0xf08a70, fem: true, blush: 1, build(b, R, L) { skirt(b, 0xf08a70); apron(b, 0xffffff); b.box(0.44, 0.1, 0.44, 0xffffff, 0, 1.8, 0); b.box(0.52, 0.2, 0.52, 0xffffff, 0, 1.95, 0); b.box(0.09, 0.09, 0.02, 0xe04a4a, 0, 1.0, 0.195); L.box(0.34, 0.08, 0.34, 0x4a4e58, -0.38, 0.62, 0.22); L.box(0.28, 0.05, 0.28, 0xf0a040, -0.38, 0.66, 0.22); R.box(0.035, 0.42, 0.035, 0xa8703a, 0.36, 0.7, 0.16, 0.8); R.box(0.11, 0.05, 0.13, 0xa8703a, 0.36, 0.85, 0.32); }, top: 2.08 },
  scholar: { skin: SKIN[0], hair: 0x4a3a6a, style: 'bun', shirt: 0x3a5aa8, fem: true, glasses: 0xe0b040, build(b, R, L) { robe(b, 0x34509a, 0xf0d060); b.box(0.05, 0.3, 0.05, 0xf4f0e0, 0.16, 1.9, -0.1, 0, 0, -0.5); L.box(0.14, 0.36, 0.3, 0x8a3a6a, -0.42, 0.74, 0.12); L.box(0.1, 0.32, 0.28, 0xfaf0d8, -0.42, 0.75, 0.14); L.box(0.02, 0.12, 0.12, 0x7af0ff, -0.5, 0.76, 0.12); b.box(0.12, 0.12, 0.03, 0x7af0ff, 0, 1.12, 0.215, 0, 0, 0.785); }, top: 2.0 },
  keeper: { skin: SKIN[1], hair: 0xd88a3a, style: 'spiky', shirt: 0xf4e2a8, blush: 1, build(b, R, L) { overalls(b, 0x4aa868); b.box(0.44, 0.4, 0.24, 0xb88a50, 0, 0.98, -0.28); b.box(0.26, 0.3, 0.22, 0xbfeaff, 0, 1.24, -0.28); b.box(0.27, 0.08, 0.23, 0x6ab0e8, 0, 1.24, -0.28); L.box(0.26, 0.34, 0.26, 0xfff2d8, -0.32, 0.72, 0.26); for (const [y, x] of [[0.66, -0.38], [0.78, -0.26]]) L.box(0.1, 0.08, 0.02, 0x6ac070, x, y, 0.395); R.box(0.18, 0.12, 0.2, 0x8a5a30, 0.36, 0.7, 0); } },
  merchant: { skin: SKIN[1], hair: 0x6a3a20, style: 'short', beard: 1, shirt: 0x7a3a2a, big: 1.06, build(b, R) { b.box(0.58, 0.72, 0.38, 0x7a3a2a, 0, 0.88, 0); for (const y of [0.54, 1.23]) b.box(0.62, 0.1, 0.42, 0xf4ece0, 0, y, 0); b.box(0.07, 0.6, 0.02, 0xf4ece0, 0, 0.88, 0.2); b.box(0.54, 0.16, 0.54, 0xf4ece0, 0, 1.76, 0); b.box(0.44, 0.16, 0.44, 0x7a3a2a, 0, 1.9, 0); b.box(0.56, 0.7, 0.34, 0x8a6236, 0, 1.0, -0.38); b.box(0.66, 0.18, 0.18, 0x3a7ab0, 0, 1.46, -0.38); R.box(0.05, 0.3, 0.05, 0x5a4030, 0.38, 0.62, 0.14, 1.2); R.box(0.16, 0.2, 0.16, 0xffc84a, 0.38, 0.52, 0.3); R.box(0.19, 0.04, 0.19, 0x4a4038, 0.38, 0.64, 0.3); }, top: 1.98 },
  traveler: { skin: 0x2c2438, hair: 0x2a1a3a, style: null, eyes: 'glow', shirt: 0x3a2a4a, build(b, R) { robe(b, 0x33244a, 0x7a5ac0); b.box(0.66, 0.86, 0.12, 0x2a1c3e, 0, 0.82, -0.23); b.box(0.64, 0.12, 0.42, 0x33244a, 0, 1.25, 0); b.box(0.56, 0.12, 0.56, 0x33244a, 0, 1.76, 0); b.box(0.56, 0.5, 0.1, 0x33244a, 0, 1.52, -0.25); for (const s of [-1, 1]) b.box(0.08, 0.5, 0.5, 0x33244a, s * 0.26, 1.52, 0.02); b.box(0.2, 0.14, 0.16, 0x33244a, 0, 1.8, -0.28, -0.5); b.box(0.1, 0.1, 0.03, 0x7af0ff, 0, 1.24, 0.22, 0, 0, 0.785); R.box(0.05, 1.6, 0.05, 0x4a3a5a, 0.42, 0.85, 0.16); R.box(0.16, 0.24, 0.16, 0x7af0ff, 0.42, 1.76, 0.16, 0, 0.785); R.box(0.26, 0.05, 0.05, 0x9a7ad8, 0.42, 1.62, 0.16); }, top: 1.95 },
};

// n：{ name, role, story, type }；biome：村鎮所在地形（0 草原、1 雪原、2 熔岩）
export function buildVillager(n, biome = 0) {
  const h = hashName(n.name + '|' + n.role), pick = (list, k) => list[(h >>> k) % list.length];
  const st = n.story && STORY[n.story], job = st || JOB[n.role] || null;
  const fem = job && job.fem !== undefined ? job.fem : FEM.test(n.name);
  // 一般村民有小孩、大人、老人
  const age = job ? 'adult' : ['child', 'adult', 'adult', 'old', 'adult'][(h >>> 9) % 5];
  const L = {
    skin: (job && job.skin) || pick(SKIN, 3), eye: job && job.eye, eyes: job && job.eyes, brow: job && job.brow,
    hair: (job && job.hair) || (age === 'old' ? 0xd8d8d8 : pick(HAIR, 5)),
    shirt: (job && job.shirt) || pick(SHIRT, 7), blush: (job && job.blush) || age === 'child' || fem,
  };
  const pants = pick(PANTS, 11);
  let style = job && job.style !== undefined ? job.style : job && job.bald ? 'bald' : age === 'old' && !fem ? 'bald' : pick(fem ? ['long', 'tail', 'twin', 'bun'] : ['short', 'spiky', 'side', 'short'], 13);
  const b = new Part(), R = new Part(0.35, 1.2, 0), A = new Part(-0.35, 1.2, 0), lr = new Part(0.13, 0.62, 0), ll = new Part(-0.13, 0.62, 0);
  // 腿與鞋、身體、手臂（袖子＋手）
  for (const [p, s] of [[lr, 1], [ll, -1]]) { p.box(0.22, 0.5, 0.24, pants, s * 0.13, 0.37, 0); p.box(0.24, 0.14, 0.32, 0x4a3020, s * 0.13, 0.07, 0.03); }
  b.box(0.52, 0.66, 0.3, L.shirt, 0, 0.93, 0); b.box(0.24, 0.06, 0.24, L.skin, 0, 1.27, 0);
  for (const [p, s] of [[R, 1], [A, -1]]) { p.box(0.17, 0.36, 0.2, L.shirt, s * 0.35, 1.06, 0); p.box(0.14, 0.24, 0.16, L.skin, s * 0.35, 0.77, 0); }
  face(b, L);
  if (style) HAIRS[style](b, L.hair);
  let top = 1.9;
  if (job) {
    const bd = job.beard && !fem ? job.beard : 0;
    if (bd) beard(b, L.hair, bd === 2);
    if (job.moustache && !fem) b.box(0.24, 0.05, 0.05, L.hair, 0, 1.42, 0.24);
    if (job.glasses) glasses(b, job.glasses === 1 ? undefined : job.glasses);
    if (fem && !st && ['廚師', '旅館老闆', '商人'].includes(n.role)) skirt(b, dark(L.shirt, 0.85));
    job.build(b, R, A);
    top = job.top || top;
  } else {
    // 一般村民：每個人帶不同的小東西
    if (fem) skirt(b, dark(L.shirt, 0.8)); else b.box(0.53, 0.07, 0.31, 0x4a2e1a, 0, 0.63, 0);
    if (age === 'old') { if (!fem) beard(b, L.hair, false); if (h & 1) glasses(b); R.box(0.05, 0.9, 0.05, 0x7a5230, 0.4, 0.46, 0.14); R.box(0.05, 0.05, 0.16, 0x7a5230, 0.4, 0.92, 0.1); }
    else switch ((h >>> 16) % 5) {
      case 0: A.box(0.28, 0.18, 0.24, 0xb8863a, -0.4, 0.48, 0.05); A.box(0.03, 0.2, 0.24, 0x8a6024, -0.4, 0.62, 0.05); for (const [x, z, c] of [[-0.46, 0.08, 0xe04a3a], [-0.36, 0.02, 0xf0a030], [-0.4, 0.12, 0x6ac050]]) A.box(0.1, 0.1, 0.1, c, x, 0.6, z); break;   // 水果籃
      case 1: b.box(0.42, 0.46, 0.2, 0x3a8a6a, 0, 0.98, -0.25); b.box(0.3, 0.16, 0.06, 0x2f7058, 0, 0.88, -0.37); break;                                       // 小背包
      case 2: b.box(0.53, 0.1, 0.31, 0xffffff, 0, 1.05, 0); b.box(0.53, 0.1, 0.31, 0xffffff, 0, 0.82, 0); break;                                                       // 條紋衣
      case 3: b.box(0.5, 0.1, 0.5, dark(L.shirt, 0.6), 0, 1.79, 0); b.box(0.38, 0.04, 0.2, dark(L.shirt, 0.6), 0, 1.76, 0.33); break;                                 // 鴨舌帽
      default: A.box(0.03, 0.34, 0.03, 0x4a9a40, -0.36, 0.8, 0.14); for (const [x, y] of [[-0.42, 0.98], [-0.3, 0.98], [-0.36, 1.04], [-0.36, 0.92]]) A.box(0.08, 0.08, 0.06, 0xf07a9a, x, y, 0.14); A.box(0.07, 0.07, 0.08, 0xffe060, -0.36, 0.98, 0.15);   // 花
    }
  }
  // 氣候：雪原圍圍巾、熔岩荒地戴防塵巾
  if (!st && biome === 1) { scarf(b, pick([0xd04a4a, 0x3a7ac0, 0xe0a030, 0x5aa060], 18)); b.box(0.56, 0.1, 0.34, 0xf4ece0, 0, 0.62, 0); }
  if (!st && biome === 2) { b.box(0.46, 0.1, 0.42, 0xe0a060, 0, 1.24, 0.03); b.box(0.24, 0.16, 0.04, 0xe0a060, 0, 1.14, 0.17, 0, 0, 0.785); }

  const g = new THREE.Group(), body = b.mesh(), armR = R.mesh(), armL = A.mesh(), legR = lr.mesh(), legL = ll.mesh();
  g.add(body, armR, armL, legR, legL);
  const scale = age === 'child' ? 0.7 : (job && job.big) || (0.94 + ((h >>> 20) % 13) / 100);
  g.scale.setScalar(scale);
  if (age === 'child') { b.o = [0, 0, 0]; body.scale.set(1.08, 1, 1.08); }
  // 走路擺動幅度：手上有道具的擺小一點，穿長袍的步伐小一點
  const armK = job || age === 'old' ? 0.35 : 1, legK = n.role === '學者' || ['elder', 'scholar', 'traveler'].includes(n.story) ? 0.45 : 1;
  g.userData = { legL, legR, armL, armR, armK, legK, top, scale, age };
  return g;
}
export function disposeVillager(g) { g.traverse((o) => { if (o.isMesh) o.geometry.dispose(); if (o.isSprite) { o.material.map && o.material.map.dispose(); o.material.dispose(); } }); }
