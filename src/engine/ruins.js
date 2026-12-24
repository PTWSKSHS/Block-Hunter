// 遺跡：位置在主執行緒規劃（避開村鎮、巢穴、出生地與玩家蓋過東西的地方），存進存檔；
// 地形 Worker 用 stampRuins 把遺跡「蓋」進地形（純計算，不能 import three）
// 每座遺跡：外圍破牆與石柱、前廳，後面是有屋頂的內室，入口被「機關門」擋住，內室裡有「遺跡寶箱」
import { B, CHUNK_W, CHUNK_H, SEA_LEVEL } from './blocks.js';
import { hash2 } from './noise.js';
import { buildWonder } from './wonders.js';

const REGION = 180;      // 每 180×180 格的區域最多一座遺跡
const SPAN = 7;          // 規劃範圍：出生地周圍 ±7 個區域
const R = 7;             // 遺跡半寬（15×15）
// 遺跡名稱四個字：前兩字依地形
const NAMES = [
  ['青苔', '古木', '風語', '綠蔭', '晨光', '石環', '花影', '翠谷', '麥浪', '銀鈴', '遠丘', '清溪'],      // 草原
  ['霜語', '冰鏡', '雪松', '寒星', '銀峰', '白狼', '凍泉', '雪鈴', '冰河', '極光', '冬眠', '霧凇'],      // 雪原
  ['炎心', '赤砂', '灰燼', '火紋', '黑曜', '焰石', '紅岩', '燼光', '熔心', '焦土', '硫煙', '火山'],      // 熔岩
  [],                                                                  // 洞窟（地面上沒有）
  ['蒼林', '松影', '菇環', '深根', '葉隱', '鹿鳴', '苔階', '樹心', '松果', '藤蔓', '獸徑', '靜林'],      // 森林
  ['沙海', '落日', '駝鈴', '金塔', '風蝕', '流砂', '旱星', '蜃樓', '烈陽', '沙丘', '石窟', '綠洲'],      // 沙漠
  ['潮聲', '珊瑚', '貝光', '浪花', '燈塔', '鯨歌', '帆影', '海霧', '礁石', '海星', '潮汐', '白沙'],      // 海岸
  ['蓮影', '蛙鳴', '泥塘', '螢火', '蘆葦', '水鏡', '霧澤', '紅樹', '浮萍', '香蒲', '蜻蜓', '泥岸'],      // 沼澤
];

// 機關門與寶箱的相對位置（dy 相對遺跡地面）
export const RUIN_GATE_CELLS = [];
for (let x = -1; x <= 1; x++) for (let y = 1; y <= 3; y++) RUIN_GATE_CELLS.push([x, y, -1]);
export const RUIN_CHEST_CELL = [0, 1, -4];

function touchesDiffs(diffs, cx, cz, r) {
  for (let x = Math.floor((cx - r) / CHUNK_W); x <= Math.floor((cx + r) / CHUNK_W); x++) {
    for (let z = Math.floor((cz - r) / CHUNK_W); z <= Math.floor((cz + r) / CHUNK_W); z++) {
      const d = diffs[x + ',' + z];
      if (d && Object.keys(d).length) return true;
    }
  }
  return false;
}

