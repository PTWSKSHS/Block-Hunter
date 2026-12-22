// 方塊定義（主執行緒與 Worker 共用，不能 import three）
// 命名規則：基本方塊兩個字、礦石三個字、家具三個字

// 貼圖圖塊清單（順序 = 圖集中的位置）
export const TILE_NAMES = [
  'grass_top', 'grass_side', 'dirt', 'stone', 'sand', 'water', 'log_side', 'log_top',
  'leaves', 'planks', 'coal_ore', 'iron_ore', 'gold_ore', 'diamond_ore', 'snow_top', 'snow_side',
  'ice', 'basalt', 'lava', 'bedrock', 'cobble', 'glass', 'torch', 'table_top',
  'table_side', 'puzzle_ore', 'icecrystal_ore', 'firecrystal_ore', 'thunder_ore', 'furnace_front', 'furnace_side', 'chest_side',
  'chest_top', 'bed_top', 'bed_side', 'forge_top', 'forge_side', 'snow_block', 'pine_leaves', 'ash',
  'crack0', 'crack1', 'crack2', 'crack3', 'crack4', 'crack5', 'crack6', 'crack7',
  'crack8', 'crack9', 'brick', 'mossy', 'gravel', 'clay', 'ruin_stone', 'ruin_glyph',
  'shop_top', 'shop_side', 'camp_top', 'camp_side', 'camp_coal',
];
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
add(B.RUIN, 'ruin', '遺石', { tex: 'ruin_stone', hardness: -1, drop: null });
add(B.RUIN_GLYPH, 'ruin_glyph', '刻石', { tex: 'ruin_glyph', hardness: -1, drop: null, light: 6 });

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
