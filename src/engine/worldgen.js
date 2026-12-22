// 世界生成：依種子產生地形、生態區、洞窟、礦石、樹木（純計算，在 Worker 執行）
import { Noise, hash2, hash3 } from './noise.js';
import { B, CHUNK_W, CHUNK_H, SEA_LEVEL, PLANT_DEFS } from './blocks.js';

// 各區可以長的植物（依 data/plants.js）
const PLANT_GROUND = { grass: [B.GRASS], snow: [B.SNOW], lava: [B.ASH], cave: [B.STONE, B.BASALT, B.GRAVEL] };
const BIOME_KEY = ['grass', 'snow', 'lava'];
import { stampTowns } from './towns.js';
import { stampRuins } from './ruins.js';

export const BIOME = { GRASS: 0, SNOW: 1, LAVA: 2 };
export const BIOME_NAMES = ['草原平野', '雪原冰峰', '熔岩荒地'];
const LAVA_LEVEL = 25;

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
    this.towns = [];   // 村莊與城市（由主執行緒規劃後傳進來）
    this.ruins = [];   // 遺跡（同上）
  }

  // 溫度：負 = 寒冷、正 = 炎熱；出生點附近固定溫和（草原）
  temperature(x, z) {
    const d = Math.sqrt(x * x + z * z);
    const t = this.n3.fbm2(x / 420 + 31.7, z / 420 - 12.3, 3) * 1.6;
    return t * smooth(70, 260, d);
  }

  biomeAt(x, z) {
    const t = this.temperature(x, z);
    if (t < -0.22) return BIOME.SNOW;
    if (t > 0.22) return BIOME.LAVA;
    return BIOME.GRASS;
  }

  heightAt(x, z) {
    const t = this.temperature(x, z);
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
    h = Math.floor(h);
    return h < 6 ? 6 : h > 52 ? 52 : h;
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
        const h = this.heightAt(wx, wz);
        const biome = this.biomeAt(wx, wz);
        heights[z * CHUNK_W + x] = h;
        biomes[z * CHUNK_W + x] = biome;
        const liquidLevel = biome === BIOME.LAVA ? LAVA_LEVEL : SEA_LEVEL;
        const underLiquid = h < liquidLevel;
        for (let y = 0; y <= Math.max(h, liquidLevel); y++) {
          let id = 0;
          if (y === 0) id = B.BEDROCK;
          else if (y < h - 3) id = biome === BIOME.LAVA ? B.BASALT : B.STONE;
          else if (y < h) {
            if (biome === BIOME.LAVA) id = B.BASALT;
            else id = underLiquid || h <= SEA_LEVEL + 1 ? B.SAND : B.DIRT;
          } else if (y === h) {
            if (biome === BIOME.LAVA) id = underLiquid ? B.BASALT : B.ASH;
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
        if (r > 0.02) continue;
        const biome = this.biomeAt(wx, wz);
        if (biome === BIOME.LAVA) continue;
        const h = this.heightAt(wx, wz);
        if (h <= SEA_LEVEL + 1) continue;
        if (this.isCave(wx, h, wz, h + 1)) continue;
        if (biome === BIOME.GRASS && r < 0.012) this.oak(data, x, h + 1, z, wx, wz);
        else if (biome === BIOME.SNOW && r < 0.01) this.pine(data, x, h + 1, z, wx, wz);
      }
    }
    this.plants(data, x0, z0, heights, biomes);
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
        const h = heights[z * CHUNK_W + x], bk = BIOME_KEY[biomes[z * CHUNK_W + x]];
        // 地面
        if (h + 1 < CHUNK_H && data[idx(x, h + 1, z)] === 0) {
          const ground = data[idx(x, h, z)];
          let r = hash2(this.seed + 55, wx, wz), acc = 0;
          for (const d of PLANT_DEFS) {
            const p = d.plant;
            if (p.biome !== bk) continue;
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
