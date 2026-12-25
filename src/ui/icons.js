// 物品圖示：程式繪製像素圖（16×16），快取為 dataURL
import { BLOCKS } from '../engine/blocks.js';
import { buildAtlasCanvas } from '../engine/textures.js';
import { ATLAS_COLS } from '../engine/blocks.js';
import { ITEMS } from '../game/items.js';
import { drawWeaponIcon } from '../game/weapons.js';

const cache = {};

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, ((n >> 16) & 255) * f) | 0, g = Math.min(255, ((n >> 8) & 255) * f) | 0, b = Math.min(255, (n & 255) * f) | 0;
  return `rgb(${r},${g},${b})`;
}

// 以字元圖畫像素：. 透明、a 主色、b 暗色、c 亮色、h 木柄、d 深色
const SHAPES = {
  stick: ['..............h.', '.............h..', '............h...', '...........h....', '..........h.....', '.........h......', '........h.......', '.......h........', '......h.........', '.....h..........', '....h...........', '...h............'],
  lump: ['', '', '', '.....aab........', '....aaaabb......', '...aacaaabb.....', '...acaaaaab.....', '...aaaaaabb.....', '....aaaabb......', '.....abbb.......'],
  ingot: ['', '', '', '', '', '....cccccc......', '...caaaaaab.....', '..caaaaaaaab....', '..aaaaaaaaab....', '..bbbbbbbbbb....'],
  gem: ['', '', '', '......cc........', '.....caaa.......', '....caaaab......', '...caaaaabb.....', '....aaaabb......', '.....aabb.......', '......ab........'],
  crystal: ['', '', '.......c........', '......cab.......', '......cab.......', '.....ccabb..c...', '.....caabb.cab..', '..c..caabb.cab..', '.cab.caabb.cab..', '.cab.caabb.cab..', '..bbbbbbbbbbb...'],
  egg: ['', '', '......cc........', '.....caaa.......', '....caaaab......', '....aabaab......', '...caaaaaab.....', '...aaabaaab.....', '...aaaaaabb.....', '....aaaabb......', '.....abbb.......'],
  apple: ['', '.......d........', '.......d.c......', '....aaadaaa.....', '...acaaaaaab....', '...caaaaaaab....', '...aaaaaaaab....', '...aaaaaaabb....', '....aaaaabb.....', '.....abbbb......'],
  meat: ['', '', '', '.....aaaa.......', '....acaaaab.....', '...acaaaaaab....', '...aaaaaaaab.cc.', '....aaaaaabbcc..', '.....abbbbb.....'],
  bread: ['', '', '', '', '....cccccc......', '...caaaaaaab....', '..caaaaaaaaab...', '..abbbbbbbbbb...'],
  coin: ['', '', '.....cccc.......', '....caaaab......', '...caabbaab.....', '...cabaabab.....', '...cabaabab.....', '...caabbaab.....', '....aaaabb......', '.....bbbb.......'],
  door: ['....bbbbbbb.....', '....baaaaab.....', '....bcccccb.....', '....bcbcbcb.....', '....bcccccb.....', '....bbbbbbb.....', '....baaaaab.....', '....baaaagb.....', '....baaaaab.....', '....baaaaab.....', '....baaaaab.....', '....bbbbbbb.....'],
  fence: ['', '..a.....a.....a.', '.cac...cac...cac', '.aaaaaaaaaaaaaaa', '.bab...bab...bab', '..a.....a.....a.', '.aaaaaaaaaaaaaaa', '.bab...bab...bab', '..a.....a.....a.', '..a.....a.....a.', '..b.....b.....b.'],
  stool: ['', '', '', '..cccccccccc....', '..aaaaaaaaaa....', '..bbbbbbbbbb....', '...a......a.....', '...a......a.....', '...a......a.....', '...b......b.....', '...b......b.....'],
  table: ['', '', '.cccccccccccccc.', '.aaaaaaaaaaaaaa.', '.bbbbbbbbbbbbbb.', '..a..........a..', '..a..........a..', '..a..........a..', '..a..........a..', '..b..........b..', '..b..........b..'],
  lantern: ['......dd........', '.....d..d.......', '....dddddd......', '....dggggd......', '....dgaagd......', '....dgaagd......', '....dggggd......', '....dddddd......'],
  pot: ['......g.........', '.....ggg..h.....', '......g..hh.....', '.......hhh......', '.......h........', '....aaaaaa......', '....cccccc......', '.....aaaa.......', '.....aaaa.......', '.....bbbb.......'],
  rug: ['', '', '.gggggggggggggg.', '.gaaaaaaaaaaaag.', '.gaaaaggaaaaaag.', '.gaaaaggaaaaaag.', '.gaaaaaaaaaaaag.', '.gggggggggggggg.'],
  potion: ['......hh........', '......dd........', '.......d........', '......aaa.......', '.....acaaa......', '....aacaaaa.....', '....aaaaaaa.....', '....aaaaaab.....', '.....aaaab......', '......bbb.......'],
  rope: ['', '......aab.......', '....ab...ab.....', '...a.......a....', '...a.......a....', '....ab...ab.....', '......aab.......', '.......a........', '........a.......', '.........ab.....', '..........ab....'],
  feed: ['', '', '....c.c.c.......', '...caaaaab......', '..caaaaaaab.....', '..aabaabaab.....', '..aaaaaaaab.....', '...aaaaaab......', '....bbbbb.......'],
  shield: ['', '...dddddddd....', '..daaaaaaaad...', '..daaaccaaad...', '..daacggcaad...', '..daacggcaad...', '..daaaccaaad...', '...daaaaaad....', '....daaaad.....', '.....daad......', '......dd.......'],
  backpack: ['', '.....hhhh......', '....h....h.....', '...aaaaaaaa....', '..aaaaaaaaab...', '..acaddddaab...', '..aaadggdaab...', '..aaaddddaab...', '..aaaaaaaaab...', '..aaaaaaaaab...', '...bbbbbbbb....'],
  necklace: ['', '...d.......d....', '....d.....d.....', '.....d...d......', '......d.d.......', '.......c........', '......cac.......', '.....cagac......', '......cac.......', '.......c........'],
  ring: ['', '', '......gg........', '.....gccg.......', '....aaaaaa......', '...a......a.....', '...a......a.....', '...a......a.....', '....aaaaaa......'],
  leggings: ['', '...ccccccc......', '...aaaaaaab.....', '...aaa.aaab.....', '...aab.aaab.....', '...aab.aaab.....', '...aab.aaab.....', '...aab.aaab.....', '...bbb.bbbb.....'],
  pickaxe: ['...ccaaaaab.....', '..ca......ab....', '.c.....h...ab...', '.......h....b...', '......h.........', '.....h..........', '....h...........', '...h............', '..h.............', '.h..............'],
  axe: ['......caa.......', '.....caaab......', '.....caaah......', '......abh.......', '.......h........', '......h.........', '.....h..........', '....h...........', '...h............', '..h.............'],
  hoe: ['.....caaaab.....', '.....aab..hb....', '.....ab...h.....', '.........h......', '........h.......', '.......h........', '......h.........', '.....h..........', '....h...........', '...h............', '..h.............'],
  seeds: ['', '', '', '.....ca.........', '.....ab...ca....', '..........ab....', '...ca...........', '...ab...ca......', '........ab......', '.....ca.....ca..', '.....ab.....ab..'],
  can: ['', '......dddd......', '.....d....d.....', '.c..aaaaaaa.d...', '.ca.acaaaab..d..', '..caaaaaaab..d..', '...caaaaaab.d...', '....aaaaaabd....', '....aaaaaab.....', '....bbbbbbb.....'],
  scrap: ['', '', '....aaaa........', '...accaaa.......', '...acaabaaa.....', '...aabaaaaaa....', '....abaabaaa....', '....aaabbaa.....', '...aaaaaba......', '....aaabaa......', '.....aaaa.......', '......aa........'],
  rail: ['..aa......aa....', 'hhaahhhhhhaahh..', '..ab......ab....', '..aa......aa....', 'hhaahhhhhhaahh..', '..ab......ab....', '..aa......aa....', 'hhaahhhhhhaahh..', '..ab......ab....', '..aa......aa....', 'hhaahhhhhhaahh..', '..ab......ab....', '..aa......aa....', 'hhaahhhhhhaahh..', '..ab......ab....'],
  cart: ['', '', '', '.c............c.', '.aa..........ab.', '.aaaaaaaaaaaaab.', '.acccccccccccab.', '..aaaaaaaaaaab..', '..abbbbbbbbbbb..', '...bbbbbbbbbb...', '...dgd....dgd...', '...ddd....ddd...'],
  glider: ['', '', '......cccc......', '....ccaaaacc....', '..ccaaabbaaacc..', '.caaaabbbbaaaac.', 'caaab..hh..baaac', 'ab....h..h....ba', '......h..h......', '.......hh.......'],
  scroll: ['', '', '..bbbbbbbbbbbb..', '..cccccccccccc..', '...aaaaaaaaba...', '...abaaaaaaaa...', '...aabaaababa...', '...aaabbaaba....', '...aaaaaababa...', '...aaaaaaaaaa...', '..cccccccccccc..', '..bbbbbbbbbbbb..'],
  plan: ['', '', '.bbbbbbbbbbbbb..', '.baaaaaaaaaaab..', '.baaaaacaaaaab..', '.baaaacccaaaab..', '.baaacacacaaab..', '.baacccccccaab..', '.baacaaaaacaab..', '.baacacccacaab..', '.baacacacacaab..', '.baacccccccaab..', '.baaaaaaaaaaab..', '.bbbbbbbbbbbbb..'],
  rod: ['............hd..', '...........h.d..', '..........h..d..', '.........h...d..', '........h....d..', '.......h.....d..', '......h......a..', '.....h......a...', '....hd...a.a....', '...hdd....a.....', '..h.............', '.h..............'],
  fish: ['', '', '......bb........', '....aaaaab...b..', '..ccaaaaaab.ab..', '.cdcaaaaaaaaab..', '.caaaaaaaaaaab..', '..aaaaaaaab.ab..', '....aabbb....b..', '......bb........'],
  shovel: ['..........cab...', '.........caab...', '.........aab....', '........hbb.....', '.......h........', '......h.........', '.....h..........', '....h...........', '...h............', '..h.............'],
  sword: ['............ca..', '...........cab..', '..........cab...', '.........cab....', '........cab.....', '.......cab......', '..d..cab........', '...dcab.........', '....dd..........', '...h.dd.........', '..h.............', '.h..............'],
  hammer: ['......caaab.....', '......caaab.....', '......caaab.....', '.......bhb......', '.......h........', '......h.........', '.....h..........', '....h...........', '...h............', '..h.............'],
  bow: ['.......hhh......', '.....hh...c.....', '....h......c....', '...h........c...', '..h.........c...', '..h.........c...', '...h........c...', '....h......c....', '.....hh...c.....', '.......hhh......'],
  torch: ['', '.......c........', '......cac.......', '......aaa.......', '.......h........', '.......h........', '.......h........', '.......h........', '.......h........', '.......h........'],
  scale: ['', '', '....cccc........', '...caaaab.......', '..caaaaaab......', '..aacaaaab......', '..aaaaaaab......', '...aaaaab.......', '....abbb........'],
  horn: ['', '..........c.....', '.........ca.....', '........cab.....', '.......cab......', '......caab......', '.....caab.......', '....caab........', '...aaab.........', '...bbb..........'],
  helmet: ['', '', '....cccccc......', '...caaaaaab.....', '..caaaaaaaab....', '..aab....aab....', '..aab....aab....', '..bb......bb....'],
  chest_armor: ['', '..ca......ab....', '..caaaaaaaab....', '...caaaaaab.....', '...aaaaaaab.....', '...aaaaaaab.....', '...aaaaaaab.....', '....bbbbbb......'],
  charm: ['', '......dd........', '.....d..d.......', '......dd........', '.....caab.......', '....caaaab......', '....aacaab......', '....aaaaab......', '.....abbb.......', '......bb........'],
  boots: ['', '', '', '...cab..cab.....', '...aab..aab.....', '...aab..aab.....', '..aaab.aaab.....', '..bbbb.bbbb.....'],
};

