// 背包／合成／熔煉爐／儲物箱介面（滑鼠與觸控都能用：點一下拿起、再點一下放下）
import { openPanel, esc } from './panel.js';
import { iconURL } from './icons.js';
import { ITEMS } from '../game/items.js';
import { renderCats, matchCat } from './itemFilter.js';
import { EQUIP_SLOTS, BASE_SLOTS } from '../game/inventory.js';
import { RECIPES, matchRecipe, recipeNeeds, recipeSize, canCraftFromInv, smeltResult } from '../game/crafting.js';
import { isBroken } from '../game/repair.js';

const SMELT_TIME = 2.5;
// 篩選：記住上次選的（配方書與背包分開）
const bookFilt = { cat: 'all', ready: false };
const bagFilt = { cat: 'all' };

export class InventoryUI {
  constructor(game) {
    this.game = game;
    this.panel = null;
    this.cursor = null;
    this.grid = [];
    this.size = 2;
    this.mode = 'bag';
    this.cursorEl = document.createElement('div');
    this.cursorEl.id = 'cursorItem';
    this.cursorEl.style.display = 'none';
    document.body.appendChild(this.cursorEl);
    addEventListener('mousemove', (e) => { this.cursorEl.style.left = (e.clientX - 22) + 'px'; this.cursorEl.style.top = (e.clientY - 22) + 'px'; });
    game.furnaces = game.furnaces || {};
    game.chests = game.chests || {};
  }

  get isOpen() { return !!this.panel; }

