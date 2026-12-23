// 藏寶圖：集滿 3 片地圖碎片拼成藏寶圖 → 攤開看線索（方位、比例尺、分數）→ 走到地點往下挖 → 答題打開寶箱
// 方向：北 = -z、東 = +x（與小地圖相同）
import { B, SEA_LEVEL } from '../engine/blocks.js';
import { ITEMS } from './items.js';
import { openPanel, esc, confirmBox } from '../ui/panel.js';

const LOOT = {
  common: [['gold_coin', 12, 20, 1], ['wisdom_gem', 1, 1, 0.5], ['diamond', 1, 2, 0.5], ['mana_potion', 1, 2, 0.5]],
  0: [['iron_ingot', 3, 6, 0.8], ['charm_heal', 1, 1, 0.1], ['charm_wind', 1, 1, 0.1]],
  1: [['ice_crystal', 2, 4, 0.8], ['charm_mine', 1, 1, 0.12]],
  2: [['fire_crystal', 2, 4, 0.8], ['charm_wise', 1, 1, 0.12]],
};
const R = Math.random;
const int = (a, b) => a + Math.floor(R() * (b - a + 1));
const pick = (a) => a[Math.floor(R() * a.length)];
const ew = (dx) => (dx >= 0 ? '東' : '西'), ns = (dz) => (dz >= 0 ? '南' : '北');
const diagName = (dx, dz) => ew(dx) + ns(dz) + '方';

// 線索：給出位移 dx、dz、文字與解說
export const CLUES = {
  walk(lo, hi) {
    const a = int(lo, hi) * pick([1, -1]), b = int(lo, hi) * pick([1, -1]);
    return { dx: a, dz: b, text: `往${ew(a)}走 ${Math.abs(a)} 格，再往${ns(b)}走 ${Math.abs(b)} 格。`, hint: '地圖上方是北、下方是南、右邊是東、左邊是西。' };
  },
  scale(lo, hi) {
    const s = pick([8, 10, 12]), k = () => int(Math.ceil(lo * 2 / s), Math.floor(hi * 2 / s));
    const ka = k(), kb = k(), sa = pick([1, -1]), sb = pick([1, -1]), a = ka * s / 2, b = kb * s / 2;
    return { dx: a * sa, dz: b * sb, scale: s, text: `圖上 1 公分代表 ${s} 格。寶藏在起點往${ew(sa)} ${ka / 2} 公分、再往${ns(sb)} ${kb / 2} 公分的地方。`,
      hint: `圖上的公分數 × 每公分代表的格數 = 要走的格數：${ka / 2} × ${s} = ${a} 格，${kb / 2} × ${s} = ${b} 格。` };
  },
  diag(lo, hi) {
    const k = int(lo, hi), a = k * pick([1, -1]), b = k * pick([1, -1]);
    return { dx: a, dz: b, text: `寶藏在起點的正${diagName(a, b)}，直線距離大約 ${Math.round(k * Math.SQRT2)} 格。`, hint: `正${diagName(a, b)}就是往${ew(a)}和往${ns(b)}走的格數一樣多。拿著藏寶圖時，左上角會顯示直線距離。` };
  },
  frac(lo, hi) {
    const val = (list) => { for (let i = 0; i < 200; i++) { const [n, d] = pick(list), t = d * int(2, 40), v = t * n / d; if (v >= lo && v <= hi) return { n, d, t, v }; } return { n: 1, d: 2, t: lo * 2, v: lo }; };
    const f = val([[3, 4], [2, 3], [3, 5], [5, 6], [5, 8]]), g = val([[3, 4], [1, 4], [2, 5], [3, 5], [1, 2], [7, 10]]);
    const sa = pick([1, -1]), sb = pick([1, -1]), pc = g.n * 100 / g.d;
    return { dx: f.v * sa, dz: g.v * sb, text: `往${ew(sa)}走 ${f.t} 格的 ${f.n}/${f.d}，再往${ns(sb)}走 ${g.t} 格的 ${pc}%。`,
      hint: `${f.t} × ${f.n}/${f.d} = ${f.v} 格；${pc}% = ${pc / 100}，${g.t} × ${pc / 100} = ${g.v} 格。` };
  },
};

