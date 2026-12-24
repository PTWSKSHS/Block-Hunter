// 村莊與城市：位置在主執行緒規劃（避開玩家蓋過東西的地方與頭目巢穴），
// 再交給地形 Worker 把房子、道路、廣場「蓋」進地形裡（純計算，不能 import three）
import { B, CHUNK_W, CHUNK_H, SEA_LEVEL } from './blocks.js';
import { hash2 } from './noise.js';

// 名稱三個字；kind：village 村莊（半徑 20）、city 城鎮（半徑 28，有城牆）
const TOWN_DEFS = [
  { id: 'spawn', name: '青苔村', kind: 'village', biome: 0, near: [36, 110],
    lots: ['hall', 'smith', 'kitchen', 'library', 'hatchery', 'shop', 'inn', 'farm', 'farm', 'well', 'house', 'pen'] },   // pen：夥伴牧場
  { id: 'windmill', name: '風車鎮', kind: 'city', biome: 0, near: [140, 900],
    lots: ['shop', 'smith', 'inn', 'library', 'kitchen', 'hall', 'farm', 'farm', 'farm', 'well', 'well', 'pen',
      'house', 'house', 'house', 'house', 'house', 'house', 'house', 'house', 'house', 'house', 'house', 'house'] },
  { id: 'snowpine', name: '雪松鎮', kind: 'village', biome: 1, near: [200, 1200],
    lots: ['shop', 'smith', 'inn', 'kitchen', 'farm', 'farm', 'well', 'house', 'house', 'house', 'house', 'house'] },
  { id: 'redrock', name: '赤岩堡', kind: 'city', biome: 2, near: [200, 1200],
    lots: ['shop', 'smith', 'inn', 'library', 'hall', 'farm', 'farm', 'well', 'kitchen', 'pen',
      'house', 'house', 'house', 'house', 'house', 'house', 'house', 'house', 'house', 'house', 'house', 'house', 'house', 'house'] },
  { id: 'riverbay', name: '河灣村', kind: 'village', biome: 0, near: [520, 900],
    lots: ['shop', 'inn', 'smith', 'farm', 'farm', 'farm', 'well', 'house', 'house', 'house', 'house', 'house'] },
  // 放大的世界（第三版地形）才有的村鎮：四種新地形各一座
  { id: 'maple', name: '楓林村', kind: 'village', biome: 4, big: true,
    lots: ['shop', 'smith', 'inn', 'library', 'farm', 'farm', 'well', 'kitchen', 'house', 'house', 'house', 'house'] },
  { id: 'oasis', name: '沙泉鎮', kind: 'city', biome: 5, big: true,
    lots: ['shop', 'smith', 'inn', 'library', 'hall', 'kitchen', 'well', 'well', 'farm', 'farm', 'pen', 'well',
      'house', 'house', 'house', 'house', 'house', 'house', 'house', 'house', 'house', 'house', 'house', 'house'] },
  { id: 'harbor', name: '海風港', kind: 'village', biome: 6, big: true,
    lots: ['shop', 'smith', 'inn', 'kitchen', 'hall', 'house', 'well', 'house', 'house', 'house', 'house', 'house'] },
  { id: 'lotus', name: '蓮葉村', kind: 'village', biome: 7, big: true,
    lots: ['shop', 'inn', 'library', 'kitchen', 'farm', 'farm', 'well', 'hall', 'house', 'house', 'house', 'house'] },
];
export const townDef = (id) => TOWN_DEFS.find((t) => t.id === id);

// 由代號還原一座村鎮（線上世界只存代號與位置）
export function townFromDef(id, x, z, y) {
  const d = TOWN_DEFS.find((t) => t.id === id);
  return d ? { id, name: d.name, kind: d.kind, biome: d.biome, x, z, y, r: d.kind === 'city' ? 28 : 20, lots: d.lots } : null;
}
// 地塊中心（第一象限；四個象限對稱）
const LOTS = { village: [[7, 7], [16, 7], [7, 16]], city: [[7, 7], [16, 7], [7, 16], [25, 7], [7, 25], [16, 16]] };
const QUAD = [[1, 1], [-1, 1], [-1, -1], [1, -1]];

