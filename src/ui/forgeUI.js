// 鍛造台：用魔物素材打造防具與武器
import { itemElement, elTag } from '../game/elements.js';
import { openPanel, esc } from './panel.js';
import { renderSlot } from './inventoryUI.js';
import { ITEMS } from '../game/items.js';
import { RECIPES } from '../game/crafting.js';
import { enhanceHTML, doEnhance } from './growthUI.js';
import { hammerGame } from './hammerGame.js';
import { fineMul, fineName } from '../game/repair.js';
import { refineList, refineCost, canRefine, doRefine, crystalCount } from '../game/variants.js';
import { WEAPON_CLASSES } from '../game/weapons.js';
import { repairList, repairCost, canRepair, doRepair, isBroken, gearLeft } from '../game/repair.js';

const SET_TEXT = { iron: '鐵製套裝：全套再增加 5% 防禦', moss: '苔岩套裝：全套每 5 秒回復 1 生命，且不會被衝撞撞飛' };

// 部位篩選：依物品種類分組（記住上次選的）
const PARTS = [
  ['all', '全部'], ['weapon', '武器'], ['head', '頭盔'], ['body', '胸甲'], ['legs', '褲甲'], ['feet', '腿甲'],
  ['shield', '盾牌'], ['accessory', '飾品'], ['backpack', '背包'], ['other', '其他'],
];
function partOf(it) {
  if (!it) return 'other';
  if (it.weapon || it.type === 'weapon') return 'weapon';
  if (it.type === 'armor') return ['head', 'body', 'legs', 'feet'].includes(it.slot) ? it.slot : 'other';
  if (it.type === 'shield' || it.shield) return 'shield';
  if (it.type === 'accessory' || it.type === 'charm') return 'accessory';
  if (it.type === 'backpack') return 'backpack';
  return 'other';
}
const filt = { part: 'all', kind: 'all', ready: false };
const kindOf = (it) => (it && it.weapon && it.weapon.kind) || 'sword';

