// 線上世界的共用規劃：村鎮、遺跡、神殿的位置，以及不能長出新地形的地方。
// 第一個進入的人把自己目前看到的位置存上去，之後大家都用這一份，看到的世界才會一樣。
// 資料庫規則只允許 world/d/{區塊}/{編號} 存 0～255 的數字，所以把 JSON 轉成位元組存在 world/d/plan/b{i}。
import { WorldGen } from '../engine/worldgen.js';
import { planTowns, townFromDef } from '../engine/towns.js';
import { planRuins, planTemple, TEMPLE_R } from '../engine/ruins.js';
import { terrainFromOldSave } from '../engine/terrain.js';

export const PLAN_KEY = 'plan';

export function encodePlan(p) {
  const json = JSON.stringify({
    v: 1, old: p.old,
    t: p.towns.map((t) => [t.id, t.x, t.z, t.y]),
    r: p.ruins.map((r) => [r.id, r.name, r.x, r.z, r.y, r.biome]),
    p: p.temple ? [p.temple.x, p.temple.z, p.temple.y] : null,
  });
  const out = {};
  new TextEncoder().encode(json).forEach((b, i) => { out['b' + i] = b; });
  return out;
}

export function decodePlan(raw) {
  if (!raw) return null;
  try {
    const n = Object.keys(raw).length, bytes = new Uint8Array(n);
    for (let i = 0; i < n; i++) bytes[i] = raw['b' + i];
    const j = JSON.parse(new TextDecoder().decode(bytes));
    return {
      old: j.old || [],
      towns: j.t.map(([id, x, z, y]) => townFromDef(id, x, z, y)).filter(Boolean),
      ruins: j.r.map(([id, name, x, z, y, biome]) => ({ id, name, x, z, y, biome })),
      temple: j.p ? { id: 'temple', name: '晶核神殿', x: j.p[0], z: j.p[1], y: j.p[2], biome: 0, temple: true, R: TEMPLE_R } : null,
    };
  } catch (e) { console.warn('共用規劃讀不出來', e); return null; }
}

// 還沒有共用規劃時算一份：優先用這個人存檔裡的位置，沒有才用種子算
export function makePlan(game, seed, d, diffs) {
  const base = new WorldGen(seed).base, sp = game.findSpawn(base), nests = game.planNests(base, seed);
  const near = (list, r) => list.map((n) => ({ x: n.x, z: n.z, r: typeof r === 'function' ? r(n) : r }));
  const towns = d.towns && d.towns.length ? d.towns : planTowns(base, seed, diffs, near(nests, 60), sp);
  const ruins = d.ruins && d.ruins.length ? d.ruins : planRuins(base, seed, diffs, [...near(nests, 45), ...near(towns, (t) => t.r + 12)], sp);
  const temple = (d.temple && d.temple.site) || planTemple(base, seed, diffs, [...near(nests, 40), ...near(towns, (t) => t.r + 10), ...near(ruins, 12)], sp);
  return { towns, ruins, temple, old: terrainFromOldSave({ diffs }).old };   // 只保護大家蓋過東西的地方
}