  open(mode = 'bag', pos = null) {
    if (this.panel) return;
    this.mode = mode;
    this.pos = pos;
    this.posKey = pos ? `${pos.x},${pos.y},${pos.z}` : null;
    this.size = mode === 'table' ? 3 : 2;
    this.grid = new Array(this.size * this.size).fill(null);
    if (mode === 'chest' && !this.game.chests[this.posKey]) this.game.chests[this.posKey] = new Array(27).fill(null);
    if (mode === 'furnace' && !this.game.furnaces[this.posKey]) this.game.furnaces[this.posKey] = { in: null, fuel: null, out: null, burn: 0, burnMax: 1, prog: 0 };

    const title = { bag: '背包', table: '工作台', chest: '儲物箱', furnace: '熔煉爐' }[mode];
    let top = '';
    if (mode === 'bag' || mode === 'table') {
      top = `<div class="inv-wrap">
        <div><h3>${mode === 'table' ? '3×3 合成' : '2×2 合成'}</h3>
          <div class="craft-area"><div class="grid" style="grid-template-columns:repeat(${this.size},54px)">${this.grid.map((_, i) => `<div class="slot" data-ref="grid:${i}"></div>`).join('')}</div>
          <span class="arrow">➜</span><div class="slot" data-ref="res" style="width:64px;height:64px"></div></div>
          ${mode === 'bag' ? this.armorHTML() : ''}
        </div>
        <div><h3>配方書 <span class="muted">（亮的可以直接點來合成）</span></h3><div class="cat-row" id="bookCats"></div>
          <label class="cat-ready"><input type="checkbox" id="bookReady" ${bookFilt.ready ? 'checked' : ''}>只看現在能合成的</label><div class="recipe-list" id="recipes"></div></div>
      </div>`;
    } else if (mode === 'chest') {
      top = `<h3>箱子內容</h3><div class="grid" style="grid-template-columns:repeat(9,54px)">${new Array(27).fill(0).map((_, i) => `<div class="slot" data-ref="chest:${i}"></div>`).join('')}</div>`;
    } else if (mode === 'furnace') {
      top = `<div class="craft-area" style="justify-content:center">
        <div style="display:flex;flex-direction:column;gap:8px;align-items:center"><span class="muted">要熔煉的東西</span><div class="slot" data-ref="fin"></div>
        <div style="width:54px;height:8px;background:#000"><div id="burnBar" style="height:100%;background:#f80;width:0"></div></div>
        <div class="slot" data-ref="ffuel"></div><span class="muted">燃料（煤炭／木頭）</span></div>
        <div style="width:80px;height:10px;background:#000;border-radius:5px"><div id="progBar" style="height:100%;background:#fff;width:0"></div></div>
        <div class="slot" data-ref="fout" style="width:64px;height:64px"></div></div>
        <p class="muted" style="text-align:center">可熔煉：鐵礦石→鐵錠、金礦石→金錠、生肉→熟肉、沙子→玻璃、圓石→石頭、原木→煤炭</p>`;
    }
    const html = `<h2>${title}${mode === 'bag' ? ' <button class="btn small gray" id="invChar">角色（C）</button> <button class="btn small gray" id="invSkill">技能（K）</button> <button class="btn small gray" id="invCard">🃏 插卡</button>' : ''}</h2>${top}
      <h3>背包</h3><div class="cat-row" id="bagCats"></div><div class="grid" style="grid-template-columns:repeat(9,54px)">${new Array(27).fill(0).map((_, i) => `<div class="slot" data-ref="inv:${i + 9}"></div>`).join('')}</div>
      ${this.game.inv.slots.length > BASE_SLOTS ? `<h3>背包擴充格 <span class="muted">（${this.game.inv.armor.back ? esc(ITEMS[this.game.inv.armor.back.id].name) : '請把東西拿出來'}）</span></h3><div class="grid" style="grid-template-columns:repeat(9,54px)">${new Array(this.game.inv.slots.length - BASE_SLOTS).fill(0).map((_, i) => `<div class="slot" data-ref="inv:${i + BASE_SLOTS}"></div>`).join('')}</div>` : ''}
      <div class="grid" style="grid-template-columns:repeat(9,54px);margin-top:8px">${new Array(9).fill(0).map((_, i) => `<div class="slot" data-ref="inv:${i}"></div>`).join('')}</div>
      <div class="tip" id="tip">${this.game.input.isTouch ? '點一下拿起，再點一下放下。' : '左鍵拿起／放下，右鍵拿一半或放一個，Shift＋點擊快速移動。'}</div>
      <div class="row" style="justify-content:flex-end"><button class="btn green" id="invClose">關閉</button></div>`;
    this.panel = openPanel(html, { onClose: () => this.onClose() });
    this.panel.querySelector('#invClose').onclick = () => this.panel.close();
    const ic = this.panel.querySelector('#invChar'), is = this.panel.querySelector('#invSkill');
    if (ic) ic.onclick = () => { this.panel.close(); this.game.openCharacter(); };
    const icd = this.panel.querySelector('#invCard'); if (icd) icd.onclick = () => { this.panel.close(); this.game.cards.open(); };
    if (is) is.onclick = () => { this.panel.close(); this.game.openSkills(); };
    bagFilt.cat = 'all';   // 背包每次打開都先看全部，才不會以為東西不見了
    const br = this.panel.querySelector('#bookReady');
    if (br) br.onchange = () => { bookFilt.ready = br.checked; this.refresh(); };
    this.panel.addEventListener('contextmenu', (e) => e.preventDefault());
    this.panel.querySelectorAll('[data-ref]').forEach((el) => {
      el.addEventListener('mousedown', (e) => { e.preventDefault(); this.click(el.dataset.ref, e.button === 2, e.shiftKey); this.moveCursor(e); });
      el.addEventListener('touchstart', (e) => { e.preventDefault(); const t = e.touches[0]; this.click(el.dataset.ref, false, false); this.moveCursor(t); }, { passive: false });
      el.addEventListener('mouseenter', () => this.hover(el.dataset.ref));
    });
    this.refresh();
  }

  armorHTML() {
    const cell = (ref, name) => `<div class="eq-cell"><div class="slot" data-ref="${ref}"></div><span>${name}</span></div>`;
    return `<h3>裝備</h3><div class="eq-grid">${cell('hand', '右手')}${EQUIP_SLOTS.map((s) => cell('armor:' + s.id, s.name)).join('')}</div>`;
  }

  moveCursor(e) { if (e) { this.cursorEl.style.left = (e.clientX - 22) + 'px'; this.cursorEl.style.top = (e.clientY - 22) + 'px'; } }

  onClose() {
    const inv = this.game.inv;
    for (const s of this.grid) if (s) this.returnStack(s);
    if (this.cursor) this.returnStack(this.cursor);
    this.grid = []; this.cursor = null;
    this.panel = null;
    this.cursorEl.style.display = 'none';
    inv.changed();
    this.game.input.requestLock();
    this.game.suppressPause = false;
  }

