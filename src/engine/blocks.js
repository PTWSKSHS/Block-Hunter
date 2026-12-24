// 方塊定義（主執行緒與 Worker 共用，不能 import three）
import { PLANTS } from '../../data/plants.js';
import { CROPS } from './crops.js';
// 命名規則：基本方塊兩個字、礦石三個字、家具三個字

// 貼圖圖塊清單（順序 = 圖集中的位置）
export const TILE_NAMES = [
  'grass_top', 'grass_side', 'dirt', 'stone', 'sand', 'water', 'log_side', 'log_top',
  'leaves', 'planks', 'coal_ore', 'iron_ore', 'gold_ore', 'diamond_ore', 'snow_top', 'snow_side',
  'ice', 'basalt', 'lava', 'bedrock', 'cobble', 'glass', 'torch', 'table_top',
  'table_side', 'puzzle_ore', 'icecrystal_ore', 'firecrystal_ore', 'thunder_ore', 'furnace_front', 'furnace_side', 'chest_side',
  'chest_top', 'bed_top', 'bed_side', 'forge_top', 'forge_side', 'snow_block', 'pine_leaves', 'ash',
  'crack0', 'crack1', 'crack2', 'crack3', 'crack4', 'crack5', 'crack6', 'crack7',
  'crack8', 'crack9', 'brick', 'mossy', 'gravel', 'clay', 'ruin_stone', 'ruin_glyph', 'ruin_gate', 'ruin_chest_top', 'ruin_chest_side',
  'shop_top', 'shop_side', 'camp_top', 'camp_side', 'camp_coal',
  'door_low', 'door_top', 'window', 'bookshelf', 'carpet', 'lantern', 'pot', 'flower',
];
// 野外植物：每種一張貼圖，方塊編號從 100 開始（最多 120 種）
export const PLANT_BASE = 100;
const PLANT_LIST = PLANTS.slice(0, 120);
for (const p of PLANT_LIST) TILE_NAMES.push('plant_' + p.id);
// 耕地與農作物
TILE_NAMES.push('soil', 'soil_wet', 'crop_sprout');
for (const c of CROPS) TILE_NAMES.push(`crop_${c.key}_1`, `crop_${c.key}_2`);
// 新地形
TILE_NAMES.push('deep_leaves', 'palm_leaves', 'cactus_side', 'cactus_top', 'sandstone', 'mud', 'coral_pink', 'coral_blue', 'shroom_cap', 'shroom_stem', 'glow_stone');
export const TILE = {};
TILE_NAMES.forEach((n, i) => { TILE[n] = i; });
export const ATLAS_COLS = 16;

// 工具等級：0 空手、1 木、2 石、3 鐵、4 金、5 鑽
export const B = {
  AIR: 0, GRASS: 1, DIRT: 2, STONE: 3, SAND: 4, WATER: 5, LOG: 6, LEAVES: 7, PLANKS: 8,
  COAL_ORE: 9, IRON_ORE: 10, GOLD_ORE: 11, DIAMOND_ORE: 12, SNOW: 13, ICE: 14, BASALT: 15,
  LAVA: 16, BEDROCK: 17, COBBLE: 18, GLASS: 19, TORCH: 20, TABLE: 21, PUZZLE_ORE: 22,
  ICE_ORE: 23, FIRE_ORE: 24, THUNDER_ORE: 25, FURNACE: 26, CHEST: 27, BED: 28, SNOW_BLOCK: 29,
  PINE_LEAVES: 30, ASH: 31, FORGE: 32, BRICK: 33, MOSSY: 34, GRAVEL: 35, RUIN: 36, RUIN_GLYPH: 37, SHOP: 38, CAMP: 39,
  // 門：一個方塊只存編號，所以「方向（x/z）× 開關 × 上下半」各用一個編號
  DOOR_X: 40, DOOR_X_TOP: 41, DOOR_Z: 42, DOOR_Z_TOP: 43, DOOR_XO: 44, DOOR_XO_TOP: 45, DOOR_ZO: 46, DOOR_ZO_TOP: 47,
  WINDOW: 48, FENCE: 49, STOOL: 50, DINING: 51, BOOKSHELF: 52, CARPET: 53, LANTERN: 54, FLOWER_POT: 55,
  RUIN_GATE: 56, RUIN_CHEST: 57,
  // 耕地（乾、濕）；作物從 60 開始，每種 3 個階段（目前用到 74，最多到 99）
  SOIL: 58, SOIL_WET: 59, CROP0: 60,
  // 100～219 是野外植物；新地形的方塊從 220 開始（最多到 255）
  DEEP_LEAVES: 220, PALM_LEAVES: 221, CACTUS: 222, SANDSTONE: 223, MUD: 224, CORAL_PINK: 225, CORAL_BLUE: 226, SHROOM_CAP: 227, SHROOM_STEM: 228, GLOW: 229,
};

