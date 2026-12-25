// 世界奇景：放大的世界裡，每一種地面地形各有一座看得很遠的大地標（純計算，Worker 也會用，不能 import three）
import { B } from './blocks.js';
import { hash2 } from './noise.js';

// 名稱四個字；far：離出生地多遠（格）；fact：第一次找到時的小知識
export const WONDERS = [
  { id: 'w_ring', name: '巨人石環', biome: 0, far: [600, 1300], fact: '世界上有些古老的石環，石頭排列的方向和夏至的日出有關，古人可能用它來觀察季節。' },
  { id: 'w_tree', name: '千年神木', biome: 4, far: [700, 1700], fact: '樹木每年長一圈年輪，數一數年輪就能知道樹的年齡。台灣的高山上也有上千歲的紅檜神木。' },
  { id: 'w_ship', name: '擱淺古船', biome: 6, far: [800, 2000], fact: '大航海時代的帆船靠風力前進，船員用羅盤和星星辨認方向。' },
  { id: 'w_spire', name: '冰晶尖塔', biome: 1, far: [1000, 2200], fact: '水結成冰時體積會變大，所以冰的密度比水小，會浮在水面上。' },
  { id: 'w_tower', name: '沙海方塔', biome: 5, far: [1100, 2400], fact: '沙漠白天很熱、晚上很冷，因為沙子升溫和降溫都很快，空氣裡的水氣也很少。' },
  { id: 'w_altar', name: '水上祭壇', biome: 7, far: [1300, 2600], fact: '溼地像一塊大海綿，下大雨時能吸水，也能過濾髒水，是許多動物的家。' },
  { id: 'w_arch', name: '黑曜拱門', biome: 2, far: [1600, 3000], fact: '岩漿流出地面、很快冷卻，就會變成火成岩。玄武岩和黑曜石都是火成岩。' },
];
export const WONDER_R = 9;

export function wonderFromId(id, x, z, y) {
  const d = WONDERS.find((w) => w.id === id);
  return d ? { ...d, x, z, y, wonder: true, R: WONDER_R } : null;
}

