// 武器耐久與修理：武器用壞不會消失，攻擊力剩一半，到鍛造台或鐵匠那裡修好就恢復（強化、精良都保留）
import { ITEMS } from './items.js';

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

// 修理費：損壞越多越貴，材料或金幣選一種付
export function repairCost(s) {
  const it = ITEMS[s.id], lost = 1 - Math.max(0, s.dur) / it.durability;
  const lv = Math.max((it.req && it.req.level) || 0, (it.weapon.req && it.weapon.req.level) || 0);
  const [id, n, coin] = /^wood_/.test(s.id) ? ['planks', 4, 5] : /^stone_/.test(s.id) ? ['cobble', 4, 5] : lv >= 10 ? ['gold_ingot', 2, 25] : ['iron_ingot', 3, 15];
  return { mat: [id, Math.max(1, Math.ceil(n * lost))], coin: ['gold_coin', Math.max(1, Math.ceil(coin * lost))] };
}

// 背包裡需要修理的武器（最破的排前面）
export function repairList(inv) {
  return inv.slots.map((s, i) => [s, i]).filter(([s]) => wearable(s) && s.dur < ITEMS[s.id].durability)
    .sort((a, b) => a[0].dur / ITEMS[a[0].id].durability - b[0].dur / ITEMS[b[0].id].durability);
}

export function doRepair(game, slot, how) {
  const s = game.inv.slots[slot];
  if (!wearable(s) || s.dur >= ITEMS[s.id].durability) return false;
  const [id, n] = repairCost(s)[how];
  if (game.inv.count(id) < n) return false;
  game.inv.remove(id, n);
  s.dur = ITEMS[s.id].durability;
  game.inv.changed();
  game.audio.craft();
  game.hud.toast(`🔧 ${ITEMS[s.id].name}修好了！`, 'good');
  return true;
}
