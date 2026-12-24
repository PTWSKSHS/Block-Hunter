// 世界生成：依種子產生地形、生態區、洞窟、礦石、樹木（純計算，在 Worker 執行）
import { Noise, hash2, hash3 } from './noise.js';
import { B, CHUNK_W, CHUNK_H, SEA_LEVEL, PLANT_DEFS } from './blocks.js';

// 各區可以長的植物（依 data/plants.js）
const PLANT_GROUND = {
  grass: [B.GRASS], snow: [B.SNOW], lava: [B.ASH], cave: [B.STONE, B.BASALT, B.GRAVEL],
  forest: [B.GRASS], desert: [B.SAND], coast: [B.SAND], swamp: [B.GRASS, B.MUD],
};
import { stampTowns } from './towns.js';
import { stampRuins } from './ruins.js';
import { stampCaves } from './caves.js';



// 3 號保留給「幽暗洞窟」（在地底，不是地表的地形）
export const BIOME = { GRASS: 0, SNOW: 1, LAVA: 2, CAVE: 3, FOREST: 4, DESERT: 5, COAST: 6, SWAMP: 7 };
export const BIOME_NAMES = ['草原平野', '雪原冰峰', '熔岩荒地', '幽暗洞窟', '茂密森林', '黃沙大漠', '蔚藍海岸', '沼澤濕地'];
export const BIOME_KEYS = ['grass', 'snow', 'lava', 'cave', 'forest', 'desert', 'coast', 'swamp'];
export const BIOME_ID = Object.fromEntries(BIOME_KEYS.map((k, i) => [k, i]));
// 沒有自己的植物資料時，先借用草原的
const PLANT_KEYS = new Set(PLANT_DEFS.map((d) => d.plant.biome));
const plantKey = (b) => (PLANT_KEYS.has(BIOME_KEYS[b]) || b === BIOME.DESERT || b === BIOME.COAST ? BIOME_KEYS[b] : 'grass');
const LAVA_LEVEL = 25;
const clampH = (h) => { h = Math.floor(h); return h < 6 ? 6 : h > 52 ? 52 : h; };

const idx = (x, y, z) => (y * CHUNK_W + z) * CHUNK_W + x;

function smooth(e0, e1, x) {
  let t = (x - e0) / (e1 - e0);
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  return t * t * (3 - 2 * t);
}

export class WorldGen {
  constructor(seed) {
    this.seed = seed | 0;
    this.n1 = new Noise(this.seed);
    this.n2 = new Noise(this.seed + 101);
    this.n3 = new Noise(this.seed + 202);
    this.cave = new Noise(this.seed + 303);
    this.cave2 = new Noise(this.seed + 404);
    this.n4 = new Noise(this.seed + 505);
    this.n5 = new Noise(this.seed + 606);
    this.n6 = new Noise(this.seed + 707);
    this.n7 = new Noise(this.seed + 808);
    this.big = null;   // 放大的世界（terrain.js 的 FrozenCells；null = 舊版大小）
    this.mask = null;  // 新地形可以出現在哪裡（TerrainMask；null = 只有原本三種地形）
    // 原本三種地形：規劃村鎮、遺跡、神殿、巢穴與出生點時用這個，位置才不會因為新地形而改變
    this.base = {
      biomeAt: (x, z) => this.baseBiome(this.temperature(x, z)),
      heightAt: (x, z) => clampH(this.baseHeight(x, z, this.temperature(x, z))),
    };
    this.towns = [];   // 村莊與城市（由主執行緒規劃後傳進來）
    this.caves = [];   // 地底大洞窟（同上）
    this.ruins = [];   // 遺跡（同上）
  }

  // 溫度：負 = 寒冷、正 = 炎熱；出生點附近固定溫和（草原）
  temperature(x, z) {
    const d = Math.sqrt(x * x + z * z);
    const t = this.n3.fbm2(x / 420 + 31.7, z / 420 - 12.3, 3) * 1.6;
    return t * smooth(70, 260, d);
  }

  baseBiome(t) {
    if (t < -0.22) return BIOME.SNOW;
    if (t > 0.22) return BIOME.LAVA;
    return BIOME.GRASS;
  }

  biomeAt(x, z) { return this.sample(x, z).biome; }
  heightAt(x, z) { return this.sample(x, z).h; }