// 各區的建材
const MAT = [
  { top: B.GRASS, fill: B.DIRT, wall: B.PLANKS, post: B.LOG, roof: B.BRICK, road: B.GRAVEL, plaza: B.COBBLE, citywall: B.COBBLE, crop: 'wildwheat' },
  { top: B.SNOW, fill: B.DIRT, wall: B.PLANKS, post: B.LOG, roof: B.SNOW_BLOCK, road: B.GRAVEL, plaza: B.COBBLE, citywall: B.COBBLE, crop: 'frostberry' },
  { top: B.ASH, fill: B.BASALT, wall: B.COBBLE, post: B.BASALT, roof: B.BRICK, road: B.GRAVEL, plaza: B.BRICK, citywall: B.BASALT, crop: 'chilibush' },
  null,   // 3 號是地底洞窟，沒有村鎮
  { top: B.GRASS, fill: B.DIRT, wall: B.LOG, post: B.LOG, roof: B.DEEP_LEAVES, road: B.GRAVEL, plaza: B.MOSSY, citywall: B.MOSSY, crop: 'wildwheat' },
  { top: B.SAND, fill: B.SANDSTONE, wall: B.SANDSTONE, post: B.SANDSTONE, roof: B.BRICK, road: B.COBBLE, plaza: B.SANDSTONE, citywall: B.SANDSTONE, crop: 'chilibush' },
  { top: B.SAND, fill: B.SAND, wall: B.PLANKS, post: B.LOG, roof: B.PALM_LEAVES, road: B.PLANKS, plaza: B.PLANKS, citywall: B.COBBLE, crop: 'wildwheat' },
  { top: B.GRASS, fill: B.MUD, wall: B.PLANKS, post: B.LOG, roof: B.DEEP_LEAVES, road: B.PLANKS, plaza: B.PLANKS, citywall: B.MOSSY, crop: 'wildwheat' },
];

// 規劃村鎮位置：在主執行緒呼叫（gen = WorldGen；diffs = 玩家改過的方塊；avoid = 要避開的點，例如巢穴）
export function planTowns(gen, seed, diffs = {}, avoid = [], spawn = { x: 8, z: 8 }) {
  const out = [];
  for (const def of TOWN_DEFS) {
    if (def.big) continue;
    const r = def.kind === 'city' ? 28 : 20;
    const [dmin, dmax] = def.near;
    let found = null;
    // 先找很平的地方，找不到再放寬條件
    for (let i = 0; i < 900 && !found; i++) {
      const loose = i >= 450;
      const ang = hash2(seed + 991, i, def.id.length * 7) * Math.PI * 2;
      const dist = dmin + (dmax - dmin) * hash2(seed + 977, i, 3);
      const cx = Math.round(spawn.x + Math.cos(ang) * dist), cz = Math.round(spawn.z + Math.sin(ang) * dist);
      const y = siteHeight(gen, cx, cz, r, def.biome, loose);
      if (y === null) continue;
      if (touchesDiffs(diffs, cx, cz, r + 4)) continue;
      if (avoid.some((a) => Math.hypot(a.x - cx, a.z - cz) < r + (a.r || 50))) continue;
      if (out.some((t) => Math.hypot(t.x - cx, t.z - cz) < t.r + r + 60)) continue;
      found = { id: def.id, name: def.name, kind: def.kind, biome: def.biome, x: cx, z: cz, y, r, lots: def.lots };
    }
    if (found) out.push(found);
  }
  return out;
}