function def(id, key, name, o) {
  const t = o.tex;
  const tex = typeof t === 'string' ? { top: t, side: t, bottom: t }
    : { top: t.top, side: t.side, bottom: t.bottom || t.top, front: t.front || t.side };
  return {
    id, key, name,
    solid: o.solid !== false,
    opaque: o.opaque !== false,
    liquid: !!o.liquid,
    hardness: o.hardness ?? 1,
    tool: o.tool || null,
    minTier: o.minTier || 0,
    drop: o.drop === undefined ? key : o.drop,
    dropCount: o.dropCount || 1,
    light: o.light || 0,
    shape: o.shape || 'cube',
    alpha: !!o.alpha,
    tex: { top: TILE[tex.top], side: TILE[tex.side], bottom: TILE[tex.bottom], front: TILE[tex.front || tex.side] },
    special: o.special || null,
    noItem: !!o.noItem,     // 不是背包物品（門的其他狀態）
    wall: !!o.wall,         // 小動物、魔物過不去（柵欄、關著的門）
    door: o.door || null,   // 門：{ axis, open, top }
  };
}

export const BLOCKS = [];
function add(id, key, name, o) { BLOCKS[id] = def(id, key, name, o); }

add(B.AIR, 'air', '空氣', { tex: 'stone', solid: false, opaque: false, hardness: 0, drop: null });
add(B.GRASS, 'grass', '草地', { tex: { top: 'grass_top', side: 'grass_side', bottom: 'dirt' }, hardness: 0.6, tool: 'shovel', drop: 'dirt' });
add(B.DIRT, 'dirt', '泥土', { tex: 'dirt', hardness: 0.5, tool: 'shovel' });
add(B.STONE, 'stone', '石頭', { tex: 'stone', hardness: 1.5, tool: 'pickaxe', minTier: 1, drop: 'cobble' });
add(B.SAND, 'sand', '沙子', { tex: 'sand', hardness: 0.5, tool: 'shovel' });
add(B.WATER, 'water', '清水', { tex: 'water', solid: false, opaque: false, liquid: true, hardness: -1, drop: null });
add(B.LOG, 'log', '原木', { tex: { top: 'log_top', side: 'log_side' }, hardness: 1.2, tool: 'axe' });
add(B.LEAVES, 'leaves', '樹葉', { tex: 'leaves', opaque: false, alpha: true, hardness: 0.2, drop: 'apple_or_none' });
add(B.PLANKS, 'planks', '木板', { tex: 'planks', hardness: 1.0, tool: 'axe' });
add(B.COAL_ORE, 'coal_ore', '煤礦石', { tex: 'coal_ore', hardness: 2.0, tool: 'pickaxe', minTier: 1, drop: 'coal' });
add(B.IRON_ORE, 'iron_ore', '鐵礦石', { tex: 'iron_ore', hardness: 2.5, tool: 'pickaxe', minTier: 2 });
add(B.GOLD_ORE, 'gold_ore', '金礦石', { tex: 'gold_ore', hardness: 2.8, tool: 'pickaxe', minTier: 3 });
add(B.DIAMOND_ORE, 'diamond_ore', '鑽礦石', { tex: 'diamond_ore', hardness: 3.2, tool: 'pickaxe', minTier: 3, drop: 'diamond' });
add(B.SNOW, 'snow', '雪地', { tex: { top: 'snow_top', side: 'snow_side', bottom: 'dirt' }, hardness: 0.6, tool: 'shovel', drop: 'snow_block' });
add(B.ICE, 'ice', '冰塊', { tex: 'ice', opaque: false, hardness: 0.6, tool: 'pickaxe', drop: null });
add(B.BASALT, 'basalt', '玄岩', { tex: 'basalt', hardness: 1.8, tool: 'pickaxe', minTier: 1 });
add(B.LAVA, 'lava', '岩漿', { tex: 'lava', solid: false, opaque: false, liquid: true, hardness: -1, drop: null, light: 15 });
add(B.BEDROCK, 'bedrock', '基岩', { tex: 'bedrock', hardness: -1, drop: null });
add(B.COBBLE, 'cobble', '圓石', { tex: 'cobble', hardness: 1.8, tool: 'pickaxe', minTier: 1 });
add(B.GLASS, 'glass', '玻璃', { tex: 'glass', opaque: false, alpha: true, hardness: 0.3, drop: null });
add(B.TORCH, 'torch', '火把', { tex: 'torch', solid: false, opaque: false, alpha: true, hardness: 0.05, light: 14, shape: 'torch' });
add(B.TABLE, 'table', '工作台', { tex: { top: 'table_top', side: 'table_side', bottom: 'planks' }, hardness: 1.2, tool: 'axe', special: 'table' });
add(B.PUZZLE_ORE, 'puzzle_ore', '謎題礦', { tex: 'puzzle_ore', hardness: 1.5, tool: 'pickaxe', light: 7, drop: null, special: 'puzzle' });
add(B.ICE_ORE, 'ice_ore', '冰晶礦', { tex: 'icecrystal_ore', hardness: 2.5, tool: 'pickaxe', minTier: 2, drop: 'ice_crystal', light: 4 });
add(B.FIRE_ORE, 'fire_ore', '火晶礦', { tex: 'firecrystal_ore', hardness: 2.8, tool: 'pickaxe', minTier: 3, drop: 'fire_crystal', light: 5 });
add(B.THUNDER_ORE, 'thunder_ore', '雷晶礦', { tex: 'thunder_ore', hardness: 3.0, tool: 'pickaxe', minTier: 3, drop: 'thunder_crystal', light: 5 });
add(B.FURNACE, 'furnace', '熔煉爐', { tex: { top: 'cobble', side: 'furnace_side', front: 'furnace_front' }, hardness: 2.0, tool: 'pickaxe', minTier: 1, special: 'furnace' });
add(B.CHEST, 'chest', '儲物箱', { tex: { top: 'chest_top', side: 'chest_side' }, hardness: 1.2, tool: 'axe', special: 'chest' });
add(B.BED, 'bed', '休息床', { tex: { top: 'bed_top', side: 'bed_side', bottom: 'planks' }, hardness: 0.4, special: 'bed', shape: 'slab' });
add(B.SNOW_BLOCK, 'snow_block', '雪塊', { tex: 'snow_block', hardness: 0.4, tool: 'shovel' });
add(B.PINE_LEAVES, 'pine_leaves', '松葉', { tex: 'pine_leaves', opaque: false, alpha: true, hardness: 0.2, drop: null });
add(B.ASH, 'ash', '灰土', { tex: 'ash', hardness: 0.6, tool: 'shovel' });
add(B.FORGE, 'forge', '鍛造台', { tex: { top: 'forge_top', side: 'forge_side', bottom: 'cobble' }, hardness: 2.0, tool: 'pickaxe', minTier: 1, special: 'forge' });
add(B.BRICK, 'brick', '紅磚', { tex: 'brick', hardness: 2.0, tool: 'pickaxe', minTier: 1 });
add(B.MOSSY, 'mossy', '苔石', { tex: 'mossy', hardness: 1.8, tool: 'pickaxe', minTier: 1 });
add(B.GRAVEL, 'gravel', '礫石', { tex: 'gravel', hardness: 0.6, tool: 'shovel' });
// 雜貨攤：右鍵打開商店（會微微發光，晚上也找得到）
add(B.SHOP, 'shop', '雜貨攤', { tex: { top: 'shop_top', side: 'shop_side' }, hardness: 1.5, tool: 'axe', special: 'shop', light: 8 });
// 營火堆：休息升級、配點、技能、重生點、傳送
add(B.CAMP, 'camp', '營火堆', { tex: { top: 'camp_top', side: 'camp_side' }, hardness: 1.0, tool: 'axe', special: 'camp', light: 14, opaque: false, shape: 'camp' });
// ---------- 門窗傢俱（家具三個字） ----------
for (const [id, axis, open, top] of [[B.DOOR_X, 'x', false, false], [B.DOOR_X_TOP, 'x', false, true], [B.DOOR_Z, 'z', false, false], [B.DOOR_Z_TOP, 'z', false, true],
  [B.DOOR_XO, 'x', true, false], [B.DOOR_XO_TOP, 'x', true, true], [B.DOOR_ZO, 'z', true, false], [B.DOOR_ZO_TOP, 'z', true, true]]) {
  add(id, id === B.DOOR_X ? 'door' : 'door_' + id, '木頭門', { tex: top ? 'door_top' : 'door_low', opaque: false, alpha: true, solid: !open, wall: !open, hardness: 0.8, tool: 'axe', drop: top ? null : 'door', shape: 'door', noItem: id !== B.DOOR_X, door: { axis, open, top } });
}
add(B.WINDOW, 'window', '玻璃窗', { tex: 'window', opaque: false, alpha: true, hardness: 0.4, tool: 'axe' });
add(B.FENCE, 'fence', '木柵欄', { tex: 'planks', opaque: false, hardness: 0.8, tool: 'axe', shape: 'fence', wall: true });
add(B.STOOL, 'stool', '木板凳', { tex: 'planks', opaque: false, hardness: 0.5, tool: 'axe', shape: 'stool', solid: false });
add(B.DINING, 'dining', '木餐桌', { tex: { top: 'table_top', side: 'planks' }, opaque: false, hardness: 0.8, tool: 'axe', shape: 'dining' });
add(B.BOOKSHELF, 'bookshelf', '大書櫃', { tex: { top: 'planks', side: 'bookshelf' }, hardness: 1.0, tool: 'axe' });
add(B.CARPET, 'carpet', '紅地毯', { tex: 'carpet', opaque: false, hardness: 0.1, shape: 'carpet', solid: false });
add(B.LANTERN, 'lantern', '小燈籠', { tex: 'lantern', opaque: false, hardness: 0.2, shape: 'lantern', solid: false, light: 15 });
add(B.FLOWER_POT, 'flower_pot', '小花盆', { tex: 'pot', opaque: false, hardness: 0.1, shape: 'pot', solid: false });

