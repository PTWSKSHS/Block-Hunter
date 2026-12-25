// 放大的世界：一次排好所有地點（村鎮、頭目巢穴、晶核神殿、世界奇景、遺跡）的位置。
// 排法：每個地點先挑出一批合適的位置，再選離其他地點最遠的那一個，所以會分散開來。
// 只用種子與地形計算，同樣的世界在每台裝置算出來都一樣。
import { SEA_LEVEL, CHUNK_H } from './blocks.js';
import { hash2 } from './noise.js';
import { townDef, townFromDef, siteHeight, touchesDiffs } from './towns.js';
import { planRuins3, planTemple, TEMPLE_R } from './ruins.js';
import { WONDERS, WONDER_R, wonderFromId } from './wonders.js';
import { CAVES, caveSite, caveFromId, hallOf } from './caves.js';
import { BIOME_ID } from './worldgen.js';

// 村鎮離青苔村多遠（格），由近到遠排
const TOWN_FAR = [
  ['spawn', 36, 110], ['windmill', 500, 950], ['maple', 650, 1300], ['harbor', 800, 1700], ['snowpine', 900, 1700],
  ['riverbay', 1000, 1700], ['oasis', 1200, 2100], ['lotus', 1500, 2500], ['redrock', 1700, 2800],
];
// 有名字的魔物：越強的住得越遠。at：住的地形（sea＝大海、lake＝大湖，會游泳）
const NEST_FAR = {
  mossbeast: { at: 'grass', far: [130, 230] },
  galerex: { at: 'grass', far: [350, 700] },
  shadowwyvern: { at: 'grass', far: [500, 1000] },
  frostbear: { at: 'snow', far: [500, 1200] },
  oakwarden: { at: 'forest', far: [600, 1300] },
  magmaturtle: { at: 'lava', far: [700, 1500] },
  tidalserpent: { at: 'sea', far: [700, 1600] },
  frostfang: { at: 'snow', far: [900, 1700] },
  thunderbeast: { at: 'grass', far: [1200, 2000] },
  jadewyvern: { at: 'forest', far: [1500, 2500] },
  glacierdragon: { at: 'snow', far: [1800, 2900] },
  moltendragon: { at: 'lava', far: [1800, 2900] },
  obsidiangolem: { at: 'lava', far: [2300, 3400] },
};
export const isWaterNest = (key, def) => { const at = (NEST_FAR[key] && NEST_FAR[key].at) || (def && def.water); return at === 'sea' || at === 'lake'; };

const salt = (s) => [...s].reduce((a, c) => (a * 31 + c.codePointAt(0)) % 100000, 7);

// 在一圈範圍裡找 want 個合適的位置，選離 others 最遠的；找不到就把範圍放大
function spread(seed, id, sp, [dmin, dmax], others, test, want = 24, grows = 4) {
  const s = salt(id);
  for (let grow = 0; grow < grows; grow++) {
    const lo = grow ? dmin * 0.8 : dmin, hi = dmax * (1 + grow * 0.45);
    let best = null, bs = -1, n = 0;
    for (let i = 0; i < 1400 && n < want; i++) {
      const k = i + grow * 1400, a = hash2(seed + s, k, 7) * Math.PI * 2;
      const r = Math.sqrt(lo * lo + hash2(seed + s, k, 13) * (hi * hi - lo * lo));
      const x = Math.round(sp.x + Math.cos(a) * r), z = Math.round(sp.z + Math.sin(a) * r);
      const ok = test(x, z);
      if (!ok) continue;
      let m = 1200;                                   // 夠遠就好，不用一直往最外面擠
      for (const o of others) { const d = Math.hypot(o.x - x, o.z - z) - (o.r || 0); if (d < m) m = d; }
      if (m < 60) continue;
      n++;
      if (m > bs) { bs = m; best = { x, z, ...ok }; }
    }
    if (best) return best;
  }
  return null;
}

