// 新地形（森林、沙漠、海岸、沼澤）可以出現在哪裡。主執行緒與 Worker 共用。
// 原則：已經有的東西不能被改到——出生地、村鎮、遺跡、神殿、巢穴四周，以及舊存檔走過的地方，都保持原本的地形。
export const CELL = 64;                 // 舊存檔走過的範圍以 64 格為單位記錄
const FADE = 56;                        // 從原本的地形過渡到新地形要幾格

function smooth(e0, e1, x) {
  let t = (x - e0) / (e1 - e0);
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  return t * t * (3 - 2 * t);
}

export class TerrainMask {
  // terrain：{ v: 2, old: ['格x,格z'] }；keep：[{ x, z, r }]
  constructor(terrain, keep = []) {
    this.old = new Set(terrain.old || []);
    this.keep = keep;
  }
  weight(x, z) {
    let w = 1;
    for (const k of this.keep) {
      const dx = x - k.x, dz = z - k.z, lim = k.r + FADE, d2 = dx * dx + dz * dz;
      if (d2 >= lim * lim) continue;
      const v = smooth(k.r, lim, Math.sqrt(d2));
      if (v < w) { w = v; if (w <= 0) return 0; }
    }
    if (this.old.size) {
      const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL);
      for (let gz = cz - 1; gz <= cz + 1; gz++) for (let gx = cx - 1; gx <= cx + 1; gx++) {
        if (!this.old.has(gx + ',' + gz)) continue;
        const dx = Math.max(gx * CELL - x, 0, x - (gx + 1) * CELL), dz = Math.max(gz * CELL - z, 0, z - (gz + 1) * CELL);
        const v = smooth(4, FADE, Math.sqrt(dx * dx + dz * dz));
        if (v < w) { w = v; if (w <= 0) return 0; }
      }
    }
    return w;
  }
}

// 第三版（放大的世界）：新的冒險全部用大地形；舊存檔走過、蓋過的格子（old3）保持原樣，離開那裡才慢慢接到大地形。
// terrain：{ v: 3, old3: ['格x,格z'], old: 第二版的 old, keep2: 第二版時四周不能變的地方 }
export const newTerrain = () => ({ v: 3, old3: [] });

const FADE3 = 120;                      // 舊地形接到大地形要幾格
const cid = (gx, gz) => (gx + 32768) * 65536 + (gz + 32768);
export class FrozenCells {
  constructor(list) {
    this.set = new Set((list || []).map((k) => { const [a, b] = k.split(',').map(Number); return cid(a, b); }));
    this.near = new Map();              // 每一格附近有哪些不能變的格子（算過就記住）
  }
  // 0 = 完全是舊地形、1 = 完全是大地形
  weight(x, z) {
    if (!this.set.size) return 1;
    const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL), id = cid(cx, cz);
    if (this.set.has(id)) return 0;
    let L = this.near.get(id);
    if (!L) {
      L = [];
      for (let gz = cz - 2; gz <= cz + 2; gz++) for (let gx = cx - 2; gx <= cx + 2; gx++) if (this.set.has(cid(gx, gz))) L.push(gx * CELL, gz * CELL);
      if (this.near.size > 4000) this.near.clear();
      this.near.set(id, L);
    }
    let d2 = FADE3 * FADE3;
    for (let i = 0; i < L.length; i += 2) {
      const dx = Math.max(L[i] - x, 0, x - L[i] - CELL), dz = Math.max(L[i + 1] - z, 0, z - L[i + 1] - CELL);
      const v = dx * dx + dz * dz;
      if (v < d2) d2 = v;
    }
    return smooth(4, FADE3, Math.sqrt(d2));
  }
}

// 把地形設定交給世界產生器（主執行緒與 Worker 共用）
export function applyTerrain(gen, terrain, keep) {
  gen.big = null; gen.mask = null;
  if (!terrain) return;
  if (terrain.v >= 3) {
    gen.big = new FrozenCells(terrain.old3);
    if (gen.big.set.size) gen.mask = terrain.old ? new TerrainMask(terrain, terrain.keep2 || []) : null;
  } else gen.mask = new TerrainMask(terrain, keep);
}
// 把一塊正方形範圍加進不能變的格子
export function addCells(set, x, z, r) {
  for (let gx = Math.floor((x - r) / CELL); gx <= Math.floor((x + r) / CELL); gx++) for (let gz = Math.floor((z - r) / CELL); gz <= Math.floor((z + r) / CELL); gz++) set.add(gx + ',' + gz);
}

// 舊存檔第一次開啟：把走過、蓋過的地方記下來，以後都不變
export function terrainFromOldSave(d) {
  const old = new Set();
  const add = (cx, cz) => old.add(Math.floor(cx * 16 / CELL) + ',' + Math.floor(cz * 16 / CELL));
  for (const k of [...(d.explored || []), ...Object.keys(d.diffs || {})]) {
    const [cx, cz] = k.split(',').map(Number);
    if (Number.isFinite(cx) && Number.isFinite(cz)) add(cx, cz);
  }
  const t = d.treasure && d.treasure.cur;          // 正在找的寶藏
  if (t) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) add(Math.floor(t.x / 16) + a, Math.floor(t.z / 16) + b);
  return { v: 2, old: [...old] };
}
