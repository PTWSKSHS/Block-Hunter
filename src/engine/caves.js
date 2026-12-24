// 地底大洞窟：地面上有石拱門，沿著斜坡走到地底的一個大空間（純計算，Worker 也會用，不能 import three）
import { B, CHUNK_W, CHUNK_H, SEA_LEVEL, SOLID, PLANT_DEFS } from './blocks.js';
import { hash2, hash3 } from './noise.js';

// 名稱四個字；ore：洞壁上多出來的礦；pool：中央的池子
export const CAVES = [
  { id: 'c_shroom', name: '螢菇洞窟', far: [250, 800], ore: [[B.COAL_ORE, 0.05], [B.IRON_ORE, 0.04]], pool: B.WATER, big: 'shroom', fact: '菇類不是植物，是真菌。它們沒有葉綠素，不能行光合作用，要靠分解枯木和落葉得到養分。' },
  { id: 'c_stone', name: '石林洞窟', far: [500, 1200], ore: [[B.IRON_ORE, 0.07], [B.COAL_ORE, 0.03]], pool: B.WATER, big: 'pillar', fact: '洞頂滴下來的水含有礦物質，慢慢累積成往下長的鐘乳石；地上往上長的叫石筍，連在一起就是石柱。' },
  { id: 'c_lake', name: '幽湖洞窟', far: [600, 1500], ore: [[B.IRON_ORE, 0.05], [B.GOLD_ORE, 0.02]], pool: B.WATER, wide: true, big: 'pillar', fact: '雨水滲進地底，會存在石頭的縫隙裡，這就是地下水。地下水聚在一起，可以形成地底湖。' },
  { id: 'c_echo', name: '回音洞窟', far: [900, 1800], ore: [[B.COAL_ORE, 0.05], [B.GOLD_ORE, 0.03]], pool: 0, big: 'pillar', fact: '聲音碰到牆壁會反射回來，這就是回聲。蝙蝠會發出超音波，利用回聲在黑暗中找路。' },
  { id: 'c_thunder', name: '雷鳴洞窟', far: [1200, 2200], near: 'thunderbeast', ore: [[B.THUNDER_ORE, 0.05], [B.IRON_ORE, 0.03]], pool: 0, big: 'crystal', fact: '閃電是雲裡的電放出來的光，雷聲是空氣被瞬間加熱、膨脹的聲音。光跑得比聲音快，所以先看到閃電。' },
  { id: 'c_gold', name: '黃金洞窟', far: [1200, 2200], ore: [[B.GOLD_ORE, 0.07], [B.PUZZLE_ORE, 0.008]], pool: 0, big: 'pillar', fact: '黃金不容易生鏽，也很容易打成薄片。台灣的金瓜石以前就是有名的金礦區。' },
  { id: 'c_ice', name: '冰霜洞窟', far: [1300, 2400], biome: 1, ore: [[B.ICE_ORE, 0.06], [B.IRON_ORE, 0.03]], pool: B.ICE, big: 'ice', fact: '水在攝氏零度會結成冰。洞穴裡的溫度整年都差不多，冰可以保存很久。' },
  { id: 'c_magma', name: '熔火洞窟', far: [1500, 2700], biome: 2, ore: [[B.FIRE_ORE, 0.06], [B.GOLD_ORE, 0.03]], pool: B.LAVA, big: 'pillar', fact: '地底很深的地方非常熱，石頭會熔化成岩漿。岩漿沿著裂縫冒出地面，就是火山爆發。' },
  { id: 'c_crystal', name: '水晶洞窟', far: [1600, 2800], ore: [[B.DIAMOND_ORE, 0.025], [B.PUZZLE_ORE, 0.012]], pool: B.WATER, big: 'crystal', fact: '水晶是石英長成的漂亮晶體。礦物慢慢結晶，時間越久、空間越大，晶體就長得越大。' },
  { id: 'c_star', name: '星光洞窟', far: [2200, 3300], ore: [[B.DIAMOND_ORE, 0.03], [B.THUNDER_ORE, 0.03]], pool: B.WATER, wide: true, big: 'crystal', fact: '有些生物會自己發光，像螢火蟲和一些菇類，這叫作生物發光，牠們發的光幾乎不會熱。' },
];
export const caveFromId = (id, x, z, y, dir) => { const d = CAVES.find((c) => c.id === id); return d ? { ...d, x, z, y, dir } : null; };

