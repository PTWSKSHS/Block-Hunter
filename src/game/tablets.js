// 古代石板：每個地區一塊，碎成 6 片散在世界各地。集滿 → 依文意排出順序 → 讀文章答題 → 解開，得到永久的石板祝福
// 文字內容在 data/tablets.json（Antigravity 維護，規格二十三）；沒寫內容的地區不會出現碎片
// 碎片位置只看種子和地點計算，每台裝置都一樣；線上世界各撿各的，不會被別人撿走
import * as THREE from 'three';
import { SEA_LEVEL, SOLID } from '../engine/blocks.js';
import { hash2 } from '../engine/noise.js';
import { hallOf } from '../engine/caves.js';
import { BIOME_NAMES } from '../engine/worldgen.js';
import { askQuestion } from '../quiz/quizUI.js';
import { openPanel, esc } from '../ui/panel.js';
import { fxText } from './cardData.js';

const N = 6;
const DIR = ['東方', '東南方', '南方', '西南方', '西方', '西北方', '北方', '東北方'];
// 石板祝福（永久）：效果代號與卡片相同，和卡片的效果相加
const BLESS = [{ hp: 2 }, { 'res:ice': 0.1 }, { 'res:fire': 0.1 }, { dig: 0.1 }, { breath: 0.1 }, { speed: 0.03 }, { drop: 0.04 }, { xp: 0.05 }];
const BLESS_FINAL = { ult: 0.1 };
const fresh = () => ({ got: {}, done: {}, track: '', near: {}, put: {} });