// 地勢夠平、都在同一區、不在水裡，就回傳廣場高度
export function siteHeight(gen, cx, cz, r, biome, loose) {
  const hs = [];
  let wrong = 0;
  for (let dz = -r; dz <= r; dz += Math.ceil(r / 4)) {
    for (let dx = -r; dx <= r; dx += Math.ceil(r / 4)) {
      const x = cx + dx, z = cz + dz;
      if (gen.biomeAt(x, z) !== biome && ++wrong > (loose ? 16 : 0)) return null;
      const h = gen.heightAt(x, z);
      if (h <= (biome === 2 ? 25 : SEA_LEVEL + 1) && ++wrong > (loose ? 16 : 0)) return null;
      hs.push(h);
    }
  }
  hs.sort((a, b) => a - b);
  if (hs[hs.length - 1] - hs[0] > (loose ? 14 : 8)) return null;
  const y = hs[hs.length >> 1];
  return y > CHUNK_H - 18 ? null : y;
}

export function touchesDiffs(diffs, cx, cz, R) {
  for (let x = Math.floor((cx - R) / CHUNK_W); x <= Math.floor((cx + R) / CHUNK_W); x++) {
    for (let z = Math.floor((cz - R) / CHUNK_W); z <= Math.floor((cz + R) / CHUNK_W); z++) {
      const d = diffs[x + ',' + z];
      if (d && Object.keys(d).length) return true;
    }
  }
  return false;
}

// ---------- 把村鎮蓋進地形（在 Worker 執行） ----------
const cache = new Map();
export function stampTowns(towns, data, x0, z0, heightAt, plantId) {
  for (const t of towns) {
    const R = t.r + 5;
    if (x0 + CHUNK_W <= t.x - R || x0 > t.x + R || z0 + CHUNK_W <= t.z - R || z0 > t.z + R) continue;
    const m = MAT[t.biome] || MAT[0];
    const set = (wx, y, wz, id) => {
      const lx = wx - x0, lz = wz - z0;
      if (lx < 0 || lz < 0 || lx >= CHUNK_W || lz >= CHUNK_W || y < 1 || y >= CHUNK_H) return;
      data[(y * CHUNK_W + lz) * CHUNK_W + lx] = id;
    };
    // 1) 整地：村鎮範圍內是平的，外圍 5 格慢慢接回原本的地形
    for (let lz = 0; lz < CHUNK_W; lz++) {
      for (let lx = 0; lx < CHUNK_W; lx++) {
        const wx = x0 + lx, wz = z0 + lz;
        const d = Math.max(Math.abs(wx - t.x), Math.abs(wz - t.z));
        if (d > R) continue;
        const h = heightAt(wx, wz);
        const k = d <= t.r ? 0 : (d - t.r) / 5;
        const target = Math.round(t.y + (h - t.y) * k * k);
        const hi = Math.max(h, target) + (d <= t.r + 1 ? 14 : 8);
        for (let y = Math.min(h, target) - 3; y <= Math.min(CHUNK_H - 1, hi); y++) {
          if (y < 1) continue;
          if (y < target - 2) set(wx, y, wz, m.fill === B.DIRT ? B.STONE : m.fill);
          else if (y < target) set(wx, y, wz, m.fill);
          else if (y === target) set(wx, y, wz, m.top);
          else set(wx, y, wz, y <= SEA_LEVEL && h < SEA_LEVEL && t.biome !== 2 ? B.WATER : B.AIR);   // 蓋在水邊時，外圍要留著水
        }
      }
    }
    // 2) 房子、道路、裝飾（每個村鎮只算一次，之後每個 chunk 直接套用）
    let list = cache.get(t.id + ':' + t.x + ',' + t.z);
    if (!list) { list = buildTown(t, m, plantId); cache.set(t.id + ':' + t.x + ',' + t.z, list); }
    for (let i = 0; i < list.length; i += 4) set(t.x + list[i], t.y + list[i + 1], t.z + list[i + 2], list[i + 3]);
  }
}

