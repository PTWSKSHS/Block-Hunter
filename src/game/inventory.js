// 背包：36 格（前 9 格為快捷欄）＋背包裝備的擴充格＋裝備欄
import { ITEMS } from './items.js';

// 裝備欄：右手是快捷欄選中的東西（不在這裡）
export const EQUIP_SLOTS = [
  { id: 'head', name: '頭盔', type: 'armor' },
  { id: 'body', name: '胸甲', type: 'armor' },
  { id: 'legs', name: '褲甲', type: 'armor' },
  { id: 'feet', name: '腿甲', type: 'armor' },
  { id: 'offhand', name: '左手', type: 'shield' },
  { id: 'back', name: '背包', type: 'backpack' },
  { id: 'neck', name: '項鍊', type: 'accessory' },
  { id: 'ring', name: '戒指', type: 'accessory' },
];
export const BASE_SLOTS = 36;
const emptyEquip = () => Object.fromEntries(EQUIP_SLOTS.map((s) => [s.id, null]));

export class Inventory {
  constructor(size = 36) {
    this.slots = new Array(size).fill(null);
    this.selected = 0;
    this.armor = emptyEquip();
    this.onChange = null;
  }

  changed() { if (this.onChange) this.onChange(); }

  get held() { return this.slots[this.selected]; }
  get heldItem() { const s = this.held; return s ? ITEMS[s.id] : null; }

  maxStack(id) { return (ITEMS[id] && ITEMS[id].stack) || 64; }

  makeStack(id, count) {
    const s = { id, count };
    const it = ITEMS[id];
    if (it && it.durability) s.dur = it.durability;
    return s;
  }

  // 放入物品，回傳放不下的數量
  add(id, count = 1) {
    if (!ITEMS[id]) { console.warn('未知物品', id); return count; }
    if (this.onAdd) this.onAdd(id);
    const max = this.maxStack(id);
    // 先疊到現有同物品（快捷欄優先）
    for (let i = 0; i < this.slots.length && count > 0; i++) {
      const s = this.slots[i];
      if (s && s.id === id && s.count < max && s.dur === undefined) {
        const n = Math.min(count, max - s.count);
        s.count += n; count -= n;
      }
    }
    for (let i = 0; i < this.slots.length && count > 0; i++) {
      if (!this.slots[i]) {
        const n = Math.min(count, max);
        this.slots[i] = this.makeStack(id, n);
        count -= n;
      }
    }
    this.changed();
    return count;
  }

  count(id) {
    let n = 0;
    for (const s of this.slots) if (s && s.id === id) n += s.count;
    return n;
  }

  remove(id, count = 1) {
    if (this.count(id) < count) return false;
    for (let i = this.slots.length - 1; i >= 0 && count > 0; i--) {
      const s = this.slots[i];
      if (s && s.id === id) {
        const n = Math.min(count, s.count);
        s.count -= n; count -= n;
        if (s.count <= 0) this.slots[i] = null;
      }
    }
    this.changed();
    return true;
  }

  // 消耗手上的一個
  consumeHeld(n = 1) {
    const s = this.held;
    if (!s) return;
    s.count -= n;
    if (s.count <= 0) this.slots[this.selected] = null;
    this.changed();
  }

  // 工具耐久度
  wearHeld(amount = 1) {
    const s = this.held;
    if (!s || s.dur === undefined) return false;
    s.dur -= amount;
    if (s.dur <= 0) { this.slots[this.selected] = null; this.changed(); return true; }
    this.changed();
    return false;
  }

  // 背包裝備多給的格子
  bagExtra() { const s = this.armor.back; return (s && ITEMS[s.id] && ITEMS[s.id].bag) || 0; }
  extraUsed() { return this.slots.slice(BASE_SLOTS).some(Boolean); }
  resizeBag() {
    const want = BASE_SLOTS + this.bagExtra();
    while (this.slots.length < want) this.slots.push(null);
    while (this.slots.length > want && !this.slots[this.slots.length - 1]) this.slots.pop();
  }

  toJSON() { return { slots: this.slots, selected: this.selected, armor: this.armor }; }
  fromJSON(o) {
    if (!o) return;
    this.slots = (o.slots || []).map((s) => (s && ITEMS[s.id] ? s : null));
    while (this.slots.length < BASE_SLOTS) this.slots.push(null);
    this.selected = o.selected || 0;
    // 舊存檔只有頭盔、鎧甲、靴子三格，其他格補空
    this.armor = { ...emptyEquip(), ...(o.armor || {}) };
    for (const k in this.armor) if (this.armor[k] && !ITEMS[this.armor[k].id]) this.armor[k] = null;
    this.resizeBag();
    this.changed();
  }
}
