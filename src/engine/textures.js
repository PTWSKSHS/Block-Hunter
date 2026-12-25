// 程式繪製像素貼圖（16×16），組成圖集
import * as THREE from 'three';
import { TILE_NAMES, ATLAS_COLS, DECO_COLOR } from './blocks.js';
import { PLANTS } from '../../data/plants.js';
import { mulberry32 } from './noise.js';
import { CROPS } from './crops.js';

const S = 16;

function hex(c) { return [(c >> 16) & 255, (c >> 8) & 255, c & 255]; }
function clamp(v) { return v < 0 ? 0 : v > 255 ? 255 : v | 0; }

class Tile {
  constructor(seed) { this.px = new Uint8ClampedArray(S * S * 4); this.r = mulberry32(seed); }
  set(x, y, c, a = 255) {
    if (x < 0 || y < 0 || x >= S || y >= S) return;
    const i = (y * S + x) * 4;
    this.px[i] = c[0]; this.px[i + 1] = c[1]; this.px[i + 2] = c[2]; this.px[i + 3] = a;
  }
  // 底色加雜訊
  noise(base, amt = 18) {
    const b = hex(base);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const d = (this.r() - 0.5) * 2 * amt;
      this.set(x, y, [clamp(b[0] + d), clamp(b[1] + d), clamp(b[2] + d)]);
    }
    return this;
  }
  // 隨機斑點
  specks(color, count, size = 1) {
    const c = hex(color);
    for (let i = 0; i < count; i++) {
      const x = Math.floor(this.r() * S), y = Math.floor(this.r() * S);
      for (let dy = 0; dy < size; dy++) for (let dx = 0; dx < size; dx++) {
        const v = (this.r() - 0.5) * 20;
        this.set(x + dx, y + dy, [clamp(c[0] + v), clamp(c[1] + v), clamp(c[2] + v)]);
      }
    }
    return this;
  }
  // 礦石：在底圖上畫幾團礦點
  ore(color, color2) {
    const c = hex(color), c2 = hex(color2 || color);
    for (let i = 0; i < 5; i++) {
      const cx = 2 + Math.floor(this.r() * 12), cy = 2 + Math.floor(this.r() * 12);
      const pts = [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 0], [0, -1]];
      for (const [dx, dy] of pts) if (this.r() < 0.75) this.set(cx + dx, cy + dy, (dx + dy) % 2 ? c2 : c);
    }
    return this;
  }
  rect(x0, y0, x1, y1, color, amt = 0) {
    const c = hex(color);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const v = (this.r() - 0.5) * 2 * amt;
      this.set(x, y, [clamp(c[0] + v), clamp(c[1] + v), clamp(c[2] + v)]);
    }
    return this;
  }
  clear() { this.px.fill(0); return this; }
}