  returnStack(s) {
    const inv = this.game.inv;
    if (s.dur !== undefined) {
      const i = inv.slots.findIndex((x) => !x);
      if (i >= 0) inv.slots[i] = s; else this.game.hud.toast('背包滿了，' + ITEMS[s.id].name + ' 掉了');
    } else {
      const left = inv.add(s.id, s.count);
      if (left > 0) this.game.hud.toast('背包滿了，有東西掉了');
    }
  }

  get(ref) {
    const [k, v] = ref.split(':');
    const g = this.game;
    if (k === 'inv') return g.inv.slots[+v];
    if (k === 'grid') return this.grid[+v];
    if (k === 'chest') return g.chests[this.posKey][+v];
    if (k === 'armor') return g.inv.armor[v];
    if (k === 'hand') return g.inv.held;
    if (k === 'fin') return g.furnaces[this.posKey].in;
    if (k === 'ffuel') return g.furnaces[this.posKey].fuel;
    if (k === 'fout') return g.furnaces[this.posKey].out;
    if (k === 'res') { const r = this.currentRecipe(); return r ? { id: r.result.id, count: r.result.count } : null; }
    return null;
  }

  set(ref, s) {
    const [k, v] = ref.split(':');
    const g = this.game;
    if (s && s.count <= 0) s = null;
    if (k === 'inv') g.inv.slots[+v] = s;
    else if (k === 'grid') this.grid[+v] = s;
    else if (k === 'chest') g.chests[this.posKey][+v] = s;
    else if (k === 'armor') {
      g.inv.armor[v] = s; g.updateArmor && g.updateArmor();
      // 換背包：格子數量變了，重新排版
      if (v === 'back') { g.inv.resizeBag(); this.relayout = true; }
    }
    else if (k === 'fin') g.furnaces[this.posKey].in = s;
    else if (k === 'ffuel') g.furnaces[this.posKey].fuel = s;
    else if (k === 'fout') g.furnaces[this.posKey].out = s;
  }

  // 這一格能不能放這個物品
  accepts(ref, s) {
    const [k, v] = ref.split(':');
    if (!s) return true;
    if (k === 'res' || k === 'fout') return false;
    if (k === 'hand') return false;
    if (k === 'armor') {
      const it = ITEMS[s.id]; const def = EQUIP_SLOTS.find((x) => x.id === v);
      const ok = !!(it && def && it.type === def.type && (def.type !== 'armor' && def.type !== 'accessory' || it.slot === v));
      if (ok && this.game.growth) {
        const miss = this.game.growth.reqShort(it);
        if (miss.length) { this.reqMsg = `${it.name}還不能裝備：${miss.join('、')}`; return false; }
      }
      return ok;
    }
    if (k === 'ffuel') return !!ITEMS[s.id].fuel;
    return true;
  }

  currentRecipe() {
    if (this.mode !== 'bag' && this.mode !== 'table') return null;
    return matchRecipe(this.grid, this.size);
  }

  max(id) { return (ITEMS[id] && ITEMS[id].stack) || 64; }