export function buildWonder(r) {
  const L = [], put = (x, y, z, id) => L.push(x, y, z, id);
  const rnd = (a, b, c) => hash2(r.x * 7 + a, r.z * 13 + b, c);
  const T = 9;
  const disc = (y, rad, id) => { for (let x = -rad; x <= rad; x++) for (let z = -rad; z <= rad; z++) if (x * x + z * z <= rad * rad + 1) put(x, y, z, id); };
  switch (r.id) {
    case 'tower': {
      // 試煉之塔：一樓是 15×15 的試煉大廳（z = 8 的門永遠開著），上面是越來越細的塔身與塔頂
      const wall = (x, y, z) => (rnd(x + y * 5, z * 3 + y, 9) < 0.18 ? B.MOSSY : B.RUIN);
      for (let x = -9; x <= 9; x++) for (let z = -9; z <= 9; z++) { put(x, 0, z, B.RUIN); put(x, -1, z, B.RUIN); }
      for (let y = 1; y <= 8; y++) for (let x = -8; x <= 8; x++) for (let z = -8; z <= 8; z++) {
        const e = Math.max(Math.abs(x), Math.abs(z));
        if (y === 8) { put(x, y, z, x % 4 === 0 && z % 4 === 0 && e < 8 ? B.GLOW : B.RUIN); continue; }
        if (e < 8) { put(x, y, z, B.AIR); continue; }
        if (z === 8 && Math.abs(x) <= 1 && y <= 3) { put(x, y, z, B.AIR); continue; }
        put(x, y, z, (y === 2 || y === 5) && (x + z) % 2 === 0 ? B.RUIN_GLYPH : B.RUIN);
      }
      for (let y = 9; y <= 21; y++) {
        const k = y < 13 ? 6 : y < 18 ? 5 : 4;
        for (let x = -k; x <= k; x++) for (let z = -k; z <= k; z++) {
          const e = Math.max(Math.abs(x), Math.abs(z));
          if (e === k || y === 21 || y === 9) put(x, y, z, y % 4 === 0 && (x === 0 || z === 0) ? B.RUIN_GLYPH : wall(x, y, z));
        }
      }
      for (const [x, z] of [[-4, -4], [4, -4], [-4, 4], [4, 4], [0, 4], [0, -4], [4, 0], [-4, 0]]) put(x, 22, z, B.RUIN);
      for (let y = 22; y <= 24; y++) put(0, y, 0, y === 24 ? B.GLOW : B.RUIN_GLYPH);
      for (const s of [-1, 1]) for (let y = 1; y <= 5; y++) put(s * 3, y, 9, y === 5 ? B.RUIN_GLYPH : B.RUIN);   // 門柱
      put(0, 1, -7, B.RUIN); put(0, 2, -7, B.RUIN_GATE);                                                    // 挑戰石
      break;
    }
    case 'w_ring': {
      // 十二根大石柱圍成一圈，兩兩用橫樑相連，中間一座石台
      disc(0, 8, B.GRAVEL);
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2, x = Math.round(Math.cos(a) * 7), z = Math.round(Math.sin(a) * 7);
        for (let y = 1; y <= 7; y++) { put(x, y, z, B.RUIN); put(x + (Math.abs(z) > 4 ? 1 : 0), y, z + (Math.abs(z) > 4 ? 0 : 1), y % 3 ? B.RUIN : B.MOSSY); }
        if (i % 2 === 0) {
          const b = (i + 1) / 12 * Math.PI * 2, x2 = Math.round(Math.cos(b) * 7), z2 = Math.round(Math.sin(b) * 7);
          for (let k = 0; k <= 8; k++) for (const h of [8, 9]) put(Math.round(x + (x2 - x) * k / 8), h, Math.round(z + (z2 - z) * k / 8), B.RUIN);
        }
      }
      for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) put(x, 1, z, B.RUIN);
      put(0, 2, 0, B.RUIN_GLYPH);
      break;
    }
    case 'w_tree': {
      // 樹幹 5×5（去掉四角），樹根往外伸，頂上三層大樹冠；樹腳有一個樹洞
      const H = 20;
      for (let y = 1; y <= H; y++) for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) {
        if (Math.abs(x) === 2 && Math.abs(z) === 2) continue;
        if (y > 12 && Math.max(Math.abs(x), Math.abs(z)) === 2) continue;
        if (y <= 3 && Math.abs(x) <= 1 && z >= -1) { put(x, y, z, y === 3 && x === 0 && z === 0 ? B.LANTERN : B.AIR); continue; }
        put(x, y, z, B.LOG);
      }
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) for (let k = 3; k <= 6; k++) for (let y = 0; y <= Math.max(1, 5 - k); y++) put(Math.round(dx * k * (dz && dx ? 0.75 : 1)), y, Math.round(dz * k * (dz && dx ? 0.75 : 1)), B.LOG);
      for (const [cy, rad, ry] of [[14, 8, 2], [18, 7, 2], [22, 5, 2]]) for (let dy = -ry; dy <= ry; dy++) for (let x = -rad; x <= rad; x++) for (let z = -rad; z <= rad; z++) {
        const d = (x * x + z * z) / (rad * rad) + dy * dy / (ry * ry + 1);
        if (d > 1 || (d > 0.75 && rnd(x + dy * 31, z, 3) < 0.35) || (cy + dy <= H && Math.max(Math.abs(x), Math.abs(z)) <= 1)) continue;
        put(x, cy + dy, z, B.DEEP_LEAVES);
      }
      for (const [x, z] of [[5, 2], [-4, 4], [2, -6], [-6, -2]]) { put(x, 11, z, B.FENCE); put(x, 10, z, B.LANTERN); }
      break;
    }
    case 'w_ship': {
      // 船身沿 x 方向，船頭翹起來；三層船板、甲板、兩根桅杆與破掉的帆
      for (let x = -9; x <= 9; x++) {
        const w = x > 6 ? 9 - x : x < -7 ? 2 : 3, up = x > 5 ? x - 5 : x < -6 ? 2 : 0;
        for (let y = 0; y <= 4 + up; y++) {
          const ww = y === 0 ? Math.max(0, w - 1) : w;
          for (let z = -ww; z <= ww; z++) {
            const side = Math.abs(z) === ww;
            if (side && rnd(x, y * 17 + z, 4) < 0.1) continue;       // 破洞
            if (side) put(x, y, z, y === 2 ? B.LOG : B.PLANKS);
            else if (y === 0 || y === 3) put(x, y, z, B.PLANKS);
            else put(x, y, z, B.AIR);
          }
        }
      }
      for (const [mx, h] of [[-3, 15], [3, 13]]) {
        for (let y = 4; y <= h; y++) put(mx, y, 0, B.LOG);
        for (let z = -4; z <= 4; z++) put(mx, h - 2, z, B.LOG);
        for (let y = 7; y < h - 2; y++) for (let z = -3; z <= 3; z++) if (rnd(y * 7 + mx, z, 6) > 0.28) put(mx + 1, y, z, B.SNOW_BLOCK);
      }
      put(-7, 6, 0, B.LANTERN); put(0, 4, 2, B.LANTERN);
      break;
    }
    case 'w_spire':
      // 冰做的尖塔：越往上越細，旁邊有幾根小冰柱
      for (let y = 0; y <= 24; y++) { const rad = Math.max(0, Math.round(4.2 * (1 - y / 25))); disc(y, rad, y % 6 === 5 ? B.SNOW_BLOCK : B.ICE); }
      for (let i = 0; i < 7; i++) {
        const a = i / 7 * Math.PI * 2 + 0.3, x = Math.round(Math.cos(a) * 7), z = Math.round(Math.sin(a) * 7), h = 3 + Math.floor(rnd(i, 2, 1) * 6);
        for (let y = 1; y <= h; y++) { put(x, y, z, B.ICE); if (y < h / 2) { put(x + 1, y, z, B.ICE); put(x, y, z + 1, B.ICE); } }
      }
      for (const y of [6, 12, 18]) for (const s of [-1, 1]) { const k = Math.round(4.2 * (1 - y / 25)); put(k * s, y, 0, B.LANTERN); put(0, y, k * s, B.LANTERN); }
      break;
    case 'w_tower':
      // 階梯狀方塔，四面有樓梯，塔頂小屋
      for (let s = 0; s < 6; s++) {
        const e = 8 - s;
        for (let y = 1 + s * 2; y <= 2 + s * 2; y++) for (let x = -e; x <= e; x++) for (let z = -e; z <= e; z++) {
          const edge = Math.max(Math.abs(x), Math.abs(z)) === e;
          const stair = Math.min(Math.abs(x), Math.abs(z)) <= 1;
          if (edge && stair && y === 2 + s * 2) { put(x, y, z, B.AIR); continue; }   // 樓梯：每階高一格
          put(x, y, z, edge && y % 2 === 0 && (x + z) % 3 === 0 ? B.RUIN_GLYPH : B.SANDSTONE);
        }
      }
      for (let y = 13; y <= 16; y++) for (const [x, z] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) put(x, y, z, B.SANDSTONE);
      for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) { put(x, 17, z, B.SANDSTONE); if (Math.abs(x) < 2 && Math.abs(z) < 2) put(x, 18, z, B.SANDSTONE); }
      put(0, 13, 0, B.RUIN_GLYPH); put(0, 19, 0, B.LANTERN);
      break;
    case 'w_altar':
      // 一圈淺水圍著石台，四座小橋、四根高柱
      for (let x = -T; x <= T; x++) for (let z = -T; z <= T; z++) {
        const m = Math.max(Math.abs(x), Math.abs(z)), bridge = Math.min(Math.abs(x), Math.abs(z)) <= 1;
        if (m >= 4 && m <= 7) { put(x, -2, z, B.MUD); put(x, -1, z, B.WATER); put(x, 0, z, bridge ? B.PLANKS : B.WATER); }
        else put(x, 0, z, m <= 3 ? B.RUIN : B.MOSSY);
      }
      for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) put(x, 1, z, B.RUIN);
      for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) put(x, 2, z, B.RUIN);
      put(0, 3, 0, B.RUIN_GLYPH);
      for (const [x, z] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) { for (let y = 1; y <= 8; y++) put(x, y, z, y === 5 ? B.RUIN_GLYPH : B.RUIN); put(x, 9, z, B.LANTERN); }
      break;
    default:
      // 黑曜拱門：兩支大柱子往上彎成一個大拱，拱頂掛著燈
      for (let i = 0; i <= 60; i++) {
        const a = i / 60 * Math.PI, x = Math.round(Math.cos(a) * 7), y = Math.round(Math.sin(a) * 15);
        for (let dx = -1; dx <= 1; dx++) for (let z = -1; z <= 1; z++) for (let dy = 0; dy <= 1; dy++) put(x + dx, y + dy, z, (i + z) % 13 === 0 ? B.RUIN_GLYPH : B.BASALT);
      }
      for (let y = 12; y <= 14; y++) put(0, y, 0, y === 12 ? B.LANTERN : B.FENCE);
      for (const s of [-1, 1]) for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) for (let y = 0; y <= 2; y++) if (Math.max(Math.abs(x), Math.abs(z)) + y <= 3) put(7 * s + x, y, z, B.BASALT);
  }
  return L;
}
