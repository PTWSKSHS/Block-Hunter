// 小地圖：右上角顯示走過的地形、玩家方向、重生點、營火堆、商店、大型魔物巢穴與重生倒數
// 按 M 或點小地圖可以放大成大地圖；＋／－、滾輪、兩指縮放，拖曳看別的地方，◎ 回到自己的位置。
// 只顯示探索過的區域（以 chunk 為單位記錄）。
import { SEA_LEVEL } from '../engine/blocks.js';
import { BIOME } from '../engine/worldgen.js';

const DAY_LENGTH = 600;          // 與 main.js 相同：一天 10 分鐘
const ZOOMS = [0.5, 1, 2, 3];    // 每一格方塊佔幾個像素
const BIG_MIN = 0.08, BIG_MAX = 6;   // 大地圖：每一格方塊佔幾個像素（最小時手機也看得到前後左右約 1800 格）
const TILE = 16;
const REGION = 16;               // 幾個 chunk 拼成一張大圖（縮很小時才不會要畫上千張小圖）

export function setupMinimap(game) {
  const wrap = document.createElement('div');
  wrap.id = 'minimap';
  wrap.innerHTML = `<canvas width="180" height="180"></canvas>
    <div class="mm-btns"><button data-z="-1" title="縮小">－</button><button data-z="1" title="放大">＋</button><button class="mm-me" data-me title="回到我的位置">◎ 我的位置</button><button data-big title="大地圖（M）">⛶</button><button class="mm-close" data-close>✕ 關閉地圖</button></div>
    <div class="mm-boss"></div>`;
  document.getElementById('hud').appendChild(wrap);
  const cv = wrap.querySelector('canvas');
  const ctx = cv.getContext('2d');
  const bossEl = wrap.querySelector('.mm-boss');
  let zoomI = 1, big = false;
  let explored = new Set();
  const regions = new Map();       // 區域 key → 256×256 畫布（每格方塊 1 像素）
  let todo = new Set();            // 探索過、但還沒畫進區域畫布的 chunk
  let view = null;                 // 大地圖看的中心；null＝跟著玩家
  let bigZ = 1.5;
  let raf = 0;
  const centre = () => view || game.player.pos;
  const redraw = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); };
  const resetTiles = () => { regions.clear(); todo = new Set(explored); };
  let seedOfTiles = null;

  const stop = (e) => { e.stopPropagation(); };
  wrap.addEventListener('mousedown', stop);
  wrap.addEventListener('touchstart', stop, { passive: true });
  wrap.querySelectorAll('[data-z]').forEach((b) => b.addEventListener('click', (e) => {
    e.stopPropagation();
    const d = Number(b.dataset.z);
    if (big) zoomAt(d > 0 ? 1.7 : 1 / 1.7); else zoomI = Math.max(0, Math.min(ZOOMS.length - 1, zoomI + d));
    draw();
  }));
  wrap.querySelector('[data-me]').addEventListener('click', (e) => { e.stopPropagation(); view = null; draw(); });

  // 大地圖縮放：以畫面上的 (sx, sy) 為準；沒給就以中心為準（跟著玩家時繼續跟著）
  function zoomAt(f, sx, sy) {
    const old = bigZ, half = cv.width / 2;
    bigZ = Math.max(BIG_MIN, Math.min(BIG_MAX, bigZ * f));
    if (sx === undefined || bigZ === old) return;
    const c = centre(), k = 1 / old - 1 / bigZ;
    view = { x: c.x + (sx - half) * k, z: c.z + (sy - half) * k };
  }
  const toCanvas = (e) => {
    const r = cv.getBoundingClientRect(), b = cv.clientLeft;   // 扣掉外框
    return [(e.clientX - r.left - b) * (cv.width / cv.clientWidth), (e.clientY - r.top - b) * (cv.height / cv.clientHeight)];
  };
  // 拖曳（一指或滑鼠）、兩指縮放
  const fingers = new Map();
  let moved = 0;                   // 這次按下後拖了多遠：超過 8 就不算「點一下」
  const pinch = () => {
    const [a, b] = [...fingers.values()];
    return { d: Math.max(10, Math.hypot(a[0] - b[0], a[1] - b[1])), x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 };
  };
  cv.addEventListener('pointerdown', (e) => {
    if (!big) return;
    if (!fingers.size) moved = 0; else moved = 99;
    if (fingers.size < 2) fingers.set(e.pointerId, toCanvas(e));
    try { cv.setPointerCapture(e.pointerId); } catch { /* 部分瀏覽器不支援 */ }
  });
  cv.addEventListener('pointermove', (e) => {
    const old = fingers.get(e.pointerId);
    if (!big || !old || !game.player) return;
    const now = toCanvas(e);
    let dx = now[0] - old[0], dy = now[1] - old[1];
    if (fingers.size === 2) {
      const a = pinch(); fingers.set(e.pointerId, now); const b = pinch();
      zoomAt(b.d / a.d, a.x, a.y);
      dx = b.x - a.x; dy = b.y - a.y;
    } else {
      moved += Math.hypot(dx, dy);
      fingers.set(e.pointerId, now);
      if (moved <= 8) return;
    }
    const c = centre();
    view = { x: c.x - dx / bigZ, z: c.z - dy / bigZ };
    redraw();
  });
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, (e) => fingers.delete(e.pointerId));
  cv.addEventListener('wheel', (e) => {
    if (!big) return;
    e.preventDefault(); e.stopPropagation();
    zoomAt(e.deltaY < 0 ? 1.25 : 0.8, ...toCanvas(e)); redraw();
  }, { passive: false });
  wrap.querySelector('[data-big]').addEventListener('click', (e) => { e.stopPropagation(); toggleBig(); });
  wrap.querySelector('[data-close]').addEventListener('click', (e) => { e.stopPropagation(); if (big) toggleBig(); });
  cv.addEventListener('click', (e) => {
    if (!big) return toggleBig();
    if (moved > 8) return;         // 剛剛是在拖地圖
    // 大地圖：點地圖位置 → 魔法傳送
    if (!game.teleport || !game.player) return;
    const W = cv.width, c = centre();
    const [sx, sy] = toCanvas(e);
    const x = c.x + (sx - W / 2) / bigZ, wz = c.z + (sy - W / 2) / bigZ;
    game.teleport.magic(x, wz, explored.has(Math.floor(x / TILE) + ',' + Math.floor(wz / TILE)));
  });

  function toggleBig() {
    big = !big;
    view = null; fingers.clear(); moved = 0;
    if (big && game.player) {      // 還沒畫的地形：從自己附近開始畫
      const p = game.player.pos;
      const far = (k) => { const [x, z] = k.split(',').map(Number); return Math.hypot(x * TILE - p.x, z * TILE - p.z); };
      todo = new Set([...todo].map((k) => [far(k), k]).sort((a, b) => a[0] - b[0]).map((a) => a[1]));
    }
    wrap.classList.toggle('big', big);
    // 大地圖大小：扣掉上方按鈕列，手機上也要整張放得下
    const s = big ? Math.max(200, Math.round(Math.min(innerWidth - 24, innerHeight - 80, 900))) : 180;
    wrap.scrollTop = 0;
    cv.width = cv.height = s;
    if (big && game.input.locked) document.exitPointerLock && document.exitPointerLock();
    draw();
  }

  // 把一個 chunk 的地形顏色畫進區域畫布（由種子直接算，不需要 chunk 已載入）
  function paintChunk(cx, cz) {
    const rx = Math.floor(cx / REGION), rz = Math.floor(cz / REGION), k = rx + ',' + rz;
    let t = regions.get(k);
    if (!t) {
      const c = document.createElement('canvas'); c.width = c.height = REGION * TILE;
      regions.set(k, t = { rx, rz, c, tc: c.getContext('2d') });
    }
    const gen = game.world.gen, tc = t.tc;
    const img = tc.createImageData(TILE, TILE);
    for (let z = 0; z < TILE; z++) for (let x = 0; x < TILE; x++) {
      const wx = cx * TILE + x, wz = cz * TILE + z;
      const h = gen.heightAt(wx, wz), b = gen.biomeAt(wx, wz);
      let c;
      if (b === BIOME.LAVA) c = h < 25 ? [230, 90, 30] : [96, 88, 86];
      else if (b === BIOME.SWAMP) c = h < SEA_LEVEL ? [74, 104, 96] : [104, 122, 62];
      else if (h <= 14 && b !== BIOME.SNOW) c = [24, 66, 150];      // 深海、深湖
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
    tc.putImageData(img, (cx - rx * REGION) * TILE, (cz - rz * REGION) * TILE);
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
    if (seedOfTiles !== game.seed) { resetTiles(); seedOfTiles = game.seed; }
    const W = cv.width, z = big ? bigZ : ZOOMS[zoomI];
    const p = big ? centre() : game.player.pos;
    ctx.fillStyle = '#10131a'; ctx.fillRect(0, 0, W, W);
    const half = W / 2 / z;                    // 半徑（方塊）
    const cx0 = Math.floor((p.x - half) / TILE), cx1 = Math.floor((p.x + half) / TILE);
    const cz0 = Math.floor((p.z - half) / TILE), cz1 = Math.floor((p.z + half) / TILE);
    // 新的地形分次算，避免卡頓：小地圖每次最多 12 塊；大地圖每次最多約 8 毫秒，沒算完就下一格畫面繼續
    let made = 0;
    const t0 = performance.now();
    for (const k of todo) {
      const i = k.indexOf(','), cx = +k.slice(0, i), cz = +k.slice(i + 1);
      if (cx < cx0 || cx > cx1 || cz < cz0 || cz > cz1) continue;
      if (big ? performance.now() - t0 > 8 : made >= 12) { if (big) redraw(); break; }
      paintChunk(cx, cz); todo.delete(k); made++;
    }
    ctx.imageSmoothingEnabled = z < 1;
    const RS = REGION * TILE;
    for (const t of regions.values()) {
      const sx = W / 2 + (t.rx * RS - p.x) * z, sy = W / 2 + (t.rz * RS - p.z) * z, s = RS * z;
      if (sx > W || sy > W || sx + s < 0 || sy + s < 0) continue;
      ctx.drawImage(t.c, sx, sy, s + 0.5, s + 0.5);
    }
    const toS = (x, wz) => [W / 2 + (x - p.x) * z, W / 2 + (wz - p.z) * z];
    const fs = big ? (z < 0.3 ? 13 : z < 0.8 ? 17 : 22) : 15;   // 縮得越小，圖示也越小
    const names = [];                          // 已經寫上的名字：會疊在一起的就不寫，放大後才出現
    const mark = (x, wz, icon, label, reach = Infinity) => {
      let [sx, sy] = toS(x, wz);
      const out = sx < 8 || sy < 8 || sx > W - 8 || sy > W - 8;
      if (out && Math.hypot(x - p.x, wz - p.z) > reach) return;    // 太遠的不要擠在邊上
      sx = Math.max(10, Math.min(W - 10, sx)); sy = Math.max(10, Math.min(W - 10, sy));
      ctx.globalAlpha = out ? 0.6 : 1;
      ctx.font = `${fs}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(icon, sx, sy);
      if (label && (big || !out)) {
        ctx.font = `bold ${big ? 14 : 11}px sans-serif`;
        ctx.lineWidth = 3; ctx.strokeStyle = '#000'; ctx.fillStyle = '#fff';
        const w = ctx.measureText(label).width / 2 + 2, ly = sy + fs * 0.85;
        if (!big || !names.some((n) => Math.abs(n.x - sx) < n.w + w && Math.abs(n.y - ly) < 15)) {
          names.push({ x: sx, y: ly, w });
          ctx.strokeText(label, sx, ly); ctx.fillText(label, sx, ly);
        }
      }
      ctx.globalAlpha = 1;
    };
    // 營火堆、商店
    const camps = (game.growth && game.growth.d && game.growth.d.camps) || [];
    for (const c of camps) mark(c.x + 0.5, c.z + 0.5, '🔥', big ? c.name : '');
    // 村鎮一開始就標出來；奇景與洞窟要自己走到附近、或到村鎮打聽才會出現
    if (game.teleport) for (const t of game.teleport.points) {
      const special = /^[wc]_/.test(t.id);
      if (special && !game.wonders.known(t.id)) continue;
      const icon = game.teleport.active.has(t.id) ? '🌀' : special ? (t.id[0] === 'w' ? '🗿' : '🕳️') : '⚪';
      mark(t.x, t.z, icon, big ? t.name : '', big ? Infinity : 700);
    }
    // 遺跡：探索過、而且在畫面內才顯示
    // 瞭望高塔蓋好後：青苔村 1000 格內的遺跡都會標出來
    const spT = (game.towns || []).find((t) => t.id === 'spawn');
    const tower = game.villageBuild && game.villageBuild.towerRuins() && spT;
    for (const r of game.ruins || []) {
      const seen = explored.has(Math.floor(r.x / TILE) + ',' + Math.floor(r.z / TILE)) || (tower && Math.hypot(r.x - spT.x, r.z - spT.z) < 1000);
      if (!seen) continue;
      const [sx, sy] = toS(r.x, r.z);
      if (sx < 8 || sy < 8 || sx > W - 8 || sy > W - 8) continue;
      mark(r.x + 0.5, r.z + 0.5, '🏛', big ? r.name : '');
    }
    const tpl = game.temple && game.temple.mapMark && game.temple.mapMark();
    if (tpl) mark(tpl.x + 0.5, tpl.z + 0.5, '💎', big ? tpl.name : '');
    if (game.raid) for (const q of game.raid.marks()) mark(q.x, q.z, '👾', '');
    if (game.records) for (const q of game.records.marks()) mark(q.x, q.z, q.icon, big ? q.name : '');
    const tw = game.tower && game.tower.site;
    if (tw) mark(tw.x + 0.5, tw.z + 0.5, '🗼', big ? tw.name : '');
    const bp = game.blueprint && game.blueprint.mapMark();
    if (bp) mark(bp.x + 0.5, bp.z + 0.5, '📐', big ? bp.name : '');
    const tm = game.treasure && game.treasure.mapMark();
    if (game.wrongChest) for (const c of game.wrongChest.marks()) mark(c.x + 0.5, c.z + 0.5, '📕', big ? c.name : '');
    if (game.festival) for (const c of game.festival.marks()) mark(c.x, c.z, c.icon, big ? c.name : '');
    const tb = game.tablets && game.tablets.mapMark();
    if (tb) mark(tb.x + 0.5, tb.z + 0.5, '🧩', big ? '石板碎片' : '');
    if (tm) mark(tm.x + 0.5, tm.z + 0.5, '📜', big ? '藏寶圖起點' : '');
    if (game.shopPos) mark(game.shopPos.x + 0.5, game.shopPos.z + 0.5, '🏪', big ? '雜貨攤' : '');
    // 大型魔物巢穴與重生倒數
    const lines = [];
    const far = (n) => Math.hypot(n.x - game.player.pos.x, n.z - game.player.pos.z);
    for (const n of [...nests()].sort((a, b) => far(a) - far(b))) {
      const left = respawnLeft(n.key, n.respawnDays || 2);
      const alive = game.boss && game.boss.key === n.key;
      mark(n.x, n.z, left > 0 ? '💤' : '🐲', left > 0 ? `${n.name} ${fmt(left)}後重生` : n.name, big ? Infinity : 700);
      lines.push(left > 0 ? `💤 ${n.name}：${fmt(left)}後重生` : alive ? `🐲 ${n.name}：戰鬥中` : `🐲 ${n.name}：${Math.round(far(n) / 10) * 10} 格外`);
    }
    // 重生點
    const sp = game.bedSpawn || game.spawn;
    if (sp) mark(sp.x, sp.z, game.bedSpawn ? '🛏' : '🏠', '重生點');
    // 線上世界的其他玩家
    if (game.online && game.onlineState) for (const o of game.onlineState.players.values()) mark(o.target.x, o.target.z, '🔵', big ? (o.name || '') : '');
    // 玩家箭頭（上方是北）
    // 大地圖拖到別處時，箭頭停在邊上指出自己在哪個方向
    const [ax, ay] = toS(game.player.pos.x, game.player.pos.z).map((v) => Math.max(14, Math.min(W - 14, v)));
    ctx.save(); ctx.translate(ax, ay); ctx.rotate(-game.player.yaw);
    const a = big ? 11 : 8;
    ctx.beginPath(); ctx.moveTo(0, -a); ctx.lineTo(a * 0.7, a * 0.8); ctx.lineTo(0, a * 0.4); ctx.lineTo(-a * 0.7, a * 0.8); ctx.closePath();
    ctx.fillStyle = '#ffe27a'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2; ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.font = `bold ${big ? 16 : 12}px sans-serif`; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.lineWidth = 3; ctx.strokeStyle = '#000'; ctx.strokeText('北', W / 2, 3); ctx.fillText('北', W / 2, 3);
    if (big) {
      ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom'; ctx.lineWidth = 3; ctx.strokeStyle = '#000';
      const s = `左右共 ${Math.round(W / z)} 格・可拖曳`;
      ctx.strokeText(s, 6, W - 5); ctx.fillText(s, 6, W - 5);
    }
    bossEl.textContent = lines.slice(0, 5).join('\n');      // 只列最近的五隻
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
    for (let dz = -4; dz <= 4; dz++) for (let dx = -4; dx <= 4; dx++) if (dx * dx + dz * dz <= 18) {
      const k = (pcx + dx) + ',' + (pcz + dz);
      if (!explored.has(k)) { explored.add(k); todo.add(k); }
    }
    draw();
  });

  game.saveHandlers.push((d) => { d.explored = [...explored]; });
  game.loadHandlers.push((d) => { explored = new Set(d.explored || []); resetTiles(); });
  game.newGameHandlers.push(() => { explored = new Set(); resetTiles(); if (big) toggleBig(); });
  game.minimap = { draw, toggleBig, get big() { return big; } };
}