  click(ref, right, shift) {
    const g = this.game;
    g.audio.click();
    if (ref === 'res') return this.takeResult(shift);
    if (ref === 'fout') {
      const s = this.get(ref); if (!s) return;
      if (!this.cursor) { this.cursor = s; this.set(ref, null); }
      else if (this.cursor.id === s.id && this.cursor.count + s.count <= this.max(s.id)) { this.cursor.count += s.count; this.set(ref, null); }
      return this.refresh();
    }
    if (ref === 'hand') { this.tip('右手拿的是快捷欄選中的東西，用數字鍵或滾輪切換。'); return; }
    if (ref === 'armor:back' && g.inv.extraUsed()) { this.tip('請先把「背包擴充格」裡的東西拿出來，才能換背包。'); return; }
    let s = this.get(ref);
    const c = this.cursor;
    if (shift && s && !c) return this.quickMove(ref, s);
    if (!c) {
      if (!s) return this.hover(ref);
      if (right && s.count > 1) {
        const half = Math.ceil(s.count / 2);
        this.cursor = { ...s, count: half };
        s.count -= half;
      } else { this.cursor = s; this.set(ref, null); }
    } else {
      this.reqMsg = '';
      if (!this.accepts(ref, c)) { this.tip(this.reqMsg || '這個東西不能放在這裡'); return; }
      if (!s) {
        if (right) { this.set(ref, { ...c, count: 1 }); c.count--; if (c.count <= 0) this.cursor = null; }
        else { this.set(ref, c); this.cursor = null; }
      } else if (s.id === c.id && c.dur === undefined && s.dur === undefined) {
        const room = this.max(s.id) - s.count;
        const n = Math.min(room, right ? 1 : c.count);
        s.count += n; c.count -= n;
        if (c.count <= 0) this.cursor = null;
      } else {
        this.set(ref, c); this.cursor = s;
      }
    }
    if (this.relayout) { this.relayout = false; this.reopen(); return; }
    this.refresh();
    this.hover(ref);
  }

  // 背包格數變了：拿著的東西先保留，重新打開畫面
  reopen() {
    const cur = this.cursor, grid = this.grid;
    this.cursor = null; this.grid = [];
    this.panel.close();
    this.open(this.mode);
    this.grid = grid.length === this.grid.length ? grid : this.grid;
    this.cursor = cur;
    if (cur) { this.cursorEl.style.display = ''; }
    this.refresh();
  }

  quickMove(ref, s) {
    const g = this.game;
    const [k, v] = ref.split(':');
    let targets;
    if (k === 'inv') {
      if (this.mode === 'chest') targets = new Array(27).fill(0).map((_, i) => 'chest:' + i);
      else if (this.mode === 'furnace') targets = [smeltResult(s.id) ? 'fin' : ITEMS[s.id].fuel ? 'ffuel' : null].filter(Boolean);
      else if (['armor', 'accessory'].includes(ITEMS[s.id].type)) targets = ['armor:' + ITEMS[s.id].slot];
      else if (ITEMS[s.id].type === 'shield') targets = ['armor:offhand'];
      else if (ITEMS[s.id].type === 'backpack' && !g.inv.extraUsed()) targets = ['armor:back'];
      else targets = (+v < 9 ? range(9, g.inv.slots.length) : range(0, 9)).map((i) => 'inv:' + i);
    } else targets = range(0, g.inv.slots.length).map((i) => 'inv:' + i);
    this.reqMsg = '';
    // 先疊到同物品，再找空格
    for (const pass of [0, 1]) {
      for (const t of targets) {
        if (!s.count) break;
        const ts = this.get(t);
        if (!this.accepts(t, s)) continue;
        if (pass === 0 && ts && ts.id === s.id && s.dur === undefined) {
          const n = Math.min(this.max(s.id) - ts.count, s.count);
          ts.count += n; s.count -= n;
        } else if (pass === 1 && !ts) {
          this.set(t, { ...s }); s.count = 0;
        }
      }
    }
    if (s.count <= 0) this.set(ref, null);
    else if (this.reqMsg) this.tip(this.reqMsg);
    g.inv.changed();
    this.refresh();
  }

  takeResult(shift) {
    const r = this.currentRecipe();
    if (!r) return;
    const g = this.game;
    let times = shift ? 64 : 1;
    while (times-- > 0) {
      const res = matchRecipe(this.grid, this.size);
      if (res !== r) break;
      const it = ITEMS[r.result.id];
      if (shift) {
        if (it.durability) { const i = g.inv.slots.findIndex((x) => !x); if (i < 0) break; g.inv.slots[i] = g.inv.makeStack(r.result.id, 1); }
        else if (g.inv.add(r.result.id, r.result.count) > 0) break;
      } else {
        if (!this.cursor) this.cursor = g.inv.makeStack(r.result.id, r.result.count);
        else if (this.cursor.id === r.result.id && !it.durability && this.cursor.count + r.result.count <= this.max(r.result.id)) this.cursor.count += r.result.count;
        else return;
      }
      for (let i = 0; i < this.grid.length; i++) if (this.grid[i]) { this.grid[i].count--; if (this.grid[i].count <= 0) this.grid[i] = null; }
      this.crafted(r.result.id);
    }
    g.inv.changed();
    this.refresh();
  }