  // 新地形疊在草原上：兩個大範圍雜訊的正負號決定是哪一種，越靠近分界越淡，高低才會平順
  overlay(x, z, t) {
    if (!this.mask) return null;
    const at = Math.abs(t);
    if (at > 0.5) return null;
    const a = this.n4.fbm2(x / 330 + 5.3, z / 330 - 9.1, 2), b = this.n5.fbm2(x / 330 - 14.2, z / 330 + 3.7, 2);
    return this.overlayAt(a, b, t, this.mask.weight(x, z), 0.03, 0.1);
  }
  overlayAt(a, b, t, m, e0, e1) {
    const at = Math.abs(t);
    const biome = a > 0 ? (b > 0 ? BIOME.FOREST : BIOME.SWAMP) : (b > 0 ? BIOME.DESERT : BIOME.COAST);
    // 森林可以延伸到寒冷的一側、沙漠可以延伸到炎熱的一側，其他只在溫和的地方
    const lim = t < 0 ? (biome === BIOME.FOREST ? 0.5 : biome === BIOME.COAST ? 0.34 : 0.22) : (biome === BIOME.DESERT ? 0.5 : 0.22);
    const w = m * smooth(e0, e1, Math.min(Math.abs(a), Math.abs(b))) * (1 - smooth(lim - 0.07, lim, at));
    return w > 0 ? { w, biome } : null;
  }

  // 放大的世界：各種地形的範圍大約是舊版的兩倍多，另外有大海與大湖
  sample(x, z) {
    if (!this.big) return this.sample2(x, z);
    const w = this.big.weight(x, z);
    if (w <= 0) return this.sample2(x, z);
    const n = this.sample3(x, z);
    if (w >= 1) return n;
    const o = this.sample2(x, z);
    return { h: Math.round(o.h + (n.h - o.h) * w), biome: w > 0.5 ? n.biome : o.biome };
  }

  sample3(x, z) {
    const d = Math.sqrt(x * x + z * z);
    const t = this.n3.fbm2(x / 950 + 31.7, z / 950 - 12.3, 3) * 0.85 * smooth(140, 520, d);
    const h0 = this.baseHeight(x, z, t);
    let h = h0, biome = this.baseBiome(t);
    const far = smooth(190, 420, d);          // 出生地附近是單純的草原
    // 四種新地形
    const wild = far > 0 && Math.abs(t) <= 0.5 ? far * smooth(-0.16, -0.06, this.n7.noise2(x / 800 + 70, z / 800 - 44)) : 0;   // 其餘的地方留給大草原
    const o = wild > 0 ? this.overlay3(x, z, t, wild) : null;
    if (o) {
      h = this.blendOverlay(o, x, z, h0);
      if (o.w > (o.biome === BIOME.COAST ? 0.3 : 0.5)) biome = o.biome;
    }
    // 大海：越往外海越深，偶爾有小島
    const c = this.n6.fbm2(x / 1500 + 3.1, z / 1500 + 8.4, 3) * smooth(420, 800, d);
    const s = smooth(0.25, 0.42, c);
    if (s > 0) {
      const isle = smooth(0.66, 0.86, this.n5.noise2(x / 130 + 40, z / 130 - 11)) * smooth(0.5, 0.8, s);
      const deep = 10.5 + this.n2.noise2(x / 60, z / 60) * 2.5;
      const floor = deep + (28 - deep) * isle;
      const shore = h < 24 ? h : h + (26.2 - h) * Math.min(1, s / 0.3);
      const beach = Math.min(shore, 23.4);
      h = s < 0.3 ? shore : s < 0.5 ? shore + (beach - shore) * (s - 0.3) / 0.2 : beach + (floor - beach) * (s - 0.5) / 0.5;
      if (s > 0.25) biome = BIOME.COAST;
    } else if (biome === BIOME.GRASS || biome === BIOME.FOREST) {
      // 大湖：在草原與森林裡
      const k = smooth(0.3, 0.5, this.n7.fbm2(x / 330 - 6.2, z / 330 + 2.9, 2)) * far * (1 - smooth(0.1, 0.2, Math.abs(t))) * (o && o.biome !== BIOME.FOREST ? 1 - smooth(0, 0.35, o.w) : 1);
      if (k > 0) {
        const deep = 10 + this.n2.noise2(x / 40, z / 40) * 2;
        const shore = h < 24 ? h : h + (25.4 - h) * Math.min(1, k / 0.35);
        h = k < 0.35 ? shore : shore + (deep - shore) * (k - 0.35) / 0.65;
      }
    }
    return { h: clampH(h), biome };
  }
  overlay3(x, z, t, far) {
    const a = this.n4.fbm2(x / 900 + 5.3, z / 900 - 9.1, 2), b = this.n5.fbm2(x / 900 - 14.2, z / 900 + 3.7, 2);
    return this.overlayAt(a, b, t, far, 0.02, 0.07);
  }

