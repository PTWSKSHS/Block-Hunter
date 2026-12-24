// 放大的世界：替新的冒險排好所有地點；舊存檔第一次開啟時搬到放大的世界（走過、蓋過的地方保持原樣）
import { WorldGen } from '../engine/worldgen.js';
import { applyTerrain, newTerrain, terrainFromOldSave, addCells } from '../engine/terrain.js';
import { makeLayout, packLayout, unpackLayout, placeNests, findShore, isWaterNest } from '../engine/layout.js';
import { touchesDiffs } from '../engine/towns.js';
import { makePlan } from '../net/sharedPlan.js';

const largeOf = (game) => (game.monsterDefs && game.monsterDefs.large) || {};

// 新的冒險
export function freshPlan(game, seed) {
  const terrain = newTerrain(), gen = new WorldGen(seed);
  applyTerrain(gen, terrain);
  return { terrain, layout: makeLayout(gen, seed, { spawn: game.findSpawn(gen), large: largeOf(game) }) };
}

// 從舊的世界升級。cur：目前（舊版大小）的 { towns, ruins, temple, old }；d：存檔（線上世界只有 diffs）
export function upgradePlan(game, seed, cur, d, diffs) {
  const base = new WorldGen(seed).base, sp = game.findSpawn(base);
  const cells = new Set(terrainFromOldSave({ explored: d.explored, diffs, treasure: d.treasure }).old);
  // 青苔村、玩家動過方塊的村鎮留在原地；遺跡與神殿則是去過或動過的留下
  const been = new Set(d.explored || []);
  const went = (p) => been.has(Math.floor(p.x / 16) + ',' + Math.floor(p.z / 16));
  const keep = {
    towns: cur.towns.filter((t) => t.id === 'spawn' || touchesDiffs(diffs, t.x, t.z, t.r)),
    ruins: cur.ruins.filter((r) => went(r) || touchesDiffs(diffs, r.x, r.z, 8)),
    temple: cur.temple && (went(cur.temple) || touchesDiffs(diffs, cur.temple.x, cur.temple.z, 16)) ? cur.temple : null,
  };
  addCells(cells, sp.x, sp.z, 70);
  for (const t of keep.towns) addCells(cells, t.x, t.z, t.r + 6);
  for (const r of keep.ruins) addCells(cells, r.x, r.z, 12);
  if (keep.temple) addCells(cells, keep.temple.x, keep.temple.z, 20);
  const near = (p, r) => ({ x: p.x, z: p.z, r: Math.round(r) });
  const terrain = {
    v: 3, old3: [...cells], old: cur.old || [],
    keep2: [near(sp, 90), ...game.planNests(base, seed).map((n) => near(n, 40)), ...cur.towns.map((t) => near(t, t.r * 1.45 + 8)), ...[...cur.ruins, ...(cur.temple ? [cur.temple] : [])].map((r) => near(r, (r.R || 7) * 1.45 + 8))],
  };
  const gen = new WorldGen(seed);
  applyTerrain(gen, terrain);
  const t = d.treasure && d.treasure.cur;
  return { terrain, layout: makeLayout(gen, seed, { diffs, spawn: sp, large: largeOf(game), keep, busy: t ? [{ x: t.x, z: t.z, r: 20 }] : [] }) };
}

// 開啟自己的冒險：回傳 { terrain, layout, moved }
export function planForSave(game, d) {
  if (d.layout && d.terrain && d.terrain.v >= 3) return { terrain: d.terrain, layout: unpackLayout(d.layout), moved: false };
  const cur = makePlan(game, d.seed, d, d.diffs || {});
  cur.old = (d.terrain || terrainFromOldSave(d)).old;
  const p = upgradePlan(game, d.seed, cur, d, d.diffs || {});
  // 搬走的村鎮裡，那座營火堆也跟著搬走了：從傳送清單拿掉
  const left = new Set(p.layout.towns.map((t) => t.id + t.x + ',' + t.z));
  const gone = cur.towns.filter((t) => !left.has(t.id + t.x + ',' + t.z));
  const at = (c) => gone.some((t) => Math.abs(c.x - t.x) <= t.r && Math.abs(c.z - t.z) <= t.r);
  if (d.growth && d.growth.camps) d.growth.camps = d.growth.camps.filter((c) => !at(c));
  if (d.bedSpawn && at(d.bedSpawn)) d.bedSpawn = null;
  return { ...p, moved: true };
}

// 把排好的巢穴接上魔物資料；之後新增的魔物會自動補上巢穴
export function nestsOf(game, layout, gen, seed) {
  const large = largeOf(game), home = layout.towns.find((t) => t.id === 'spawn') || { x: 8, z: 8 };
  const others = [...layout.towns.map((t) => ({ x: t.x, z: t.z, r: t.r })), ...(layout.temple ? [{ x: layout.temple.x, z: layout.temple.z, r: 25 }] : []),
    ...(layout.wonders || []).map((w) => ({ x: w.x, z: w.z, r: 15 })), ...(layout.caves || []).map((c) => ({ x: c.x, z: c.z, r: 40 }))];
  layout.nests = placeNests(gen, seed, large, home, others, layout.nests || []);
  return layout.nests.map((n) => {
    const def = large[n.key], water = isWaterNest(n.key, def);
    if (water) def.swim = true;
    return { key: n.key, name: def.name, x: n.x, z: n.z, respawnDays: def.respawnDays || 2, def, water, shore: water ? findShore(gen, n.x, n.z) : null };
  });
}
export { packLayout, unpackLayout };