const painters = {
  grass_top: (t) => t.noise(0x5da83a, 22).specks(0x4a8f2c, 30).specks(0x74c24e, 16),
  grass_side: (t) => {
    t.noise(0x8a5a35, 16).specks(0x6e4526, 20).specks(0x9c6c44, 10);
    for (let x = 0; x < S; x++) {
      const d = 3 + Math.floor(t.r() * 3);
      for (let y = 0; y < d; y++) t.set(x, y, hex(y === d - 1 ? 0x4a8f2c : 0x5da83a));
    }
  },
  dirt: (t) => t.noise(0x8a5a35, 16).specks(0x6e4526, 24).specks(0x9c6c44, 12),
  stone: (t) => t.noise(0x8a8a8a, 14).specks(0x777777, 30, 2).specks(0x9a9a9a, 12),
  sand: (t) => t.noise(0xdccf8e, 12).specks(0xc9bb78, 20),
  water: (t) => t.noise(0x2f6fd6, 10).specks(0x4a86e4, 20, 2),
  log_side: (t) => {
    t.noise(0x6b4a2a, 10);
    for (let x = 0; x < S; x += 3) for (let y = 0; y < S; y++) if (t.r() < 0.7) t.set(x, y, hex(0x553a20));
  },
  log_top: (t) => {
    t.noise(0xb08850, 8);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
      if (d > 6.5) t.set(x, y, hex(0x6b4a2a));
      else if (Math.floor(d) % 3 === 0) t.set(x, y, hex(0x977345));
    }
  },
  leaves: (t) => {
    t.noise(0x3f8a2e, 26);
    for (let i = 0; i < 40; i++) { const x = Math.floor(t.r() * S), y = Math.floor(t.r() * S); t.px[(y * S + x) * 4 + 3] = 0; }
  },
  pine_leaves: (t) => {
    t.noise(0x2f5e3a, 20).specks(0xe8f2f4, 10);
    for (let i = 0; i < 36; i++) { const x = Math.floor(t.r() * S), y = Math.floor(t.r() * S); t.px[(y * S + x) * 4 + 3] = 0; }
  },
  planks: (t) => {
    t.noise(0xb58a52, 10);
    for (let y = 0; y < S; y += 4) for (let x = 0; x < S; x++) t.set(x, y, hex(0x8c6534));
    for (let y = 0; y < S; y += 4) { const x = (y * 5 + 3) % S; for (let k = 1; k < 4; k++) t.set(x, y + k, hex(0x8c6534)); }
  },
  coal_ore: (t) => { painters.stone(t); t.ore(0x222222, 0x3a3a3a); },
  iron_ore: (t) => { painters.stone(t); t.ore(0xd8a888, 0xbf8a68); },
  gold_ore: (t) => { painters.stone(t); t.ore(0xf2d23c, 0xffe878); },
  diamond_ore: (t) => { painters.stone(t); t.ore(0x5ee8e0, 0xa8fff8); },
  snow_top: (t) => t.noise(0xf4f8fb, 6).specks(0xdde8f0, 14),
  snow_side: (t) => {
    t.noise(0x8a5a35, 16).specks(0x6e4526, 20);
    for (let x = 0; x < S; x++) { const d = 3 + Math.floor(t.r() * 3); for (let y = 0; y < d; y++) t.set(x, y, hex(0xf0f6fa)); }
  },
  snow_block: (t) => t.noise(0xf0f6fa, 6).specks(0xdde8f0, 18),
  ice: (t) => {
    t.noise(0x9ccaf2, 8);
    for (let i = 0; i < 4; i++) { let x = Math.floor(t.r() * S), y = Math.floor(t.r() * S); for (let k = 0; k < 6; k++) { t.set(x, y, hex(0xd8ecff)); x++; y += t.r() < 0.5 ? 1 : 0; } }
    for (let i = 3; i < t.px.length; i += 4) t.px[i] = 210;
  },
  basalt: (t) => t.noise(0x3a3538, 12).specks(0x2a2628, 26, 2).specks(0x4a4448, 10),
  ash: (t) => t.noise(0x5a5050, 14).specks(0x6a5f5c, 20).specks(0x7a3a20, 6),
  lava: (t) => t.noise(0xe2561a, 20).specks(0xffa428, 26, 2).specks(0xffd84a, 10),
  bedrock: (t) => t.noise(0x404040, 30).specks(0x1e1e1e, 40, 2),
  cobble: (t) => {
    t.noise(0x7d7d7d, 10);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if ((x + (y >> 2) * 3) % 5 === 0 || y % 4 === 0) t.set(x, y, hex(0x5a5a5a));
  },
  glass: (t) => {
    t.clear();
    for (let i = 0; i < S; i++) { t.set(i, 0, hex(0xdff4ff)); t.set(i, 15, hex(0xdff4ff)); t.set(0, i, hex(0xdff4ff)); t.set(15, i, hex(0xdff4ff)); }
    t.set(4, 3, hex(0xffffff)); t.set(5, 4, hex(0xffffff)); t.set(3, 4, hex(0xffffff));
  },
  torch: (t) => {
    t.clear();
    t.rect(7, 6, 8, 15, 0x7a5228, 6);
    t.rect(7, 4, 8, 6, 0xffd040, 10);
    t.set(7, 4, hex(0xfff6b0)); t.set(8, 5, hex(0xff8a20));
  },
  table_top: (t) => { painters.planks(t); t.rect(1, 1, 14, 14, 0xa47a44, 6); for (let i = 1; i < 15; i++) { t.set(i, 7, hex(0x6b4a2a)); t.set(7, i, hex(0x6b4a2a)); } },
  table_side: (t) => { painters.planks(t); t.rect(3, 5, 6, 12, 0x6b4a2a, 4); t.rect(9, 5, 12, 8, 0x9a9a9a, 6); },
  puzzle_ore: (t) => {
    painters.stone(t);
    // 發光的問號符號
    const q = ['.###.', '#...#', '....#', '...#.', '..#..', '.....', '..#..'];
    q.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '#') { t.set(x + 5, y + 4, hex(0xb46cff)); t.set(x + 6, y + 4, hex(0xe2b8ff)); } }));
  },
  icecrystal_ore: (t) => { painters.stone(t); t.ore(0x8ee6ff, 0xe0faff); },
  firecrystal_ore: (t) => { painters.basalt(t); t.ore(0xff5a2a, 0xffb040); },
  thunder_ore: (t) => { painters.stone(t); t.ore(0xffe82a, 0x7ac8ff); },
  furnace_side: (t) => { painters.cobble(t); },
  furnace_front: (t) => { painters.cobble(t); t.rect(4, 8, 11, 13, 0x1e1e1e); t.rect(5, 11, 10, 13, 0xff8a20, 30); },
  chest_side: (t) => { t.noise(0xa0703a, 8); t.rect(0, 0, 15, 0, 0x5a3a1a); t.rect(0, 15, 15, 15, 0x5a3a1a); t.rect(0, 5, 15, 5, 0x5a3a1a); t.rect(7, 4, 8, 7, 0xd8d8d8); },
  chest_top: (t) => { t.noise(0xa0703a, 8); t.rect(1, 1, 14, 14, 0xb07e44, 6); },
  bed_top: (t) => { t.noise(0xd84848, 8); t.rect(0, 0, 15, 4, 0xf4f4f4, 4); },
  bed_side: (t) => { t.noise(0xd84848, 8); t.rect(0, 8, 15, 15, 0xb58a52, 6); },
  // 雜貨攤：紅白條紋的遮雨棚與木頭櫃台上的金幣
  shop_top: (t) => { for (let x = 0; x < 16; x++) for (let y = 0; y < 16; y++) t.set(x, y, hex(Math.floor(x / 4) % 2 ? 0xf4f0e8 : 0xd83c3c)); },
  shop_side: (t) => {
    painters.planks(t);
    for (let x = 0; x < 16; x++) for (let y = 0; y < 4; y++) t.set(x, y, hex(Math.floor(x / 4) % 2 ? 0xf4f0e8 : 0xd83c3c));
    for (let x = 0; x < 16; x++) t.set(x, 4, hex(0x8a2a2a));
    t.rect(5, 8, 10, 12, 0xf6d040, 10); t.rect(6, 9, 9, 11, 0xffe880, 6); t.set(7, 10, hex(0xb8902a));
  },
  // 營火堆：上面是火焰，側面是交叉的木柴與火光
  camp_top: (t) => {
    t.noise(0x5a3a1e, 10);
    t.rect(3, 3, 12, 12, 0xff7a20, 25); t.rect(5, 5, 10, 10, 0xffc040, 20); t.rect(7, 7, 8, 8, 0xfff0a0, 10);
  },
  // 物品圖示用：透明底的營火小圖（石頭、交叉木柴、火焰）
  camp_side: (t) => {
    t.clear();
    const fl = ['.......a........', '......aa...a....', '.....aba..aa....', '....abba.aba....', '...abbcbaabba...', '...abccbbbcba...', '..abccccbccba...', '..abcccccccba...', '...abcccccba....'];
    fl.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') t.set(x, y + 1, hex({ a: 0xe8401a, b: 0xff9a20, c: 0xffe27a }[ch])); }));
    for (let i = 0; i < 10; i++) { t.set(3 + i, 10 + (i >> 2), hex(i % 3 ? 0x8a5a2b : 0x6b4424)); t.set(3 + i, 11 + (i >> 2), hex(0x5a3a1e)); t.set(12 - i, 10 + (i >> 2), hex(i % 3 ? 0x9a6a35 : 0x6b4424)); t.set(12 - i, 11 + (i >> 2), hex(0x5a3a1e)); }
    t.rect(4, 11, 11, 12, 0xff7a20, 30);
    for (let x = 1; x < 15; x++) { t.set(x, 14, hex(x % 4 === 0 ? 0x6a6a70 : 0x8a8a90)); t.set(x, 15, hex(0x5a5a60)); }
    t.set(2, 13, hex(0x9a9aa0)); t.set(13, 13, hex(0x9a9aa0)); t.set(7, 13, hex(0x7a7a80));
  },
  // ---------- 門窗傢俱 ----------
  door_low: (t) => {
    painters.planks(t);
    for (let y = 0; y < 16; y++) { t.set(0, y, hex(0x5a3a1e)); t.set(15, y, hex(0x5a3a1e)); }
    for (let x = 0; x < 16; x++) { t.set(x, 15, hex(0x5a3a1e)); t.set(x, 7, hex(0x6b4424)); }
    t.rect(3, 9, 12, 13, 0x8a6236, 6);
    t.set(12, 3, hex(0xe0c060)); t.set(12, 4, hex(0xb8902a));
  },
  door_top: (t) => {
    painters.planks(t);
    for (let y = 0; y < 16; y++) { t.set(0, y, hex(0x5a3a1e)); t.set(15, y, hex(0x5a3a1e)); }
    for (let x = 0; x < 16; x++) t.set(x, 0, hex(0x5a3a1e));
    t.rect(3, 3, 12, 11, 0x9fd4ff, 8); t.rect(7, 3, 8, 11, 0x5a3a1e); t.rect(3, 7, 12, 7, 0x5a3a1e);
    t.set(4, 4, hex(0xffffff)); t.set(5, 4, hex(0xe8f6ff));
  },
  window: (t) => {
    t.clear();
    for (let i = 0; i < 16; i++) { for (const k of [0, 15]) { t.set(i, k, hex(0x7a5228)); t.set(k, i, hex(0x7a5228)); } t.set(i, 7, hex(0x7a5228)); t.set(7, i, hex(0x7a5228)); t.set(i, 8, hex(0x6b4424)); t.set(8, i, hex(0x6b4424)); }
    for (const [x, y] of [[2, 2], [3, 2], [2, 3], [10, 2], [11, 2], [10, 3], [2, 10], [3, 10], [2, 11], [10, 10], [11, 10], [10, 11]]) t.set(x, y, hex(0xe8f6ff));
  },
  bookshelf: (t) => {
    painters.planks(t);
    const cols = [0xb83a3a, 0x3a6ab8, 0x3a9a4a, 0xd8a83a, 0x8a4ab8, 0x3aa8a8];
    for (const y0 of [1, 9]) {
      for (let x = 1; x < 15; x++) { const c = cols[(x * 7 + y0) % cols.length]; const h = 5 + ((x * 3 + y0) % 2); for (let y = y0 + 6 - h; y < y0 + 6; y++) t.set(x, y, hex(c)); }
      for (let x = 0; x < 16; x++) t.set(x, y0 + 6, hex(0x5a3a1e));
    }
  },
  carpet: (t) => { t.noise(0xb83030, 10); for (let i = 0; i < 16; i++) { t.set(i, 1, hex(0xf0c040)); t.set(i, 14, hex(0xf0c040)); t.set(1, i, hex(0xf0c040)); t.set(14, i, hex(0xf0c040)); } t.rect(6, 6, 9, 9, 0xf0c040, 10); },
  lantern: (t) => { t.noise(0xffc850, 14); t.rect(0, 0, 15, 1, 0x3a3a40); t.rect(0, 14, 15, 15, 0x3a3a40); for (let y = 0; y < 16; y++) { t.set(0, y, hex(0x3a3a40)); t.set(15, y, hex(0x3a3a40)); } t.rect(5, 5, 10, 10, 0xfff2b0, 8); },
  pot: (t) => { t.noise(0xb8603a, 10); for (let x = 0; x < 16; x++) { t.set(x, 0, hex(0xd07a4a)); t.set(x, 1, hex(0xd07a4a)); t.set(x, 2, hex(0x8a4428)); } },
  flower: (t) => { t.noise(0xf06a9a, 16); t.rect(6, 6, 9, 9, 0xffe060, 6); },
  camp_coal: (t) => { t.noise(0x2a1a10, 10); t.specks(0xff6a1a, 26, 1); t.specks(0xffc040, 12); t.specks(0x1a1a1a, 10); },
  forge_top: (t) => { t.noise(0x4a4a50, 8); t.rect(2, 2, 13, 13, 0x2a2a30, 4); t.rect(4, 5, 11, 10, 0x8a8a94, 10); },
  forge_side: (t) => { painters.cobble(t); t.rect(3, 3, 12, 6, 0x2a2a30); t.rect(5, 4, 10, 5, 0xff6a20, 20); },
  brick: (t) => {
    t.noise(0xa84a3a, 10);
    for (let y = 0; y < S; y += 4) for (let x = 0; x < S; x++) t.set(x, y, hex(0xc8c0b0));
    for (let y = 0; y < S; y++) { const off = (y >> 2) % 2 ? 4 : 0; t.set((off) % S, y, hex(0xc8c0b0)); t.set((off + 8) % S, y, hex(0xc8c0b0)); }
  },
  mossy: (t) => { painters.cobble(t); t.specks(0x4a8a3a, 30, 2); },
  gravel: (t) => t.noise(0x8a8280, 20).specks(0x6a6260, 30, 2).specks(0xa8a0a0, 14),
  clay: (t) => t.noise(0x9aa4b4, 8),
  ruin_stone: (t) => { t.noise(0x6e7a6a, 10); for (let i = 0; i < S; i++) { t.set(i, 0, hex(0x4a544a)); t.set(0, i, hex(0x4a544a)); } t.specks(0x5a8a4a, 10); },
  ruin_glyph: (t) => {
    painters.ruin_stone(t);
    const g = ['#####', '#...#', '#.#.#', '#...#', '#####'];
    g.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '#') t.set(x + 5, y + 5, hex(0x6af0d0)); }));
  },
  ruin_gate: (t) => {
    t.noise(0x3a4a5a, 8);
    for (let i = 0; i < S; i++) { t.set(i, 0, hex(0x223040)); t.set(i, S - 1, hex(0x223040)); t.set(0, i, hex(0x223040)); t.set(S - 1, i, hex(0x223040)); }
    const g = ['..###..', '.#...#.', '.....#.', '...##..', '...#...', '.......', '...#...'];   // 問號
    g.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '#') t.set(x + 4, y + 4, hex(0xffd060)); }));
  },
  ruin_chest_side: (t) => { t.noise(0x4a6a6a, 8); t.rect(0, 0, 15, 0, 0x2a3a3a); t.rect(0, 15, 15, 15, 0x2a3a3a); t.rect(0, 5, 15, 5, 0xd8b040); t.rect(6, 4, 9, 8, 0xffe070); t.rect(7, 6, 8, 6, 0x6af0d0); },
  deep_leaves: (t) => { t.noise(0x24602a, 20).specks(0x3a7a34, 16); for (let i = 0; i < 26; i++) t.px[(Math.floor(t.r() * S) * S + Math.floor(t.r() * S)) * 4 + 3] = 0; },
  palm_leaves: (t) => {
    t.noise(0x6cb83c, 14);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const k = (x + y) % 4; if (k === 0) t.set(x, y, hex(0x4a9030)); if (k === 2 && t.r() < 0.5) t.px[(y * S + x) * 4 + 3] = 0; }
  },
  cactus_side: (t) => { t.noise(0x3f8f45, 8); for (let x = 1; x < S; x += 4) t.rect(x, 0, x, 15, 0x2f7238, 6); for (let y = 2; y < S; y += 4) for (let x = 3; x < S; x += 4) t.set(x, (y + x) % S, hex(0xf2f0c8)); },
  cactus_top: (t) => { t.noise(0x57a858, 8); t.rect(0, 0, 15, 0, 0x2f7238); t.rect(0, 15, 15, 15, 0x2f7238); t.rect(0, 0, 0, 15, 0x2f7238); t.rect(15, 0, 15, 15, 0x2f7238); t.rect(6, 6, 9, 9, 0xf07aa0, 14); },
  sandstone: (t) => { t.noise(0xd2b878, 8); for (const y of [0, 5, 10, 15]) t.rect(0, y, 15, y, 0xb99a5c, 8); t.specks(0xe4d09a, 14); },
  mud: (t) => t.noise(0x5a4634, 10).specks(0x453526, 24, 2).specks(0x6e5a44, 12),
  coral_pink: (t) => t.noise(0xf0708e, 18).specks(0xffb0c0, 24).specks(0xc84a70, 18),
  coral_blue: (t) => t.noise(0x4a8ee8, 18).specks(0xa0d0ff, 24).specks(0x2f62b8, 18),
  shroom_cap: (t) => { t.noise(0xc83c34, 10); for (const [x, y] of [[2, 2], [10, 1], [6, 7], [12, 9], [2, 11], [9, 13]]) t.rect(x, y, x + 2, y + 1, 0xfff4e0, 6); },
  glow_stone: (t) => { t.noise(0x8ff0e0, 12); for (const [x, y] of [[1, 2], [8, 0], [5, 6], [11, 8], [2, 11], [9, 13]]) t.rect(x, y, x + 3, y + 2, 0xf2fff6, 6); t.rect(0, 0, 15, 0, 0x4cc4b4); t.rect(0, 0, 0, 15, 0x4cc4b4); },
  shroom_stem: (t) => { t.noise(0xe8dcc4, 8); for (let x = 2; x < S; x += 5) t.rect(x, 0, x, 15, 0xcfc0a2, 8); },
  ruin_chest_top: (t) => { t.noise(0x4a6a6a, 8); t.rect(1, 1, 14, 14, 0x5a7a7a, 6); t.rect(6, 6, 9, 9, 0x6af0d0); },
};
for (let i = 0; i < 10; i++) {
  painters['crack' + i] = (t) => {
    t.clear();
    const r = mulberry32(999);
    const n = (i + 1) * 9;
    for (let k = 0; k < n; k++) {
      const x = Math.floor(r() * S), y = Math.floor(r() * S);
      t.set(x, y, [20, 20, 20], 200);
      if (k % 2) t.set(x + 1, y, [40, 40, 40], 180);
    }
  };
}