  sample2(x, z) {
    const t = this.temperature(x, z), h0 = this.baseHeight(x, z, t);
    const o = this.overlay(x, z, t);
    if (!o) return { h: clampH(h0), biome: this.baseBiome(t) };
    return { h: clampH(this.blendOverlay(o, x, z, h0)), biome: o.w > (o.biome === BIOME.COAST ? 0.3 : 0.5) ? o.biome : this.baseBiome(t) };
  }
  blendOverlay(o, x, z, h0) {
    const target = this.overlayHeight(o.biome, x, z, h0);
    let h = h0 + (target - h0) * o.w;
    if (o.biome === BIOME.COAST) {
      // 海岸分三段：先降到沙灘、一段平緩的沙灘、再下到海裡
      const w = o.w, mix = (p, q, k) => p + (q - p) * k;
      h = w < 0.35 ? mix(h0, 26.2, w / 0.35) : w < 0.7 ? mix(26.2, 23.6, (w - 0.35) / 0.35) : mix(23.6, target, (w - 0.7) / 0.3);
    }
    return h;
  }

  overlayHeight(b, x, z, h0) {
    if (b === BIOME.FOREST) return Math.max(h0, 27 + this.n2.noise2(x / 40, z / 40) * 2);
    if (b === BIOME.DESERT) {
      // 沙丘：一道一道的稜線；低處偶爾有綠洲
      const ridge = 1 - Math.abs(this.n2.noise2(x / 46 + 60, z / 26 - 20));
      const oasis = smooth(0.62, 0.8, this.n4.noise2(x / 44 + 80, z / 44));
      const h = 27.5 + ridge * ridge * 6 + this.n1.noise2(x / 120, z / 120) * 2.5;
      return h + (20.5 - h) * oasis;
    }
    if (b === BIOME.COAST) {
      // 淺海，中間有小島
      const isle = smooth(0.38, 0.75, this.n5.noise2(x / 52 + 40, z / 52));
      const sea = 19 + this.n2.noise2(x / 30, z / 30) * 1.6;
      return sea + (28 + this.n2.noise2(x / 18, z / 18) * 1.5 - sea) * isle;
    }
    // 沼澤：水面上下的泥地，一塊一塊
    return SEA_LEVEL - 0.1 + this.n2.noise2(x / 13, z / 13) * 1.7;
  }

  baseHeight(x, z, t) {
    const n = this.n1.fbm2(x / 170, z / 170, 4);
    const hills = this.n2.fbm2(x / 55, z / 55, 3);
    let h = 29 + n * 11 + hills * 4;
    // 雪原：高山
    const sw = smooth(-0.12, -0.32, t);
    if (sw > 0) {
      const ridge = 1 - Math.abs(this.n2.noise2(x / 90 + 7, z / 90 - 3));
      h += sw * (6 + ridge * ridge * 18);
    }
    // 熔岩荒地：較平坦，有岩漿池
    const lw = smooth(0.12, 0.32, t);
    if (lw > 0) {
      const flat = 26.5 + n * 5 + hills * 2;
      h = h * (1 - lw) + flat * lw;
    }
    return h;
  }

  isCave(x, y, z, h) {
    if (y <= 1 || y > h - 1) return false;
    // 地表在水面下時，不要把洞挖到靠近地表（避免水懸空）
    if (h <= SEA_LEVEL + 1 && y > h - 5) return false;
    const a = this.cave.noise3(x / 26, y / 15, z / 26);
    const b = this.cave2.noise3(x / 26, y / 15, z / 26);
    if (a * a + b * b < 0.0045) return true; // 義大利麵型通道
    if (y < 30) {
      // 幽暗洞窟：地底大空洞
      const c = this.cave.noise3(x / 48 + 100, y / 20, z / 48);
      if (c > 0.58 - (30 - y) * 0.004) return true;
    }
    return false;
  }