// avoid：[{x, z, r}]（村鎮、巢穴）
// 放大的世界：每 320 格的區域最多一座，範圍到出生地周圍約 3400 格；kept 是已經去過、要留在原地的遺跡
const REGION3 = 320, SPAN3 = 10;
export function planRuins3(gen, seed, diffs, avoid, spawn, kept = []) {
  const out = [...kept], names = new Set(kept.map((r) => r.name)), used = {};
  const ox = Math.floor(spawn.x / REGION3), oz = Math.floor(spawn.z / REGION3), regions = [];
  for (let rz = oz - SPAN3; rz <= oz + SPAN3; rz++) for (let rx = ox - SPAN3; rx <= ox + SPAN3; rx++) regions.push([rx, rz]);
  regions.sort((a, b) => Math.hypot(a[0] - ox, a[1] - oz) - Math.hypot(b[0] - ox, b[1] - oz));
  for (const [rx, rz] of regions) {
    if (hash2(seed + 881, rx, rz) > 0.32) continue;
    for (let k = 0; k < 6; k++) {
      const x = rx * REGION3 + 40 + Math.floor(hash2(seed + 882 + k * 10, rx, rz) * (REGION3 - 80)), z = rz * REGION3 + 40 + Math.floor(hash2(seed + 883 + k * 10, rx, rz) * (REGION3 - 80));
      if (Math.hypot(x - spawn.x, z - spawn.z) < 90) continue;
      const { biome, h } = gen.sample(x, z);
      if (h <= SEA_LEVEL + 1 || h > CHUNK_H - 14 || (biome === 2 && h <= 26)) continue;
      let lo = h, hi = h;
      for (const [dx, dz] of [[-R, -R], [R, -R], [-R, R], [R, R], [0, R], [0, -R]]) { const hh = gen.heightAt(x + dx, z + dz); lo = Math.min(lo, hh); hi = Math.max(hi, hh); }
      if (hi - lo > 7 || lo <= SEA_LEVEL) continue;
      if (avoid.some((a) => Math.hypot(a.x - x, a.z - z) < a.r + R + 8) || kept.some((r) => Math.hypot(r.x - x, r.z - z) < 160)) continue;
      if (touchesDiffs(diffs, x, z, R + 6)) continue;
      const pool = NAMES[biome] || NAMES[0];
      let i = used[biome] || 0;
      while (i < pool.length && names.has(pool[i] + '遺跡')) i++;
      if (i >= pool.length) break;
      used[biome] = i + 1; names.add(pool[i] + '遺跡');
      out.push({ id: `r3_${rx}_${rz}`, name: pool[i] + '遺跡', x, z, y: h, biome });
      break;
    }
  }
  return out;
}

export function planRuins(gen, seed, diffs = {}, avoid = [], spawn = { x: 8, z: 8 }) {
  const out = [];
  const used = [0, 0, 0];
  const ox = Math.floor(spawn.x / REGION), oz = Math.floor(spawn.z / REGION);
  // 由近到遠：離出生地近的區域先排，名字和數量先給近的遺跡
  const regions = [];
  for (let rz = oz - SPAN; rz <= oz + SPAN; rz++) for (let rx = ox - SPAN; rx <= ox + SPAN; rx++) regions.push([rx, rz]);
  regions.sort((a, b) => Math.hypot(a[0] - ox, a[1] - oz) - Math.hypot(b[0] - ox, b[1] - oz));
  for (const [rx, rz] of regions) {
    {
      if (hash2(seed + 881, rx, rz) > 0.35) continue;
      const x = rx * REGION + 30 + Math.floor(hash2(seed + 882, rx, rz) * (REGION - 60));
      const z = rz * REGION + 30 + Math.floor(hash2(seed + 883, rx, rz) * (REGION - 60));
      if (Math.hypot(x - spawn.x, z - spawn.z) < 90) continue;
      const biome = gen.biomeAt(x, z);
      const h = gen.heightAt(x, z);
      if (h <= SEA_LEVEL + 1 || h > CHUNK_H - 14) continue;
      if (biome === 2 && h <= 26) continue;          // 熔岩湖
      // 地面不能太陡
      let lo = h, hi = h;
      for (const [dx, dz] of [[-R, -R], [R, -R], [-R, R], [R, R], [0, R], [0, -R]]) {
        const hh = gen.heightAt(x + dx, z + dz); lo = Math.min(lo, hh); hi = Math.max(hi, hh);
      }
      if (hi - lo > 7 || lo <= SEA_LEVEL) continue;
      if (avoid.some((a) => Math.hypot(a.x - x, a.z - z) < a.r + R + 8)) continue;
      if (touchesDiffs(diffs, x, z, R + 6)) continue;
      const pool = NAMES[biome] || NAMES[0];
      if (used[biome] >= 8) continue;          // 每種地形最多 8 座，名字不重複
      const name = pool[used[biome]] + '遺跡';
      used[biome]++;
      out.push({ id: `ruin_${rx}_${rz}`, name, x, z, y: h, biome });
    }
  }
  return out;
}