export function openForge(game, first = 1) {
  const p = openPanel(`<h2>⚒ 鍛造台</h2><p class="muted">用魔物素材和礦石打造裝備。打造時會出一題，再玩敲打小遊戲：做好其中一樣是 <b style="color:#ffd84a">★精良</b>（能力 +10%），兩樣都做好是 <b style="color:#ff9ad8">★傳說</b>（能力 +20%），都沒做好也照樣打造。打造好的防具，到背包（E）把它放進裝備欄就能穿上。</p>
    <div class="tabs"><button class="btn small on" id="fgT1">打造</button><button class="btn small gray" id="fgT2">武器強化</button><button class="btn small gray" id="fgT3">🔧 修理裝備</button><button class="btn small gray" id="fgCard">🃏 插卡與拆卡</button><button class="btn small gray" id="fgT4">💠 重煉裝備</button></div>
    <div id="fgFilter" style="max-width:640px;margin:6px 0"></div>
    <div id="fgList" style="max-width:640px"></div><div id="fgEnh" style="max-width:640px;display:none"></div><div id="fgFix" style="max-width:640px;display:none"></div><div id="fgRef" style="max-width:640px;display:none"></div><div class="tip" id="fgTip"></div>
    <div class="row" style="justify-content:flex-end"><button class="btn green" id="fgClose">關閉</button></div>`);
  const canMake = (r) => Object.entries(r.needs).every(([id, n]) => game.inv.count(id) >= n);
  // 武器再分種類（單手劍、重戰錘、獵人弓……）
  const weaponRow = () => {
    const kc = {};
    for (const r of RECIPES.forge) { const it = ITEMS[r.result.id]; if (partOf(it) === 'weapon') kc[kindOf(it)] = (kc[kindOf(it)] || 0) + 1; }
    const keys = Object.keys(WEAPON_CLASSES).filter((k) => kc[k]);
    return `<div class="row" style="flex-wrap:wrap;gap:4px;margin-top:4px;padding-left:12px;border-left:3px solid #3a6ea5">
      <button class="btn small ${filt.kind === 'all' ? 'on' : 'gray'}" data-kind="all">全部武器</button>${keys.map((k) =>
      `<button class="btn small ${filt.kind === k ? 'on' : 'gray'}" data-kind="${k}">${esc(WEAPON_CLASSES[k].name)} ${kc[k]}</button>`).join('')}</div>`;
  };
  const renderFilter = () => {
    const box = p.querySelector('#fgFilter');
    const cnt = {};
    for (const r of RECIPES.forge) { const k = partOf(ITEMS[r.result.id]); cnt[k] = (cnt[k] || 0) + 1; }
    cnt.all = RECIPES.forge.length;
    box.innerHTML = `<div class="row" style="flex-wrap:wrap;gap:4px">${PARTS.filter(([k]) => cnt[k]).map(([k, n]) =>
      `<button class="btn small ${filt.part === k ? 'on' : 'gray'}" data-part="${k}">${n} ${cnt[k]}</button>`).join('')}</div>
      ${filt.part === 'weapon' ? weaponRow() : ''}
      <label style="display:inline-flex;align-items:center;gap:6px;margin-top:6px;font-size:15px"><input type="checkbox" id="fgReady" ${filt.ready ? 'checked' : ''} style="width:20px;height:20px">只看材料夠的</label>`;
    box.querySelectorAll('[data-part]').forEach((b) => b.onclick = () => { filt.part = b.dataset.part; filt.kind = 'all'; renderFilter(); render(); });
    box.querySelectorAll('[data-kind]').forEach((b) => b.onclick = () => { filt.kind = b.dataset.kind; renderFilter(); render(); });
    box.querySelector('#fgReady').onchange = (e) => { filt.ready = e.target.checked; render(); };
  };
  const render = () => {
    const list = RECIPES.forge.map((r, i) => [r, i]).filter(([r]) => {
      const it = ITEMS[r.result.id];
      if (filt.part !== 'all' && partOf(it) !== filt.part) return false;
      if (filt.part === 'weapon' && filt.kind !== 'all' && kindOf(it) !== filt.kind) return false;
      return !filt.ready || canMake(r);
    });
    p.querySelector('#fgList').innerHTML = list.length ? list.map(([r, i]) => {
      const it = ITEMS[r.result.id];
      const ok = canMake(r);
      const needs = Object.entries(r.needs).map(([id, n]) => `<span style="color:${game.inv.count(id) >= n ? '#8f8' : '#f99'}">${esc(ITEMS[id].name)} ${game.inv.count(id)}/${n}</span>`).join('、');
      const stat = it.armor ? `防禦 ${Math.round(it.armor * 100)}%．重量 ${it.weight || 0}` : it.weapon ? `攻擊 ${it.weapon.damage}` : it.type === 'charm' ? '護符' : '';
      return `<div class="row" style="background:#1a1d24;border-radius:8px;padding:8px;margin-bottom:6px">
        <div class="slot" data-icon="${r.result.id}"></div>
        <div style="flex:1"><b>${esc(it.name)}</b> ${itemElement(it) ? `<span style="color:#ffd84a">${elTag(itemElement(it))}</span> ` : ''}<span class="muted">${stat}${it.set && SET_TEXT[it.set] ? '．' + SET_TEXT[it.set] : ''}</span><div style="font-size:15px">${needs}</div></div>
        <button class="btn small ${ok ? 'green' : 'gray'}" data-forge="${i}" ${ok ? '' : 'disabled'}>打造</button></div>`;
    }).join('') : `<p class="muted">${filt.ready ? '這一類目前沒有材料夠的裝備，取消「只看材料夠的」可以看全部。' : '這一類沒有可以打造的東西。'}</p>`;
    p.querySelectorAll('[data-icon]').forEach((el) => renderSlot(el, { id: el.dataset.icon, count: 1 }));
    p.querySelectorAll('[data-forge]').forEach((b) => b.onclick = async () => {
      const r = RECIPES.forge[+b.dataset.forge];
      const it = ITEMS[r.result.id];
      if (game.inv.slots.findIndex((x) => !x) < 0) { p.querySelector('#fgTip').textContent = '背包滿了！'; return; }
      // 精工打造：答對題目就打出「精良」的裝備（能力 +10%）；出題休息中就直接打造
      let fine = 0, right = false;
      const fineAble = !!(it.weapon || it.armor || it.shield || it.type === 'accessory');
      if (fineAble && game.quiz && game.quiz.canAsk(Date.now())) {
        p.querySelectorAll('[data-forge]').forEach((x) => { x.disabled = true; });
        const a = await game.ask('forge', { title: '⚒ 精工打造', reward: `精良的${it.name}（能力 +10%）` });
        right = !!(a && a.correct);
      }
      // 敲打小遊戲：答對題目又敲得準＝傳說；兩樣做到一樣＝精良
      let hits = 0;
      if (fineAble) { hits = await hammerGame(game, it.name); fine = right && hits >= 7 ? 2 : right || hits >= 7 ? 1 : 0; }
      // 答題時材料可能被移動過：再檢查一次
      if (!Object.entries(r.needs).every(([id, n]) => game.inv.count(id) >= n)) { p.querySelector('#fgTip').textContent = '材料不夠了'; render(); return; }
      const free = game.inv.slots.findIndex((x) => !x);
      if (free < 0) { p.querySelector('#fgTip').textContent = '背包滿了！'; render(); return; }
      for (const [id, n] of Object.entries(r.needs)) game.inv.remove(id, n);
      const st = game.inv.makeStack(r.result.id, 1);
      if (fine) st.fine = fine;
      game.inv.slots[free] = st;
      game.inv.changed();
      game.audio.craft(); game.audio.bigHit();
      const q = fineName(st), pct = Math.round((fineMul(st) - 1) * 100);
      if (fine) { game.hud.toast(`✨ 打出了${q}的${it.name}（能力 +${pct}%）`, 'big'); game.stats && game.stats.fineForged && game.stats.fineForged(r.result.id); }
      if (fine === 2 && game.stats) game.stats.unlock('legend');
      p.querySelector('#fgTip').textContent = !fineAble ? `打造完成：${it.name}！` : `打造完成：${q ? '★' + q + ' ' : ''}${it.name}${q ? `（能力 +${pct}%）` : ''}！敲打 ${hits}／10 分。${fine === 2 ? '' : right ? '敲到 7 分以上就是傳說品！' : hits >= 7 ? '如果題目也答對，就是傳說品！' : '答對題目、敲到 7 分以上就能打出傳說品。'}`;
      game.stats && game.stats.crafted && game.stats.crafted(r.result.id);
      render();
    });
  };
  const renderEnh = () => {
    const box = p.querySelector('#fgEnh');
    box.innerHTML = '<p class="muted">強化武器：每升一級傷害 +8%，最高 +10。+1～+3 用鐵錠、+4～+6 用金錠、+7～+10 用鑽石；苔岩系武器還要苔岩殼。</p>' + enhanceHTML(game);
    box.querySelectorAll('[data-icon]').forEach((el) => renderSlot(el, { id: el.dataset.icon, count: 1 }));
    box.querySelectorAll('[data-enh]').forEach((b) => b.onclick = () => { doEnhance(game, +b.dataset.enh); renderEnh(); });
  };
  // 修理：原本的素材和金幣兩者都要
  const renderFix = () => {
    const box = p.querySelector('#fgFix'), list = repairList(game.inv);
    box.innerHTML = '<p class="muted">裝備用壞了不會消失，但能力只剩一半：武器攻擊會磨損，防具被打會磨損，盾牌擋下攻擊會磨損。修理要用<b>打造它的素材</b>加上<b>金幣</b>；節日限定的裝備用<b>同屬性的魔物素材</b>。壞得越少越便宜，強化等級和精良都會保留。</p>'
      + (list.length ? list.map(([s, i]) => {
        const it = ITEMS[s.id], c = repairCost(s), ok = canRepair(game.inv, s), el = it.repairEl || itemElement(it);
        const needs = c.needs.map(([id, n]) => `<span style="color:${game.inv.count(id) >= n ? '#8f8' : '#f99'}">${esc(ITEMS[id].name)} ${game.inv.count(id)}/${n}</span>`).join('、');
        return `<div class="row enh-row"><div class="slot" data-fixicon="${i}"></div>
          <div style="flex:1"><b>${esc(it.name)}${s.enh ? ` +${s.enh}` : ''}</b> ${el ? `<span style="color:#ffd84a">${elTag(el)}</span>` : ''} <span style="font-size:15px;color:${isBroken(s) ? '#f99' : '#cfd6e0'}">${isBroken(s) ? '用壞了' : `耐久 ${gearLeft(s)} / ${it.durability}`}</span>${i.startsWith('armor') ? ' <span class="muted">穿戴中</span>' : ''}${c.festival ? ' <span class="muted">節日限定</span>' : ''}<div style="font-size:15px">${needs}</div></div>
          <button class="btn small ${ok ? 'green' : 'gray'}" data-fix="${i}" ${ok ? '' : 'disabled'}>修理</button></div>`;
      }).join('') : '<p class="muted">身上和背包裡的裝備都很完好，不用修理。</p>');
    box.querySelectorAll('[data-fixicon]').forEach((el) => { const [k, v] = el.dataset.fixicon.split(':'); renderSlot(el, k === 'armor' ? game.inv.armor[v] : game.inv.slots[+v]); });
    box.querySelectorAll('[data-fix]').forEach((b) => b.onclick = () => { doRepair(game, b.dataset.fix); renderFix(); });
  };
  // 重煉：用強化個體的結晶提升品質
  const renderRef = () => {
    const box = p.querySelector('#fgRef'), list = refineList(game.inv), have = crystalCount(game.inv);
    box.innerHTML = `<p class="muted">用<b>強化個體</b>身上的結晶，把裝備提升成 ★精良（能力 +10%），再提升成 ★傳說（+20%），一定會成功。五種結晶都可以用，會先用數量最多的。打倒過的大型魔物再次出現時，有機會變成強化個體。<br>目前有結晶 <b style="color:#ffd84a">${have}</b> 個</p>`
      + (list.length ? list.map(([s, i]) => {
        const c = refineCost(s), ok = canRefine(game.inv, s), g = game.inv.count('gold_coin'), col = (a, b) => (a >= b ? '#8f8' : '#f99');
        return `<div class="row enh-row"><div class="slot" data-reficon="${i}"></div>
          <div style="flex:1"><b>${esc(ITEMS[s.id].name)}${s.enh ? ` +${s.enh}` : ''}</b> <span style="color:#ffd84a">${fineName(s) || '普通'} → ${s.fine ? '傳說' : '精良'}</span>
          <div style="font-size:14px"><span style="color:${col(have, c.n)}">結晶 ${have}/${c.n}</span>、<span style="color:${col(g, c.gold)}">金幣 ${g}/${c.gold}</span></div></div>
          <button class="btn small ${ok ? 'green' : 'gray'}" data-ref="${i}" ${ok ? '' : 'disabled'}>重煉</button></div>`;
      }).join('') : '<p class="muted">沒有可以重煉的裝備。</p>');
    box.querySelectorAll('[data-reficon]').forEach((el) => { const [k, v] = el.dataset.reficon.split(':'); renderSlot(el, k === 'armor' ? game.inv.armor[v] : game.inv.slots[+v]); });
    box.querySelectorAll('[data-ref]').forEach((b) => b.onclick = () => { doRefine(game, b.dataset.ref); renderRef(); });
  };
  const tab = (t) => {
    p.querySelector('#fgT4').className = `btn small ${t === 4 ? 'on' : 'gray'}`;
    p.querySelector('#fgRef').style.display = t === 4 ? '' : 'none';
    p.querySelector('#fgT3').className = `btn small ${t === 3 ? 'on' : 'gray'}`;
    p.querySelector('#fgFix').style.display = t === 3 ? '' : 'none';
    p.querySelector('#fgTip').textContent = '';
    p.querySelector('#fgT1').className = `btn small ${t === 1 ? 'on' : 'gray'}`;
    p.querySelector('#fgT2').className = `btn small ${t === 2 ? 'on' : 'gray'}`;
    p.querySelector('#fgList').style.display = t === 1 ? '' : 'none';
    p.querySelector('#fgFilter').style.display = t === 1 ? '' : 'none';
    p.querySelector('#fgEnh').style.display = t === 2 ? '' : 'none';
    if (t === 2) renderEnh(); else if (t === 3) renderFix(); else if (t === 4) renderRef(); else render();
  };
  p.querySelector('#fgT1').onclick = () => tab(1);
  p.querySelector('#fgT2').onclick = () => tab(2);
  p.querySelector('#fgT3').onclick = () => tab(3);
  p.querySelector('#fgCard').onclick = () => { p.close(); game.cards.open({ forge: true }); };
  p.querySelector('#fgT4').onclick = () => tab(4);
  renderFilter();
  tab(first);
  p.querySelector('#fgClose').onclick = () => p.close();
}