  oreAt(x, y, z, biome) {
    // 2×2×2 小格決定礦種，格內一半機率放置，形成小礦脈
    const cx = x >> 1, cy = y >> 1, cz = z >> 1;
    const r = hash3(this.seed + 17, cx, cy, cz);
    if (hash3(this.seed + 29, x, y, z) < 0.45) return 0;
    let acc = 0;
    if (y < 46) { acc += 0.0025; if (r < acc) return B.PUZZLE_ORE; }
    if (y < 52) { acc += 0.03; if (r < acc) return B.COAL_ORE; }
    if (y < 42) { acc += biome === BIOME.SNOW ? 0.03 : 0.018; if (r < acc) return B.IRON_ORE; }
    if (y < 28) { acc += biome === BIOME.LAVA ? 0.02 : 0.008; if (r < acc) return B.GOLD_ORE; }
    if (y < 14) { acc += 0.006; if (r < acc) return B.DIAMOND_ORE; }
    if (y < 16) { acc += 0.006; if (r < acc) return B.THUNDER_ORE; }
    if (biome === BIOME.SNOW && y < 48) { acc += 0.012; if (r < acc) return B.ICE_ORE; }
    if (biome === BIOME.LAVA && y < 40) { acc += 0.012; if (r < acc) return B.FIRE_ORE; }
    return 0;
  }

  generate(cx, cz) {
    const data = new Uint8Array(CHUNK_W * CHUNK_W * CHUNK_H);
    const x0 = cx * CHUNK_W, z0 = cz * CHUNK_W;
    const heights = new Int16Array(CHUNK_W * CHUNK_W);
    const biomes = new Uint8Array(CHUNK_W * CHUNK_W);

    for (let z = 0; z < CHUNK_W; z++) {
      for (let x = 0; x < CHUNK_W; x++) {
        const wx = x0 + x, wz = z0 + z;
        const { h, biome } = this.sample(wx, wz);
        const desert = biome === BIOME.DESERT, swamp = biome === BIOME.SWAMP;
        const sandy = desert || (biome === BIOME.COAST && h <= SEA_LEVEL + 5);
        heights[z * CHUNK_W + x] = h;
        biomes[z * CHUNK_W + x] = biome;
        const liquidLevel = biome === BIOME.LAVA ? LAVA_LEVEL : SEA_LEVEL;
        const underLiquid = h < liquidLevel;
        for (let y = 0; y <= Math.max(h, liquidLevel); y++) {
          let id = 0;
          if (y === 0) id = B.BEDROCK;
          else if (desert && y < h - 2 && y >= h - 7) id = B.SANDSTONE;
          else if (y < h - 3) id = biome === BIOME.LAVA ? B.BASALT : B.STONE;
          else if (y < h) {
            if (biome === BIOME.LAVA) id = B.BASALT;
            else if (swamp) id = B.MUD;
            else id = underLiquid || sandy || h <= SEA_LEVEL + 1 ? B.SAND : B.DIRT;
          } else if (y === h) {
            if (biome === BIOME.LAVA) id = underLiquid ? B.BASALT : B.ASH;
            else if (swamp) id = underLiquid || hash2(this.seed + 3, wx, wz) < 0.25 ? B.MUD : B.GRASS;
            else if (sandy) id = B.SAND;
            else if (underLiquid) id = hash2(this.seed, wx, wz) < 0.3 ? B.GRAVEL : B.SAND;
            else if (h <= SEA_LEVEL + 1) id = B.SAND;
            else if (biome === BIOME.SNOW) id = B.SNOW;
            else id = B.GRASS;
          } else if (y <= liquidLevel) {
            if (biome === BIOME.LAVA) id = B.LAVA;
            else if (biome === BIOME.SNOW && y === liquidLevel) id = B.ICE;
            else id = B.WATER;
          }
          if (id === B.STONE || id === B.BASALT) {
            const ore = this.oreAt(wx, y, wz, biome);
            if (ore) id = ore;
          }
          if (id !== 0 && id !== B.BEDROCK && id !== B.WATER && id !== B.LAVA && id !== B.ICE && this.isCave(wx, y, wz, h)) {
            id = y <= 5 ? B.LAVA : 0;
          }
          data[idx(x, y, z)] = id;
        }
      }
    }

    // 樹木（含跨 chunk 的樹冠）
    for (let z = -3; z < CHUNK_W + 3; z++) {
      for (let x = -3; x < CHUNK_W + 3; x++) {
        const wx = x0 + x, wz = z0 + z;
        const r = hash2(this.seed + 7, wx, wz);
        if (r > 0.045) continue;
        if (r > 0.012 && !this.mask && !this.big) continue;
        const { h, biome } = this.sample(wx, wz);
        if (biome === BIOME.LAVA) continue;
        if (biome >= BIOME.FOREST) { this.wild(data, x, h, z, wx, wz, r, biome); continue; }
        if (h <= SEA_LEVEL + 1) continue;
        if (this.isCave(wx, h, wz, h + 1)) continue;
        if (biome === BIOME.GRASS && r < 0.012) this.oak(data, x, h + 1, z, wx, wz);
        else if (biome === BIOME.SNOW && r < 0.01) this.pine(data, x, h + 1, z, wx, wz);
      }
    }
    this.plants(data, x0, z0, heights, biomes);
    if (this.caves.length) stampCaves(this.caves, data, x0, z0, this.seed);
    if (this.towns.length) {
      stampTowns(this.towns, data, x0, z0, (x, z) => this.heightAt(x, z), (k) => { const d = PLANT_DEFS.find((p) => p.plant.id === k); return d ? d.id : 0; });
      // 村鎮範圍的地面高度改成廣場高度（小地圖、生怪用）
      for (const t of this.towns) for (let z = 0; z < CHUNK_W; z++) for (let x = 0; x < CHUNK_W; x++) {
        if (Math.max(Math.abs(x0 + x - t.x), Math.abs(z0 + z - t.z)) <= t.r) heights[z * CHUNK_W + x] = t.y;
      }
    }
    if (this.ruins.length) stampRuins(this.ruins, data, x0, z0, (x, z) => this.heightAt(x, z));
    return { data, heights, biomes };
  }

