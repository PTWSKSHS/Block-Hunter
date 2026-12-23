// 小地圖：右上角顯示走過的地形、玩家方向、重生點、營火堆、商店、大型魔物巢穴與重生倒數
// 按 M 或點小地圖可以放大成大地圖；＋／－ 縮放。只顯示探索過的區域（以 chunk 為單位記錄）。
import { SEA_LEVEL } from '../engine/blocks.js';
import { BIOME } from '../engine/worldgen.js';

const DAY_LENGTH = 600;          // 與 main.js 相同：一天 10 分鐘
const ZOOMS = [0.5, 1, 2, 3];    // 每一格方塊佔幾個像素
const TILE = 16;

export function setupMinimap(game) {
  const wrap = document.createElement('div');
  wrap.id = 'minimap';
  wrap.innerHTML = `<canvas width="180" height="180"></canvas>
    <div class="mm-btns"><button data-z="-1" title="縮小">－</button><button data-z="1" title="放大">＋</button><button data-big title="大地圖（M）">⛶</button><button class="mm-close" data-close>✕ 關閉地圖</button></div>
    <div class="mm-boss"></div>`;
  document.getElementById('hud').appendChild(wrap);
  const cv = wrap.querySelector('canvas');
  const ctx = cv.getContext('2d');
  const bossEl = wrap.querySelector('.mm-boss');
  let zoomI = 1, big = false;
  let explored = new Set();
  const tiles = new Map();         // chunk key → 16×16 小畫布
  let seedOfTiles = null;

  const stop = (e) => { e.stopPropagation(); };
  wrap.addEventListener('mousedown', stop);
  wrap.addEventListener('touchstart', stop, { passive: true });
  wrap.querySelectorAll('[data-z]').forEach((b) => b.addEventListener('click', (e) => {
    e.stopPropagation(); zoomI = Math.max(0, Math.min(ZOOMS.length - 1, zoomI + Number(b.dataset.z))); draw();
  }));
  wrap.querySelector('[data-big]').addEventListener('click', (e) => { e.stopPropagation(); toggleBig(); });
  wrap.querySelector('[data-close]').addEventListener('click', (e) => { e.stopPropagation(); if (big) toggleBig(); });
  cv.addEventListener('click', (e) => {
    if (!big) return toggleBig();
    // 大地圖：點地圖位置 → 魔法傳送
    if (!game.teleport || !game.player) return;
    const r = cv.getBoundingClientRect();
    const W = cv.width, z = ZOOMS[zoomI] * 1.5;
    const sx = (e.clientX - r.left) * (W / r.width), sy = (e.clientY - r.top) * (W / r.height);
    const x = game.player.pos.x + (sx - W / 2) / z, wz = game.player.pos.z + (sy - W / 2) / z;
    game.teleport.magic(x, wz, explored.has(Math.floor(x / TILE) + ',' + Math.floor(wz / TILE)));
  });

  function toggleBig() {
    big = !big;
    wrap.classList.toggle('big', big);
    // 大地圖大小：扣掉上方按鈕列，手機上也要整張放得下
    const s = big ? Math.max(200, Math.round(Math.min(innerWidth - 24, innerHeight - 80, 900))) : 180;
    wrap.scrollTop = 0;
    cv.width = cv.height = s;
    if (big && game.input.locked) document.exitPointerLock && document.exitPointerLock();
    draw();
  }

  // 一個 chunk 的地形顏色（由種子直接算，不需要 chunk 已載入）
  function tileFor(cx, cz) {
    const k = cx + ',' + cz;
    let t = tiles.get(k);
    if (t) return t;
    const gen = game.world.gen;
    t = document.createElement('canvas'); t.width = t.height = TILE;
    const tc = t.getContext('2d');
    const img = tc.createImageData(TILE, TILE);
    for (let z = 0; z < TILE; z++) for (let x = 0; x < TILE; x++) {
      const wx = cx * TILE + x, wz = cz * TILE + z;
      const h = gen.heightAt(wx, wz), b = gen.biomeAt(wx, wz);
      let c;
      if (b === BIOME.LAVA) c = h < 25 ? [230, 90, 30] : [96, 88, 86];
      else if (b === BIOME.SWAMP) c = h < SEA_LEVEL ? [74, 104, 96] : [104, 122, 62];
      else if (b === BIOME.COAST && h < SEA_LEVEL) c = h > 20 ? [84, 178, 214] : [48, 136, 206];
      else if (h < SEA_LEVEL) c = b === BIOME.SNOW ? [170, 210, 240] : [52, 104, 196];
      else if (h <= SEA_LEVEL + 1 || (b === BIOME.COAST && h <= SEA_LEVEL + 5)) c = [216, 200, 138];
      else if (b === BIOME.SNOW) c = [232, 238, 245];
      else if (b === BIOME.FOREST) c = [44, 104, 46];
      else if (b === BIOME.DESERT) c = [226, 194, 120];
      else c = [86, 150, 60];
      const shade = 0.75 + Math.min(1, Math.max(0, (h - 20) / 30)) * 0.45;
      const i = (z * TILE + x) * 4;
      img.data[i] = Math.min(255, c[0] * shade); img.data[i + 1] = Math.min(255, c[1] * shade); img.data[i + 2] = Math.min(255, c[2] * shade); img.data[i + 3] = 255;
    }
    tc.putImageData(img, 0, 0);
    tiles.set(k, t);
    return t;
  }

  // 大型魔物巢穴（之後多隻魔物時，game.nests 可以放多個）
  function nests() {
    if (game.nests) return game.nests;
    return game.nest ? [{ key: 'mossbeast', name: '苔岩巨獸', x: game.nest.x, z: game.nest.z }] : [];
  }
  function respawnLeft(key, days = 2) {
    const st = game.bossState && game.bossState[key];
    if (!st || st.defeatedDay === null || st.defeatedDay === undefined) return 0;
    const left = (st.defeatedDay + days - (game.day + game.time)) * DAY_LENGTH;
    return Math.max(0, left);
  }
  const fmt = (s) => { s = Math.ceil(s); const m = Math.floor(s / 60); return m > 0 ? `${m} 分 ${s % 60} 秒` : `${s} 秒`; };

  function draw() {
    if (!game.world || !game.player) return;
    if (seedOfTiles !== game.seed) { tiles.clear(); seedOfTiles = game.seed; }
    const W = cv.width, z = ZOOMS[zoomI] * (big ? 1.5 : 1);
    const p = game.player.pos;
    ctx.fillStyle = '#10131a'; ctx.fillRect(0, 0, W, W);
    const half = W / 2 / z;                    // 半徑（方塊）
    const cx0 = Math.floor((p.x - half) / TILE), cx1 = Math.floor((p.x + half) / TILE);
    const cz0 = Math.floor((p.z - half) / TILE), cz1 = Math.floor((p.z + half) / TILE);
    ctx.imageSmoothingEnabled = false;
    let made = 0;
    for (let cz = cz0; cz <= cz1; cz++) for (let cx = cx0; cx <= cx1; cx++) {
      const k = cx + ',' + cz;
      if (!explored.has(k)) continue;
      if (!tiles.has(k) && made++ > 12) continue;   // 每次最多新算 12 塊，避免卡頓
      const sx = W / 2 + (cx * TILE - p.x) * z, sy = W / 2 + (cz * TILE - p.z) * z;
      ctx.drawImage(tileFor(cx, cz), sx, sy, TILE * z + 0.5, TILE * z + 0.5);
    }
    const toS = (x, wz) => [W / 2 + (x - p.x) * z, W / 2 + (wz - p.z) * z];
    const fs = big ? 22 : 15;
    const mark = (x, wz, icon, label) => {
      let [sx, sy] = toS(x, wz);
      const out = sx < 8 || sy < 8 || sx > W - 8 || sy > W - 8;
      sx = Math.max(10, Math.min(W - 10, sx)); sy = Math.max(10, Math.min(W - 10, sy));
      ctx.globalAlpha = out ? 0.6 : 1;
      ctx.font = `${fs}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(icon, sx, sy);
      if (label && (big || !out)) {
        ctx.font = `bold ${big ? 14 : 11}px sans-serif`;
        ctx.lineWidth = 3; ctx.strokeStyle = '#000'; ctx.fillStyle = '#fff';
        ctx.strokeText(label, sx, sy + fs * 0.85); ctx.fillText(label, sx, sy + fs * 0.85);
      }
      ctx.globalAlpha = 1;
    };
    // 營火堆、商店
    const camps = (game.growth && game.growth.d && game.growth.d.camps) || [];
    for (const c of camps) mark(c.x + 0.5, c.z + 0.5, '🔥', big ? c.name : '');
    if (game.teleport) for (const t of game.teleport.points) mark(t.x, t.z, game.teleport.active.has(t.id) ? '🌀' : '⚪', big ? t.name : '');
    // 遺跡：探索過、而且在畫面內才顯示
    // 瞭望高塔蓋好後：青苔村 600 格內的遺跡都會標出來
    const spT = (game.towns || []).find((t) => t.id === 'spawn');
    const tower = game.villageBuild && game.villageBuild.towerRuins() && spT;
    for (const r of game.ruins || []) {
      const seen = explored.has(Math.floor(r.x / TILE) + ',' + Math.floor(r.z / TILE)) || (tower && Math.hypot(r.x - spT.x, r.z - spT.z) < 600);
      if (!seen) continue;
      const [sx, sy] = toS(r.x, r.z);
      if (sx < 8 || sy < 8 || sx > W - 8 || sy > W - 8) continue;
      mark(r.x + 0.5, r.z + 0.5, '🏛', big ? r.name : '');
    }
    const tpl = game.temple && game.temple.mapMark && game.temple.mapMark();
    if (tpl) mark(tpl.x + 0.5, tpl.z + 0.5, '💎', big ? tpl.name : '');
    const bp = game.blueprint && game.blueprint.mapMark();
    if (bp) mark(bp.x + 0.5, bp.z + 0.5, '📐', big ? bp.name : '');
    const tm = game.treasure && game.treasure.mapMark();
    if (game.wrongChest) for (const c of game.wrongChest.marks()) mark(c.x + 0.5, c.z + 0.5, '📕', big ? c.name : '');
    if (tm) mark(tm.x + 0.5, tm.z + 0.5, '📜', big ? '藏寶圖起點' : '');
    if (game.shopPos) mark(game.shopPos.x + 0.5, game.shopPos.z + 0.5, '🏪', big ? '雜貨攤' : '');
    // 大型魔物巢穴與重生倒數
    const lines = [];
    for (const n of nests()) {
      const left = respawnLeft(n.key, n.respawnDays || 2);
      const alive = game.boss && game.boss.key === n.key;
      mark(n.x, n.z, left > 0 ? '💤' : '🐲', left > 0 ? `${n.name} ${fmt(left)}後重生` : n.name);
      lines.push(left > 0 ? `💤 ${n.name}：${fmt(left)}後重生` : alive ? `🐲 ${n.name}：戰鬥中` : `🐲 ${n.name}：在巢穴裡`);
    }
    // 重生點
    const sp = game.bedSpawn || game.spawn;
    if (sp) mark(sp.x, sp.z, game.bedSpawn ? '🛏' : '🏠', '重生點');
    // 線上世界的其他玩家
    if (game.online && game.onlineState) for (const o of game.onlineState.players.values()) mark(o.target.x, o.target.z, '🔵', big ? (o.name || '') : '');
    // 玩家箭頭（上方是北）
    ctx.save(); ctx.translate(W / 2, W / 2); ctx.rotate(-game.player.yaw);
    const a = big ? 11 : 8;
    ctx.beginPath(); ctx.moveTo(0, -a); ctx.lineTo(a * 0.7, a * 0.8); ctx.lineTo(0, a * 0.4); ctx.lineTo(-a * 0.7, a * 0.8); ctx.closePath();
    ctx.fillStyle = '#ffe27a'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2; ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.font = `bold ${big ? 16 : 12}px sans-serif`; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.fillText('北', W / 2, 3);
    bossEl.textContent = lines.join('\n');
  }

  // 探索記錄：玩家周圍 4 個 chunk
  let acc = 0;
  game.addUpdater((dt, st) => {
    if (st && st.pressed && st.pressed.has('map')) toggleBig();
    acc += dt;
    if (acc < 0.25) return;
    acc = 0;
    const p = game.player.pos;
    const pcx = Math.floor(p.x / TILE), pcz = Math.floor(p.z / TILE);
    for (let dz = -4; dz <= 4; dz++) for (let dx = -4; dx <= 4; dx++) if (dx * dx + dz * dz <= 18) explored.add((pcx + dx) + ',' + (pcz + dz));
    draw();
  });

  game.saveHandlers.push((d) => { d.explored = [...explored]; });
  game.loadHandlers.push((d) => { explored = new Set(d.explored || []); tiles.clear(); });
  game.newGameHandlers.push(() => { explored = new Set(); tiles.clear(); if (big) toggleBig(); });
  game.minimap = { draw, toggleBig, get big() { return big; } };
}
