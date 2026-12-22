// 網格產生：只產生外露面（face culling），含頂點 AO 與天光／方塊光（在 Worker 執行）
import { BLOCKS, B, OPAQUE, LIGHT, CHUNK_W, CHUNK_H, ATLAS_COLS, TILE } from './blocks.js';

const P = 8;                     // 四周補邊寬度（光照傳遞用）
const W = CHUNK_W + P * 2;       // 32
const H = CHUNK_H;
const pidx = (x, y, z) => (y * W + z) * W + x;

// 六個面：法線軸 a、正負 s
const FACES = [];
for (let a = 0; a < 3; a++) {
  for (const s of [1, -1]) {
    const u = (a + 1) % 3, v = (a + 2) % 3;
    let corners = [[0, 0], [1, 0], [1, 1], [0, 1]];
    if (s < 0) corners = [corners[0], corners[3], corners[2], corners[1]];
    const n = [0, 0, 0]; n[a] = s;
    const shade = a === 1 ? (s > 0 ? 1.0 : 0.55) : a === 0 ? 0.8 : 0.9;
    FACES.push({ a, s, u, v, n, corners, shade });
  }
}

class Buf {
  constructor() { this.pos = []; this.uv = []; this.lt = []; this.idx = []; this.n = 0; }
  toTyped() {
    return {
      pos: new Float32Array(this.pos), uv: new Float32Array(this.uv),
      lt: new Float32Array(this.lt), idx: new Uint32Array(this.idx),
    };
  }
}

function tileUV(tile) {
  const col = tile % ATLAS_COLS, row = Math.floor(tile / ATLAS_COLS);
  const e = 0.0004;
  return [col / ATLAS_COLS + e, 1 - (row + 1) / ATLAS_COLS + e, (col + 1) / ATLAS_COLS - e, 1 - row / ATLAS_COLS - e];
}

// chunks: 3×3 陣列（[dz+1][dx+1]），中間是要產生網格的 chunk
export function buildMesh(chunks) {
  const blocks = new Uint8Array(W * W * H);
  // 組合補邊體積
  for (let pz = 0; pz < W; pz++) {
    const lz = pz - P, cz = lz < 0 ? 0 : lz >= CHUNK_W ? 2 : 1, z = lz - (cz - 1) * CHUNK_W;
    for (let px = 0; px < W; px++) {
      const lx = px - P, cx = lx < 0 ? 0 : lx >= CHUNK_W ? 2 : 1, x = lx - (cx - 1) * CHUNK_W;
      const d = chunks[cz][cx];
      if (!d) continue;
      for (let y = 0; y < H; y++) blocks[pidx(px, y, pz)] = d[(y * CHUNK_W + z) * CHUNK_W + x];
    }
  }

  // 天光
  const sky = new Uint8Array(W * W * H);
  const queue = new Int32Array(W * W * H * 3);
  let qh = 0, qt = 0;
  for (let z = 0; z < W; z++) for (let x = 0; x < W; x++) {
    for (let y = H - 1; y >= 0; y--) {
      const id = blocks[pidx(x, y, z)];
      if (OPAQUE[id]) break;
      const i = pidx(x, y, z);
      sky[i] = id === B.WATER || id === B.LEAVES || id === B.PINE_LEAVES ? 13 : 15;
      queue[qt++] = i;
    }
  }
  spread(blocks, sky, queue, qh, qt);

  // 方塊光（火把、岩漿、發光礦）
  const blk = new Uint8Array(W * W * H);
  qh = 0; qt = 0;
  for (let i = 0; i < blocks.length; i++) {
    const l = LIGHT[blocks[i]];
    if (l) { blk[i] = l; queue[qt++] = i; }
  }
  spread(blocks, blk, queue, qh, qt);

  const solid = new Buf(), water = new Buf();
  for (let y = 0; y < H; y++) {
    for (let z = P; z < P + CHUNK_W; z++) {
      for (let x = P; x < P + CHUNK_W; x++) {
        const id = blocks[pidx(x, y, z)];
        if (!id) continue;
        const def = BLOCKS[id];
        const lx = x - P, lz = z - P;
        if (def.shape === 'camp') { addCamp(solid, lx, y, lz); continue; }
        if (def.shape === 'torch') { addTorch(solid, lx, y, lz, def); continue; }
        if (def.shape === 'slab') { addSlab(solid, blocks, sky, blk, x, y, z, def); continue; }
        const buf = id === B.WATER ? water : solid;
        for (let f = 0; f < 6; f++) {
          const F = FACES[f];
          const nx = x + F.n[0], ny = y + F.n[1], nz = z + F.n[2];
          let nid;
          if (ny < 0) continue;
          if (ny >= H) nid = 0; else nid = blocks[pidx(nx, ny, nz)];
          if (OPAQUE[nid]) continue;
          if (!def.opaque && nid === id) continue;
          if (def.liquid && BLOCKS[nid].liquid) continue;
          if (id === B.WATER && nid === B.ICE) continue;
          // 液體表面略低
          const lower = def.liquid && (y + 1 >= H || !BLOCKS[blocks[pidx(x, y + 1, z)]].liquid);
          addFace(buf, blocks, sky, blk, x, y, z, F, def, ny >= H ? -1 : pidx(nx, ny, nz), 0.88, lower);
        }
      }
    }
  }
  return { solid: solid.toTyped(), water: water.toTyped() };
}