function drawShape(ctx, shape, color) {
  const rows = SHAPES[shape];
  if (!rows) { ctx.fillStyle = color; ctx.fillRect(4, 4, 8, 8); return; }
  const off = Math.floor((16 - rows.length) / 2);
  const pal = { a: color, b: shade(color, 0.65), c: shade(color, 1.35), h: '#7a5228', d: '#4a4a4a', g: '#ffd84a' };
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.' || !pal[ch]) continue;
      ctx.fillStyle = pal[ch];
      ctx.fillRect(x, y + (shape === 'stick' || shape === 'sword' || shape.endsWith('axe') || shape === 'shovel' || shape === 'hammer' || shape === 'pickaxe' ? 2 : off), 1, 1);
    }
  });
}

// 方塊圖示：畫成小小的立體方塊
function drawBlock(ctx, blockId) {
  const b = BLOCKS[blockId];
  const atlas = buildAtlasCanvas();
  const tileXY = (t) => [(t % ATLAS_COLS) * 16, Math.floor(t / ATLAS_COLS) * 16];
  const c = ctx.canvas;
  c.width = c.height = 48;
  ctx.imageSmoothingEnabled = false;
  // 上面
  ctx.save();
  ctx.setTransform(1.5, 0.75, -1.5, 0.75, 24, 2);
  ctx.drawImage(atlas, ...tileXY(b.tex.top), 16, 16, 0, 0, 16, 16);
  ctx.restore();
  // 左面
  ctx.save();
  ctx.setTransform(1.5, 0.75, 0, 1.5, 0, 14);
  ctx.drawImage(atlas, ...tileXY(b.tex.side), 16, 16, 0, 0, 16, 16);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, 0, 16, 16);
  ctx.restore();
  // 右面
  ctx.save();
  ctx.setTransform(1.5, -0.75, 0, 1.5, 24, 26);
  ctx.drawImage(atlas, ...tileXY(b.tex.front), 16, 16, 0, 0, 16, 16);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, 16, 16);
  ctx.restore();
}