  // 野外植物：地面上的花草，和地底洞穴裡的發光植物
  plants(data, x0, z0, heights, biomes) {
    if (!PLANT_DEFS.length) return;
    for (let z = 0; z < CHUNK_W; z++) {
      for (let x = 0; x < CHUNK_W; x++) {
        const wx = x0 + x, wz = z0 + z;
        const h = heights[z * CHUNK_W + x], bk = plantKey(biomes[z * CHUNK_W + x]);
        // 睡蓮這類浮在水面的植物（plants.js 裡寫 water: true）
        if (h < SEA_LEVEL && data[idx(x, SEA_LEVEL, z)] === B.WATER && data[idx(x, SEA_LEVEL + 1, z)] === 0) {
          let r = hash2(this.seed + 58, wx, wz), acc = 0;
          for (const d of PLANT_DEFS) {
            if (!d.plant.water || d.plant.biome !== bk) continue;
            acc += d.plant.density || 0;
            if (r < acc) { data[idx(x, SEA_LEVEL + 1, z)] = d.id; break; }
          }
        }
        // 地面
        if (h + 1 < CHUNK_H && data[idx(x, h + 1, z)] === 0) {
          const ground = data[idx(x, h, z)];
          let r = hash2(this.seed + 55, wx, wz), acc = 0;
          for (const d of PLANT_DEFS) {
            const p = d.plant;
            if (p.biome !== bk || p.water) continue;
            acc += p.density || 0;
            if (r < acc) { if (PLANT_GROUND[bk].includes(ground)) data[idx(x, h + 1, z)] = d.id; break; }
          }
        }
        // 洞穴：找空氣底下是石頭的位置
        const rc = hash2(this.seed + 56, wx, wz);
        let acc = 0, pick = null;
        for (const d of PLANT_DEFS) { if (d.plant.biome !== 'cave') continue; acc += d.plant.density || 0; if (rc < acc) { pick = d; break; } }
        if (!pick) continue;
        const start = 6 + Math.floor(hash2(this.seed + 57, wx, wz) * 20);
        for (let y = start; y < h - 2; y++) {
          if (data[idx(x, y, z)] === 0 && PLANT_GROUND.cave.includes(data[idx(x, y - 1, z)])) { data[idx(x, y, z)] = pick.id; break; }
        }
      }
    }
  }

