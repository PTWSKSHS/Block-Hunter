// 線上世界的共用規劃：村鎮、遺跡、神殿的位置，以及不能長出新地形的地方。
// 第一個進入的人把自己目前看到的位置存上去，之後大家都用這一份，看到的世界才會一樣。
// 資料庫規則只允許 world/d/{區塊}/{編號} 存 0～255 的數字，所以把 JSON 轉成位元組存在 world/d/plan/b{i}。
import { WorldGen } from '../engine/worldgen.js';
import { packLayout, unpackLayout } from '../engine/layout.js';
import { planTowns } from '../engine/towns.js';
import { planRuins, planTemple } from '../engine/ruins.js';
import { terrainFromOldSave } from '../engine/terrain.js';

export const PLAN_KEY = 'plan';

// 第二版（放大的世界）：{ v: 2, T: 地形設定, L: 所有地點 }。覆蓋第一版時長度不能變短（舊的位元組刪不掉），不夠就補空白
export function encodePlan(p, minLen = 0) {
  const json = JSON.stringify({ v: 2, T: p.terrain, L: packLayout(p.layout) });
  const bytes = [...new TextEncoder().encode(json)];
  while (bytes.length < minLen) bytes.push(32);
  const out = {};
  bytes.forEach((b, i) => { out['b' + i] = b; });
  return out;
}

// 回傳 { v: 2, terrain, towns, … }；第一版的是 { v: 1, old, towns, ruins, temple }
export function decodePlan(raw) {
  if (!raw) return null;
  try {
    const n = Object.keys(raw).length, bytes = new Uint8Array(n);
    for (let i = 0; i < n; i++) bytes[i] = raw['b' + i];
    const j = JSON.parse(new TextDecoder().decode(bytes));
    if (j.v >= 2) return { v: j.v, terrain: j.T, ...unpackLayout(j.L) };
    return { v: 1, old: j.old || [], ...unpackLayout(j), nests: null };
  } catch (e) { console.warn('共用規劃讀不出來', e); return null; }
}

// 舊版大小的規劃（升級到放大的世界之前要先知道原本的位置）：優先用這個人存檔裡的位置，沒有才用種子算
export function makePlan(game, seed, d, diffs) {
  const base = new WorldGen(seed).base, sp = game.findSpawn(base), nests = game.planNests(base, seed);
  const near = (list, r) => list.map((n) => ({ x: n.x, z: n.z, r: typeof r === 'function' ? r(n) : r }));
  const towns = d.towns && d.towns.length ? d.towns : planTowns(base, seed, diffs, near(nests, 60), sp);
  const ruins = d.ruins && d.ruins.length ? d.ruins : planRuins(base, seed, diffs, [...near(nests, 45), ...near(towns, (t) => t.r + 12)], sp);
  const temple = (d.temple && d.temple.site) || planTemple(base, seed, diffs, [...near(nests, 40), ...near(towns, (t) => t.r + 10), ...near(ruins, 12)], sp);
  return { towns, ruins, temple, old: terrainFromOldSave({ diffs }).old };   // 只保護大家蓋過東西的地方
}
