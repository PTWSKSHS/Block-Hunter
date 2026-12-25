// 裝備耐久與修理：武器、防具、盾牌用壞不會消失，能力剩一半，到鍛造台或鐵匠那裡修好就恢復（強化、精良都保留）
import { ITEMS } from './items.js';
import { RECIPES, recipeNeeds } from './crafting.js';
import { itemElement } from './elements.js';

export const BROKEN_MULT = 0.5;   // 壞掉的裝備：攻擊、防禦、格擋的倍率
const LOW = 0.2;                  // 剩兩成時提醒

const isGear = (it) => !!(it && it.durability && (it.weapon || it.type === 'armor' || it.type === 'shield'));
// 剩下的耐久；舊存檔的防具沒有記錄，當成全新
const left = (s) => (s.dur === undefined ? ITEMS[s.id].durability : s.dur);
const wearable = (s) => !!s && isGear(ITEMS[s.id]);
export const isBroken = (s) => wearable(s) && left(s) <= 0;
// 打造品質：1（或 true）精良 +10%、2 傳說 +20%
export const fineMul = (s) => (!s || !s.fine ? 1 : s.fine === 2 ? 1.2 : 1.1);
export const fineName = (s) => (s && s.fine ? (s.fine === 2 ? '傳說' : '精良') : '');
export const gearMult = (s) => (isBroken(s) ? BROKEN_MULT : 1);

// 磨損一件裝備並提示；回傳這次有沒有剛好用壞
function wear(game, s, amount) {
  const it = ITEMS[s.id], before = left(s), low = Math.floor(it.durability * LOW);
  if (before <= 0) return false;
  s.dur = Math.max(0, before - amount);
  const what = it.weapon ? '攻擊力' : it.type === 'shield' ? '格擋效果' : '防禦';
  if (s.dur <= 0) game.hud.toast(`🔧 ${it.name}用壞了！${what}只剩一半，到鍛造台或找鐵匠修理就會恢復`, 'warn');
  else if (before > low && s.dur <= low) game.hud.toast(`🔧 ${it.name}快壞了，記得到鍛造台或找鐵匠修理`, 'warn');
  return s.dur <= 0;
}

// 使用手上的東西一次（工具照舊會壞掉消失）
export function wearHeld(game, amount = 1) {
  const inv = game.inv, s = inv.held;
  if (!s || s.dur === undefined) return;
  if (!wearable(s)) { const name = ITEMS[s.id].name; if (inv.wearHeld(amount)) game.hud.toast(name + ' 壞掉了！', 'warn'); return; }
  if (left(s) <= 0) return;
  wear(game, s, amount);
  inv.changed();
}

// 被打到一次：舉盾擋下來就磨損盾牌，沒擋就磨損身上的防具。肚子餓、摔落、岩漿不算
const NOT_HIT = new Set(['fall', 'lava', 'void', 'hunger']);
export function wearOnHit(game, source, guarded) {
  if (NOT_HIT.has(source)) return;
  const a = game.inv.armor;
  let broke = false;
  for (const k of guarded ? ['offhand'] : ['head', 'body', 'legs', 'feet']) if (wearable(a[k])) broke = wear(game, a[k], 1) || broke;
  if (broke) game.updateArmor();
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
  const it = ITEMS[s.id], lost = 1 - left(s) / it.durability;
  const made = madeOf(s.id), rare = BY_ELEMENT[it.repairEl || itemElement(it)] || BY_ELEMENT.light;
  const full = made ? Object.entries(made).map(([id, n]) => [id, Math.ceil(n / 2)]) : [rare];
  let mats = full.map(([id, n]) => [id, Math.round(n * lost)]).filter(([, n]) => n > 0);
  if (!mats.length) mats = [[full[0][0], 1]];
  const coin = /^(wood|stone)_/.test(s.id) ? 5 : made ? 15 : 25;
  return { festival: !made, needs: [...mats, ['gold_coin', Math.max(1, Math.ceil(coin * lost))]] };
}

// 需要修理的裝備，身上穿的也算（最破的排前面）：[物品, 位置]
export function repairList(inv) {
  const all = [...inv.slots.map((s, i) => [s, 'inv:' + i]), ...Object.entries(inv.armor).map(([k, s]) => [s, 'armor:' + k])];
  const f = (s) => left(s) / ITEMS[s.id].durability;
  return all.filter(([s]) => wearable(s) && f(s) < 1).sort((a, b) => f(a[0]) - f(b[0]));
}
export const gearLeft = left;

export const canRepair = (inv, s) => repairCost(s).needs.every(([id, n]) => inv.count(id) >= n);

export function doRepair(game, ref) {
  const [k, v] = ref.split(':'), s = k === 'armor' ? game.inv.armor[v] : game.inv.slots[+v];
  if (!wearable(s) || left(s) >= ITEMS[s.id].durability || !canRepair(game.inv, s)) return false;
  for (const [id, n] of repairCost(s).needs) game.inv.remove(id, n);
  s.dur = ITEMS[s.id].durability;
  game.inv.changed();
  game.updateArmor();
  game.audio.craft();
  game.hud.toast(`🔧 ${ITEMS[s.id].name}修好了！`, 'good');
  return true;
}