add(B.RUIN, 'ruin', '遺石', { tex: 'ruin_stone', hardness: -1, drop: null });
add(B.RUIN_GLYPH, 'ruin_glyph', '刻石', { tex: 'ruin_glyph', hardness: -1, drop: null, light: 6 });
// 遺跡機關門（連答 3 題打開）與遺跡寶箱（答對一題打開）：都打不壞
add(B.RUIN_GATE, 'ruin_gate', '機關門', { tex: 'ruin_gate', hardness: -1, drop: null, light: 7, special: 'ruin_gate' });
add(B.RUIN_CHEST, 'ruin_chest', '遺跡寶箱', { tex: { top: 'ruin_chest_top', side: 'ruin_chest_side' }, hardness: -1, drop: null, light: 9, special: 'ruin_chest' });

// 新地形的方塊
add(B.DEEP_LEAVES, 'deep_leaves', '密葉', { tex: 'deep_leaves', opaque: false, alpha: true, hardness: 0.2, drop: 'apple_or_none' });
add(B.PALM_LEAVES, 'palm_leaves', '椰葉', { tex: 'palm_leaves', opaque: false, alpha: true, hardness: 0.2, drop: 'apple_or_none' });
add(B.CACTUS, 'cactus', '仙人掌', { tex: { top: 'cactus_top', side: 'cactus_side' }, hardness: 0.4, tool: 'axe' });
add(B.SANDSTONE, 'sandstone', '砂岩', { tex: 'sandstone', hardness: 1.2, tool: 'pickaxe', minTier: 1 });
add(B.MUD, 'mud', '濕泥', { tex: 'mud', hardness: 0.5, tool: 'shovel' });
add(B.CORAL_PINK, 'coral_pink', '粉珊瑚', { tex: 'coral_pink', hardness: 0.6, tool: 'pickaxe', light: 5 });
add(B.CORAL_BLUE, 'coral_blue', '藍珊瑚', { tex: 'coral_blue', hardness: 0.6, tool: 'pickaxe', light: 5 });
add(B.SHROOM_CAP, 'shroom_cap', '菇傘', { tex: 'shroom_cap', hardness: 0.3, tool: 'axe' });
add(B.GLOW, 'glow_stone', '發光晶石', { tex: 'glow_stone', hardness: 1.2, tool: 'pickaxe', light: 15 });   // 大洞窟的洞頂，可以挖回家當燈
add(B.SHROOM_STEM, 'shroom_stem', '菇柄', { tex: 'shroom_stem', hardness: 0.4, tool: 'axe' });

