// 物品註冊表：方塊物品 + data/items.json
import { BLOCKS, B } from '../engine/blocks.js';

export const ITEMS = {};
const NOT_ITEMS = new Set([B.AIR, B.WATER, B.LAVA, B.BEDROCK, B.RUIN, B.RUIN_GLYPH, B.RUIN_GATE, B.RUIN_CHEST]);

export async function loadItems() {
  for (const b of BLOCKS) {
    if (!b || NOT_ITEMS.has(b.id) || b.noItem) continue;
    ITEMS[b.key] = { id: b.key, name: b.name, type: 'block', block: b.id, stack: 64, icon: { block: b.id } };
  }
  ITEMS.torch.icon = { shape: 'torch', color: '#ffc030' };
  ITEMS.bed.fuelless = true;
  // 傢俱用比較好認的圖示
  ITEMS.door.icon = { shape: 'door', color: '#a8743e' };
  ITEMS.fence.icon = { shape: 'fence', color: '#b0844c' };
  ITEMS.stool.icon = { shape: 'stool', color: '#b0844c' };
  ITEMS.dining.icon = { shape: 'table', color: '#b0844c' };
  ITEMS.lantern.icon = { shape: 'lantern', color: '#ffb030' };
  ITEMS.flower_pot.icon = { shape: 'pot', color: '#c06a3a' };
  ITEMS.carpet.icon = { shape: 'rug', color: '#c03030' };
  for (const k of ['door', 'fence', 'stool', 'dining']) ITEMS[k].fuel = 1;
  ITEMS.planks.fuel = 2; ITEMS.log.fuel = 3;
  const res = await fetch('data/items.json');
  const json = await res.json();
  for (const it of json.items) {
    ITEMS[it.id] = { stack: it.type === 'tool' || it.type === 'weapon' || it.type === 'armor' ? 1 : 64, ...it };
  }
  return ITEMS;
}

export function registerItems(list) {
  for (const it of list) ITEMS[it.id] = { stack: it.type === 'tool' || it.type === 'weapon' || it.type === 'armor' ? 1 : 64, ...it };
}

export function itemName(id) { return ITEMS[id] ? ITEMS[id].name : id; }