function spread(blocks, light, queue, qh, qt) {
  while (qh < qt) {
    const i = queue[qh++];
    const l = light[i];
    if (l <= 1) continue;
    const x = i % W, z = Math.floor(i / W) % W, y = Math.floor(i / (W * W));
    const nl = l - 1;
    if (x > 0) tryN(i - 1);
    if (x < W - 1) tryN(i + 1);
    if (z > 0) tryN(i - W);
    if (z < W - 1) tryN(i + W);
    if (y > 0) tryN(i - W * W);
    if (y < H - 1) tryN(i + W * W);
    function tryN(j) {
      if (OPAQUE[blocks[j]] || light[j] >= nl) return;
      light[j] = nl;
      queue[qt++] = j;
    }
  }
}

const AO_CURVE = [0.45, 0.65, 0.82, 1.0];

function addFace(buf, blocks, sky, blk, x, y, z, F, def, ni, topH, lowerTop) {
  const tile = F.a === 1 ? (F.s > 0 ? def.tex.top : def.tex.bottom) : (F.a === 2 && F.s > 0 ? def.tex.front : def.tex.side);
  const [u0, v0, u1, v1] = tileUV(tile);
  const sl = ni < 0 ? 15 : sky[ni], bl = ni < 0 ? 0 : blk[ni];
  const lx = x - P, lz = z - P;
  const base = buf.n;
  const aos = [];
  for (let c = 0; c < 4; c++) {
    const [cu, cv] = F.corners[c];
    const p = [0, 0, 0];
    p[F.a] = F.s > 0 ? 1 : 0; p[F.u] = cu; p[F.v] = cv;
    // AO：看面外側那一層的兩側與角落
    let ao = 3;
    if (def.opaque || def.alpha) {
      const du = cu ? 1 : -1, dv = cv ? 1 : -1;
      const q = [x + F.n[0], y + F.n[1], z + F.n[2]];
      const s1 = sampleOpaque(blocks, q, F.u, du, F.v, 0);
      const s2 = sampleOpaque(blocks, q, F.v, dv, F.u, 0);
      const cr = sampleOpaque(blocks, q, F.u, du, F.v, dv);
      ao = s1 && s2 ? 0 : 3 - (s1 + s2 + cr);
    }
    aos.push(ao);
    let py = p[1];
    if (lowerTop && py === 1) py = topH;
    buf.pos.push(lx + p[0], y + py, lz + p[2]);
    // 貼圖座標：側面 v 對應 y，上下面用 x/z
    let tu, tv;
    if (F.a === 1) { tu = p[0]; tv = p[2]; }
    else if (F.a === 0) { tu = F.s > 0 ? 1 - p[2] : p[2]; tv = p[1]; }
    else { tu = F.s > 0 ? p[0] : 1 - p[0]; tv = p[1]; }
    buf.uv.push(u0 + (u1 - u0) * tu, v0 + (v1 - v0) * tv);
    buf.lt.push(sl / 15, bl / 15, F.shade * AO_CURVE[ao]);
  }
  // 依 AO 決定對角線方向，避免明暗不自然
  if (aos[0] + aos[2] < aos[1] + aos[3]) buf.idx.push(base + 1, base + 2, base + 3, base + 1, base + 3, base);
  else buf.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  buf.n += 4;
}