// 產生整個村鎮的方塊清單：[dx, dy, dz, id, ...]（dy 相對廣場地面）
function buildTown(t, m, plantId) {
  const L = [];
  const put = (x, y, z, id) => L.push(x, y, z, id);
  const r = t.r, city = t.kind === 'city';
  const rnd = (a, b) => hash2(t.x * 7 + a, t.z * 13 + b, 5);
  // 道路（十字）與廣場
  for (let d = -r; d <= r; d++) for (let w = -1; w <= 1; w++) { put(d, 0, w, m.road); put(w, 0, d, m.road); }
  for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) put(x, 0, z, m.plaza);
  put(3, 1, 3, B.CAMP);                                   // 營火堆：休息、配點、技能
  // 路燈
  for (let d = 6; d <= r - 2; d += 6) for (const s of [-1, 1]) { put(d * s, 1, 2, B.LANTERN); put(-2, 1, d * s, B.LANTERN); }
  // 地塊
  const lots = LOTS[t.kind];
  let n = 0;
  for (const [sx, sz] of QUAD) {
    for (const [ax, az] of lots) {
      const type = t.lots[n++] || 'house';
      const cx = ax * sx, cz = az * sz;
      // 門朝向最近的路
      const face = az <= ax ? [0, -sz] : [-sx, 0];
      building(put, type, cx, cz, face, m, plantId, rnd(cx, cz));
    }
  }
  // 城牆、城門、角樓
  if (city) {
    for (let d = -r; d <= r; d++) {
      for (let y = 1; y <= 4; y++) {
        for (const [x, z] of [[d, -r], [d, r], [-r, d], [r, d]]) {
          const gate = Math.abs(d) <= 1;
          if (gate && y <= 3) continue;
          if (y === 4 && Math.abs(d) % 2 === 1 && !gate) continue;   // 城垛
          put(x, y, z, m.citywall);
        }
      }
    }
    for (const [sx, sz] of QUAD) {
      for (let y = 1; y <= 7; y++) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
        if (y < 7 && a === 0 && b === 0) continue;
        put(sx * r + a, y, sz * r + b, m.citywall);
      }
      put(sx * r, 8, sz * r, B.LANTERN);
    }
  }
  return L;
}

