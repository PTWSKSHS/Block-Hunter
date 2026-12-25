// 武器耐久與修理：武器用壞不會消失，攻擊力剩一半，到鍛造台或鐵匠那裡修好就恢復（強化、精良都保留）
import { ITEMS } from './items.js';
import { RECIPES, recipeNeeds } from './crafting.js';
import { itemElement } from './elements.js';

export const BROKEN_MULT = 0.5;   // 壞掉的武器傷害倍率
const LOW = 0.2;                  // 剩兩成時提醒

const wearable = (s) => !!(s && s.dur !== undefined && ITEMS[s.id] && ITEMS[s.id].weapon && ITEMS[s.id].durability);
export const isBroken = (s) => wearable(s) && s.dur <= 0;

// 使用手上的東西一次，並顯示「快壞了」「壞掉了」的提示
export function wearHeld(game, amount = 1) {
  const inv = game.inv, s = inv.held;
  if (!s || s.dur === undefined) return;
  const it = ITEMS[s.id];
  if (!wearable(s)) { if (inv.wearHeld(amount)) game.hud.toast(it.name + ' 壞掉了！', 'warn'); return; }
  const before = s.dur, low = Math.floor(it.durability * LOW);
  if (before <= 0) return;
  s.dur = Math.max(0, before - amount);
  inv.changed();
  if (s.dur <= 0) game.hud.toast(`🔧 ${it.name}用壞了！攻擊力只剩一半，到鍛造台或找鐵匠修理就會恢復`, 'warn');
  else if (before > low && s.dur <= low) game.hud.toast(`🔧 ${it.name}快壞了，記得到鍛造台或找鐵匠修理`, 'warn');
}

// 沒有配方的裝備（節日限定）：用同屬性的現有素材修（屬性相符最重要，不一定要稀有） [素材, 全壞時的數量]
// 風屬性的紅冠羽比較容易拿到，數量加倍
const BY_ELEMENT = {
  fire: ['flame_scale', 2], water: ['shark_tooth', 2], wood: ['ancient_bark', 2], earth: ['dune_core', 2], wind: ['crest_plum', 4],
  thunder: ['thunder_crystal', 2], ice: ['ice_core', 2], light: ['prism_gem', 2], dark: ['swamp_gem', 2],
};

// 打造這把武器的原本素材；工作台做得出來的用工作台配方，否則用鍛造配方，都沒有就回傳 null
function madeOf(id) {
  const c = [...RECIPES.shaped, ...RECIPES.shapeless].find((r) => r.result.id === id);
  if (c) return recipeNeeds(c);
  const f = RECIPES.forge.find((r) => r.result.id === id);
  return f ? f.needs : null;
}

// 修理費：素材和金幣兩者都要付。全壞時是原本素材的一半，壞得越少越便宜，但至少要一個主要素材
export function repairCost(s) {
  const it = ITEMS[s.id], lost = 1 - Math.max(0, s.dur) / it.durability;
  const made = madeOf(s.id), rare = BY_ELEMENT[itemElement(it)] || BY_ELEMENT.light;
  const full = made ? Object.entries(made).map(([id, n]) => [id, Math.ceil(n / 2)]) : [rare];
  let mats = full.map(([id, n]) => [id, Math.round(n * lost)]).filter(([, n]) => n > 0);
  if (!mats.length) mats = [[full[0][0], 1]];
  const coin = /^(wood|stone)_/.test(s.id) ? 5 : made ? 15 : 25;
  return { festival: !made, needs: [...mats, ['gold_coin', Math.max(1, Math.ceil(coin * lost))]] };
}

// 背包裡需要修理的武器（最破的排前面）
export function repairList(inv) {
  return inv.slots.map((s, i) => [s, i]).filter(([s]) => wearable(s) && s.dur < ITEMS[s.id].durability)
    .sort((a, b) => a[0].dur / ITEMS[a[0].id].durability - b[0].dur / ITEMS[b[0].id].durability);
}

export const canRepair = (inv, s) => repairCost(s).needs.every(([id, n]) => inv.count(id) >= n);

export function doRepair(game, slot) {
  const s = game.inv.slots[slot];
  if (!wearable(s) || s.dur >= ITEMS[s.id].durability || !canRepair(game.inv, s)) return false;
  for (const [id, n] of repairCost(s).needs) game.inv.remove(id, n);
  s.dur = ITEMS[s.id].durability;
  game.inv.changed();
  game.audio.craft();
  game.hud.toast(`🔧 ${ITEMS[s.id].name}修好了！`, 'good');
  return true;
}