function sampleOpaque(blocks, q, ax1, d1, ax2, d2) {
  const p = [q[0], q[1], q[2]];
  p[ax1] += d1; p[ax2] += d2;
  if (p[1] < 0 || p[1] >= H || p[0] < 0 || p[0] >= W || p[2] < 0 || p[2] >= W) return 0;
  return OPAQUE[blocks[pidx(p[0], p[1], p[2])]];
}

// 一般方塊盒（不做 AO），用於火把與床
function addBox(buf, lx, y, lz, x0, y0, z0, x1, y1, z1, texFn, light, region) {
  for (let f = 0; f < 6; f++) {
    const F = FACES[f];
    const [u0, v0, u1, v1] = tileUV(texFn(F));
    const base = buf.n;
    for (let c = 0; c < 4; c++) {
      const [cu, cv] = F.corners[c];
      const t = [0, 0, 0];
      t[F.a] = F.s > 0 ? 1 : 0; t[F.u] = cu; t[F.v] = cv;
      const px = x0 + (x1 - x0) * t[0], py = y0 + (y1 - y0) * t[1], pz = z0 + (z1 - z0) * t[2];
      buf.pos.push(lx + px, y + py, lz + pz);
      let tu, tv;
      if (F.a === 1) { tu = px; tv = pz; }
      else if (F.a === 0) { tu = pz; tv = py; }
      else { tu = px; tv = py; }
      if (region) { tu = region(F, tu, tv)[0]; tv = region(F, tu, tv)[1]; }
      buf.uv.push(u0 + (u1 - u0) * tu, v0 + (v1 - v0) * tv);
      buf.lt.push(light[0], light[1], F.shade);
    }
    buf.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    buf.n += 4;
  }
}

function addTorch(buf, lx, y, lz, def) {
  const a = 7 / 16, b = 9 / 16;
  addBox(buf, lx, y, lz, a, 0, a, b, 10 / 16, b, () => def.tex.side, [1, 1], null);
}

// 營火堆：一圈石頭、交叉的木柴、中間發亮的炭火（火焰是另外的動畫模型，見 src/game/campfire.js）
function addCamp(buf, lx, y, lz) {
  const L = [1, 1], u = 1 / 16;
  const stone = () => TILE.cobble, coal = () => TILE.camp_coal;
  const logX = (F) => (F.a === 0 ? TILE.log_top : TILE.log_side);
  const logZ = (F) => (F.a === 2 ? TILE.log_top : TILE.log_side);
  // 石頭圍成一圈（高低不一）
  const ring = [[1, 1, 4, 4, 3], [6, 0, 10, 3, 4], [12, 1, 15, 4, 3], [13, 6, 16, 10, 4], [12, 12, 15, 15, 3], [6, 13, 10, 16, 3], [1, 12, 4, 15, 4], [0, 6, 3, 10, 3]];
  for (const [x0, z0, x1, z1, h] of ring) addBox(buf, lx, y, lz, x0 * u, 0, z0 * u, x1 * u, h * u, z1 * u, stone, L, null);
  // 炭火
  addBox(buf, lx, y, lz, 4 * u, 0, 4 * u, 12 * u, 1.5 * u, 12 * u, coal, L, null);
  // 木柴：底下兩根東西向，上面一根南北向疊著
  addBox(buf, lx, y, lz, 3 * u, 1 * u, 4.5 * u, 13 * u, 3.5 * u, 7 * u, logX, L, null);
  addBox(buf, lx, y, lz, 3 * u, 1 * u, 9 * u, 13 * u, 3.5 * u, 11.5 * u, logX, L, null);
  addBox(buf, lx, y, lz, 6.75 * u, 3.5 * u, 3 * u, 9.25 * u, 6 * u, 13 * u, logZ, L, null);
}

function addSlab(buf, blocks, sky, blk, x, y, z, def) {
  const above = y + 1 < H ? pidx(x, y + 1, z) : -1;
  const l = above >= 0 ? [sky[above] / 15, blk[above] / 15] : [1, 0];
  addBox(buf, x - P, y, z - P, 0, 0, 0, 1, 0.5, 1, (F) => F.a === 1 ? (F.s > 0 ? def.tex.top : def.tex.bottom) : def.tex.side, l, null);
}