function building(put, type, cx, cz, face, m, plantId, rv) {
  const H = 3;                       // 牆高（不含地板）
  const w = 3;                       // 半寬：房子 7×7
  if (type === 'farm' || type === 'pen') {
    // 農田／畜欄：柵欄圍起來，農田裡種作物
    for (let a = -w; a <= w; a++) for (const [x, z] of [[a, -w], [a, w], [-w, a], [w, a]]) {
      if (x === face[0] * w && z === face[1] * w) continue;      // 柵欄門口朝路
      put(cx + x, 1, cz + z, B.FENCE);
    }
    if (type === 'farm') {
      const crop = plantId(m.crop);
      for (let x = -w + 1; x < w; x++) for (let z = -w + 1; z < w; z++) {
        if ((x + z) % 2 === 0 && crop) put(cx + x, 1, cz + z, crop);
      }
    }
    return;
  }
  if (type === 'well') {
    for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) {
      const edge = Math.abs(x) === 2 || Math.abs(z) === 2;
      put(cx + x, 0, cz + z, edge ? m.plaza : B.WATER);
      put(cx + x, -1, cz + z, edge ? m.plaza : B.WATER);
      put(cx + x, -2, cz + z, m.plaza);
      if (edge) put(cx + x, 1, cz + z, Math.abs(x) === 2 && Math.abs(z) === 2 ? m.post : B.AIR);
    }
    for (const [x, z] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) { put(cx + x, 2, cz + z, B.FENCE); put(cx + x, 3, cz + z, m.roof); }
    for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) put(cx + x, 4, cz + z, m.roof);
    return;
  }
  // 房子：地板、四角柱、牆、窗、門、屋頂
  for (let x = -w; x <= w; x++) for (let z = -w; z <= w; z++) {
    put(cx + x, 0, cz + z, B.PLANKS);
    const edgeX = Math.abs(x) === w, edgeZ = Math.abs(z) === w;
    for (let y = 1; y <= H; y++) {
      let id = B.AIR;
      if (edgeX && edgeZ) id = m.post;
      else if (edgeX || edgeZ) id = (y === 2 && (Math.abs(x) === 1 || Math.abs(z) === 1)) ? B.WINDOW : m.wall;
      put(cx + x, y, cz + z, id);
    }
  }
  // 門（兩格高），門前的小路
  const [fx, fz] = face;
  const dx = fx * w, dz = fz * w;
  if (fz !== 0) { put(cx, 1, cz + dz, B.DOOR_X); put(cx, 2, cz + dz, B.DOOR_X_TOP); }
  else { put(cx + dx, 1, cz, B.DOOR_Z); put(cx + dx, 2, cz, B.DOOR_Z_TOP); }
  for (let k = w + 1; k <= w + 4; k++) put(cx + fx * k, 0, cz + fz * k, m.road);
  // 屋頂：一層一層往內縮
  for (let s = 0; s <= w + 1; s++) {
    const e = w + 1 - s;
    for (let x = -e; x <= e; x++) for (let z = -e; z <= e; z++) {
      if (s < w + 1 && Math.abs(x) < e && Math.abs(z) < e) continue;   // 中間挖空，只留外圈
      put(cx + x, H + 1 + s, cz + z, m.roof);
    }
  }
  // 屋內擺設（依用途）
  const back = [-fx, -fz];                                      // 屋子裡面靠後牆的方向
  const at = (along, depth) => [cx + back[0] * depth + (fz !== 0 ? along : 0), cz + back[1] * depth + (fx !== 0 ? along : 0)];
  const place = (along, depth, id) => { const [x, z] = at(along, depth); put(x, 1, z, id); };
  place(-2, -2, B.LANTERN);
  switch (type) {
    case 'shop': place(0, 2, B.SHOP); place(2, 2, B.CHEST); place(-2, 2, B.CHEST); break;
    case 'smith': place(0, 2, B.FORGE); place(2, 2, B.FURNACE); place(-2, 2, B.TABLE); break;
    case 'kitchen': place(0, 2, B.FURNACE); place(1, 0, B.DINING); place(2, 0, B.STOOL); place(-2, 2, B.CHEST); break;
    case 'library': for (const a of [-2, -1, 0, 1, 2]) place(a, 2, B.BOOKSHELF); place(0, 0, B.DINING); place(1, 0, B.STOOL); break;
    case 'hall': place(0, 2, B.DINING); place(-1, 2, B.STOOL); place(1, 2, B.STOOL); for (let d = -1; d <= 2; d++) place(0, d, B.CARPET); place(2, 2, B.BOOKSHELF); place(-2, 2, B.BOOKSHELF); break;
    case 'hatchery': place(0, 2, B.CHEST); place(2, 2, B.FLOWER_POT); place(-2, 2, B.BED); break;
    case 'inn': place(-2, 2, B.BED); place(0, 2, B.BED); place(2, 2, B.BED); place(1, 0, B.DINING); break;
    default: place(-2, 2, B.BED); place(rv < 0.5 ? 2 : 1, 2, B.CHEST); place(1, 0, B.DINING); place(2, 0, B.STOOL); place(2, 1, B.FLOWER_POT);
  }
}

// 地塊位置（給 NPC 用）：回傳每棟建築的 { type, x, z, door:[x,z] }（相對村鎮中心）
export function townLayout(t) {
  const lots = LOTS[t.kind], out = [];
  let n = 0;
  for (const [sx, sz] of QUAD) {
    for (const [ax, az] of lots) {
      const type = t.lots[n++] || 'house';
      const cx = ax * sx, cz = az * sz;
      const face = az <= ax ? [0, -sz] : [-sx, 0];
      out.push({ type, x: cx, z: cz, door: [cx + face[0] * 5, cz + face[1] * 5] });
    }
  }
  return out;
}