  setIn(data, x, y, z, id, onlyAir) {
    if (x < 0 || z < 0 || x >= CHUNK_W || z >= CHUNK_W || y < 0 || y >= CHUNK_H) return;
    const i = idx(x, y, z);
    if (onlyAir && data[i] !== 0) return;
    data[i] = id;
  }

  // 新地形的大型植物：r 是 0～0.045 的隨機值
  wild(data, x, h, z, wx, wz, r, biome) {
    if (this.isCave(wx, h, wz, h + 1)) return;
    const above = h > SEA_LEVEL + 1;
    if (biome === BIOME.FOREST) {
      if (!above) return;
      if (r < 0.008) this.bigTree(data, x, h + 1, z, wx, wz);
      else if (r < 0.026) this.oak(data, x, h + 1, z, wx, wz);
      else if (r < 0.029) this.bigShroom(data, x, h + 1, z, wx, wz);
    } else if (biome === BIOME.DESERT) {
      if (h >= SEA_LEVEL && h <= SEA_LEVEL + 2) { if (r < 0.03) this.palm(data, x, h + 1, z, wx, wz); }
      else if (above && r < 0.007) this.cactus(data, x, h + 1, z, wx, wz);
    } else if (biome === BIOME.COAST) {
      if (h > SEA_LEVEL) { if (r < 0.012) this.palm(data, x, h + 1, z, wx, wz); }
      else if (h < SEA_LEVEL - 2 && r < 0.014) this.coral(data, x, h + 1, z, wx, wz);
    } else if (h >= SEA_LEVEL - 2 && r < 0.022) this.mangrove(data, x, h + 1, z, wx, wz);
  }

