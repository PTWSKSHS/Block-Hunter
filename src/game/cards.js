// 魔物卡片：打倒魔物有很低的機率掉卡 → 插進裝備的卡槽 → 裝備多一種能力。拆卡要金幣，卡片和裝備都不會壞
// 卡片收在卡冊（不佔背包）；裝備上記在 stack.cards = [{ k: 魔物代號, p: 1 答題加強過 }]
import * as THREE from 'three';
import { openPanel, esc, confirmBox } from '../ui/panel.js';
import { renderSlot } from '../ui/inventoryUI.js';
import { ITEMS } from './items.js';
import { matchup, mobElement, elTag } from './elements.js';
import { MossBeast } from './mossbeast.js';
import { BigMonster } from './bigmonster.js';
import { SmallMob } from './mobs.js';
import { BIOME_NAMES } from '../engine/worldgen.js';
import { DROP, POLISH, UNPLUG, SIZE_NAME, PLACES, placeOf, slotCount, parseFx, fxText, buildCards } from './cardData.js';

const REWARD = [[3, 30, 1], [10, 100, 2], [0, 300, 5]];   // 一個地區收集 3 種、10 種、全部：金幣、智慧晶石
const fresh = () => ({ own: {}, seen: {}, got: {} });

// 答題加強後的數值：缺點不變；整數效果至少多 1；抗寒抗熱這種有或沒有的不變
const boost = (E, v) => (v < 0 || (E.int && E.max === 1) ? v : E.int ? Math.max(v + 1, Math.round(v * POLISH)) : v * POLISH);