export function setupTreasure(game) {
  const T = game.treasure = { cur: null, found: 0, miss: 0, cool: 0 };
  const hasMap = () => game.inv.count('treasure_map') > 0;

  // ---------- 決定藏寶地點 ----------
  function landmarks() {
    const p = game.player.pos, L = [];
    for (const t of game.towns || []) L.push({ name: t.name + '的廣場中央', x: Math.floor(t.x), z: Math.floor(t.z), r: t.r });
    for (const r of game.ruins || []) L.push({ name: r.name, x: r.x, z: r.z, r: 9 });
    if (!L.length) L.push({ name: '出生地', x: Math.floor(game.spawn.x), z: Math.floor(game.spawn.z), r: 0 });
    for (const l of L) l.d = Math.hypot(l.x - p.x, l.z - p.z);
    return L.sort((a, b) => a.d - b.d);
  }
  function spotOk(x, z) {
    const gen = game.world.gen, h = gen.heightAt(x, z);
    if (h <= SEA_LEVEL + 1 || (gen.biomeAt(x, z) === 2 && h <= 26)) return false;
    for (let y = h; y > h - 4; y--) if (gen.isCave(x, y, z, h)) return false;
    if ((game.towns || []).some((t) => Math.hypot(t.x - x, t.z - z) < t.r + 5)) return false;
    if ((game.ruins || []).some((r) => Math.max(Math.abs(r.x - x), Math.abs(r.z - z)) < 13)) return false;
    if ((game.nests || []).some((n) => Math.hypot(n.x - x, n.z - z) < 40)) return false;
    const d = game.world.diffs[Math.floor(x / 16) + ',' + Math.floor(z / 16)];   // 避開自己蓋過東西的地方
    return !d || !Object.keys(d).length;
  }
  T.make = (kind) => {
    const all = landmarks(), near = all.filter((l) => l.d < 260).slice(0, 4), list = near.length ? near : all.slice(0, 1);
    for (let i = 0; i < 600; i++) {
      const L = i < 400 ? (T.found === 0 ? list[0] : pick(list)) : pick(all.slice(0, 8));
      const k = kind || (T.found === 0 ? 'walk' : pick(Object.keys(CLUES)));
      const c = CLUES[k](14, Math.max(44, Math.ceil(L.r) + 24));
      const x = L.x + c.dx, z = L.z + c.dz;
      if (!spotOk(x, z)) continue;
      return { seed: game.seed, kind: k, x, z, y: game.world.gen.heightAt(x, z), from: { name: L.name, x: L.x, z: L.z }, text: c.text, hint: c.hint, scale: c.scale || 10, torn: [int(-7, 7), int(-7, 7)], hinted: false, chest: null };
    }
    return null;
  };

  // ---------- 看圖 ----------
  function drawMap(cv, t) {
    const c = cv.getContext('2d'), W = cv.width, H = cv.height, gen = game.world.gen;
    const mx = (t.x + t.from.x) / 2, mz = (t.z + t.from.z) / 2;
    const s = Math.min(W / (Math.abs(t.x - t.from.x) + 56), H / (Math.abs(t.z - t.from.z) + 56));   // 每格幾像素
    const px = (x) => W / 2 + (x + 0.5 - mx) * s, pz = (z) => H / 2 + (z + 0.5 - mz) * s, st = 5;
    for (let y = 0; y < H; y += st) for (let x = 0; x < W; x += st) {
      const wx = Math.floor(mx + (x - W / 2) / s), wz = Math.floor(mz + (y - H / 2) / s), h = gen.heightAt(wx, wz), b = gen.biomeAt(wx, wz);
      const wet = b === 2 ? h < 25 : h < SEA_LEVEL, v = Math.max(0, Math.min(1, (h - 22) / 26));
      c.fillStyle = wet ? (b === 2 ? '#c8794a' : '#9db4a8') : `rgb(${232 - v * 70},${208 - v * 72},${158 - v * 70})`;
      c.fillRect(x, y, st, st);
    }
    // 撕掉的一角：只大概蓋住寶藏附近
    const tx = px(t.x + t.torn[0]), tz = pz(t.z + t.torn[1]), rad = 15 * s;
    c.fillStyle = '#2a221a'; c.beginPath();
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, r = rad * (i % 2 ? 0.86 : 1.06); c.lineTo(tx + Math.cos(a) * r, tz + Math.sin(a) * r); }
    c.closePath(); c.fill();
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#d8c090'; c.font = 'bold 26px sans-serif'; c.fillText('？', tx, tz);
    // 起點
    const label = (txt, x, y, f) => { c.font = f; c.lineWidth = 4; c.strokeStyle = '#f4e4b8'; c.strokeText(txt, x, y); c.fillStyle = '#5a2a10'; c.fillText(txt, x, y); };
    const lx = px(t.from.x), lz = pz(t.from.z);
    label('★', lx, lz, 'bold 26px sans-serif');
    label(t.from.name, Math.max(75, Math.min(W - 75, lx)), lz + 22, 'bold 16px sans-serif');
    // 方位與比例尺
    label('北', W - 26, 16, 'bold 18px sans-serif'); label('▲', W - 26, 36, 'bold 18px sans-serif');
    const bar = t.scale * s;
    c.fillStyle = '#5a2a10'; c.fillRect(12, H - 14, bar, 4); c.fillRect(12, H - 19, 3, 14); c.fillRect(12 + bar - 3, H - 19, 3, 14);
    c.textAlign = 'left'; label(t.kind === 'scale' ? `1 公分 = ${t.scale} 格` : `${t.scale} 格`, 12, H - 32, 'bold 15px sans-serif');
  }

  function openMap() {
    if (T.cur && T.cur.seed !== game.seed) T.cur = null;
    if (!T.cur) { T.cur = T.make(); if (!T.cur) { game.hud.toast('地圖上的字太模糊了，換個地方再攤開看看'); return; } game.autoSave && game.autoSave(); }
    const p = openPanel(`<h2>📜 藏寶地圖</h2><div class="tm-wrap"><canvas width="440" height="300"></canvas>
      <div class="tm-side"><p>起點：<b id="tmFrom"></b></p><p class="tm-clue" id="tmClue"></p>
      <p class="muted" id="tmHint"></p>
      <p class="muted">拿著藏寶圖走路，左上角會告訴你離起點多遠。小地圖上的 📜 是起點。到了以後往下挖 2 格！</p></div></div>
      <div class="row" style="justify-content:flex-end"><button class="btn gray" id="tmNew">換一個地點</button><button class="btn" id="tmHelp">💡 看提示</button><button class="btn green" id="tmClose">出發尋寶</button></div>`);
    const $ = (s) => p.querySelector(s);
    const render = () => {
      const t = T.cur;
      $('#tmFrom').textContent = t.from.name; $('#tmClue').textContent = t.text;
      $('#tmHint').textContent = t.hinted ? `💡 ${t.hint}` : '不看提示就找到，可以多拿 10 金幣。';
      $('#tmHelp').style.display = t.hinted ? 'none' : '';
      $('#tmNew').style.display = t.chest ? 'none' : '';
      drawMap($('canvas'), t);
    };
    render();
    $('#tmHelp').onclick = () => { T.cur.hinted = true; render(); };
    $('#tmNew').onclick = async () => { if (await confirmBox('要換成另一個藏寶地點嗎？現在這個地點會消失。', '換地點')) { const n = T.make(); if (n) { T.cur = n; render(); } } };
    $('#tmClose').onclick = () => { p.close(); game.input.requestLock(); };
  }

  // 手上拿著藏寶圖或碎片按「使用」
  T.use = () => {
    const it = game.inv.heldItem;
    if (it && it.id === 'map_piece') { game.hud.toast(`再收集就能拼圖了！3 片地圖碎片可以合成一張藏寶圖（現在有 ${game.inv.count('map_piece')} 片）`); return true; }
    if (!it || it.id !== 'treasure_map') return false;
    openMap();
    return true;
  };

  // ---------- 挖寶 ----------
  const prevBroken = game.onBlockBroken;
  game.onBlockBroken = (hit, def) => {
    prevBroken && prevBroken(hit, def);
    const t = T.cur;
    if (!t || t.chest || t.seed !== game.seed) return;
    if (Math.abs(hit.x - t.x) > 1 || Math.abs(hit.z - t.z) > 1 || hit.y > t.y - 1 || hit.y < t.y - 6) return;
    if (!hasMap()) { game.hud.toast('底下好像有東西……要帶著藏寶圖才找得到寶藏'); return; }
    if (!game.world.setBlock(hit.x, hit.y, hit.z, B.RUIN_CHEST)) return;
    t.chest = [hit.x, hit.y, hit.z];
    game.particles.colorBurst(hit.x + 0.5, hit.y + 1, hit.z + 0.5, 0xffd84a, 30, 4, 1);
    game.audio && game.audio.gate && game.audio.gate();
    game.hud.toast('📦 挖到寶箱了！按「使用」打開它', 'big');
    game.autoSave && game.autoSave();
  };

  async function openChest() {
    const t = T.cur, left = Math.ceil((T.cool - Date.now()) / 1000);
    if (left > 0) { game.hud.toast(`鎖還卡著，${left} 秒後再試一次`); return; }
    const res = await game.ask('treasure', { title: '📦 埋藏的寶箱', reward: '寶藏' });
    if (!res || T.cur !== t) return;
    if (!res.correct) { T.cool = Date.now() + 10000; game.hud.toast('鎖沒有打開……看完解說，10 秒後再試一次！', 'warn'); return; }
    const [x, y, z] = t.chest, extra = [], got = [];
    game.world.setBlock(x, y, z, B.CHEST);   // 變成普通箱子；背包放不下的東西留在裡面
    const give = (id, n) => {
      if (!ITEMS[id]) return;
      const rest = game.inv.add(id, n);
      if (rest > 0) extra.push({ id, count: rest });
      got.push(`${ITEMS[id].name}×${n}`);
    };
    for (const [id, a, b, p] of [...LOOT.common, ...(LOOT[game.world.gen.biomeAt(t.x, t.z)] || LOOT[0])]) if (R() < p) give(id, int(a, b) + (id === 'gold_coin' && !t.hinted ? 10 : 0));
    if (extra.length) { const c = game.chests[`${x},${y},${z}`] = new Array(27).fill(null); extra.forEach((s, i) => { c[i] = s; }); }
    game.inv.remove('treasure_map', 1);
    T.cur = null; T.found++;
    game.particles.colorBurst(x + 0.5, y + 1, z + 0.5, 0xffd84a, 40, 4, 1.2);
    game.audio && game.audio.correct && game.audio.correct();
    game.hud.toast(`💰 找到寶藏：${got.join('、')}`, 'big');
    if (extra.length) game.hud.toast('背包滿了，剩下的東西放在箱子裡');
    game.growth && game.growth.addXp && game.growth.addXp(40, '尋寶');
    if (game.stats) { game.stats.unlock('treasure1'); if (T.found >= 5) game.stats.unlock('treasure5'); }
    game.emit && game.emit('treasure', { n: T.found });
    game.autoSave && game.autoSave();
  }
  const prevSpecial = game.onUseSpecial;
  game.onUseSpecial = (special, hit) => {
    const c = T.cur && T.cur.chest;
    if (special === 'ruin_chest' && c && hit && hit.x === c[0] && hit.y === c[1] && hit.z === c[2]) { openChest(); return; }
    return prevSpecial && prevSpecial(special, hit);
  };

  // ---------- 取得碎片 ----------
  T.givePiece = (n = 1) => {
    if (game.inv.add('map_piece', n) >= n) return;
    game.hud.pickup('map_piece', n);
    const c = game.inv.count('map_piece');
    game.hud.toast(c >= 3 ? '📜 地圖碎片集滿 3 片了！打開背包合成藏寶圖' : `📜 找到地圖碎片（${c}／3）`, 'good');
  };
  // 小型魔物：機率隨沒掉落的次數慢慢提高
  game.on('kill', (e) => { if (e.boss) return; T.miss++; if (R() < 0.04 + T.miss * 0.015) { T.miss = 0; T.givePiece(); } });
  const prevBoss = game.onBossDefeated;
  game.onBossDefeated = (b) => { prevBoss && prevBoss(b); T.givePiece(2); };
  game.on('ruin', (e) => { if (e.what === 'chest') T.givePiece(2); });

  // ---------- 拿著地圖時的方位顯示、靠近時地面閃光 ----------
  const prevInfo = game.extraInfo;
  game.extraInfo = () => {
    let s = prevInfo ? prevInfo() : '';
    const t = T.cur, it = game.inv.heldItem;
    if (t && t.seed === game.seed && it && it.id === 'treasure_map') {
      const dx = Math.floor(game.player.pos.x) - t.from.x, dz = Math.floor(game.player.pos.z) - t.from.z;
      s += `\n📜 離起點：${ew(dx)} ${Math.abs(dx)} 格、${ns(dz)} ${Math.abs(dz)} 格（直線 ${Math.round(Math.hypot(dx, dz))} 格）`;
    }
    return s;
  };
  let acc = 0, near = false;
  game.addUpdater((dt) => {
    acc += dt; if (acc < 0.5) return; acc = 0;
    const t = T.cur;
    if (!t || t.chest || t.seed !== game.seed) { near = false; return; }
    const d = Math.hypot(game.player.pos.x - t.x - 0.5, game.player.pos.z - t.z - 0.5);
    if (d > 7 || !hasMap()) { near = false; return; }
    game.particles.colorBurst(t.x + 0.5, t.y + 1.2, t.z + 0.5, 0xffd84a, 5, 1.2, 0.5);
    if (!near) { near = true; game.hud.toast('✨ 附近的地面在閃閃發光，往下挖挖看！', 'good'); }
  });

  // 小地圖上的起點標記
  T.mapMark = () => (T.cur && T.cur.seed === game.seed && hasMap() ? T.cur.from : null);

  game.saveHandlers.push((d) => { d.treasure = { cur: T.cur, found: T.found, miss: T.miss }; });
  game.loadHandlers.push((d) => { const s = d.treasure || {}; T.cur = s.cur && s.cur.seed === game.seed ? s.cur : null; T.found = s.found || 0; T.miss = s.miss || 0; T.cool = 0; });
  game.newGameHandlers.push(() => { T.cur = null; T.found = 0; T.miss = 0; T.cool = 0; });
  return T;
}
