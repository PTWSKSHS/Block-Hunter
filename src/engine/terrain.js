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

export const newTerrain = () => ({ v: 2, old: [] });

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
