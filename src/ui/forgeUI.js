// 鍛造台：用魔物素材打造防具與武器
import { openPanel, esc } from './panel.js';
import { renderSlot } from './inventoryUI.js';
import { ITEMS } from '../game/items.js';
import { RECIPES } from '../game/crafting.js';
import { enhanceHTML, doEnhance } from './growthUI.js';

const SET_TEXT = { iron: '鐵製套裝：全套再增加 5% 防禦', moss: '苔岩套裝：全套每 5 秒回復 1 生命，且不會被衝撞撞飛' };

export function openForge(game) {
  const p = openPanel(`<h2>⚒ 鍛造台</h2><p class="muted">用魔物素材和礦石打造裝備。打造好的防具，到背包（E）把它放進防具欄就能穿上。</p>
    <div class="tabs"><button class="btn small on" id="fgT1">打造</button><button class="btn small gray" id="fgT2">武器強化</button></div>
    <div id="fgList" style="max-width:640px"></div><div id="fgEnh" style="max-width:640px;display:none"></div><div class="tip" id="fgTip"></div>
    <div class="row" style="justify-content:flex-end"><button class="btn green" id="fgClose">關閉</button></div>`);
  const render = () => {
    p.querySelector('#fgList').innerHTML = RECIPES.forge.map((r, i) => {
      const it = ITEMS[r.result.id];
      const ok = Object.entries(r.needs).every(([id, n]) => game.inv.count(id) >= n);
      const needs = Object.entries(r.needs).map(([id, n]) => `<span style="color:${game.inv.count(id) >= n ? '#8f8' : '#f99'}">${esc(ITEMS[id].name)} ${game.inv.count(id)}/${n}</span>`).join('、');
      const stat = it.armor ? `防禦 ${Math.round(it.armor * 100)}%．重量 ${it.weight || 0}` : it.weapon ? `攻擊 ${it.weapon.damage}` : it.type === 'charm' ? '護符' : '';
      return `<div class="row" style="background:#1a1d24;border-radius:8px;padding:8px;margin-bottom:6px">
        <div class="slot" data-icon="${r.result.id}"></div>
        <div style="flex:1"><b>${esc(it.name)}</b> <span class="muted">${stat}${it.set ? '．' + SET_TEXT[it.set] : ''}</span><div style="font-size:15px">${needs}</div></div>
        <button class="btn small ${ok ? 'green' : 'gray'}" data-forge="${i}" ${ok ? '' : 'disabled'}>打造</button></div>`;
    }).join('');
    p.querySelectorAll('[data-icon]').forEach((el) => renderSlot(el, { id: el.dataset.icon, count: 1 }));
    p.querySelectorAll('[data-forge]').forEach((b) => b.onclick = () => {
      const r = RECIPES.forge[+b.dataset.forge];
      const free = game.inv.slots.findIndex((x) => !x);
      if (free < 0) { p.querySelector('#fgTip').textContent = '背包滿了！'; return; }
      for (const [id, n] of Object.entries(r.needs)) game.inv.remove(id, n);
      game.inv.slots[free] = game.inv.makeStack(r.result.id, 1);
      game.inv.changed();
      game.audio.craft(); game.audio.bigHit();
      p.querySelector('#fgTip').textContent = `打造完成：${ITEMS[r.result.id].name}！`;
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
  const tab = (t) => {
    p.querySelector('#fgT1').className = `btn small ${t === 1 ? 'on' : 'gray'}`;
    p.querySelector('#fgT2').className = `btn small ${t === 2 ? 'on' : 'gray'}`;
    p.querySelector('#fgList').style.display = t === 1 ? '' : 'none';
    p.querySelector('#fgEnh').style.display = t === 2 ? '' : 'none';
    if (t === 2) renderEnh(); else render();
  };
  p.querySelector('#fgT1').onclick = () => tab(1);
  p.querySelector('#fgT2').onclick = () => tab(2);
  render();
  p.querySelector('#fgClose').onclick = () => p.close();
}
