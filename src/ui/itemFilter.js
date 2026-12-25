// 物品分類篩選列：合成、背包、儲物箱、雜貨攤共用
import { ITEMS } from '../game/items.js';

export const CATS = [
  ['all', '全部'], ['weapon', '武器'], ['tool', '工具'], ['gear', '裝備'], ['food', '食物'], ['block', '方塊'], ['material', '素材'], ['other', '其他'],
];

export function catOf(id) {
  const it = ITEMS[id];
  if (!it) return 'other';
  if (it.weapon || it.type === 'weapon') return 'weapon';
  if (it.type === 'tool') return 'tool';
  if (['armor', 'shield', 'accessory', 'backpack', 'charm'].includes(it.type)) return 'gear';
  if (it.food || it.type === 'food') return 'food';
  if (it.type === 'block') return 'block';
  if (it.type === 'gadget' || it.type === 'bottle') return 'tool';
  if (it.type === 'material') return 'material';
  return 'other';
}

export const matchCat = (cat, id) => cat === 'all' || catOf(id) === cat;

// 畫出篩選按鈕。ids：目前畫面上的物品；state.cat：選中的分類（由呼叫的畫面保存）
export function renderCats(box, ids, state, onPick) {
  if (!box) return;
  const cnt = { all: ids.length };
  for (const id of ids) { const c = catOf(id); cnt[c] = (cnt[c] || 0) + 1; }
  // 選中的分類就算剛好用完也留著，按鈕才不會突然消失
  const html = CATS.filter(([k]) => cnt[k] || k === state.cat || k === 'all').map(([k, n]) =>
    `<button class="btn small ${state.cat === k ? 'on' : 'gray'}" data-cat="${k}">${n} ${cnt[k] || 0}</button>`).join('');
  if (box._html === html && box._state === state) return;
  box._html = html; box._state = state;
  box.innerHTML = html;
  box.querySelectorAll('[data-cat]').forEach((b) => { b.onclick = () => { state.cat = b.dataset.cat; onPick(); }; });
}