export function iconURL(itemId) {
  if (cache[itemId]) return cache[itemId];
  return (cache[itemId] = iconCanvas(itemId).toDataURL());
}

// 16×16 的圖示畫布（拿在手上的立體模型也用它）
const canvasCache = {};
export function iconCanvas(itemId) {
  if (canvasCache[itemId]) return canvasCache[itemId];
  const it = ITEMS[itemId];
  const c = document.createElement('canvas');
  c.width = c.height = 16;
  const ctx = c.getContext('2d');
  if (!it) { ctx.fillStyle = '#f0f'; ctx.fillRect(0, 0, 16, 16); }
  else if (it.icon && it.icon.block !== undefined) {
    const b = BLOCKS[it.icon.block];
    const flat = b.boxes && b.boxes.every((q) => q[4] <= 0.15);
    if (b.shape === 'rail') drawShape(ctx, 'rail', '#a8afbb');
    else if (flat) {
      // 很扁的機關（壓力板、導線、尖刺板）：從正上方看
      for (const [x0, , z0, x1, , z1, , col] of b.boxes) { ctx.fillStyle = '#' + col.toString(16).padStart(6, '0'); ctx.fillRect(Math.round(x0 * 16), Math.round(z0 * 16), Math.max(1, Math.round((x1 - x0) * 16)), Math.max(1, Math.round((z1 - z0) * 16))); }
    } else if (b.boxes) {
      // 節日擺飾：從正面看過去，由後往前一塊一塊畫
      const css = (h, k) => `rgb(${[16, 8, 0].map((s) => Math.min(255, ((h >> s) & 255) * k) | 0).join(',')})`;
      for (const [x0, y0, , x1, y1, z1, , col] of [...b.boxes].sort((p, q) => p[5] - q[5])) {
        ctx.fillStyle = css(col, 0.72 + z1 * 0.3);
        const X = Math.round(x0 * 16), Y = Math.round(16 - y1 * 16), W = Math.max(1, Math.round((x1 - x0) * 16)), H = Math.max(1, Math.round((y1 - y0) * 16));
        ctx.fillRect(X, Y, W, H);
        ctx.fillStyle = css(col, 0.95 + z1 * 0.3); ctx.fillRect(X, Y, W, 1);
      }
    } else if (b.alpha || b.shape !== 'cube') {
      // 透明方塊直接用平面貼圖
      const atlas = buildAtlasCanvas();
      ctx.drawImage(atlas, (b.tex.side % ATLAS_COLS) * 16, Math.floor(b.tex.side / ATLAS_COLS) * 16, 16, 16, 0, 0, 16, 16);
    } else drawBlock(ctx, it.icon.block);
  } else if (it.weapon && !(it.icon && it.icon.custom)) drawWeaponIcon(ctx, it);
  else if (it.icon) drawShape(ctx, it.icon.shape, it.icon.color || '#ccc');
  return (canvasCache[itemId] = c);
}