// 村鎮能不能蓋在這裡：回傳廣場高度。沼澤與海岸會墊高
function townY(gen, x, z, r, b) {
  if (b !== 6 && b !== 7) return siteHeight(gen, x, z, r, b, b === 1);
  if (gen.biomeAt(x, z) !== b) return null;
  let n = 0, wrong = 0, land = 0;
  const st = Math.ceil(r / 4);
  for (let dz = -r; dz <= r; dz += st) for (let dx = -r; dx <= r; dx += st) {
    const s = gen.sample(x + dx, z + dz);
    n++;
    if (s.biome !== b) { if (++wrong > 14) return null; }
    if (s.h >= SEA_LEVEL) land++;
    if (s.h < 16 || s.h > 33) return null;
  }
  if (b === 6 && (land < n * 0.45 || land > n * 0.92)) return null;      // 港口要靠水
  return SEA_LEVEL + 2;
}

function flat(gen, x, z, R, b, tol) {
  const c = gen.sample(x, z);
  if (c.biome !== b || c.h > CHUNK_H - 27) return null;
  let lo = c.h, hi = c.h;
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2, s = gen.sample(Math.round(x + Math.cos(a) * R), Math.round(z + Math.sin(a) * R));
    if (s.biome !== b) return null;
    lo = Math.min(lo, s.h); hi = Math.max(hi, s.h);
  }
  return hi - lo > tol ? null : { lo, hi, h: c.h };
}

// 巢穴：陸地要平坦、不能在水裡；水裡的要夠深，而且旁邊有岸可以站
function nestTest(gen, at) {
  if (at === 'sea' || at === 'lake') {
    return (x, z) => {
      const c = gen.sample(x, z);
      if (c.h > 14 || (at === 'sea') !== (c.biome === BIOME_ID.coast)) return null;
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; if (gen.heightAt(Math.round(x + Math.cos(a) * 11), Math.round(z + Math.sin(a) * 11)) > SEA_LEVEL - 5) return null; }
      if (at === 'sea') {      // 要靠近大陸，不要在很遠的外海
        let land = 0;
        for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; if (gen.biomeAt(Math.round(x + Math.cos(a) * 110), Math.round(z + Math.sin(a) * 110)) !== BIOME_ID.coast) land++; }
        if (land < 3) return null;
      }
      return findShore(gen, x, z) ? {} : null;
    };
  }
  if (at === 'swamp' || at === 'coast') {      // 沼澤與沙灘地勢低：可以有淺淺的水窪，但大部分要是陸地，也不能有深水
    const b = BIOME_ID[at];
    return (x, z) => {
      const c = gen.sample(x, z);
      if (c.biome !== b || c.h < SEA_LEVEL) return null;
      let land = 0, same = 0;
      for (const r of [5, 10]) for (let i = 0; i < 8; i++) {
        const a = i / 8 * Math.PI * 2, s = gen.sample(Math.round(x + Math.cos(a) * r), Math.round(z + Math.sin(a) * r));
        if (s.h < SEA_LEVEL - 3 || Math.abs(s.h - c.h) > 7) return null;
        if (s.h >= SEA_LEVEL) land++;
        if (s.biome === b) same++;
      }
      return land >= 11 && same >= 12 ? {} : null;
    };
  }
  const b = BIOME_ID[at] ?? 0;
  return (x, z) => { const f = flat(gen, x, z, 13, b, 12); return f && f.lo > SEA_LEVEL + 1 && (b !== 2 || f.lo > 25) ? {} : null; };
}
// 水裡巢穴旁最近的岸邊（蛋堆放這裡，也是孩子站著打的地方）
export function findShore(gen, x, z) {
  for (let r = 14; r <= 52; r += 3) for (let i = 0; i < 24; i++) {
    const a = i / 24 * Math.PI * 2, sx = Math.round(x + Math.cos(a) * r), sz = Math.round(z + Math.sin(a) * r);
    if (gen.heightAt(sx, sz) >= SEA_LEVEL + 1 && gen.heightAt(Math.round(x + Math.cos(a) * (r + 3)), Math.round(z + Math.sin(a) * (r + 3))) >= SEA_LEVEL) return { x: sx + 0.5, z: sz + 0.5 };
  }
  return null;
}

