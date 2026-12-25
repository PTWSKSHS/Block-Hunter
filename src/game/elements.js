// 屬性相剋（家長 2026-12-22 定案的九種屬性）
// 打到被剋的魔物傷害 ×1.5（弱點）；打到同屬性傷害 ×0.5（抗性）
// 每一條相剋都附一句自然常識，第一次打出來時會顯示
import { ITEMS } from './items.js';
import { RECIPES } from './crafting.js';

export const ELEMENTS = {
  fire: { name: '火', icon: '🔥', color: 0xff6020 },
  water: { name: '水', icon: '💧', color: 0x4aa0ff },
  wood: { name: '木', icon: '🌿', color: 0x5cc048 },
  earth: { name: '土', icon: '⛰', color: 0xa07a50 },
  wind: { name: '風', icon: '🌪', color: 0xb8f0e0 },
  thunder: { name: '雷', icon: '⚡', color: 0xffe040 },
  ice: { name: '冰', icon: '❄', color: 0x9fe8ff },
  light: { name: '光', icon: '✨', color: 0xfff6c0 },
  dark: { name: '暗', icon: '🌑', color: 0x8a5ad0 },
};

// [攻擊, 被剋, 為什麼]
export const BEATS = [
  ['water', 'fire', '水能澆熄火'],
  ['fire', 'wood', '木頭會燃燒'],
  ['fire', 'ice', '高溫讓冰融化'],
  ['wood', 'earth', '樹根抓住泥土，防止土石流'],
  ['wood', 'water', '植物的根會吸收水分'],
  ['earth', 'water', '堤防擋住洪水'],
  ['earth', 'thunder', '電會被導進地面（接地、避雷針）'],
  ['earth', 'wind', '高山擋住強風'],
  ['thunder', 'water', '水會導電'],
  ['wind', 'wood', '颱風吹倒樹木'],
  ['wind', 'fire', '風吹熄小火苗'],
  ['ice', 'wood', '寒霜讓植物凍傷'],
  ['light', 'dark', '光照亮黑暗'],
  ['dark', 'light', '黑暗吞沒光芒'],
];

// 舊資料的屬性代號
const ALIAS = { rock: 'earth', stone: 'earth', poison: 'wood', grass: 'wood', plant: 'wood', shadow: 'dark', holy: 'light', electric: 'thunder', frost: 'ice', snow: 'ice', lava: 'fire', air: 'wind' };
export function norm(el) {
  if (!el || el === 'none') return null;
  const e = ALIAS[el] || el;
  return ELEMENTS[e] ? e : null;
}

// 大型魔物的屬性（照家長定的表；Gemini 之後若在資料寫 element 也以這張表優先，避免改來改去）
const MOB_ELEMENT = {
  mossbeast: 'earth', obsidiangolem: 'earth', oakwarden: 'wood', jadewyvern: 'wood',
  galerex: 'wind', shadowwyvern: 'dark', crystalguardian: 'light',
  frostfang: 'ice', frostbear: 'ice', glacierdragon: 'ice', moltendragon: 'fire', magmaturtle: 'fire', thunderbeast: 'thunder',
};
export function mobElement(mob) {
  if (!mob) return null;
  if (mob.variantEl) return mob.variantEl;      // 強化個體的屬性跟平常不一樣
  return norm(MOB_ELEMENT[mob.key]) || norm(mob.def && mob.def.element) || null;
}
export function keyElement(key, def) { return norm(MOB_ELEMENT[key]) || norm(def && def.element); }

// 素材 → 屬性：大型魔物的剝取素材與部位素材帶那隻魔物的屬性
let matEl = null;
export function buildMaterialElements(monsters) {
  matEl = {};
  const BOSS_COMMON = new Set(['beast_bone', 'gold_coin', 'diamond', 'iron_ingot', 'gold_ingot', 'wisdom_gem', 'coal']);
  for (const [k, d] of Object.entries((monsters && monsters.large) || {})) {
    const el = keyElement(k, d);
    if (!el) continue;
    const mats = [...(d.carve || []).map((c) => (Array.isArray(c) ? c[0] : c && c.id)), ...Object.values(d.parts || {}).map((p) => p && p.drop)];
    for (const m of mats) if (m && !BOSS_COMMON.has(m)) matEl[m] = matEl[m] === undefined || matEl[m] === el ? el : null;   // 不同屬性的魔物都會掉 → 不算屬性
  }
  Object.assign(matEl, MAT_ELEMENT);
}
// 一看就知道屬性的素材（優先）
const MAT_ELEMENT = {
  thunder_crystal: 'thunder', fire_crystal: 'fire', ice_crystal: 'ice', ice_core: 'ice', flame_scale: 'fire', molten_core: 'fire',
  moss_core: 'earth', obsidian_chip: 'earth',
};

// 物品屬性：資料寫的 element 優先；否則看鍛造配方用了哪隻魔物的素材（用最多的那個屬性）
const itemCache = {};
export function itemElement(it) {
  if (!it) return null;
  if (it.id in itemCache) return itemCache[it.id];
  let el = norm(it.element) || norm(it.weapon && it.weapon.element);
  if (!el && matEl && (it.weapon || it.type === 'armor' || it.type === 'shield')) {
    const r = RECIPES.forge.find((x) => x.result && x.result.id === it.id);
    if (r) {
      const cnt = {};
      for (const [id, n] of Object.entries(r.needs)) { const e = matEl[id]; if (e) cnt[e] = (cnt[e] || 0) + n; }
      el = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0] || null;
    }
  }
  if (matEl) itemCache[it.id] = el;
  return el;
}

// 相剋倍率
export function matchup(atk, def) {
  if (!atk || !def) return { mult: 1, kind: '' };
  if (atk === def) return { mult: 0.5, kind: 'resist', reason: `同樣是${ELEMENTS[atk].name}屬性，效果不好` };
  const b = BEATS.find(([a, d]) => a === atk && d === def);
  return b ? { mult: 1.5, kind: 'weak', reason: b[2] } : { mult: 1, kind: '' };
}
export const weakTo = (el) => BEATS.filter(([, d]) => d === el).map(([a]) => a);
export const strongVs = (el) => BEATS.filter(([a]) => a === el).map(([, d]) => d);
export const elTag = (el) => (el ? `${ELEMENTS[el].icon}${ELEMENTS[el].name}` : '');