// 植物貼圖：照 data/plants.js 的像素圖畫（由下往上貼齊，背景透明）
for (const p of PLANTS) {
  painters['plant_' + p.id] = (t) => {
    t.clear();
    const rows = (p.pattern || []).slice(-16), off = 16 - rows.length;
    rows.forEach((row, y) => {
      for (let x = 0; x < Math.min(16, row.length); x++) {
        const c = p.palette && p.palette[row[x]];
        if (c) t.set(x, y + off, hex(parseInt(c.replace('#', ''), 16)));
      }
    });
  };
}

// 耕地：一條一條的田畦；濕的顏色比較深
for (const [name, base, dark] of [['soil', 0x9a6a42, 0x7a5030], ['soil_wet', 0x5a3a24, 0x40281a]]) {
  painters[name] = (t) => { t.noise(base, 10); for (let y = 0; y < S; y += 4) { t.rect(0, y, 15, y, dark, 8); t.rect(0, y + 1, 15, y + 1, dark, 14); } };
}
// 作物：幼苗共用一張；長大中＝成熟圖的下半部、果實還是葉子的顏色
const drawRows = (t, rows, pal) => rows.forEach((row, y) => {
  for (let x = 0; x < Math.min(16, row.length); x++) if (pal[row[x]]) t.set(x, y + 16 - rows.length, hex(parseInt(pal[row[x]].slice(1), 16)));
});
painters.crop_sprout = (t) => { t.clear(); drawRows(t, ['..l.l......l.l..', '...l...l.l..l...', '...s....l...s...', '...s....s...s...'], { l: '#8ae060', s: '#4a9a3a' }); };
for (const c of CROPS) {
  painters[`crop_${c.key}_1`] = (t) => { t.clear(); drawRows(t, c.art.slice(Math.ceil(c.art.length * 0.4)), { ...c.pal, f: c.pal.l }); };
  painters[`crop_${c.key}_2`] = (t) => { t.clear(); drawRows(t, c.art, c.pal); };
}