const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
export const HALL_AT = 62;               // 大空間中心離洞口多遠
const RX = 24, RY = 9, CY = 14, FLOOR = 8;     // 大空間的半徑、高度、中心、地面高度
const TUN_END = HALL_AT - 16;            // 斜坡到這裡進入大空間
export const hallOf = (c) => ({ x: c.x + DIRS[c.dir][0] * HALL_AT, z: c.z + DIRS[c.dir][1] * HALL_AT, y: FLOOR + 1 });

// 這個方向能不能挖：洞口在平地上，一路上頭頂都有夠厚的地面、不會挖到水底
export function caveSite(gen, x, z, dir, biome) {
  const e = gen.sample(x, z);
  if (e.h < 28 || e.h > 44 || (biome === undefined ? e.biome > 5 : e.biome !== biome)) return null;
  const [dx, dz] = DIRS[dir];
  for (const [a, b] of [[-5, 0], [3, 4], [3, -4], [-3, 4], [-3, -4]]) if (Math.abs(gen.heightAt(x + dx * a - dz * b, z + dz * a + dx * b) - e.h) > 3) return null;
  for (let s = 5; s <= HALL_AT + RX; s += 6) {
    const top = s < TUN_END ? tunnelY(e.h, s) + 7 : CY + RY + 3;
    for (const w of s < TUN_END ? [0, 4, -4] : [0, 11, -11, 22, -22]) {
      const h = gen.heightAt(x + dx * s - dz * w, z + dz * s + dx * w);
      if (h <= SEA_LEVEL + 1 || (s > 16 && h < top)) return null;
    }
  }
  return { y: e.h, dir };
}
const tunnelY = (y, s) => Math.max(FLOOR, Math.round(y - (y - FLOOR) * Math.max(0, s) / TUN_END));