export async function setupTablets(game) {
  let raw = {};
  try { const r = await fetch('data/tablets.json'); if (r.ok) raw = await r.json(); } catch (e) { console.warn('讀不到石板內容', e); }
  const good = (t) => t && t.id && t.title && Array.isArray(t.lines) && t.lines.length === N && Array.isArray(t.questions) && t.questions.length > 0;
  const list = (raw.tablets || []).filter((t) => { const ok = good(t) && BIOME_NAMES[t.region]; if (!ok) console.warn('石板內容不完整', t && t.id); return ok; });
  const last = raw.final && { ...raw.final, id: 'final', final: true };      // 資料裡不用寫 id
  if (last && !good(last)) console.warn('石板內容不完整', 'final');
  const final = good(last) && list.length === BIOME_NAMES.length ? last : null;
  const T = game.tablets = { d: fresh(), list, final };
  const find = (id) => (id === 'final' ? final : list.find((t) => t.id === id));
  const count = (id) => (T.d.got[id] || []).length;
  const allDone = () => list.every((t) => T.d.done[t.id]);
  const ready = (t) => (t.final ? allDone() : count(t.id) >= N);
  const blessOf = (t) => (t.final ? BLESS_FINAL : BLESS[t.region]);
  const blessText = (t) => Object.entries(blessOf(t)).map(([k, v]) => fxText(k, v)).join('、');
  const save = () => game.autoSave && game.autoSave();
  const refresh = () => { game.cards.bonus = [...list, ...(final ? [final] : [])].filter((t) => T.d.done[t.id]).map(blessOf); game.updateArmor && game.updateArmor(); };

  // ==================== 碎片的位置 ====================
  let spots = null, spotsFor = '';
  function anchorOf(region) {
    const L = game.layout || {}, home = (game.towns || []).find((t) => t.id === 'spawn') || game.spawn || { x: 8, z: 8 };
    if (region === 0) return { x: home.x, z: home.z, name: home.name || '出生地', lo: (home.r || 12) + 12 };
    const w = (L.wonders || []).find((x) => x.biome === region);
    if (w) return { x: w.x, z: w.z, name: w.name, lo: 16 };
    // 沒有奇景的舊世界：從近到遠找第一個這種地形
    const gen = game.world.gen;
    for (let r = 60; r < 3200; r += 40) for (let i = 0; i < 24; i++) {
      const a = i / 24 * Math.PI * 2, x = Math.round(home.x + Math.cos(a) * r), z = Math.round(home.z + Math.sin(a) * r), s = gen.sample(x, z);
      if (s.biome === region && s.h > SEA_LEVEL) return { x, z, name: BIOME_NAMES[region], lo: 4 };
    }
    return { x: home.x, z: home.z, name: home.name || '出生地', lo: 30, any: true };
  }
  function place() {
    const key = game.seed + '|' + (game.layoutSig ? game.layoutSig() : '') + '|' + (game.towns || []).length;
    if (spots && spotsFor === key) return spots;
    spotsFor = key; spots = {};
    const gen = game.world.gen, seed = game.seed + 4021;
    for (const t of list) {
      const out = [], caves = (game.layout && game.layout.caves) || [];
      if (t.region === 3 && caves.length) {               // 洞窟：放在離家最近的三個地底大廳
        const home = game.spawn || { x: 8, z: 8 };
        const near = [...caves].sort((a, b) => Math.hypot(a.x - home.x, a.z - home.z) - Math.hypot(b.x - home.x, b.z - home.z)).slice(0, 3);
        for (let i = 0; i < N; i++) {
          const c = near[i % near.length], h = hallOf(c), a = (Math.floor(i / near.length) * 0.5 + hash2(seed, i, 5) * 0.3) * Math.PI * 2;
          out.push({ x: Math.round(h.x + Math.cos(a) * 16), z: Math.round(h.z + Math.sin(a) * 16), y: h.y, cave: true, by: c.name });
        }
      } else {
        const A = anchorOf(t.region);
        for (let i = 0; i < N; i++) {
          let p = null;
          for (let k = 0; k < 160 && !p; k++) {
            const a = (i + hash2(seed + t.region, i, k)) / N * Math.PI * 2, r = A.lo + hash2(seed + 31 + t.region, k, i) * (60 + k);
            const x = Math.round(A.x + Math.cos(a) * r), z = Math.round(A.z + Math.sin(a) * r), s = gen.sample(x, z);
            const loose = k > 110;                       // 找不到完全合適的，就只要求是陸地
            if (s.h <= SEA_LEVEL || (s.biome === 2 && s.h <= 26) || (!A.any && !loose && s.biome !== t.region)) continue;
            if ((game.towns || []).some((o) => Math.hypot(o.x - x, o.z - z) < o.r + 4) || (game.ruins || []).some((o) => Math.max(Math.abs(o.x - x), Math.abs(o.z - z)) < 11) || out.some((o) => Math.hypot(o.x - x, o.z - z) < 14)) continue;
            p = { x, z, y: s.h + 1, by: A.name };
          }
          out.push(p || { x: Math.round(A.x) + A.lo + i * 3, z: Math.round(A.z), y: gen.heightAt(Math.round(A.x) + A.lo + i * 3, Math.round(A.z)) + 1, by: A.name });
        }
      }
      spots[t.id] = out;
    }
    return spots;
  }
  T.spots = place;
  const left = (t) => place()[t.id].map((s, i) => ({ ...s, i, id: t.id })).filter((s) => !(T.d.got[t.id] || []).includes(s.i));
  const dist = (s) => Math.hypot(s.x + 0.5 - game.player.pos.x, s.z + 0.5 - game.player.pos.z);
  const nearest = (arr) => arr.reduce((b, s) => (!b || dist(s) < dist(b) ? s : b), null);
  const where = (s) => { const a = Math.atan2(s.z + 0.5 - game.player.pos.z, s.x + 0.5 - game.player.pos.x); return `${DIR[(Math.round(a / (Math.PI / 4)) + 8) % 8]} ${Math.round(dist(s))} 格`; };

  // ==================== 撿碎片 ====================
  T.collect = (id, i) => {
    const t = find(id), g = T.d.got[id] = T.d.got[id] || [];
    if (!t || g.includes(i)) return false;
    g.push(i);
    if (!T.d.track || !find(T.d.track) || T.d.done[T.d.track] || count(T.d.track) >= N) T.d.track = id;
    const n = g.length;
    game.audio.correct && game.audio.correct();
    game.hud.toast(n >= N ? `🧩 「${t.title}」的碎片全部找到了！打開圖鑑的「石板」，把它拼起來` : `🧩 找到石板碎片：「${t.title}」（${n}／${N}）`, 'big');
    game.growth && game.growth.addXp && game.growth.addXp(15, '石板碎片');
    game.stats.unlock('tablet1');
    save();
    return true;
  };
  // 遺跡寶箱一定有一片：先給同地區的，沒有就給收集最多的那一塊
  game.on('ruin', (e) => {
    if (e.what !== 'chest') return;
    const r = (game.ruins || []).find((x) => x.id === e.id), open = list.filter((t) => count(t.id) < N);
    const t = open.find((x) => r && x.region === r.biome) || open.sort((a, b) => count(b.id) - count(a.id))[0];
    if (t) { const s = left(t); T.collect(t.id, s[Math.floor(Math.random() * s.length)].i); }
  });

  // ---------- 發光的碎片模型 ----------
  const mats = { stone: new THREE.MeshLambertMaterial({ color: 0x8c8674 }), rune: new THREE.MeshBasicMaterial({ color: 0x7af0e0 }), beam: new THREE.MeshBasicMaterial({ color: 0x3fd8ff, transparent: true, opacity: 0.5, depthWrite: false }) };
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), geo = { a: box(0.62, 0.8, 0.16), b: box(0.3, 0.3, 0.16), r: box(0.34, 0.06, 0.18), l: box(0.32, 1, 0.32) };
  function model(cave) {
    const g = new THREE.Group(), s = new THREE.Group(), add = (k, m, x, y) => { const o = new THREE.Mesh(geo[k], mats[m]); o.position.set(x, y, 0); s.add(o); };
    add('a', 'stone', 0, 0); add('b', 'stone', 0.36, -0.2); add('r', 'rune', -0.05, 0.22); add('r', 'rune', 0.05, 0.04); add('r', 'rune', -0.02, -0.14);
    const b = new THREE.Mesh(geo.l, mats.beam), h = cave ? 6 : 30; b.scale.y = h; b.position.y = h / 2;
    g.add(s, b); g.userData.s = s;
    return g;
  }
  const shown = new Map();
  let acc = 9, spin = 0;
  const clear = () => { for (const g of shown.values()) game.scene.remove(g); shown.clear(); };
  // 被方塊蓋住時往上移
  const topY = (s) => { let y = s.y; while (y < s.y + 12 && SOLID[game.world.getBlock(s.x, y, s.z)]) y++; return y; };
  game.addUpdater((dt) => {
    if (!game.player || !game.world || !list.length) return;
    spin += dt;
    for (const g of shown.values()) { g.userData.s.rotation.y = spin * 1.3; g.userData.s.position.y = 0.7 + Math.sin(spin * 2) * 0.1; }
    if ((acc += dt) < 0.3) return;
    acc = 0;
    const p = game.player.pos, want = new Set();
    for (const t of list) for (const s of left(t)) {
      const d = dist(s); if (d > 90) continue;
      const k = t.id + s.i, y = topY(s); want.add(k);
      let g = shown.get(k); if (!g) { g = model(s.cave); game.scene.add(g); shown.set(k, g); }
      g.position.set(s.x + 0.5, y, s.z + 0.5);
      if (!T.d.near[t.id] && d < 60) { T.d.near[t.id] = 1; if (!T.d.track || T.d.done[T.d.track]) T.d.track = t.id; game.hud.toast('🧩 附近有發光的石板碎片！找找看細細的藍色光柱', 'good'); }
      if (d < 1.9 && p.y > y - 3 && p.y < y + 4) { game.particles.colorBurst(s.x + 0.5, y + 0.8, s.z + 0.5, 0x7af0e0, 30, 3, 1); T.collect(t.id, s.i); }
    }
    for (const [k, g] of shown) if (!want.has(k) || !stillThere(k)) { game.scene.remove(g); shown.delete(k); }
  });
  const stillThere = (k) => !(T.d.got[k.slice(0, -1)] || []).includes(+k.slice(-1));

  // ---------- 追蹤：左上角顯示方向，小地圖上顯示位置 ----------
  T.mapMark = () => { const t = find(T.d.track); if (!t || t.final || !game.world || T.d.done[t.id] || count(t.id) >= N) return null; return nearest(left(t)); };
  const prevInfo = game.extraInfo;
  game.extraInfo = () => { const s = prevInfo ? prevInfo() : '', m = T.mapMark(); return m ? s + `\n🧩 石板碎片：${where(m)}` : s; };

  // ==================== 拼石板 ====================
  const stone = (text, cls = '', attr = '') => `<div class="tb-tile ${cls}" ${attr}>${esc(text)}</div>`;
  T.open = (id) => {
    const t = find(id); if (!t) return;
    if (T.d.done[id]) return read(t);
    if (!ready(t)) return;
    if (T.d.put[id]) return read(t, true);      // 已經拼好，只差答題
    let cur = t.lines.map((_, i) => i), sel = -1, ok = new Set();
    for (let k = 0; k < 20 && cur.filter((v, i) => v === i).length > 1; k++) cur = cur.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    const p = openPanel(`<h2>🧩 拼石板：${esc(t.title)}</h2><p class="muted">六片碎片的順序亂掉了。先全部讀一遍，再點兩片碎片交換位置，讓故事從頭到尾說得通。</p>
      <div class="tb-slab" id="tbS"></div><p id="tbMsg" class="tb-msg"></p>
      <div class="row" style="justify-content:flex-end"><button class="btn gray" id="tbBack">先不拼了</button><button class="btn green" id="tbOk">拼好了</button></div>`);
    const $ = (s) => p.querySelector(s);
    const render = () => {
      $('#tbS').innerHTML = cur.map((v, i) => stone(`${i + 1}. ${t.lines[v]}`, (ok.has(i) ? 'ok ' : '') + (sel === i ? 'sel' : ''), `data-i="${i}"`)).join('');
      p.querySelectorAll('[data-i]').forEach((n) => { n.onclick = () => {
        const i = +n.dataset.i;
        if (ok.has(i)) return;
        if (sel < 0) sel = i; else { [cur[sel], cur[i]] = [cur[i], cur[sel]]; sel = -1; $('#tbMsg').textContent = ''; }
        render();
      }; });
    };
    render();
    $('#tbBack').onclick = () => p.close();
    $('#tbOk').onclick = () => {
      cur.forEach((v, i) => { if (v === i) ok.add(i); });
      sel = -1; render();
      if (ok.size < N) { game.audio.wrong && game.audio.wrong(); $('#tbMsg').textContent = `${ok.size} 片的位置對了（綠色）。找找「後來」「於是」這類詞，想想每一片前面發生了什麼事。`; return; }
      T.d.put[id] = 1; save(); p.close(); if (game.audio.gate) game.audio.gate();
      read(t, true);
    };
  };

  // 讀文章；quiz＝剛拼好，還要答題才算解開
  function read(t, quiz) {
    const p = openPanel(`<h2>🧩 ${esc(t.title)}</h2><div class="tb-slab whole">${t.lines.map((l) => `<p>${esc(l)}</p>`).join('')}</div>
      ${(t.words || []).length ? `<p class="tb-words">${t.words.map(([a, b]) => `<b>${esc(a)}</b>：${esc(b)}`).join('<br>')}</p>` : ''}
      <p>${quiz ? `石板拼好了！讀完文章，答對 ${t.questions.length} 題就能解開石板的力量。答錯沒關係，可以再讀一次。` : `✨ 石板祝福（永久有效）：<b>${blessText(t)}</b>`}</p>
      <div class="row" style="justify-content:flex-end">${quiz ? '<button class="btn gray" id="tbLater">晚點再答</button><button class="btn green" id="tbQuiz">讀完了，開始答題</button>' : '<button class="btn green" id="tbLater">關閉</button>'}</div>`);
    p.querySelector('#tbLater').onclick = () => p.close();
    if (quiz) p.querySelector('#tbQuiz').onclick = () => { p.close(); quizAll(t); };
  }
  T.pass = {};   // 這次遊玩已經答對的題目（答錯後不用從第一題重來）
  async function quizAll(t) {
    const pass = T.pass[t.id] = T.pass[t.id] || new Set();
    for (let i = 0; i < t.questions.length; i++) {
      if (pass.has(i)) continue;
      const q = game.quiz.prepare({ subject: 'chinese', unit: '石板閱讀', difficulty: 2, ...t.questions[i], id: `tablet-${t.id}-${i}` }, false);
      const r = await askQuestion(game, q, { title: `🧩 石板解讀（第 ${i + 1}／${t.questions.length} 題）`, reward: i === t.questions.length - 1 ? '解開石板' : '', record: false });
      if (!r || !r.correct) { read(t, true); return; }
      pass.add(i);
    }
    T.finish(t.id);
  }
  T.finish = (id) => {
    const t = find(id); if (!t || T.d.done[id]) return;
    T.d.done[id] = Date.now(); if (T.d.track === id) T.d.track = (list.find((x) => count(x.id) > 0 && count(x.id) < N) || {}).id || '';
    const gold = t.final ? 200 : 60, gem = t.final ? 5 : 2;
    game.inv.add('gold_coin', gold); game.inv.add('wisdom_gem', gem);
    game.growth && game.growth.addXp && game.growth.addXp(t.final ? 200 : 80, '解開石板');
    game.stats.unlock('tablet'); if (list.length === BIOME_NAMES.length && allDone()) game.stats.unlock('tablets'); if (t.final) game.stats.unlock('tabletf');
    refresh();
    const q = game.player.pos; game.particles.colorBurst(q.x, q.y + 2, q.z, 0x7af0e0, 50, 5, 1.4);
    if (game.audio.levelup) game.audio.levelup();
    game.hud.toast(`✨ 解開「${t.title}」！得到金幣 ×${gold}、智慧晶石 ×${gem}，還有永久祝福：${blessText(t)}`, 'big');
    if (!t.final && final && allDone()) setTimeout(() => game.hud.toast('🧩 八塊石板一起發光了！圖鑑的「石板」出現了最後一塊', 'big'), 3500);
    save();
  };

  // ==================== 圖鑑「石板」頁 ====================
  T.dex = (body, close) => {
    const card = (t) => {
      const n = count(t.id), done = T.d.done[t.id], seen = t.final ? allDone() : true;
      const next = !t.final && n < N ? nearest(left(t)) : null;
      const found = (T.d.got[t.id] || []).map((i) => t.lines[i]).sort().map((l) => stone(l)).join('');
      return `<div class="book-item"><b style="font-size:19px">${done ? '✨' : '🧩'} ${n || done || t.final ? esc(seen ? t.title : '？？？') : '還沒發現的石板'}</b> <span class="muted">${t.final ? '最後的石板' : BIOME_NAMES[t.region]}${t.final ? '' : `．${n}／${N} 片`}</span>
        ${done ? `<div class="a">祝福：${blessText(t)}</div>` : `<div class="e">${t.final ? (seen ? '八塊石板都解開了，它的文字浮現出來了。' : '解開八塊石板之後才會出現。') : next ? `還有碎片在「${esc(next.by)}」附近，最近的一片在${where(next)}。` : '碎片都找到了，可以拼起來了！'}</div>${found && next ? `<div class="tb-slab">${found}</div>` : ''}`}
        <div class="row" style="justify-content:flex-end;margin-top:6px">${done ? `<button class="btn small" data-o="${t.id}">再讀一次</button>` : ready(t) ? `<button class="btn small green" data-o="${t.id}">${T.d.put[t.id] ? '繼續解讀' : '拼石板'}</button>` : next ? `<button class="btn small ${T.d.track === t.id ? 'on' : 'gray'}" data-k="${t.id}">${T.d.track === t.id ? '🧭 追蹤中' : '🧭 追蹤'}</button>` : ''}</div></div>`;
    };
    body.innerHTML = `<p>已解開 ${list.filter((t) => T.d.done[t.id]).length} / ${list.length} 塊。石板碎成 ${N} 片，散在各地；遠遠看到藍色光柱，就是碎片。遺跡寶箱也一定有一片。</p>
      <p class="muted">按「追蹤」後，畫面左上角會顯示方向，小地圖上會出現 🧩。</p>${list.map(card).join('')}${final ? card(final) : ''}`;
    body.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => { T.d.track = T.d.track === b.dataset.k ? '' : b.dataset.k; save(); T.dex(body, close); }; });
    body.querySelectorAll('[data-o]').forEach((b) => { b.onclick = () => { close && close(); T.open(b.dataset.o); }; });
  };

  game.saveHandlers.push((d) => { d.tablets = T.d; });
  game.loadHandlers.push((d) => { T.d = { ...fresh(), ...(d.tablets || {}) }; T.pass = {}; clear(); spots = null; refresh(); });
  game.newGameHandlers.push(() => { T.d = fresh(); T.pass = {}; clear(); spots = null; refresh(); });
  return T;
}