const cache = new Map();
export function stampRuins(ruins, data, x0, z0, heightAt) {
  for (const r of ruins) {
    const R = r.R || 7;                 // 晶核神殿比較大
    const RR = R + 4;
    if (x0 + CHUNK_W <= r.x - RR || x0 > r.x + RR || z0 + CHUNK_W <= r.z - RR || z0 > r.z + RR) continue;
    const set = (wx, y, wz, id) => {
      const lx = wx - x0, lz = wz - z0;
      if (lx < 0 || lz < 0 || lx >= CHUNK_W || lz >= CHUNK_W || y < 1 || y >= CHUNK_H) return;
      data[(y * CHUNK_W + lz) * CHUNK_W + lx] = id;
    };
    const top = r.biome === 1 ? B.SNOW : r.biome === 2 ? B.ASH : r.biome === 5 || r.biome === 6 ? B.SAND : B.GRASS;
    const fill = r.biome === 2 ? B.BASALT : r.biome === 5 ? B.SANDSTONE : r.biome === 6 ? B.SAND : B.DIRT;
    // 整地：遺跡範圍平的，外圍 4 格接回原地形
    for (let lz = 0; lz < CHUNK_W; lz++) for (let lx = 0; lx < CHUNK_W; lx++) {
      const wx = x0 + lx, wz = z0 + lz;
      const d = Math.max(Math.abs(wx - r.x), Math.abs(wz - r.z));
      if (d > RR) continue;
      const h = heightAt(wx, wz);
      const k = d <= R + 1 ? 0 : (d - R - 1) / 3;
      const target = Math.round(r.y + (h - r.y) * Math.min(1, k * k));
      for (let y = Math.min(h, target) - 2; y <= Math.max(h, target) + 10; y++) {
        if (y < 1 || y >= CHUNK_H) continue;
        if (y < target) set(wx, y, wz, y < target - 2 ? B.STONE : fill);
        else if (y === target) set(wx, y, wz, top);
        else set(wx, y, wz, y <= SEA_LEVEL && h < SEA_LEVEL && r.biome !== 2 ? B.WATER : B.AIR);
      }
    }
    let list = cache.get(r.id);
    if (!list) { list = r.temple ? buildTemple(r) : r.wonder ? buildWonder(r) : buildRuin(r); cache.set(r.id, list); }
    for (let i = 0; i < list.length; i += 4) set(r.x + list[i], r.y + list[i + 1], r.z + list[i + 2], list[i + 3]);
  }
}

function buildRuin(r) {
  const L = [];
  const put = (x, y, z, id) => L.push(x, y, z, id);
  const rnd = (a, b, c) => hash2(r.x * 7 + a, r.z * 13 + b, c);
  const wallBlock = (x, y, z) => (rnd(x, y * 31 + z, 5) < 0.25 ? B.MOSSY : B.RUIN);
  // 地板（兩層、打不壞）
  for (let x = -R; x <= R; x++) for (let z = -R; z <= R; z++) { put(x, 0, z, B.RUIN); put(x, -1, z, B.RUIN); }
  // 內室：z = -6 ～ -1，完整的牆與屋頂（只能從機關門進去）
  for (let x = -R + 1; x <= R - 1; x++) for (let z = -R + 1; z <= -1; z++) {
    const edge = x === -R + 1 || x === R - 1 || z === -R + 1 || z === -1;
    for (let y = 1; y <= 4; y++) put(x, y, z, edge ? (y === 2 && z === -R + 1 && Math.abs(x) === 3 ? B.RUIN_GLYPH : B.RUIN) : B.AIR);
    put(x, 5, z, B.RUIN);
  }
  // 內室地板下方再加一層，避免從下面挖進去
  for (let x = -R + 1; x <= R - 1; x++) for (let z = -R + 1; z <= -1; z++) put(x, -2, z, B.RUIN);
  // 機關門
  for (const [x, y, z] of RUIN_GATE_CELLS) put(x, y, z, B.RUIN_GATE);
  // 門兩旁的刻石
  put(-2, 3, -1, B.RUIN_GLYPH); put(2, 3, -1, B.RUIN_GLYPH);
  // 寶箱與內室裝飾
  put(...RUIN_CHEST_CELL, B.RUIN_CHEST);
  put(-4, 1, -4, B.RUIN_GLYPH); put(4, 1, -4, B.RUIN_GLYPH);
  // 外圍破牆：高 1～3 格不等，前面（+z）留入口
  for (let a = -R; a <= R; a++) {
    for (const [x, z] of [[a, R], [-R, a], [R, a]]) {
      if (z === R && Math.abs(x) <= 1) continue;
      const hgt = 1 + Math.floor(rnd(x, z, 1) * 3);
      for (let y = 1; y <= hgt; y++) put(x, y, z, wallBlock(x, y, z));
    }
  }
  // 前廳四根石柱，頂端刻石會發光
  for (const [x, z] of [[-4, 2], [4, 2], [-4, 5], [4, 5]]) {
    const hgt = 3 + Math.floor(rnd(x, z, 2) * 2);
    for (let y = 1; y <= hgt; y++) put(x, y, z, B.RUIN);
    put(x, hgt + 1, z, B.RUIN_GLYPH);
  }
  // 地上散落的碎石
  for (let i = 0; i < 6; i++) {
    const x = Math.floor(rnd(i, 3, 3) * 11) - 5, z = Math.floor(rnd(i, 4, 3) * 5) + 1;
    if (Math.abs(x) <= 1) continue;
    put(x, 1, z, B.MOSSY);
  }
  return L;
}