export function stampCaves(caves, data, x0, z0, seed) {
  for (const c of caves) {
    const [dx, dz] = DIRS[c.dir], hx = c.x + dx * HALL_AT, hz = c.z + dz * HALL_AT;
    const xa = Math.min(c.x - 14, hx - RX - 3), xb = Math.max(c.x + 14, hx + RX + 3), za = Math.min(c.z - 14, hz - RX - 3), zb = Math.max(c.z + 14, hz + RX + 3);
    if (x0 + CHUNK_W <= xa || x0 > xb || z0 + CHUNK_W <= za || z0 > zb) continue;
    const id = (x, y, z) => (y * CHUNK_W + z) * CHUNK_W + x;
    const glow = PLANT_DEFS.filter((d) => d.plant.biome === 'cave' && d.light > 0), plants = PLANT_DEFS.filter((d) => d.plant.biome === 'cave');
    const wall = c.id === 'c_magma' ? B.BASALT : B.STONE;
    for (let lz = 0; lz < CHUNK_W; lz++) for (let lx = 0; lx < CHUNK_W; lx++) {
      const wx = x0 + lx, wz = z0 + lz;
      const s = (wx - c.x) * dx + (wz - c.z) * dz, w = -(wx - c.x) * dz + (wz - c.z) * dx;     // 沿著洞的方向、左右距離
      // 大空間：橢圓形，邊緣凹凸不平
      const ex = wx - hx, ez = wz - hz, rr = Math.sqrt(ex * ex + ez * ez);
      if (rr <= RX + 2) {
        const bump = (hash2(seed + 72, wx >> 1, wz >> 1) - 0.5) * 1.6, q = rr / RX;
        const dome = q < 1 ? RY * Math.sqrt(1 - q * q) + bump * 0.6 : -1;
        const top = Math.round(CY + dome), inHall = dome > 1.5;
        if (inHall) {
          const pr = c.wide ? 13 : 7, pool = c.pool && rr < pr + bump, path = Math.abs(w) <= 1 && s < HALL_AT;
          const f = FLOOR + (rr > RX - 6 ? Math.floor((rr - RX + 6) / 2) : 0);
          for (let y = FLOOR - 4; y <= Math.min(CHUNK_H - 2, top); y++) {
            if (y > f) data[id(lx, y, lz)] = 0;
            else if (pool && !path && y > FLOOR - 3) data[id(lx, y, lz)] = c.pool === B.ICE ? (y === FLOOR ? B.ICE : B.WATER) : c.pool;
            else if (y === f) data[id(lx, y, lz)] = hash2(seed + 73, wx, wz) < 0.2 ? B.GRAVEL : wall;
            else if (!SOLID[data[id(lx, y, lz)]]) data[id(lx, y, lz)] = wall;
          }
          // 洞頂：兩格厚，把原本的小洞補起來，並且長出礦石
          for (let y = top + 1; y <= top + 2; y++) data[id(lx, y, lz)] = oreOr(c, wall, seed, wx, y, wz);
          // 發光晶石：洞頂上一叢一叢，讓整座大廳看得清楚
          const gx = Math.round(ex / 8), gz = Math.round(ez / 8), gd = Math.abs(ex - gx * 8) + Math.abs(ez - gz * 8);
          if (gd <= 1 && (gx + gz) % 2 === 0) { data[id(lx, top + 1, lz)] = B.GLOW; if (gd === 0) { data[id(lx, top, lz)] = B.GLOW; if (top - f > 10) data[id(lx, top - 1, lz)] = B.GLOW; } }
          const r = hash2(seed + 74, wx, wz), dry = !(pool && !path) && !path;
          if (c.big !== 'shroom' && gd > 1 && r < 0.05 && top - f > 6) { const n = 1 + Math.floor(r * 80); for (let k = 0; k < n; k++) data[id(lx, top - k, lz)] = c.big === 'ice' ? B.ICE : wall; }     // 鐘乳石
          if (dry && r > 0.93 && plants.length) data[id(lx, f + 1, lz)] = (r > 0.955 && glow.length ? glow[Math.abs(wx * 7 + wz * 13) % glow.length] : plants[Math.abs(wx + wz) % plants.length]).id;
        } else if (rr <= RX + 2) {
          for (let y = FLOOR - 1; y <= CY + 3; y++) {
            data[id(lx, y, lz)] = oreOr(c, wall, seed, wx, y, wz);
          }
        }
      }
      // 斜坡通道：5 格寬、5 格高
      const inRoom = rr < RX - 1;
      if (s >= -1 && s <= TUN_END + 4 && Math.abs(w) <= 3) {
        const f = tunnelY(c.y, s);
        if (Math.abs(w) <= 2) {
          if (inRoom) for (let y = FLOOR; y < f; y++) data[id(lx, y, lz)] = wall;      // 斜坡進到大廳裡，下面要有支撐
          for (let y = f + 1; y <= f + (Math.abs(w) === 2 ? 4 : 5); y++) data[id(lx, y, lz)] = 0;
          data[id(lx, f, lz)] = s < 3 ? B.COBBLE : wall;
        }
        for (let y = f - 1; y <= f + 6; y++) {      // 牆壁和頂不要漏水、不要破洞
          if (Math.abs(w) <= 2 && y >= f && y < f + 6) continue;
          const o = data[id(lx, y, lz)];
          if (s > 8 && !inRoom && (o === 0 || o === B.WATER || o === B.LAVA)) data[id(lx, y, lz)] = wall;
        }
        if (s > 6 && s % 10 === 0 && w === 0 && !inRoom) data[id(lx, f + 6, lz)] = B.GLOW;
        if (s > 4 && s % 9 === 0 && Math.abs(w) === 2 && glow.length) data[id(lx, f + 1, lz)] = glow[Math.floor(hash2(seed + 71, wx, wz) * glow.length)].id;
      }
    }
    // 大型裝飾：巨菇、石柱、水晶叢（每座洞窟位置固定）
    const put = (x, y, z, b, air) => { const lx = x - x0, lz = z - z0; if (lx < 0 || lz < 0 || lx >= CHUNK_W || lz >= CHUNK_W || y < 1 || y >= CHUNK_H) return; if (air && data[id(lx, y, lz)] !== 0) return; data[id(lx, y, lz)] = b; };
    for (let i = 0; i < 11; i++) {
      const a = (i + hash3(seed + 75, c.x, i, c.z) * 0.6) / 11 * Math.PI * 2, r = (c.wide ? 16 : 12) + hash3(seed + 76, c.x, i, c.z) * 4;
      const px = Math.round(hx + Math.cos(a) * r), pz = Math.round(hz + Math.sin(a) * r);
      if (Math.abs(-(px - c.x) * dz + (pz - c.z) * dx) <= 4 && (px - c.x) * dx + (pz - c.z) * dz < HALL_AT) continue;   // 不要擋住入口
      const n = 4 + Math.floor(hash3(seed + 77, c.x, i, c.z) * 4);
      const ix = Math.round(hx + Math.cos(a) * (r - 3)), iz = Math.round(hz + Math.sin(a) * (r - 3));      // 地上也有發光晶石
      if (i % 2) { put(ix, FLOOR + 1, iz, B.GLOW); put(ix, FLOOR + 2, iz, B.GLOW); put(ix + 1, FLOOR + 1, iz, B.GLOW); }
      if (c.big === 'shroom') {
        for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) { const m = Math.max(Math.abs(x), Math.abs(z)); if (Math.abs(x) + Math.abs(z) < 4) put(px + x, FLOOR + n + (m === 2 ? 0 : 1), pz + z, B.SHROOM_CAP, true); }
        for (let y = 1; y <= n; y++) put(px, FLOOR + y, pz, B.SHROOM_STEM);
        if (glow.length) for (const [x, z] of [[1, 0], [0, -1]]) put(px + x, FLOOR + 1, pz + z, glow[i % glow.length].id, true);
      } else if (c.big === 'pillar') {
        for (let y = 1; y <= 13; y++) { const w = y < 3 || y > 9 ? 1 : 0; for (let x = -w; x <= w; x++) for (let z = -w; z <= w; z++) if (Math.abs(x) + Math.abs(z) <= w) put(px + x, FLOOR + y, pz + z, wall, true); }
        if (glow.length) put(px + 1, FLOOR + 1, pz + 1, glow[i % glow.length].id, true);
      } else {
        // 水晶叢：高高低低的柱子，會發光
        const m = c.big === 'ice' ? B.ICE : c.id === 'c_thunder' ? B.THUNDER_ORE : i % 2 ? B.CORAL_PINK : B.CORAL_BLUE;
        for (const [x, z, h] of [[0, 0, n], [1, 0, n - 2], [-1, 1, n - 3], [0, -1, 2], [1, 1, 1]]) for (let y = 1; y <= h; y++) put(px + x, FLOOR + y, pz + z, y === h && h > 2 ? B.GLOW : m, true);
        if (c.big === 'ice' && glow.length) put(px - 1, FLOOR + 1, pz - 1, glow[i % glow.length].id, true);
      }
    }
    // 洞口石拱門（門前的樹先清掉，地面補平）
    const wood = new Set([B.LOG, B.LEAVES, B.DEEP_LEAVES, B.PINE_LEAVES, B.SHROOM_CAP, B.SHROOM_STEM, B.CACTUS]);
    for (let s = -13; s <= 6; s++) for (let w = -7; w <= 7; w++) {
      const x = c.x + dx * s - dz * w, z = c.z + dz * s + dx * w, lx = x - x0, lz = z - z0;
      if (lx < 0 || lz < 0 || lx >= CHUNK_W || lz >= CHUNK_W) continue;
      for (let y = c.y - 2; y <= Math.min(CHUNK_H - 1, c.y + 18); y++) if (wood.has(data[id(lx, y, lz)])) data[id(lx, y, lz)] = 0;
    }
    for (let s = -8; s <= -2; s++) for (let w = -4; w <= 4; w++) {
      for (let y = 1; y <= 9; y++) put(c.x + dx * s - dz * w, c.y + y, c.z + dz * s + dx * w, B.AIR);
      if (s >= -4 && Math.abs(w) <= 2) put(c.x + dx * s - dz * w, c.y, c.z + dz * s + dx * w, B.GRAVEL);
    }
    const at = (s, w, y, b) => put(c.x + dx * s - dz * w, c.y + y, c.z + dz * s + dx * w, b);
    for (let s = -1; s <= 1; s++) for (let w = -4; w <= 4; w++) for (let y = 0; y <= 8; y++) {
      const k = Math.hypot(w, y * 0.62);
      if (k >= 2.95 && k <= 4.6) at(s, w, y, hash3(seed + 78, c.x + s * 9 + w, y, c.z) < 0.35 ? B.MOSSY : B.COBBLE);
      else if (k < 2.95 && y > 0 && s < 1) at(s, w, y, B.AIR);
    }
    for (const w of [-3, 3]) { at(-2, w, 0, B.COBBLE); at(-2, w, 1, B.LANTERN); }
  }
}
function oreOr(c, wall, seed, x, y, z) {
  let r = hash3(seed + 79, x, y, z);
  for (const [b, p] of c.ore) { if (r < p) return b; r -= p; }
  return wall;
}
