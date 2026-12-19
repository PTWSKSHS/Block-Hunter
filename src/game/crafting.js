// 合成配方比對（有形狀／無形狀）與熔煉
export const RECIPES = { shaped: [], shapeless: [], smelting: [], forge: [] };

export async function loadRecipes() {
  const res = await fetch('data/recipes.json');
  const j = await res.json();
  RECIPES.shaped = j.shaped || [];
  RECIPES.shapeless = j.shapeless || [];
  RECIPES.smelting = j.smelting || [];
  RECIPES.forge = j.forge || [];
  prepShaped(RECIPES.shaped);
}

// 追加配方（原創生物的衍生配方）
export function addRecipes(j) {
  const sh = j.shaped || [];
  prepShaped(sh);
  RECIPES.shaped.push(...sh);
  RECIPES.shapeless.push(...(j.shapeless || []));
  RECIPES.smelting.push(...(j.smelting || []));
  RECIPES.forge.push(...(j.forge || []));
}

function prepShaped(list) {
  for (const r of list) {
    r.w = Math.max(...r.pattern.map((row) => row.length));
    r.h = r.pattern.length;
    r.cells = [];
    for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) {
      const ch = r.pattern[y][x] || ' ';
      r.cells.push(ch === ' ' ? null : r.key[ch]);
    }
  }
}

// 把格子內容裁成最小範圍
function trim(grid, size) {
  let minX = size, minY = size, maxX = -1, maxY = -1;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    if (grid[y * size + x]) { minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); }
  }
  if (maxX < 0) return null;
  const w = maxX - minX + 1, h = maxY - minY + 1, cells = [];
  for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) cells.push(grid[y * size + x] ? grid[y * size + x].id : null);
  return { w, h, cells };
}

// grid：長度 size*size 的陣列，每格 {id,count} 或 null
export function matchRecipe(grid, size) {
  const t = trim(grid, size);
  if (!t) return null;
  for (const r of RECIPES.shaped) {
    if (r.w !== t.w || r.h !== t.h) continue;
    let ok = true, okMirror = true;
    for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) {
      const c = t.cells[y * t.w + x];
      if (c !== r.cells[y * r.w + x]) ok = false;
      if (c !== r.cells[y * r.w + (r.w - 1 - x)]) okMirror = false;
    }
    if (ok || okMirror) return r;
  }
  const items = t.cells.filter(Boolean).sort();
  for (const r of RECIPES.shapeless) {
    const need = [...r.ingredients].sort();
    if (need.length === items.length && need.every((v, i) => v === items[i])) return r;
  }
  return null;
}

// 配方需要的材料數量
export function recipeNeeds(r) {
  const need = {};
  const list = r.cells ? r.cells.filter(Boolean) : r.ingredients;
  for (const id of list) need[id] = (need[id] || 0) + 1;
  return need;
}

export function recipeSize(r) { return r.cells ? Math.max(r.w, r.h) : (r.ingredients.length <= 4 ? 2 : 3); }

export function canCraftFromInv(inv, r) {
  const need = recipeNeeds(r);
  return Object.entries(need).every(([id, n]) => inv.count(id) >= n);
}

export function smeltResult(id) {
  const r = RECIPES.smelting.find((s) => s.input === id);
  return r ? r.output : null;
}