for (const [c, h] of Object.entries(DECO_COLOR)) painters['deco_' + c] = (t) => t.noise(h, 5);

let atlasCanvas = null;
export function buildAtlasCanvas() {
  if (atlasCanvas) return atlasCanvas;
  const c = document.createElement('canvas');
  c.width = c.height = S * ATLAS_COLS;
  const ctx = c.getContext('2d');
  TILE_NAMES.forEach((name, i) => {
    const t = new Tile(1000 + i * 77);
    const p = painters[name];
    if (p) p(t); else t.noise(0xff00ff, 0);
    const img = new ImageData(t.px, S, S);
    ctx.putImageData(img, (i % ATLAS_COLS) * S, Math.floor(i / ATLAS_COLS) * S);
  });
  atlasCanvas = c;
  return c;
}

export function buildAtlasTexture() {
  const tex = new THREE.CanvasTexture(buildAtlasCanvas());
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  return tex;
}

// 取得單一圖塊的 dataURL（給介面圖示用）
const tileURLCache = {};
export function tileDataURL(tile) {
  if (tileURLCache[tile]) return tileURLCache[tile];
  const atlas = buildAtlasCanvas();
  const c = document.createElement('canvas');
  c.width = c.height = S;
  c.getContext('2d').drawImage(atlas, (tile % ATLAS_COLS) * S, Math.floor(tile / ATLAS_COLS) * S, S, S, 0, 0, S, S);
  return (tileURLCache[tile] = c.toDataURL());
}