  crafted(id) {
    const g = this.game;
    g.audio.craft();
    g.stats && g.stats.crafted && g.stats.crafted(id);
  }

  // 配方書：直接用背包材料合成
  craftFromBook(r) {
    const g = this.game;
    if (recipeSize(r) > this.size) { this.tip(`「${ITEMS[r.result.id].name}」要在工作台（3×3）才能合成`); return; }
    if (!canCraftFromInv(g.inv, r)) {
      const need = recipeNeeds(r);
      this.tip(`需要：${Object.entries(need).map(([id, n]) => `${ITEMS[id].name}×${n}（有 ${g.inv.count(id)}）`).join('、')}`);
      return;
    }
    const need = recipeNeeds(r);
    for (const [id, n] of Object.entries(need)) g.inv.remove(id, n);
    const it = ITEMS[r.result.id];
    let left;
    if (it.durability) { const i = g.inv.slots.findIndex((x) => !x); if (i >= 0) { g.inv.slots[i] = g.inv.makeStack(r.result.id, 1); left = 0; } else left = 1; }
    else left = g.inv.add(r.result.id, r.result.count);
    if (left) { this.tip('背包滿了！'); for (const [id, n] of Object.entries(need)) g.inv.add(id, n); return; }
    this.crafted(r.result.id);
    this.tip(`合成了 ${it.name}×${r.result.count}`);
    g.inv.changed();
    this.refresh();
  }

  tip(msg) { const t = this.panel && this.panel.querySelector('#tip'); if (t) t.textContent = msg; }

  hover(ref) {
    const s = this.get(ref);
    if (s && this.game.itemInfoHTML) {
      const t = this.panel && this.panel.querySelector('#tip');
      if (t) { t.innerHTML = this.game.itemInfoHTML(s.id, s); return; }
    }
    if (s) {
      const it = ITEMS[s.id];
      let extra = '';
      if (it.tool) extra = `（挖掘力 ${it.tool.tier}、攻擊 ${it.tool.damage}）`;
      if (it.weapon) extra = `（攻擊 ${it.weapon.damage}）`;
      if (it.food) extra = `（飽食度 +${it.food}）`;
      if (it.armor) extra = `（防禦 ${Math.round(it.armor * 100)}%）`;
      if (it.desc) extra += ' ' + it.desc;
      this.tip(it.name + extra);
    }
  }

  refresh() {
    if (!this.panel) return;
    this.panel.querySelectorAll('[data-ref]').forEach((el) => {
      const s = this.get(el.dataset.ref);
      renderSlot(el, s);
      // 背包篩選：不符合的變暗，位置不動，照樣可以拿
      if (/^(inv|chest):/.test(el.dataset.ref)) el.classList.toggle('dim', !!s && !matchCat(bagFilt.cat, s.id));
    });
    const held = [...this.game.inv.slots, ...(this.mode === 'chest' ? this.game.chests[this.posKey] : [])].filter(Boolean).map((s) => s.id);
    renderCats(this.panel.querySelector('#bagCats'), held, bagFilt, () => this.refresh());
    // 游標物品
    if (this.cursor) {
      this.cursorEl.style.display = 'block';
      this.cursorEl.innerHTML = `<img src="${iconURL(this.cursor.id)}"><span>${this.cursor.count > 1 ? this.cursor.count : ''}</span>`;
    } else this.cursorEl.style.display = 'none';
    // 配方書
    const list = this.panel.querySelector('#recipes');
    if (list) {
      const g = this.game;
      // 同一個成品有好幾種做法時，優先顯示現在做得出來的那一種
      const byId = new Map();
      for (const r of [...RECIPES.shaped, ...RECIPES.shapeless]) {
        const old = byId.get(r.result.id);
        if (!old || (!canCraftFromInv(g.inv, old) && canCraftFromInv(g.inv, r))) byId.set(r.result.id, r);
      }
      const all = [...byId.values()];
      renderCats(this.panel.querySelector('#bookCats'), all.map((r) => r.result.id), bookFilt, () => this.refresh());
      const shown = all.filter((r) => matchCat(bookFilt.cat, r.result.id) && (!bookFilt.ready || (recipeSize(r) <= this.size && canCraftFromInv(g.inv, r))));
      list.innerHTML = shown.length ? '' : `<p class="muted">${bookFilt.ready ? '這一類現在沒有能合成的，取消「只看現在能合成的」可以看全部。' : '這一類沒有配方。'}</p>`;
      for (const r of shown) {
        const fits = recipeSize(r) <= this.size;
        const ok = fits && canCraftFromInv(g.inv, r);
        const el = document.createElement('div');
        el.className = 'slot' + (ok ? '' : ' no');
        el.title = ITEMS[r.result.id].name;
        renderSlot(el, { id: r.result.id, count: r.result.count });
        el.addEventListener('mousedown', (e) => { e.preventDefault(); this.craftFromBook(r); });
        el.addEventListener('touchstart', (e) => { e.preventDefault(); this.craftFromBook(r); }, { passive: false });
        el.addEventListener('mouseenter', () => { const need = recipeNeeds(r); this.tip(`${ITEMS[r.result.id].name}：${Object.entries(need).map(([id, n]) => `${ITEMS[id].name}×${n}`).join('、')}${fits ? '' : '（要用工作台）'}`); });
        list.appendChild(el);
      }
    }
    if (this.mode === 'furnace') this.refreshFurnace();
  }

