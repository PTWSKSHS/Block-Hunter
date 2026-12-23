// 建築藍圖：拿著藍圖選圖樣 → 決定位置 → 照著半透明影子蓋 → 完工驗收（答一題數學）
// 完成與否直接看世界裡的方塊，所以自己放、用藍圖放、線上朋友幫忙放都算
import * as THREE from 'three';
import { B, BLOCKS, CHUNK_H } from '../engine/blocks.js';
import { ITEMS } from './items.js';
import { openPanel, esc, confirmBox } from '../ui/panel.js';
import { iconURL } from '../ui/icons.js';
import { BLUEPRINTS } from './blueprintData.js';

const REACH = 10;
const COLOR = { [B.LOG]: '#7a5a34', [B.PLANKS]: '#c09a5c', [B.COBBLE]: '#8a8a8e', [B.GLASS]: '#bfeaf4', [B.WINDOW]: '#8ad0ec', [B.FENCE]: '#9a7440', [B.DOOR_X]: '#8a5a2a', [B.DOOR_X_TOP]: '#8a5a2a',
  [B.STOOL]: '#d0a868', [B.DINING]: '#a87840', [B.LANTERN]: '#ffd040', [B.BED]: '#d85a5a', [B.CHEST]: '#d89030', [B.CARPET]: '#c03030', [B.BOOKSHELF]: '#7a3a7a', [B.FLOWER_POT]: '#4aa84a' };
const isDoor = (id) => id > 0 && !!BLOCKS[id].door;
const itemOf = (id) => (isDoor(id) ? 'door' : BLOCKS[id].key);
const byId = (id) => BLUEPRINTS.find((b) => b.id === id);
const FW = [[0, -1], [-1, 0], [0, 1], [1, 0]], RT = [[1, 0], [0, -1], [-1, 0], [0, 1]];   // 依玩家面向的「前」與「右」