// ---------- 晶核神殿（終章）：大競技場、四角水晶柱、中央祭壇，入口是要五塊晶核才能開的大門 ----------
export const TEMPLE_R = 15;
export const TEMPLE_GATE_CELLS = [];
for (let x = -2; x <= 2; x++) for (let y = 1; y <= 4; y++) TEMPLE_GATE_CELLS.push([x, y, TEMPLE_R]);

// 離出生地 140～320 格的草原平地
export function planTemple(gen, seed, diffs = {}, avoid = [], spawn = { x: 8, z: 8 }, [dmin, dmax] = [140, 320]) {
  for (let i = 0; i < 600; i++) {
    const a = hash2(seed + 991, i, 1) * Math.PI * 2, d = dmin + hash2(seed + 992, i, 2) * (dmax - dmin);
    const x = Math.round(spawn.x + Math.cos(a) * d), z = Math.round(spawn.z + Math.sin(a) * d);
    if (gen.biomeAt(x, z) !== 0) continue;
    const h = gen.heightAt(x, z);
    if (h <= SEA_LEVEL + 1 || h > CHUNK_H - 20) continue;
    let lo = h, hi = h;
    for (const [dx, dz] of [[-15, -15], [15, -15], [-15, 15], [15, 15], [0, 15], [0, -15], [15, 0], [-15, 0]]) {
      const hh = gen.heightAt(x + dx, z + dz); lo = Math.min(lo, hh); hi = Math.max(hi, hh);
    }
    if (hi - lo > (i < 400 ? 6 : 10) || lo <= SEA_LEVEL) continue;
    if (avoid.some((v) => Math.hypot(v.x - x, v.z - z) < v.r + TEMPLE_R + 10)) continue;
    if (touchesDiffs(diffs, x, z, TEMPLE_R + 6)) continue;
    return { id: 'temple', name: '晶核神殿', x, z, y: h, biome: 0, temple: true, R: TEMPLE_R };
  }
  return null;
}

function buildTemple(r) {
  const L = [];
  const put = (x, y, z, id) => L.push(x, y, z, id);
  const T = TEMPLE_R;
  // 地板（三層打不壞），中間一圈刻石花紋
  for (let x = -T; x <= T; x++) for (let z = -T; z <= T; z++) {
    const ring = Math.max(Math.abs(x), Math.abs(z));
    put(x, 0, z, ring === 6 || ring === 11 ? B.RUIN_GLYPH : B.RUIN);
    put(x, -1, z, B.RUIN); put(x, -2, z, B.RUIN);
    for (let y = 1; y <= 12; y++) put(x, y, z, B.AIR);
  }
  // 外牆高 8，屋頂鏤空（看得到天空，頭目打得開）
  for (let a = -T; a <= T; a++) for (const [x, z] of [[a, -T], [a, T], [-T, a], [T, a]]) {
    for (let y = 1; y <= 8; y++) put(x, y, z, y === 4 && Math.abs(a) % 4 === 0 ? B.RUIN_GLYPH : B.RUIN);
    if (Math.abs(a) % 2 === 0) put(x, 9, z, B.RUIN);
  }
  // 入口大門（南面 +z）
  for (const [x, y, z] of TEMPLE_GATE_CELLS) put(x, y, z, B.RUIN_GATE);
  put(-3, 5, T, B.RUIN_GLYPH); put(3, 5, T, B.RUIN_GLYPH); put(0, 6, T, B.RUIN_GLYPH);
  // 四角水晶柱
  for (const [x, z] of [[-10, -10], [10, -10], [-10, 10], [10, 10]]) {
    for (let y = 1; y <= 7; y++) put(x, y, z, y % 3 === 0 ? B.RUIN_GLYPH : B.RUIN);
    put(x, 8, z, B.ICE);
  }
  // 中央祭壇
  for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) put(x, 1, z, B.RUIN);
  put(0, 2, 0, B.RUIN_GLYPH);
  return L;
}