export async function setupCards(game) {
  let ext = null;
  try { const r = await fetch('data/cards.json'); if (r.ok) ext = await r.json(); } catch (e) { /* 還沒有這個檔案：用自動產生的卡片 */ }
  const { cards, sets } = buildCards(game.monsterDefs, ext);
  const C = game.cards = { d: fresh(), all: cards, sets };
  const sizeOf = (m) => (m.isBoss ? 'large' : m.def && m.def.size === 'medium' ? 'medium' : 'small');
  const cardsOf = (s) => ((s && s.cards) || []).filter((c) => c && cards[c.k]);

  // ---------- 目前生效的效果：身上的裝備＋手上的武器 ----------
  const addFx = (sum, fx, mul = 1) => { for (const [c, v] of Object.entries(fx)) { const p = parseFx(c); sum[c] = (sum[c] || 0) + (mul > 1 ? boost(p.E, v) : v); } };
  let worn = {}, cacheKey = '', cache = {};
  function active() {
    const inv = game.inv, h = inv.held, hc = h && ITEMS[h.id] && ITEMS[h.id].weapon ? cardsOf(h) : [];
    const list = [...hc]; for (const s of Object.values(inv.armor)) list.push(...cardsOf(s));
    const key = list.map((c) => c.k + (c.p || '')).join() + '|' + (C.bonus ? C.bonus.length : 0);
    if (key === cacheKey) return cache;
    const sum = {};
    for (const c of list) addFx(sum, cards[c.k].fx, c.p ? POLISH : 1);
    const on = new Set(list.map((c) => c.k)); sum.sets = [];
    for (const t of sets) if (t.cards.every((k) => on.has(k))) { sum.sets.push(t.id); addFx(sum, t.fx); }
    for (const fx of C.bonus || []) addFx(sum, fx);          // 石板祝福（tablets.js）
    cacheKey = key; cache = sum;
    return sum;
  }
  C.sum = (code) => active()[code] || 0;
  // 防禦、生命、體力上限要重新計算（由 updateArmor 呼叫）
  C.apply = (eq) => {
    const a = active(); worn = a;
    eq.hp = (eq.hp || 0) + (a.hp || 0); eq.defense = (eq.defense || 0) + (a.def || 0);
    const p = game.player, base = 100 + 8 * (game.growth ? game.growth.over('end') : 0);
    p.maxStamina = Math.round(base * (1 + (a.stamina || 0))); if (p.stamina > p.maxStamina) p.stamina = p.maxStamina;
    p.cardSpeed = 1 + Math.max(-0.2, Math.min(0.2, a.speed || 0));
  };
  // 打魔物：屬性、體型、附加屬性各算各的再相乘
  C.hitMul = (mob) => {
    const a = active(), el = mobElement(mob);
    let extra = 0;
    for (const k of Object.keys(a)) if (k.startsWith('el:')) extra += a[k] * matchup(k.slice(3), el).mult;
    return (1 + ((el && a['vs:' + el]) || 0)) * (1 + (a['vsize:' + sizeOf(mob)] || 0)) * (1 + extra) * (1 + (a.attack || 0));
  };
  C.onHit = (mob, pt) => {
    const a = active();
    for (const e of ['fire', 'ice', 'thunder']) if (a['status:' + e] && mob.alive && Math.random() < a['status:' + e]) {
      if (e === 'thunder') game.combat.stun(mob, pt); else if (game.magic) game.magic.onStaffHit(mob, e, pt);
    }
  };
  // 被魔物打：最多減到剩四成
  C.hurtMul = (mob, el = mobElement(mob)) => { const a = active(); return Math.max(0.4, (1 - ((el && a['res:' + el]) || 0)) * (1 - (a['rsize:' + sizeOf(mob)] || 0))); };

  // ---------- 掉卡 ----------
  C.give = (k, quiet) => {
    const c = cards[k]; if (!c) return;
    const isNew = !C.d.seen[k];
    C.d.own[k] = (C.d.own[k] || 0) + 1; C.d.seen[k] = C.d.seen[k] || Date.now();
    if (!quiet) { game.hud.toast(`🃏 掉出了「${c.name}卡片」！${isNew ? '卡冊多了一種新卡片。' : ''}可以插進${PLACES[c.place]}`, 'big'); game.audio.correct && game.audio.correct(); }
    if (!isNew) return;
    game.stats.unlock('card1');
    if (c.size === 'large') game.stats.unlock('cardb');
    if (Object.keys(C.d.seen).length >= 20) game.stats.unlock('card20');
    const all = Object.values(cards).filter((x) => x.region === c.region), n = all.filter((x) => C.d.seen[x.key]).length;
    REWARD.forEach(([need, gold, gem], i) => {
      const id = c.region + ':' + i;
      if (n < (need || all.length) || C.d.got[id]) return;
      C.d.got[id] = 1; game.inv.add('gold_coin', gold); game.inv.add('wisdom_gem', gem);
      game.hud.toast(`📚 ${BIOME_NAMES[c.region]}收集了 ${n} 種卡片！得到金幣 ×${gold}、智慧晶石 ×${gem}`, 'big');
    });
  };
  C.roll = (mob) => { const c = cards[mob.key]; if (c && !mob.owned && Math.random() < DROP[c.size]) C.give(mob.key); };
  const killed = game.stats.killed.bind(game.stats);
  game.stats.killed = (m) => { killed(m); if (!m.isBoss) C.roll(m); };
  const down = game.onBossDefeated;
  game.onBossDefeated = (b) => { down && down(b); C.roll(b); };

  // ---------- 插卡、拆卡 ----------
  const changed = () => { cacheKey = '?'; game.inv.changed(); game.updateArmor && game.updateArmor(); };
  const refOf = (ref) => { const [k, v] = ref.split(':'); return k === 'armor' ? game.inv.armor[v] : game.inv.slots[+v]; };
  C.gear = () => [...Object.entries(game.inv.armor).map(([k, s]) => [s, 'armor:' + k]), ...game.inv.slots.map((s, i) => [s, 'inv:' + i])].filter(([s]) => s && s.count === 1 && slotCount(ITEMS[s.id]));
  C.fits = (s, k) => !!(s && cards[k] && placeOf(ITEMS[s.id]) === cards[k].place && cardsOf(s).length < slotCount(ITEMS[s.id]));
  C.plug = (s, k, polished) => {
    if (!C.fits(s, k) || !(C.d.own[k] > 0)) return false;
    C.d.own[k]--; if (!C.d.own[k]) delete C.d.own[k];
    s.cards = [...cardsOf(s), { k, ...(polished ? { p: 1 } : {}) }];
    game.stats.unlock('cardp');
    changed(); if (active().sets.length) game.stats.unlock('cards');
    return true;
  };
  C.unplug = (s, i, free) => {
    const c = cardsOf(s)[i]; if (!c) return false;
    const cost = UNPLUG[cards[c.k].size];
    if (!free) { if (game.inv.count('gold_coin') < cost) return false; game.inv.remove('gold_coin', cost); }
    s.cards = cardsOf(s).filter((x) => x !== c); if (!s.cards.length) delete s.cards;
    C.d.own[c.k] = (C.d.own[c.k] || 0) + 1;
    changed();
    return true;
  };
  // 賣掉裝備前把卡片收回卡冊
  C.strip = (s) => { const n = cardsOf(s).length; while (cardsOf(s).length) C.unplug(s, 0, true); return n; };

  // ---------- 文字 ----------
  const fxLines = (c, p) => Object.entries(c.fx).map(([k, v]) => { const E = parseFx(k).E; return fxText(k, p ? boost(E, v) : v); });
  C.lines = (k, p) => fxLines(cards[k], p);
  // 插卡後裝備名稱前面多了稱號
  C.gearName = (s) => { const l = [...new Set(cardsOf(s).map((c) => cards[c.k].prefix))]; return (l.length ? l.join('') + '的' : '') + ITEMS[s.id].name; };
  C.info = (s) => { const n = slotCount(ITEMS[s.id]); if (!n || s.count > 1) return ''; const l = cardsOf(s); return `<div>🃏 卡槽 ${l.length}／${n}${l.map((c) => `<br>　${esc(cards[c.k].name)}卡${c.p ? '✨' : ''}：${C.lines(c.k, c.p).join('、')}`).join('')}</div>`; };

  // ---------- 卡片圖案：用魔物自己的模型拍一張 ----------
  const pics = {}; let R3 = null, queue = [], busy = false;
  function shoot(k) {
    if (!R3) { const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(144, 144, false); R3 = r; }
    const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xffffff, 0x8890a0, 2.4)); const l = new THREE.DirectionalLight(0xffffff, 1.6); l.position.set(3, 5, 6); sc.add(l);
    const g = Object.create(game); g.scene = sc;
    const d = game.monsterDefs.large[k] || game.monsterDefs.small[k];
    const m = k === 'mossbeast' ? new MossBeast(g, d, null) : cards[k].size === 'large' ? new BigMonster(g, d, k, null) : d.creature ? new game.CreatureClass(g, d, k) : new SmallMob(g, d, k);
    m.group.position.set(0, 0, 0); m.group.rotation.y = 0.65; m.group.updateMatrixWorld(true);
    const b = new THREE.Box3(); for (const h of m.hittables) if (h.visible) b.expandByObject(h);
    const c = b.getCenter(new THREE.Vector3()), q = b.getSize(new THREE.Vector3()), r = Math.max(q.x, q.y, q.z * 0.7) * 0.56;
    const cam = new THREE.OrthographicCamera(-r, r, r, -r, 0.1, 400); cam.position.set(c.x, c.y + r * 0.6, c.z + 60); cam.lookAt(c);
    R3.render(sc, cam); const url = R3.domElement.toDataURL();
    m.remove();
    return url;
  }
  C.pic = (k) => pics[k] || (pics[k] = shoot(k));
  // 一次只畫幾張，手機才不會卡住
  function fillPics(root) {
    queue = [...root.querySelectorAll('img[data-pic]')];
    if (busy) return; busy = true;
    const step = () => { const t = performance.now(); while (queue.length && performance.now() - t < 12) { const i = queue.shift(); if (!i.isConnected) continue; try { i.src = C.pic(i.dataset.pic); } catch (e) { console.warn('卡片圖案畫不出來', i.dataset.pic, e); } } if (queue.length) requestAnimationFrame(step); else busy = false; };
    step();
  }
  const face = (k, o = {}) => { const c = cards[k]; return `<div class="mc mc-${c.size}${o.off ? ' off' : ''}"><div class="mc-pic">${o.off ? '？' : `<img data-pic="${k}" alt="">`}</div><b>${o.off ? '？？？' : esc(c.name)}</b><small>${PLACES[c.place]}${c.el ? '．' + elTag(c.el) : ''}${o.n > 1 ? `　×${o.n}` : ''}</small><span>${o.off ? `${SIZE_NAME[c.size]}魔物的卡片` : C.lines(k, o.p).join('<br>')}</span>${!o.off && c.desc ? `<i>${esc(c.desc)}</i>` : ''}${o.btn || ''}</div>`; };

  // ---------- 插卡畫面 ----------
  C.open = (opt = {}) => {
    let sel = opt.ref || null;
    const p = openPanel(`<h2>🃏 插卡</h2><p class="muted">選一件裝備，再選要插的卡片。武器有 2 個卡槽，其他裝備 1 個。插卡時答對一題，效果會多四分之一；答錯一樣能插。${opt.forge ? '' : '<b>拆卡要到鍛造台。</b>'}</p><div id="mcBody"></div>
      <div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn gray" id="mcAlbum">📚 卡冊</button><button class="btn green" id="mcClose">關閉</button></div>`);
    const body = p.querySelector('#mcBody');
    const polish = async () => { if (!game.quiz.canAsk(performance.now())) return null; const r = await game.ask('card', { title: '🃏 卡片共鳴', reward: '卡片效果多四分之一' }); return !!(r && r.correct); };
    const render = () => {
      const gear = C.gear(); if (!gear.some(([, r]) => r === sel)) sel = gear.length ? gear[0][1] : null;
      if (!sel) { body.innerHTML = '<p>身上和背包裡還沒有可以插卡的裝備。</p>'; return; }
      const s = refOf(sel), it = ITEMS[s.id], list = cardsOf(s), n = slotCount(it), place = placeOf(it), can = Object.keys(C.d.own).filter((k) => cards[k] && cards[k].place === place);
      const on = active().sets.map((id) => sets.find((t) => t.id === id));
      body.innerHTML = `<div class="mc-gear">${gear.map(([g, r]) => `<div class="slot${r === sel ? ' sel' : ''}" data-g="${r}" title="${esc(C.gearName(g))}"></div>`).join('')}</div>
        <h3>${esc(C.gearName(s))} <span class="muted">${sel.startsWith('armor') ? '（穿在身上）' : ''}${PLACES[place]}．卡槽 ${list.length}／${n}</span></h3>
        <div class="mc-grid">${Array.from({ length: n }, (_, i) => { const c = list[i]; if (!c) return '<div class="mc empty"><div class="mc-pic">＋</div><b>空的卡槽</b></div>';
          return face(c.k, { p: c.p, btn: `${c.p ? '<em>✨ 已加強</em>' : `<button class="btn small" data-pol="${i}">答題加強</button>`}${opt.forge ? `<button class="btn small gray" data-out="${i}">拆下（${UNPLUG[cards[c.k].size]} 金幣）</button>` : ''}` }); }).join('')}</div>
        ${on.length ? `<p style="color:#8fe08a">✦ 組合效果：${on.map((t) => `<b>${esc(t.name)}</b>（${Object.entries(t.fx).map(([k, v]) => fxText(k, v)).join('、')}）`).join('　')}</p>` : ''}
        <h3>可以插進${PLACES[place]}的卡片</h3>${can.length ? `<div class="mc-grid">${can.map((k) => face(k, { n: C.d.own[k], btn: list.length < n ? `<button class="btn small green" data-in="${k}">插入</button>` : '' })).join('')}</div>` : `<p class="muted">還沒有適合${PLACES[place]}的卡片。打倒魔物有很低的機率掉出來；越強的魔物越難掉，卡片也越強。</p>`}`;
      body.querySelectorAll('[data-g]').forEach((e) => { renderSlot(e, refOf(e.dataset.g)); e.onclick = () => { sel = e.dataset.g; render(); }; });
      const lock = () => body.querySelectorAll('button').forEach((b) => { b.disabled = true; });
      body.querySelectorAll('[data-in]').forEach((b) => { b.onclick = async () => {
        lock(); const k = b.dataset.in, r = await polish();
        if (C.plug(s, k, r)) { game.audio.craft(); game.hud.toast(r ? `✨ 共鳴成功！${cards[k].name}卡插進${it.name}，效果更強了` : `🃏 ${cards[k].name}卡插進${it.name}了${r === null ? '（出題休息中，等一下可以按「答題加強」）' : ''}`, 'good'); }
        render();
      }; });
      body.querySelectorAll('[data-pol]').forEach((b) => { b.onclick = async () => {
        const c = cardsOf(s)[+b.dataset.pol]; if (!game.quiz.canAsk(performance.now())) { game.hud.toast(`出題休息中，再等 ${Math.ceil(game.quiz.cooldownLeft(performance.now()) / 1000)} 秒`); return; }
        lock(); if (await polish()) { c.p = 1; changed(); game.hud.toast('✨ 共鳴成功！卡片效果更強了', 'good'); } render();
      }; });
      body.querySelectorAll('[data-out]').forEach((b) => { b.onclick = async () => {
        const i = +b.dataset.out, c = cardsOf(s)[i], cost = UNPLUG[cards[c.k].size];
        if (game.inv.count('gold_coin') < cost) { game.hud.toast('金幣不夠', 'warn'); return; }
        if (c.p && !(await confirmBox(`要拆下${cards[c.k].name}卡嗎？卡片和裝備都會保留，但「✨ 加強」會消失，下次插卡要再答題。`, '拆下'))) return;
        if (C.unplug(s, i)) { game.audio.craft(); game.hud.toast(`${cards[c.k].name}卡回到卡冊了`, 'good'); } render();
      }; });
      fillPics(body);
    };
    p.querySelector('#mcClose').onclick = () => p.close();
    p.querySelector('#mcAlbum').onclick = () => { p.close(); game.openDex('card'); };
    render();
  };

  // ---------- 卡冊（圖鑑的一頁） ----------
  const F = { r: 'all', p: 'all', own: false }, pct = (k) => +(DROP[k] * 100).toFixed(2) + '%';
  C.dex = (body) => {
    const all = Object.values(cards), seen = all.filter((c) => C.d.seen[c.key]).length;
    const list = all.filter((c) => (F.r === 'all' || c.region === +F.r) && (F.p === 'all' || c.place === F.p) && (!F.own || C.d.seen[c.key]));
    const opt = (v, t, s) => `<option value="${v}"${String(s) === String(v) ? ' selected' : ''}>${t}</option>`;
    body.innerHTML = `<p>已收集 <b>${seen}</b>／${all.length} 種卡片 <button class="btn small green" id="mcGo">🃏 去插卡</button></p>
      <p class="muted">每種魔物都有一張卡，掉落機率很低：小型 ${pct('small')}、中型 ${pct('medium')}、大型 ${pct('large')}。<b>越強的魔物越難掉，但卡片也越強。</b>一個地區收集 3 種、10 種、全部，都有獎勵。</p>
      <div class="st-filter"><select data-f="r">${opt('all', '全部地區', F.r)}${BIOME_NAMES.map((n, i) => { const a = all.filter((c) => c.region === i); return a.length ? opt(i, `${n} ${a.filter((c) => C.d.seen[c.key]).length}／${a.length}`, F.r) : ''; }).join('')}</select>
      <select data-f="p">${opt('all', '全部部位', F.p)}${Object.entries(PLACES).map(([k, n]) => opt(k, n, F.p)).join('')}</select><label><input type="checkbox" id="mcOwn"${F.own ? ' checked' : ''} style="width:20px;height:20px"> 只看收集到的</label></div>
      <h3>✦ 組合效果</h3><p class="muted">把同一組的卡片同時插在手上的武器和身上的裝備，就會多一個效果。</p>${sets.map((t) => `<div class="book-item"><b>${esc(t.name)}</b>：${t.cards.map((k) => (C.d.seen[k] ? `<span style="color:#8fe08a">✔ ${esc(cards[k].name)}</span>` : `<span class="muted">${game.stats.d.seen[k] || game.stats.d.kills[k] ? esc(cards[k].name) : '？？？'}</span>`)).join('＋')}<div class="e">${Object.entries(t.fx).map(([k, v]) => fxText(k, v)).join('、')}</div></div>`).join('')}
      <h3>卡片</h3><div class="mc-grid">${list.map((c) => face(c.key, { off: !C.d.seen[c.key], n: C.d.own[c.key] })).join('') || '<p class="muted">沒有符合的卡片。</p>'}</div>`;
    body.querySelectorAll('[data-f]').forEach((s) => { s.onchange = () => { F[s.dataset.f] = s.value; C.dex(body); }; });
    body.querySelector('#mcOwn').onchange = (e) => { F.own = e.target.checked; C.dex(body); };
    body.querySelector('#mcGo').onclick = () => { document.querySelector('#dxClose').click(); C.open(); };
    fillPics(body);
  };

  // 換武器時，武器卡的效果跟著換；再生
  let last = null, regT = 0;
  game.addUpdater((dt) => {
    if (!game.player || !game.world) return;
    const a = active();
    if (a !== worn && a !== last) { last = a; game.updateArmor(); }
    if (a.regen && (regT += dt) >= 10) { regT = 0; const p = game.player; if (p.hp > 0) p.hp = Math.min(p.maxHp, p.hp + a.regen); }
  });
  game.saveHandlers.push((d) => { d.cards = C.d; });
  game.loadHandlers.push((d) => { C.d = { ...fresh(), ...(d.cards || {}) }; cacheKey = '?'; game.updateArmor(); });
  game.newGameHandlers.push(() => { C.d = fresh(); cacheKey = '?'; });
}