export function setupBlueprint(game) {
  const P = game.blueprint = { job: null, done: {}, placing: null };
  let miss = [], blocked = [], layer = 0, total = 0, ok = 0, ready = false, acc = 0, info = '';

  // ---------- 影子 ----------
  const mk = (op, size, color) => {
    const m = new THREE.InstancedMesh(new THREE.BoxGeometry(size, size, size), new THREE.MeshBasicMaterial({ transparent: true, opacity: op, depthWrite: false, color: color || 0xffffff }), 700);
    m.frustumCulled = false; m.count = 0; m.visible = false; game.scene.add(m); return m;
  };
  const now = mk(0.55, 0.86), later = mk(0.13, 0.7), bad = mk(0.45, 1.03, 0xff3020);
  const M = new THREE.Matrix4(), C = new THREE.Color();
  const put = (mesh, list, color) => {
    mesh.count = Math.min(700, list.length); mesh.visible = list.length > 0;
    list.slice(0, 700).forEach((c, i) => { M.makeTranslation(c.x + 0.5, c.y + 0.5, c.z + 0.5); mesh.setMatrixAt(i, M); if (color) mesh.setColorAt(i, C.set(color(c))); });
    mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  };
  const hide = () => { for (const m of [now, later, bad]) { m.visible = false; m.count = 0; } };

  const tag = document.createElement('div');
  tag.id = 'bpTag'; document.getElementById('hud').appendChild(tag);

  const held = () => { const it = game.inv.heldItem; return !!it && it.id === 'blueprint'; };
  const empty = (id) => id === B.AIR || (id > 0 && (BLOCKS[id].liquid || !!BLOCKS[id].plant));

  // 藍圖座標 → 世界座標
  function worldCells(job) {
    const b = byId(job.id), f = FW[job.r], r = RT[job.r], half = Math.floor(b.w / 2);
    return b.cells.map(([x, y, z, id]) => {
      const u = x - half, v = b.d - 1 - z;
      let want = id;
      if (isDoor(id)) want = job.r % 2 ? (id === B.DOOR_X ? B.DOOR_Z : B.DOOR_Z_TOP) : id;
      return { x: job.x + r[0] * u + f[0] * v, y: job.y + y, z: job.z + r[1] * u + f[1] * v, ly: y, id: want };
    });
  }
  const match = (cur, want) => cur === want || (isDoor(want) && isDoor(cur) && !!BLOCKS[cur].door.top === !!BLOCKS[want].door.top);

  function scan(job) {
    const cells = worldCells(job); miss = []; blocked = []; ok = 0; ready = true; total = cells.length;
    for (const c of cells) {
      const cur = game.world.getBlock(c.x, c.y, c.z);
      if (cur < 0) { ready = false; continue; }
      if (match(cur, c.id)) ok++;
      else if (empty(cur)) miss.push(c); else blocked.push(c);
    }
    layer = Math.min(...miss.map((c) => c.ly), ...blocked.map((c) => c.ly), 99);
  }
  function refresh() {
    if (P.placing) {
      scan(P.placing);
      put(now, miss, (c) => COLOR[c.id] || (isDoor(c.id) ? COLOR[B.DOOR_X] : '#fff')); put(bad, blocked); later.visible = false; later.count = 0;
      return;
    }
    if (!P.job || P.job.seed !== game.seed) { hide(); return; }
    scan(P.job);
    const col = (c) => COLOR[c.id] || COLOR[B.DOOR_X];
    put(now, miss.filter((c) => c.ly === layer), col); put(later, miss.filter((c) => c.ly !== layer), col); put(bad, blocked);
    if (ready && ok === total) finish();
  }

  // ---------- 決定位置 ----------
  function movePlacing() {
    const cam = game.camera, dir = new THREE.Vector3(); cam.getWorldDirection(dir);
    const h = game.world.raycast(cam.position, dir, 14), b = byId(P.placing.id);
    const r = ((Math.round(game.player.yaw / (Math.PI / 2)) % 4) + 4) % 4;
    if (h) { P.placing.x = h.x; P.placing.z = h.z; P.placing.y = h.y + (BLOCKS[h.id].plant || !BLOCKS[h.id].solid ? 0 : 1); P.placing.ok = P.placing.y + b.h < CHUNK_H; }
    P.placing.r = r;
    if (P.placing.ok) refresh(); else hide();
  }
  function confirmPlace() {
    const q = P.placing;
    if (!q.ok) { game.hud.toast('對著前面的地面，決定要蓋在哪裡'); return; }
    scan(q);
    if (!ready) { game.hud.toast('這裡的地形還沒載入完，等一下再放'); return; }
    if (blocked.some((c) => BLOCKS[game.world.getBlock(c.x, c.y, c.z)].hardness < 0)) { game.hud.toast('這裡有挖不動的方塊，換個地方吧', 'warn'); return; }
    P.job = { id: q.id, x: q.x, y: q.y, z: q.z, r: q.r, seed: game.seed }; P.placing = null;
    game.audio && game.audio.craft();
    game.hud.toast(blocked.length ? `📐 位置決定好了！紅色的 ${blocked.length} 格要先挖掉` : '📐 位置決定好了！拿著藍圖對準影子按「使用」，會自動放上對的方塊', 'good');
    refresh();
    game.autoSave && game.autoSave();
  }

  // ---------- 照影子放方塊 ----------
  // 準心穿過的第一格影子；沒有對到就選準心附近、這一層還缺的一格
  function aimCell(origin, dir, hit) {
    const cur = miss.filter((c) => c.ly === layer && !(BLOCKS[c.id].solid && game.player.overlapsBlock(c.x, c.y, c.z)));
    if (!cur.length) return null;
    const max = hit ? hit.dist : REACH, map = new Map(cur.map((c) => [`${c.x},${c.y},${c.z}`, c]));
    const p = new THREE.Vector3();
    for (let t = 0; t < max; t += 0.08) {
      p.copy(origin).addScaledVector(dir, t);
      const c = map.get(`${Math.floor(p.x)},${Math.floor(p.y)},${Math.floor(p.z)}`);
      if (c) return c;
    }
    if (hit && (BLOCKS[hit.id].special || BLOCKS[hit.id].door)) return null;   // 對著門或家具：照常打開
    const e = p.copy(origin).addScaledVector(dir, Math.min(max, 5));
    let best = null, bd = 4;
    for (const c of cur) {
      const d = Math.hypot(c.x + 0.5 - e.x, c.y + 0.5 - e.y, c.z + 0.5 - e.z);
      if (d < bd && Math.hypot(c.x + 0.5 - origin.x, c.y + 0.5 - origin.y, c.z + 0.5 - origin.z) < REACH) { best = c; bd = d; }
    }
    return best;
  }
  let lackT = 0;
  function placeCell(c) {
    const id = itemOf(c.id), w = game.world;
    if (!match(w.getBlock(c.x, c.y, c.z), c.id) && !empty(w.getBlock(c.x, c.y, c.z))) return false;
    // 門的另一半已經有了就不用再花一扇門
    const half = isDoor(c.id) ? (BLOCKS[c.id].door.top ? -1 : 1) : 0;
    const free = half && isDoor(w.getBlock(c.x, c.y + half, c.z));
    if (!free && game.inv.count(id) < 1) {
      if (performance.now() - lackT > 1500) { lackT = performance.now(); game.hud.toast(`缺少「${ITEMS[id].name}」，做好再來放`, 'warn'); }
      return false;
    }
    if (game.mobs && BLOCKS[c.id].solid && game.mobs.blockOverlapsMob(c.x, c.y, c.z)) return false;
    if (!w.setBlock(c.x, c.y, c.z, c.id)) return false;
    if (half && !free && empty(w.getBlock(c.x, c.y + half, c.z))) { const o = worldCells(P.job).find((q) => q.x === c.x && q.z === c.z && q.y === c.y + half); if (o) w.setBlock(o.x, o.y, o.z, o.id); }
    if (!free) game.inv.remove(id, 1);
    game.stats && game.stats.placed(); game.hud.swing(); game.heldView && game.heldView.swing(); game.audio && game.audio.place(BLOCKS[c.id]);
    refresh();
    return true;
  }

  // Interact 呼叫：回傳 true 表示處理完了。repeat = 按住右鍵連續放
  P.use = (origin, dir, hit, repeat = false) => {
    if (!held()) return false;
    if (P.placing) { if (!repeat) confirmPlace(); return true; }
    if (P.job && P.job.seed === game.seed) {
      const c = aimCell(origin, dir, hit);
      if (c) return placeCell(c) || !repeat;
    }
    if (repeat || (hit && BLOCKS[hit.id].special) || (hit && BLOCKS[hit.id].door)) return false;
    openBook();
    return true;
  };

  async function finish() {
    const job = P.job, b = byId(job.id), first = !P.done[b.id];
    P.job = null; hide();
    P.done[b.id] = (P.done[b.id] || 0) + 1;
    const f = FW[job.r], cx = job.x + 0.5 + f[0] * b.d / 2, cz = job.z + 0.5 + f[1] * b.d / 2;
    for (let i = 0; i < 4; i++) game.particles.colorBurst(cx, job.y + b.h * (i + 1) / 4, cz, [0xffd060, 0x7ae08a, 0x7ad0ff, 0xff8ab0][i], 20, 5, 1.2);
    game.audio && game.audio.correct();
    game.hud.toast(`🏗 「${b.name}」完工了！`, 'big');
    if (game.stats) { game.stats.unlock('build1'); if (Object.keys(P.done).length >= BLUEPRINTS.length) game.stats.unlock('buildall'); }
    game.emit && game.emit('build', { id: b.id });
    if (first) {
      game.inv.add('gold_coin', b.gold); game.hud.pickup('gold_coin', b.gold);
      game.growth && game.growth.addXp && game.growth.addXp(b.gold * 2, '建築完工');
      game.autoSave && game.autoSave();
      await new Promise((r) => setTimeout(r, 1200));
      const math = game.quiz.enabledPool().some((q) => q.subject === 'math');
      const r = await game.ask('build', { title: `📐 「${b.name}」完工驗收`, reward: `再得到 ${b.gold} 金幣`, ...(math ? { subject: 'math' } : {}) });
      if (r && r.correct) { game.inv.add('gold_coin', b.gold); game.hud.pickup('gold_coin', b.gold); }
    }
    game.autoSave && game.autoSave();
  }

  // ---------- 藍圖本畫面 ----------
  const lockOf = (b) => (b.lock && !b.lock(game, P.done) && !P.done[b.id] ? b.lockText : '');
  function needs(cells) {
    const n = {};
    for (const c of cells) { const id = Array.isArray(c) ? c[3] : c.id; if (isDoor(id) && BLOCKS[id].door.top) continue; const k = itemOf(id); n[k] = (n[k] || 0) + 1; }
    return n;
  }
  // 立體圖（ly = 0）或第 ly 層的平面圖
  function draw(cv, b, ly) {
    const c = cv.getContext('2d'), W = cv.width, H = cv.height;
    c.fillStyle = '#17335a'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#ffffff14'; c.lineWidth = 1;
    for (let i = 0; i <= W; i += 20) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, H); c.stroke(); }
    for (let i = 0; i <= H; i += 20) { c.beginPath(); c.moveTo(0, i); c.lineTo(W, i); c.stroke(); }
    const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); return `rgb(${[16, 8, 0].map((s) => Math.round(((n >> s) & 255) * k)).join(',')})`; };
    if (!ly) {
      const s = Math.min((W - 24) / ((b.w + b.d) * 0.87), (H - 24) / ((b.w + b.d) * 0.5 + b.h));
      const ox = W / 2 - (b.w - b.d) * 0.435 * s, oy = (H + ((b.w + b.d) * 0.5 + b.h) * s) / 2 - (b.w + b.d) * 0.5 * s;
      const pt = (x, y, z) => [ox + (x - z) * 0.87 * s, oy + (x + z) * 0.5 * s - y * s];
      const poly = (pts, col) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(...pt(...p)) : c.moveTo(...pt(...p)))); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = '#0005'; c.stroke(); };
      const small = new Set([B.LANTERN, B.STOOL, B.CARPET, B.FENCE, B.FLOWER_POT]);
      for (const [x, y, z, id] of [...b.cells].sort((p, q) => (p[0] + p[1] + p[2]) - (q[0] + q[1] + q[2]))) {
        const g = small.has(id) ? 0.25 : 0, h = id === B.CARPET ? 0.1 : id === B.BED ? 0.5 : 1 - g, x0 = x + g, x1 = x + 1 - g, z0 = z + g, z1 = z + 1 - g, col = COLOR[id];
        poly([[x0, y, z1], [x1, y, z1], [x1, y + h, z1], [x0, y + h, z1]], shade(col, 0.8));
        poly([[x1, y, z0], [x1, y, z1], [x1, y + h, z1], [x1, y + h, z0]], shade(col, 0.62));
        poly([[x0, y + h, z0], [x1, y + h, z0], [x1, y + h, z1], [x0, y + h, z1]], shade(col, 1));
      }
      return;
    }
    const s = Math.floor(Math.min((W - 30) / b.w, (H - 40) / b.d)), ox = (W - s * b.w) / 2, oy = (H - 18 - s * b.d) / 2;
    c.strokeStyle = '#ffffff55'; c.strokeRect(ox, oy, s * b.w, s * b.d);
    for (const [x, y, z, id] of b.cells) if (y === ly - 1) { c.fillStyle = COLOR[id]; c.fillRect(ox + x * s + 1, oy + z * s + 1, s - 2, s - 2); c.fillStyle = '#000b'; c.font = `bold ${Math.round(s * 0.5)}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ITEMS[itemOf(id)].name[id === B.LOG || id === B.LANTERN ? 0 : ITEMS[itemOf(id)].name.length - 1], ox + (x + 0.5) * s, oy + (z + 0.5) * s); }
    c.fillStyle = '#fff'; c.font = '14px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText('▼ 正面', W / 2, H - 5);
  }

  function openBook() {
    let sel = (P.job && P.job.seed === game.seed && P.job.id) || (BLUEPRINTS.find((b) => !P.done[b.id] && !lockOf(b)) || BLUEPRINTS[0]).id, ly = 0;
    const p = openPanel(`<h2 class="bp-head">📐 建築藍圖</h2><div class="row bp-list"></div><div class="bp-wrap"><div><canvas width="340" height="260"></canvas>
      <div class="row bp-ly"><button class="btn small gray" data-l="-1">◀</button><span></span><button class="btn small gray" data-l="1">▶</button></div></div><div class="bp-side"></div></div>
      <div class="row bp-act"></div>`);
    const $ = (s) => p.querySelector(s);
    const render = () => {
      const b = byId(sel), lock = lockOf(b), active = P.job && P.job.seed === game.seed && P.job.id === sel;
      if (active) scan(P.job);
      $('.bp-list').innerHTML = BLUEPRINTS.map((q) => `<button class="btn small ${q.id === sel ? 'on' : 'gray'}" data-b="${q.id}">${lockOf(q) ? '🔒' : q.icon} ${q.name}${P.done[q.id] ? ' ✔' : ''}</button>`).join('');
      p.querySelectorAll('[data-b]').forEach((e) => { e.onclick = () => { sel = e.dataset.b; ly = 0; render(); }; });
      draw($('canvas'), b, ly);
      $('.bp-ly span').textContent = ly ? `第 ${ly}／${b.h} 層（由下往上）` : '立體圖';
      const need = needs(active ? [...miss, ...blocked] : b.cells);
      $('.bp-side').innerHTML = `<p>${esc(b.desc)}</p><p class="muted">寬 ${b.w} 公尺、深 ${b.d} 公尺、高 ${b.h} 公尺（1 格 = 1 公尺）<br>占地 ${b.w} × ${b.d} = ${b.w * b.d} 平方公尺</p>
        <p><b>${active ? `還缺的材料（已完成 ${ok}／${total} 格）` : '需要的材料'}</b></p><div class="bp-mat">${Object.entries(need).map(([id, n]) => { const c = game.inv.count(id); return `<span style="color:${c >= n ? '#7fe08a' : '#ffb0a0'}"><img src="${iconURL(id)}">${esc(ITEMS[id].name)} ${c}／${n}</span>`; }).join('')}</div>
        <p class="muted">${lock ? `🔒 解鎖方法：${esc(lock)}` : P.done[b.id] ? `已經蓋好 ${P.done[b.id]} 次` : `第一次完工：${b.gold} 金幣，驗收答對再加 ${b.gold} 金幣`}</p>`;
      $('.bp-act').innerHTML = `<button class="btn gray" data-x>關閉</button>${active ? '<button class="btn gray" data-c>放棄這個工程</button>' : lock ? '' : '<button class="btn green" data-go>選位置開始蓋</button>'}`;
      $('[data-x]').onclick = () => { p.close(); game.input.requestLock(); };
      if ($('[data-c]')) $('[data-c]').onclick = async () => { if (await confirmBox('要放棄這個工程嗎？已經放好的方塊會留著，影子會消失。', '放棄')) { P.job = null; hide(); render(); } };
      if ($('[data-go]')) $('[data-go]').onclick = async () => {
        if (P.job && P.job.seed === game.seed && !await confirmBox(`「${byId(P.job.id).name}」還沒蓋完，要改蓋「${b.name}」嗎？`, '改蓋這個')) return;
        P.placing = { id: sel, x: 0, y: 0, z: 0, r: 0, ok: false };
        p.close(); game.input.requestLock();
        game.hud.toast(`對著地面選位置，按${game.input.isTouch ? '「使用」' : '右鍵'}決定（換拿別的東西就取消）`, 'good');
      };
    };
    p.querySelectorAll('[data-l]').forEach((e) => { e.onclick = () => { const n = byId(sel).h + 1; ly = (ly + Number(e.dataset.l) + n) % n; render(); }; });
    render();
  }
  P.open = openBook;

  // ---------- 每幀 ----------
  game.addUpdater((dt) => {
    acc += dt;
    const h = held();
    if (P.placing && !h) { P.placing = null; hide(); game.hud.toast('取消放置藍圖'); }
    if (P.placing) { if (acc > 0.08) { acc = 0; movePlacing(); } tag.textContent = blocked.length ? `有 ${blocked.length} 格被擋住（紅色）` : `${byId(P.placing.id).name}：可以蓋在這裡`; tag.style.display = 'block'; info = ''; return; }
    const job = P.job;
    if (!job || job.seed !== game.seed) { tag.style.display = 'none'; info = ''; return; }
    if (acc < 0.3) return;
    acc = 0;
    const b = byId(job.id);
    if (Math.hypot(game.player.pos.x - job.x, game.player.pos.z - job.z) > 60) { hide(); tag.style.display = 'none'; info = h ? `\n📐 ${b.name}：工地離這裡 ${Math.round(Math.hypot(game.player.pos.x - job.x, game.player.pos.z - job.z))} 格` : ''; return; }
    refresh();
    if (!P.job) { tag.style.display = 'none'; info = ''; return; }
    info = h ? `\n📐 ${b.name}：第 ${layer + 1}／${b.h} 層，完成 ${ok}／${total} 格` : '';
    let t = '';
    if (h) {
      const cam = game.camera, dir = new THREE.Vector3(); cam.getWorldDirection(dir);
      const c = aimCell(cam.position, dir, game.world.raycast(cam.position, dir, 5));
      if (c) { const id = itemOf(c.id); t = `${ITEMS[id].name}（身上有 ${game.inv.count(id)} 個）`; }
      else if (blocked.some((q) => q.ly === layer) && !miss.some((q) => q.ly === layer)) t = '紅色的方塊放錯了，先挖掉';
    }
    tag.textContent = t; tag.style.display = t ? 'block' : 'none';
  });
  const prevInfo = game.extraInfo;
  game.extraInfo = () => (prevInfo ? prevInfo() : '') + info;
  P.mapMark = () => (P.job && P.job.seed === game.seed ? { x: P.job.x, z: P.job.z, name: byId(P.job.id).name } : null);

  const reset = () => { P.placing = null; hide(); tag.style.display = 'none'; info = ''; };
  game.saveHandlers.push((d) => { d.blueprint = { job: P.job, done: P.done }; });
  game.loadHandlers.push((d) => { const s = d.blueprint || {}; reset(); P.job = s.job && byId(s.job.id) && s.job.seed === game.seed ? s.job : null; P.done = s.done || {}; });
  game.newGameHandlers.push(() => { reset(); P.job = null; P.done = {}; });
  return P;
}
