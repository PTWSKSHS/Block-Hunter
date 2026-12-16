// 物品註冊表：方塊物品 + data/items.json
import { BLOCKS, B } from '../engine/blocks.js';

export const ITEMS = {};
const NOT_ITEMS = new Set([B.AIR, B.WATER, B.LAVA, B.BEDROCK, B.RUIN, B.RUIN_GLYPH]);

export async function loadItems() {
  for (const b of BLOCKS) {
    if (!b || NOT_ITEMS.has(b.id)) continue;
    ITEMS[b.key] = { id: b.key, name: b.name, type: 'block', block: b.id, stack: 64, icon: { block: b.id } };
  }
  ITEMS.torch.icon = { shape: 'torch', color: '#ffc030' };
  ITEMS.bed.fuelless = true;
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