// large：魔物資料（monsterDefs.large）。之後新加的魔物也會照順序補上，不會動到已經排好的
export function placeNests(gen, seed, large, sp, others, have = []) {
  const out = have.filter((n) => large[n.key]);
  for (const [key, def] of Object.entries(large)) {
    if (def.special || out.some((n) => n.key === key)) continue;
    const c = NEST_FAR[key] || { at: def.water || def.biomeKey || 'grass', far: def.nestDistance || [900, 2600] };
    // 先跟別的巢穴隔開，也不要貼著村鎮
    const near = [...out.map((n) => ({ x: n.x, z: n.z })), ...others.map((o) => ({ x: o.x, z: o.z, r: o.r }))];
    const p = spread(seed, 'nest_' + key, sp, c.far, near, nestTest(gen, c.at), key === 'mossbeast' ? 6 : 24);
    if (p) out.push({ key, x: p.x + 0.5, z: p.z + 0.5 });
  }
  return out;
}

// keep：舊存檔要留在原地的 { towns, ruins, temple }；busy：不能蓋東西的地方（寶藏等）
export function makeLayout(gen, seed, { diffs = {}, spawn = { x: 8, z: 8 }, large = {}, keep = {}, busy = [] } = {}) {
  const towns = [...(keep.towns || [])];
  const spots = () => [...towns.map((t) => ({ x: t.x, z: t.z, r: t.r })), ...busy];
  for (const [id, lo, hi] of TOWN_FAR) {
    if (towns.some((t) => t.id === id)) continue;
    const d = townDef(id), r = d.kind === 'city' ? 28 : 20;
    const home = towns.find((t) => t.id === 'spawn') || spawn;
    const p = spread(seed, 'town_' + id, id === 'spawn' ? spawn : home, [lo, hi], id === 'spawn' ? busy : spots(), (x, z) => {
      const y = townY(gen, x, z, r, d.biome);
      return y === null || touchesDiffs(diffs, x, z, r + 6) ? null : { y };
    }, id === 'spawn' ? 4 : 14);
    if (p) towns.push(townFromDef(id, p.x, p.z, p.y));
  }
  const home = towns.find((t) => t.id === 'spawn') || spawn;
  const temples = keep.temple ? [{ x: keep.temple.x, z: keep.temple.z, r: TEMPLE_R }] : [];
  const nests = placeNests(gen, seed, large, home, [...spots(), ...temples]);
  const nr = nests.map((n) => ({ x: n.x, z: n.z, r: 45 }));
  const temple = keep.temple || planTemple(gen, seed, diffs, [...nr, ...spots().map((s) => ({ ...s, r: (s.r || 0) + 20 }))], home, [600, 1100]);
  const big = () => [...spots(), ...nr, ...(temple ? [{ x: temple.x, z: temple.z, r: TEMPLE_R + 10 }] : [])];
  const wonders = [];
  for (const w of WONDERS) {
    const p = spread(seed, w.id, home, w.far, [...big(), ...wonders], (x, z) => {
      const f = flat(gen, x, z, WONDER_R, w.biome, w.biome === 6 ? 7 : 9);
      if (!f || touchesDiffs(diffs, x, z, WONDER_R + 6)) return null;
      if (w.biome === 7) return { y: SEA_LEVEL + 1 };
      return f.lo > (w.biome === 2 ? 25 : SEA_LEVEL - (w.biome === 6 ? 1 : 0)) ? { y: Math.max(f.h, SEA_LEVEL + 1) } : null;
    }, 14);
    if (p) wonders.push(wonderFromId(w.id, p.x, p.z, p.y));
  }
  // 大洞窟：洞口與地底大廳都要避開其他地點
  const caves = [];
  for (const c of CAVES) {
    const ring = [...big(), ...wonders.map((w) => ({ x: w.x, z: w.z, r: WONDER_R })), ...caves.map((k) => ({ x: k.x, z: k.z, r: 60 }))];
    const host = c.near && nests.find((n) => n.key === c.near);
    const test = (x, z) => {
      for (let i = 0; i < 4; i++) {
        const dir = (i + Math.floor(hash2(seed + 61, x, z) * 4)) % 4, s = caveSite(gen, x, z, dir, c.biome);
        if (!s) continue;
        const h = hallOf({ x, z, dir });
        if (touchesDiffs(diffs, h.x, h.z, 28) || touchesDiffs(diffs, x, z, 30) || ring.some((o) => Math.hypot(o.x - h.x, o.z - h.z) < (o.r || 0) + 30)) continue;
        return s;
      }
      return null;
    };
    const p = (host && spread(seed, c.id, host, [75, 220], ring, test, 8, 1)) || spread(seed, c.id, home, c.far, ring, test, 12);
    if (p) caves.push(caveFromId(c.id, p.x, p.z, p.y, p.dir));
  }
  const ruins = planRuins3(gen, seed, diffs, [...big().map((s) => ({ ...s, r: (s.r || 0) + 12 })), ...wonders.map((w) => ({ x: w.x, z: w.z, r: WONDER_R + 10 })), ...caves.flatMap((c) => [{ x: c.x, z: c.z, r: 40 }, { ...hallOf(c), r: 34 }])], home, keep.ruins || []);
  return { towns, ruins, temple, nests, wonders, caves };
}