// 種田：耕地與作物（不是背包物品，用鋤頭和種子做出來）
add(B.SOIL, 'soil', '耕地', { tex: { top: 'soil', side: 'dirt' }, hardness: 0.5, tool: 'shovel', drop: 'dirt', noItem: true });
add(B.SOIL_WET, 'soil_wet', '耕地', { tex: { top: 'soil_wet', side: 'dirt' }, hardness: 0.5, tool: 'shovel', drop: 'dirt', noItem: true });
CROPS.forEach((c, i) => {
  for (let s = 0; s < 3; s++) {
    const id = B.CROP0 + i * 3 + s;
    add(id, `crop_${c.key}_${s}`, c.name, { tex: s ? `crop_${c.key}_${s}` : 'crop_sprout', solid: false, opaque: false, alpha: true, hardness: 0.05, shape: 'cross', drop: null, noItem: true });
    BLOCKS[id].crop = { key: c.key, stage: s };
  }
});

// 野外植物（交叉面片、走得過去、一下就打掉）
export const PLANT_DEFS = [];
PLANT_LIST.forEach((p, i) => {
  const id = PLANT_BASE + i;
  add(id, 'plant_' + p.id, p.name, { tex: 'plant_' + p.id, solid: false, opaque: false, alpha: true, hardness: 0.05, shape: 'cross', light: p.light || 0, drop: null });
  BLOCKS[id].plant = p;
  PLANT_DEFS.push(BLOCKS[id]);
});

export const BLOCK_BY_KEY = {};
for (const b of BLOCKS) if (b) BLOCK_BY_KEY[b.key] = b;

// 快速查詢表（給 mesher / 物理用）
export const OPAQUE = new Uint8Array(256);
export const SOLID = new Uint8Array(256);
export const LIGHT = new Uint8Array(256);
for (const b of BLOCKS) {
  if (!b) continue;
  OPAQUE[b.id] = b.opaque && b.shape === 'cube' ? 1 : 0;
  SOLID[b.id] = b.solid ? 1 : 0;
  LIGHT[b.id] = b.light;
}

export const CHUNK_W = 16;
export const CHUNK_H = 64;
export const SEA_LEVEL = 24;
