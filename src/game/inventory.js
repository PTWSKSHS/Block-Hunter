// 背包：36 格（前 9 格為快捷欄）＋防具欄
import { ITEMS } from './items.js';

export class Inventory {
  constructor(size = 36) {
    this.slots = new Array(size).fill(null);
    this.selected = 0;
    this.armor = { head: null, body: null, feet: null };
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
      if (s && s.id === id && s.count < max && !s.dur) {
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

  toJSON() { return { slots: this.slots, selected: this.selected, armor: this.armor }; }
  fromJSON(o) {
    if (!o) return;
    this.slots = (o.slots || []).map((s) => (s && ITEMS[s.id] ? s : null));
    while (this.slots.length < 36) this.slots.push(null);
    this.selected = o.selected || 0;
    this.armor = o.armor || { head: null, body: null, feet: null };
    this.changed();
  }
}