// 試煉之塔：青苔村外不遠的平地。只看種子和已經排好的地點，每台裝置算出來都一樣
export function placeTower(gen, seed, layout, home, spawn, diffs = null) {
  const o = [{ x: spawn.x, z: spawn.z, r: -32 }, ...(layout.towns || []).map((t) => ({ x: t.x, z: t.z, r: (t.r || 20) - 25 })), ...(layout.ruins || []).map((r) => ({ x: r.x, z: r.z, r: -30 })), ...(layout.nests || []).map((n) => ({ x: n.x, z: n.z, r: 10 })),
    ...(layout.temple ? [{ x: layout.temple.x, z: layout.temple.z, r: 0 }] : []), ...(layout.wonders || []).map((w) => ({ x: w.x, z: w.z, r: 0 })), ...(layout.caves || []).map((c) => ({ x: c.x, z: c.z, r: 0 }))];
  const p = spread(seed, 'tower', home, [58, 125], o, (x, z) => {
    const f = flat(gen, x, z, 11, 0, 10);
    if (!f || f.lo <= SEA_LEVEL || f.h > CHUNK_H - 28 || (diffs && touchesDiffs(diffs, x, z, 15))) return null;
    return { y: f.h };
  }, 12, 5);
  return p ? towerFrom(p) : null;
}
export const towerFrom = ({ x, z, y }) => ({ id: 'tower', name: '試煉之塔', x, z, y, biome: 0, wonder: true, R: 9 });

// ---------- 存檔用的精簡格式 ----------
export const packLayout = (p) => ({
  t: p.towns.map((t) => [t.id, t.x, t.z, t.y]),
  r: p.ruins.map((r) => [r.id, r.name, r.x, r.z, r.y, r.biome]),
  p: p.temple ? [p.temple.x, p.temple.z, p.temple.y] : null,
  n: (p.nests || []).map((n) => [n.key, n.x, n.z]),
  w: (p.wonders || []).map((w) => [w.id, w.x, w.z, w.y]),
  c: (p.caves || []).map((c) => [c.id, c.x, c.z, c.y, c.dir]),
});
export const unpackLayout = (j) => ({
  towns: (j.t || []).map(([id, x, z, y]) => townFromDef(id, x, z, y)).filter(Boolean),
  ruins: (j.r || []).map(([id, name, x, z, y, biome]) => ({ id, name, x, z, y, biome })),
  temple: j.p ? { id: 'temple', name: '晶核神殿', x: j.p[0], z: j.p[1], y: j.p[2], biome: 0, temple: true, R: TEMPLE_R } : null,
  nests: j.n ? j.n.map(([key, x, z]) => ({ key, x, z })) : null,
  wonders: (j.w || []).map(([id, x, z, y]) => wonderFromId(id, x, z, y)).filter(Boolean),
  caves: (j.c || []).map(([id, x, z, y, dir]) => caveFromId(id, x, z, y, dir)).filter(Boolean),
});
