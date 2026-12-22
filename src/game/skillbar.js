// 技能快捷欄：最多 5 格（一開始 1 格，在共同技能學「快捷欄二～五」增加）
// 大絕招要拿對應種類的武器才能用；共同技能不限武器
import { NODES, TREES } from './growthData.js';
import { WEAPON_CLASSES } from './weapons.js';
import { keyLabel } from '../ui/keybinds.js';
import { esc } from '../ui/panel.js';
import { SPELLS } from './magic.js';

const EXTRA = ['co_hk2', 'co_hk3', 'co_hk4', 'co_hk5'];

export function setupSkillBar(game) {
  const el = document.createElement('div');
  el.id = 'skillBar';
  document.body.appendChild(el);
  let lastHTML = '';

  const bar = () => (game.growth && game.growth.d.skillBar) || [];
  const slots = () => 1 + EXTRA.filter((id) => game.growth && game.growth.has(id)).length;
  const keyOf = (i) => (game.input.isTouch ? '' : keyLabel(game.input.binds['sk' + i]));

  // 這招要哪一類武器：大絕招看所屬技能樹（sword／hammer／bow），共同技能不限
  function weaponNeed(id) {
    const n = NODES[id];
    if (!n || n.tree === 'common' || n.tree === 'wisdom') return null;
    if (SPELLS[id] && SPELLS[id].any) return null;   // 治癒術：拿什麼都能用
    return n.tree;
  }
  function familyNames(fam) {
    return Object.values(WEAPON_CLASSES).filter((c) => c.family === fam).map((c) => c.name).join('、');
  }
  function usable(id) {
    const need = weaponNeed(id);
    if (!need) return true;
    const w = game.combat && game.combat.weaponInfo();
    return !!(w && w.family === need);
  }

  function cast(i) {
    const id = bar()[i];
    if (i >= slots()) { game.hud.toast(`技能快捷欄第 ${i + 1} 格還沒開放，到技能樹「共同技能」學習`); return; }
    if (!id) { game.hud.toast(`技能快捷欄第 ${i + 1} 格是空的，到技能樹（K）把學會的技能放進來`); return; }
    const n = NODES[id];
    if (!usable(id)) {
      const need = weaponNeed(id);
      const held = game.inv.heldItem;
      game.hud.toast(`「${n.name}」要拿${TREES[need].name}類的武器（${familyNames(need)}）才能用，現在手上是${held ? held.name : '空手'}`, 'warn');
      return;
    }
    if (n.type === 'skill' && id === 'co_tp') {
      if (game.minimap && !game.minimap.big) game.minimap.toggleBig();
      game.hud.toast('點大地圖上去過的地方，就能魔法傳送過去');
      return;
    }
    if (SPELLS[id]) { game.magic && game.magic.cast(id); return; }
    if (n.type === 'ult') {
      const c = game.combat;
      if (c.casting) return;
      if (c.ult < 100) { game.hud.toast(`大絕量表還沒滿（${Math.floor(c.ult)}%），先攻擊魔物累積！`); return; }
      c.castUlt(id);
    }
  }

  function render() {
    if (!game.running || !game.growth) { el.style.display = 'none'; return; }
    el.style.display = '';
    const b = bar(), n = slots();
    const html = [0, 1, 2, 3, 4].map((i) => {
      const id = b[i], locked = i >= n, node = id && NODES[id];
      const off = node && !usable(id);
      return `<div class="sb-slot ${locked ? 'locked' : ''} ${off ? 'off' : ''}" data-sb="${i}"><span class="sb-key">${locked ? '🔒' : esc(keyOf(i))}</span><span class="sb-name">${locked ? '' : node ? esc(node.name) : '空'}</span>${id && game.magic && game.magic.cds[id] > 0 ? `<span class="sb-cd">${Math.ceil(game.magic.cds[id])}</span>` : ''}</div>`;
    }).join('');
    if (html !== lastHTML) {
      lastHTML = html; el.innerHTML = html;
      el.querySelectorAll('[data-sb]').forEach((s) => s.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); cast(+s.dataset.sb); }));
    }
  }

  game.addUpdater((dt, st) => {
    for (let i = 0; i < 5; i++) if (st.pressed.has('sk' + i)) cast(i);
    render();
  });

  game.skillBar = {
    cast, slots,
    assign(i, id) {
      const b = bar();
      for (let k = 0; k < 5; k++) if (b[k] === id) b[k] = null;
      b[i] = id;
      game.hud.toast(`「${NODES[id].name}」放進技能快捷欄第 ${i + 1} 格${keyOf(i) ? `（按 ${keyOf(i)}）` : ''}`, 'good');
    },
    slotsHTML(id) {
      const b = bar(), n = slots();
      return [0, 1, 2, 3, 4].map((i) => i < n
        ? `<button class="btn small ${b[i] === id ? 'on' : 'gray'}" data-bar="${i}">${i + 1}${keyOf(i) ? `（${esc(keyOf(i))}）` : ''}</button>`
        : `<button class="btn small gray" disabled title="到共同技能學習">🔒${i + 1}</button>`).join('');
    },
  };
}