  refreshFurnace() {
    const f = this.game.furnaces[this.posKey];
    if (!f || !this.panel) return;
    const bb = this.panel.querySelector('#burnBar'), pb = this.panel.querySelector('#progBar');
    if (bb) bb.style.width = (f.burn > 0 ? f.burn / f.burnMax * 100 : 0) + '%';
    if (pb) pb.style.width = (f.prog / SMELT_TIME * 100) + '%';
  }
}

function range(a, b) { const r = []; for (let i = a; i < b; i++) r.push(i); return r; }

export function renderSlot(el, s) {
  el.classList.toggle('broke', isBroken(s));
  if (!s) { el.innerHTML = ''; return; }
  const it = ITEMS[s.id];
  let dur = '';
  if (s.dur !== undefined && it && it.durability) {
    const f = s.dur / it.durability;
    dur = `<div class="dur"><i style="width:${f * 100}%;background:${f > 0.5 ? '#5f5' : f > 0.2 ? '#fd4' : '#f44'}"></i></div>`;
  }
  el.innerHTML = `<img src="${iconURL(s.id)}" alt="${esc(it ? it.name : s.id)}"><span class="cnt">${s.count > 1 ? s.count : ''}</span>${dur}${s.fine ? `<b class="fine-star${s.fine === 2 ? ' top' : ''}">★</b>` : ''}${s.cards && s.cards.length ? `<b class="card-dot">${'◆'.repeat(s.cards.length)}</b>` : ''}`;
}

// 熔煉爐在背景持續運作
export function tickFurnaces(game, dt) {
  for (const k in game.furnaces) {
    const f = game.furnaces[k];
    const out = f.in ? smeltResult(f.in.id) : null;
    const canOut = out && (!f.out || (f.out.id === out && f.out.count < 64));
    if (f.burn > 0) f.burn -= dt;
    if (canOut) {
      if (f.burn <= 0 && f.fuel) {
        const fv = ITEMS[f.fuel.id].fuel || 0;
        if (fv > 0) {
          f.burnMax = f.burn = fv * SMELT_TIME;
          f.fuel.count--; if (f.fuel.count <= 0) f.fuel = null;
        }
      }
      if (f.burn > 0) {
        f.prog += dt;
        if (f.prog >= SMELT_TIME) {
          f.prog = 0;
          f.in.count--; if (f.in.count <= 0) f.in = null;
          if (f.out) f.out.count++; else f.out = { id: out, count: 1 };
          if (game.invUI && game.invUI.posKey === k) game.invUI.refresh();
        }
      } else f.prog = 0;
    } else f.prog = 0;
    if (f.burn < 0) f.burn = 0;
  }
  if (game.invUI && game.invUI.mode === 'furnace') game.invUI.refreshFurnace();
}