  blob(data, x, y, z, wx, wz, rad, ry, id) {
    for (let dy = -ry; dy <= ry; dy++) for (let dz = -rad; dz <= rad; dz++) for (let dx = -rad; dx <= rad; dx++) {
      const d = (dx * dx + dz * dz) / (rad * rad + 0.6) + (dy * dy) / (ry * ry + 0.6);
      if (d > 1 || (d > 0.7 && hash3(this.seed + 5, wx + dx, y + dy, wz + dz) < 0.35)) continue;
      this.setIn(data, x + dx, y + dy, z + dz, id, true);
    }
  }
  bigTree(data, x, y, z, wx, wz) {
    const th = 8 + Math.floor(hash2(this.seed + 9, wx, wz) * 4);
    this.blob(data, x, y + th, z, wx, wz, 3, 2, B.DEEP_LEAVES);
    this.blob(data, x, y + th - 3, z, wx, wz, 3, 1, B.DEEP_LEAVES);
    for (let i = 0; i < th; i++) this.setIn(data, x, y + i, z, B.LOG, false);
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (hash3(this.seed + 4, wx + dx, 0, wz + dz) < 0.6) this.setIn(data, x + dx, y, z + dz, B.LOG, true);   // 樹根
    this.setIn(data, x, y - 1, z, B.DIRT, false);
  }
  bigShroom(data, x, y, z, wx, wz) {
    const th = 3 + Math.floor(hash2(this.seed + 9, wx, wz) * 3);
    for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
      const m = Math.max(Math.abs(dx), Math.abs(dz)), corner = Math.abs(dx) === 2 && Math.abs(dz) === 2;
      if (m <= 1) this.setIn(data, x + dx, y + th, z + dz, B.SHROOM_CAP, true);
      else if (!corner) this.setIn(data, x + dx, y + th - 1, z + dz, B.SHROOM_CAP, true);
    }
    for (let i = 0; i < th; i++) this.setIn(data, x, y + i, z, B.SHROOM_STEM, false);
  }
  cactus(data, x, y, z, wx, wz) {
    const v = hash2(this.seed + 9, wx, wz), th = 2 + Math.floor(v * 3);
    for (let i = 0; i < th; i++) this.setIn(data, x, y + i, z, B.CACTUS, true);
    if (th >= 4) {   // 高的長出手臂
      const s = v * 100 % 1 < 0.5 ? 1 : -1;
      this.setIn(data, x + s, y + 1, z, B.CACTUS, true); this.setIn(data, x + s, y + 2, z, B.CACTUS, true);
      this.setIn(data, x - s, y + 2, z, B.CACTUS, true);
    }
  }
  palm(data, x, y, z, wx, wz) {
    const th = 5 + Math.floor(hash2(this.seed + 9, wx, wz) * 3), top = y + th;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      this.setIn(data, x + dx, top, z + dz, B.PALM_LEAVES, true);
      this.setIn(data, x + dx * 2, top, z + dz * 2, B.PALM_LEAVES, true);
      this.setIn(data, x + dx * 3, top - 1, z + dz * 3, B.PALM_LEAVES, true);
    }
    for (const [dx, dz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { this.setIn(data, x + dx, top, z + dz, B.PALM_LEAVES, true); this.setIn(data, x + dx * 2, top - 1, z + dz * 2, B.PALM_LEAVES, true); }
    this.setIn(data, x, top, z, B.PALM_LEAVES, true);
    for (let i = 0; i < th; i++) this.setIn(data, x, y + i, z, B.LOG, false);
  }
  coral(data, x, y, z, wx, wz) {
    const v = hash2(this.seed + 9, wx, wz), id = v < 0.5 ? B.CORAL_PINK : B.CORAL_BLUE;
    const put = (dx, dy, dz) => { const i = y + dy; if (i < SEA_LEVEL && x + dx >= 0 && z + dz >= 0 && x + dx < CHUNK_W && z + dz < CHUNK_W && data[idx(x + dx, i, z + dz)] === B.WATER) data[idx(x + dx, i, z + dz)] = id; };
    put(0, 0, 0); put(0, 1, 0);
    if (v * 10 % 1 < 0.5) { put(1, 0, 0); put(0, 0, 1); put(0, 2, 0); }
  }
  // 紅樹林：樹幹站在淺水裡，四邊有支撐的氣根
  mangrove(data, x, y, z, wx, wz) {
    const top = SEA_LEVEL + 5 + Math.floor(hash2(this.seed + 9, wx, wz) * 3);
    this.blob(data, x, top, z, wx, wz, 3, 1, B.DEEP_LEAVES);
    for (const [dx, dz] of [[2, 1], [-2, -1], [1, -2], [-1, 2]]) for (let k = 1; k <= 1 + Math.floor(hash3(this.seed + 6, wx + dx, 0, wz + dz) * 3); k++) this.setIn(data, x + dx, top - 1 - k, z + dz, B.DEEP_LEAVES, true);
    for (let i = y; i < top; i++) this.setIn(data, x, i, z, B.LOG, false);
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let i = y - 1; i <= SEA_LEVEL + 1; i++) {
      const xx = x + dx, zz = z + dz;
      if (xx < 0 || zz < 0 || xx >= CHUNK_W || zz >= CHUNK_W) continue;
      const cur = data[idx(xx, i, zz)];
      if (cur === 0 || cur === B.WATER) data[idx(xx, i, zz)] = B.LOG;
    }
  }

  oak(data, x, y, z, wx, wz) {
    const th = 4 + Math.floor(hash2(this.seed + 9, wx, wz) * 3);
    for (let dy = -2; dy <= 1; dy++) {
      const rad = dy >= 0 ? 1 : 2;
      for (let dz = -rad; dz <= rad; dz++) for (let dx = -rad; dx <= rad; dx++) {
        if (Math.abs(dx) === rad && Math.abs(dz) === rad && hash3(this.seed, wx + dx, y + dy, wz + dz) < 0.6) continue;
        this.setIn(data, x + dx, y + th + dy, z + dz, B.LEAVES, true);
      }
    }
    for (let i = 0; i < th; i++) this.setIn(data, x, y + i, z, B.LOG, false);
    this.setIn(data, x, y - 1, z, B.DIRT, false);
  }

  pine(data, x, y, z, wx, wz) {
    const th = 6 + Math.floor(hash2(this.seed + 9, wx, wz) * 3);
    for (let dy = 2; dy <= th + 1; dy++) {
      const rad = dy > th - 1 ? 0 : (th - dy) % 2 === 0 ? 2 : 1;
      for (let dz = -rad; dz <= rad; dz++) for (let dx = -rad; dx <= rad; dx++) {
        if (rad === 2 && Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
        this.setIn(data, x + dx, y + dy, z + dz, B.PINE_LEAVES, true);
      }
    }
    for (let i = 0; i < th; i++) this.setIn(data, x, y + i, z, B.LOG, false);
    this.setIn(data, x, y - 1, z, B.DIRT, false);
  }
}
