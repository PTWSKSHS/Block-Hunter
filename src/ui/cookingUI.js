// 料理介面：烹煮列表、食材檢查、直接享用與料理圖鑑
import { openPanel, esc } from './panel.js';
import { iconURL } from './icons.js';
import { ITEMS } from '../game/items.js';

const EFFECT_ZH = {
  regen: '緩慢回血',
  attack: '攻擊提升',
  defense: '防禦提升',
  stamina: '體力回復',
  cold: '抗寒',
  heat: '抗熱',
  dig: '挖掘加速',
  xp: '答題經驗提升',
};

function formatEffects(effects = []) {
  if (!effects.length) return '無特殊加成';
  return effects.map((e) => {
    const name = EFFECT_ZH[e.type] || e.type;
    const val = e.type === 'cold' || e.type === 'heat' ? '' : (e.type === 'regen' ? ` +${e.value}/秒` : ` +${e.value}%`);
    return `${name}${val}（${e.duration}秒）`;
  }).join('、');
}

export function openCookingPanel(game, state, data, api) {
  let tab = 'cook'; // 'cook' | 'dex'
  let onlyReady = false;

  const p = openPanel(`
    <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
      <h2 style="margin:0">🍳 營火料理</h2>
      <div class="row">
        <button class="btn small" id="ckTabCook">料理製作</button>
        <button class="btn small gray" id="ckTabDex">料理圖鑑</button>
        <button class="btn small gray" id="ckClose">關閉</button>
      </div>
    </div>
    <div id="ckBody" style="margin-top:10px;max-height:66vh;overflow-y:auto;min-width:min(540px,84vw)"></div>
  `);

  const body = p.querySelector('#ckBody');
  const tabCook = p.querySelector('#ckTabCook');
  const tabDex = p.querySelector('#ckTabDex');
  p.querySelector('#ckClose').onclick = () => p.close();

  const render = () => {
    tabCook.className = 'btn small ' + (tab === 'cook' ? 'green' : 'gray');
    tabDex.className = 'btn small ' + (tab === 'dex' ? 'green' : 'gray');

    if (tab === 'cook') {
      const recipes = onlyReady ? data.recipes.filter((r) => api.canCook(r)) : data.recipes;
      const buffLine = state.activeBuffs.length
        ? `<div style="margin-bottom:8px;color:#8ff0b0">目前加成：${state.activeBuffs.map((b) => `${EFFECT_ZH[b.type] || b.type}（剩 ${Math.ceil(b.left)} 秒）`).join('、')}</div>`
        : '';

      body.innerHTML = `
        ${buffLine}
        <div class="row" style="margin-bottom:10px;justify-content:space-between;align-items:center">
          <span class="muted">選一道料理製作，缺的食材會顯示灰色。</span>
          <button class="btn small ${onlyReady ? 'green' : 'gray'}" id="ckFilter">${onlyReady ? '✔ 只看可製作' : '只看可製作'}</button>
        </div>
        <div style="display:grid;gap:8px">
          ${recipes.length ? recipes.map((r) => {
            const ok = api.canCook(r);
            const owned = game.inv.count(r.id);
            const ingsHtml = r.ingredients.map((ing) => {
              const have = game.inv.count(ing.id);
              const enough = have >= ing.count;
              const nm = ITEMS[ing.id] ? ITEMS[ing.id].name : ing.id;
              return `<span style="display:inline-flex;align-items:center;gap:4px;padding:2px 6px;border-radius:6px;background:${enough ? '#243829' : '#252830'};color:${enough ? '#b6f7c6' : '#858d99'};opacity:${enough ? 1 : 0.72}">
                <img src="${iconURL(ing.id)}" style="width:18px;height:18px;image-rendering:pixelated">${esc(nm)} ${have}/${ing.count}
              </span>`;
            }).join(' ');
            return `<div style="border:1px solid #39465c;border-radius:10px;padding:10px;background:#1b2330">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
                <div style="display:flex;align-items:center;gap:8px">
                  <img src="${iconURL(r.id)}" style="width:28px;height:28px;image-rendering:pixelated">
                  <div>
                    <b>${esc(r.name)}</b> <span class="muted" style="font-size:12px">飽食 +${r.food}｜生命 +${r.heal}｜${esc(formatEffects(r.effects))}</span>
                    <div class="muted" style="font-size:12px">${esc(r.desc)}</div>
                  </div>
                </div>
                <div class="row">
                  <button class="btn small ${ok ? 'green' : 'gray'}" data-cook="${r.id}" ${ok ? '' : 'disabled'}>烹煮</button>
                  ${owned > 0 ? `<button class="btn small" data-eat="${r.id}">吃一份（持有 ${owned}）</button>` : ''}
                </div>
              </div>
              <div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:6px">${ingsHtml}</div>
            </div>`;
          }).join('') : '<p class="muted">目前身上食材還不夠製作任何料理，先去採集或打怪吧！</p>'}
        </div>
      `;

      body.querySelector('#ckFilter').onclick = () => { onlyReady = !onlyReady; render(); };
      body.querySelectorAll('[data-cook]').forEach((b) => {
        b.onclick = () => { api.cookDish(b.dataset.cook); render(); };
      });
      body.querySelectorAll('[data-eat]').forEach((b) => {
        b.onclick = () => { api.eatDish(b.dataset.eat); render(); };
      });
      return;
    }

    // 料理圖鑑
    const total = data.recipes.length;
    const found = data.recipes.filter((r) => state.discovered[r.id]).length;
    body.innerHTML = `
      <p style="margin-top:0">已登錄料理：<b>${found} / ${total}</b>（第一次煮出來就會登錄進圖鑑）</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:8px">
        ${data.recipes.map((r) => {
          const got = !!state.discovered[r.id];
          return `<div style="border:1px solid #39465c;border-radius:10px;padding:10px;background:${got ? '#1e2c36' : '#161b24'}">
            <b>${got ? esc(r.name) : '？？？'}</b>
            <div class="muted" style="font-size:12px;margin-top:4px">${got ? esc(formatEffects(r.effects)) : '尚未製作過這道料理'}</div>
            ${got ? `<div style="font-size:12px;color:#bde3ff;margin-top:6px">💡 ${esc(r.dex)}</div>` : ''}
          </div>`;
        }).join('')}
      </div>
    `;
  };

  tabCook.onclick = () => { tab = 'cook'; render(); };
  tabDex.onclick = () => { tab = 'dex'; render(); };
  render();
}
