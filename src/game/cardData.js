// 魔物卡片的資料與規則：每種魔物一張卡，插進裝備的卡槽才有效果
// 設計原則：掉落率很低、但每張卡的效果很有感；魔物越強，卡片越稀有也越強；每種部位負責不同的事；同一種效果相加、不同種類相乘
// data/cards.json（Antigravity 維護）可以改每張卡的稱號、說明、部位和效果，也可以加組合效果；沒寫到的卡用這裡的規則產生
import { ELEMENTS, keyElement, strongVs, elTag } from './elements.js';

// 掉落率（家長 2026-12-25 定案）：越強的魔物越難掉，但卡片越強。小型 1%、中型 0.5%、大型 0.3%，沒有保底
export const DROP = { small: 0.01, medium: 0.005, large: 0.003 };
export const POLISH = 1.25;                      // 插卡時答對題目：效果多四分之一
export const UNPLUG = { small: 30, medium: 60, large: 150 };   // 拆卡的金幣
export const SIZE_NAME = { small: '小型', medium: '中型', large: '大型' };

// 卡槽：武器 2 格，其他裝備 1 格
export const PLACES = { weapon: '武器', head: '頭盔', body: '胸甲', legs: '褲甲', feet: '腿甲', offhand: '盾牌', acc: '飾品' };
export function placeOf(it) {
  if (!it) return null;
  if (it.weapon) return 'weapon';
  if (it.type === 'armor' && PLACES[it.slot]) return it.slot;
  if (it.type === 'shield') return 'offhand';
  if (it.type === 'accessory') return 'acc';
  return null;
}
export const slotCount = (it) => { const p = placeOf(it); return !p ? 0 : p === 'weapon' ? 2 : 1; };

const pc = (v) => `${v > 0 ? '+' : '−'}${Math.round(Math.abs(v) * 100)}%`, less = (v) => (v >= 0 ? `少受 ${Math.round(v * 100)}%` : `多受 ${Math.round(-v * 100)}%`);
// 效果：[小型、中型、大型魔物卡的數值]、最多能寫到多少、說明
export const EFFECTS = {
  vs: { v: [0.2, 0.25, 0.35], max: 0.4, el: true, text: (v, e) => `打${elTag(e)}屬性的魔物，傷害 ${pc(v)}` },
  vsize: { v: [0.15, 0.2, 0.25], max: 0.3, size: true, text: (v, s) => `打${SIZE_NAME[s]}魔物，傷害 ${pc(v)}` },
  el: { v: [0.08, 0.1, 0.15], max: 0.18, el: true, text: (v, e) => `每次攻擊多附帶 ${Math.round(v * 100)}% 的${elTag(e)}屬性傷害` },
  status: { v: [0.08, 0.1, 0.15], max: 0.18, el: true, only: ['fire', 'ice', 'thunder'], text: (v, e) => `攻擊有 ${Math.round(v * 100)}% 機率讓魔物${{ fire: '燃燒', ice: '凍住一下', thunder: '麻痺暈眩' }[e]}` },
  attack: { v: [0.04, 0.05, 0.08], max: 0.1, text: (v) => `攻擊力 ${pc(v)}` },
  crit: { v: [0.05, 0.07, 0.1], max: 0.12, text: (v) => `爆擊機率 ${pc(v)}` },
  xp: { v: [0.08, 0.1, 0.2], max: 0.25, text: (v) => `答對題目的經驗值 ${pc(v)}` },
  ult: { v: [0.1, 0.12, 0.25], max: 0.3, text: (v) => `大絕量表累積 ${pc(v)}` },
  heal: { v: [1, 2, 3], max: 4, int: true, text: (v) => `答對題目回復 ${v} 點生命` },
  hp: { v: [2, 3, 8], max: 10, int: true, text: (v) => `生命上限 ${v > 0 ? '+' : '−'}${Math.abs(v)}` },
  def: { v: [0.03, 0.04, 0.08], max: 0.09, text: (v) => `防禦 ${pc(v)}` },
  regen: { v: [1, 1, 2], max: 3, int: true, text: (v) => `每 10 秒回復 ${v} 點生命` },
  res: { v: [0.2, 0.25, 0.35], max: 0.4, el: true, text: (v, e) => `被${elTag(e)}屬性的魔物打到，傷害${less(v)}` },
  rsize: { v: [0.15, 0.18, 0.25], max: 0.3, size: true, text: (v, s) => `被${SIZE_NAME[s]}魔物打到，傷害${less(v)}` },
  speed: { v: [0.04, 0.05, 0.08], max: 0.1, text: (v) => `移動速度 ${pc(v)}` },
  stamina: { v: [0.12, 0.15, 0.25], max: 0.3, text: (v) => `體力上限 ${pc(v)}` },
  breath: { v: [0.12, 0.15, 0.25], max: 0.3, text: (v) => `體力恢復速度 ${pc(v)}` },
  dig: { v: [0.12, 0.15, 0.25], max: 0.3, text: (v) => `挖掘速度 ${pc(v)}` },
  drop: { v: [0.06, 0.08, 0.12], max: 0.15, text: (v) => `小型魔物多掉一份素材的機率 ${pc(v)}` },
  cold: { v: [1, 1, 1], max: 1, int: true, text: () => '抗寒：在雪原冰峰體力恢復更快' },
  heat: { v: [1, 1, 1], max: 1, int: true, text: () => '抗熱：岩漿造成的傷害減少' },
};
// 效果代號：'crit' 或 'vs:fire'、'vsize:large'
export function parseFx(code) {
  const [k, a] = String(code).split(':'), E = EFFECTS[k];
  if (!E || (E.el && (!ELEMENTS[a] || (E.only && !E.only.includes(a)))) || (E.size && !SIZE_NAME[a])) return null;
  return { k, a, E };
}
export const fxText = (code, v) => { const p = parseFx(code); return p ? p.E.text(p.E.int ? Math.round(v) : v, p.a) : ''; };

// 各部位可以有的效果（自動產生時從這裡挑；cards.json 也只能用對應部位的效果）
const POOL = {
  weapon: ['vs', 'vs', 'vsize', 'status', 'crit', 'attack'], head: ['xp', 'ult', 'heal'], body: ['hp', 'def', 'regen'], legs: ['res'],
  feet: ['speed', 'stamina', 'breath'], offhand: ['rsize'], acc: ['crit', 'dig', 'drop', 'attack'],
};
// 大型魔物的卡：依牠的特色專門設計，有的很強但有缺點
const BOSS = {
  mossbeast: ['body', { hp: 8, def: 0.06 }], frostfang: ['body', { cold: 1, 'res:ice': 0.5 }], moltendragon: ['weapon', { 'el:fire': 0.25 }],
  thunderbeast: ['weapon', { 'status:thunder': 0.18, crit: 0.08 }], galerex: ['feet', { speed: 0.12, breath: 0.15 }], oakwarden: ['body', { regen: 3, hp: 4 }], jadewyvern: ['acc', { crit: 0.15 }],
  frostbear: ['offhand', { 'rsize:large': 0.35 }], glacierdragon: ['weapon', { 'el:ice': 0.2, 'status:ice': 0.12 }], magmaturtle: ['body', { def: 0.14, heat: 1, speed: -0.05 }],
  obsidiangolem: ['offhand', { 'rsize:large': 0.45, 'rsize:small': -0.2 }], shadowwyvern: ['weapon', { crit: 0.2 }], tidalserpent: ['weapon', { 'el:water': 0.25 }],
  crystalguardian: ['head', { ult: 0.4, heal: 3 }], abyssalseadragon: ['weapon', { 'vsize:large': 0.4 }], armoredleviathan: ['body', { hp: 14 }], krakentitan: ['acc', { ult: 0.2, crit: 0.08 }],
  lakeplesiosaur: ['head', { heal: 5 }], titanhermit: ['offhand', { 'rsize:small': 0.4, 'rsize:medium': 0.2 }], foreststagking: ['legs', { 'res:wood': 0.4, hp: 6 }], sandemperorscorp: ['weapon', { 'vsize:small': 0.4, 'vsize:medium': 0.2 }],
  sandstonesphinx: ['head', { xp: 0.4 }], bogdreadcroc: ['legs', { 'res:dark': 0.5, def: 0.03 }],
};
// 組合效果：這幾張不同的卡同時插在手上的武器和身上的裝備就發動
export const SETS = [
  { id: 'ice', name: '冰雪之王', cards: ['frostfang', 'frostbear', 'glacierdragon'], fx: { attack: 0.05, 'res:ice': 0.2 } },
  { id: 'fire', name: '火山之心', cards: ['moltendragon', 'magmaturtle', 'obsidiangolem'], fx: { attack: 0.05, 'res:fire': 0.2 } },
  { id: 'sea', name: '海洋霸主', cards: ['tidalserpent', 'armoredleviathan', 'titanhermit'], fx: { attack: 0.05, 'res:water': 0.2 } },
  { id: 'desert', name: '沙漠祕寶', cards: ['sandemperorscorp', 'sandstonesphinx'], fx: { attack: 0.03, drop: 0.08 } },
  { id: 'wood', name: '森林守護', cards: ['oakwarden', 'foreststagking', 'jadewyvern'], fx: { speed: 0.03, hp: 4 } },
];
const PREFIX = {
  vs: (a) => ({ fire: '滅火', water: '分水', wood: '伐木', earth: '碎岩', wind: '定風', thunder: '避雷', ice: '融冰', light: '遮光', dark: '破暗' }[a]), vsize: (a) => ({ small: '橫掃', medium: '壓制', large: '屠巨' }[a]),
  el: (a) => ({ fire: '烈焰', water: '潮汐', wood: '森林', earth: '大地', wind: '疾風', thunder: '雷鳴', ice: '冰霜', light: '光輝', dark: '暗影' }[a]), status: (a) => ({ fire: '燃燒', ice: '凍結', thunder: '麻痺' }[a]),
  attack: '強力', crit: '精準', xp: '博學', ult: '鬥志', heal: '治癒', hp: '強壯', def: '堅固', regen: '再生', res: (a) => `抗${ELEMENTS[a].name}`, rsize: (a) => ({ small: '擋擊', medium: '穩固', large: '不動' }[a]),
  speed: '輕快', stamina: '耐力', breath: '長息', dig: '挖礦', drop: '幸運', cold: '抗寒', heat: '抗熱',
};
const hash = (s, n) => { let h = 7 + n * 131; for (const c of s) h = (h * 33 + c.charCodeAt(0)) >>> 0; return (h ^ (h >>> 13)) >>> 0; };

function autoCard(key, def, size) {
  if (BOSS[key]) return { place: BOSS[key][0], fx: BOSS[key][1] };
  const el = keyElement(key, def), t = def.temper || (def.hostile ? 'hostile' : 'flee'), i = { small: 0, medium: 1, large: 2 }[size];
  // 依個性決定大概的部位：兇猛的偏武器、溫和的偏防護、膽小的跑得快、群居的互相保護
  const places = { hostile: ['weapon', 'weapon', 'weapon', 'offhand', 'body', 'acc'], retaliate: ['body', 'legs', 'offhand', 'weapon', 'head', 'acc'], flee: ['feet', 'feet', 'head', 'acc', 'legs', 'head'], pack: ['weapon', 'offhand', 'body', 'acc', 'legs', 'feet'] }[t] || ['weapon'];
  let place = def.flying && hash(key, 5) % 2 ? 'feet' : places[hash(key, 1) % places.length];
  if (place === 'legs' && !el) place = 'body';
  let k = POOL[place][hash(key, 2) % POOL[place].length];
  if (k === 'vs' && !el) k = 'vsize';
  if (k === 'status' && !EFFECTS.status.only.includes(el)) k = 'crit';
  const sizes = ['small', 'medium', 'large'], sz = sizes[hash(key, 3) % 3];
  const code = k === 'vs' ? `vs:${strongVs(el)[hash(key, 4) % strongVs(el).length]}` : k === 'res' || k === 'status' ? `${k}:${el}` : EFFECTS[k].size ? `${k}:${sz}` : k;
  return { place, fx: { [code]: EFFECTS[k].v[i] } };
}

// 建立全部卡片；ext：data/cards.json 的內容（可以沒有）
export function buildCards(defs, ext) {
  const out = {}, X = (ext && ext.cards) || {};
  const add = (key, def, size) => {
    const a = autoCard(key, def, size), x = X[key] || {};
    let { place, fx } = a;
    if (PLACES[x.place] && x.fx) {
      const ok = {};
      for (const [c, v] of Object.entries(x.fx)) { const p = parseFx(c); if (p && Number.isFinite(v)) ok[c] = Math.max(-p.E.max, Math.min(p.E.max, v)); else console.warn('卡片效果看不懂', key, c); }
      if (Object.keys(ok).length) { place = x.place; fx = ok; }
    }
    const f = parseFx(Object.keys(fx)[0]), pre = PREFIX[f.k];
    out[key] = { key, name: def.name, size, el: keyElement(key, def), place, fx, prefix: x.prefix || (typeof pre === 'function' ? pre(f.a) : pre), desc: x.desc || '', region: size === 'large' ? def.biome || 0 : (def.biomes || [])[0] ?? 3 };
  };
  for (const [k, d] of Object.entries(defs.large)) add(k, d, 'large');
  for (const [k, d] of Object.entries(defs.small)) add(k, d, d.size === 'medium' ? 'medium' : 'small');
  const sets = [...SETS];
  for (const s of (ext && ext.sets) || []) if (s && s.id && s.name && Array.isArray(s.cards) && s.cards.length > 1 && s.cards.every((c) => out[c]) && Object.keys(s.fx || {}).every(parseFx) && !sets.some((y) => y.id === s.id)) sets.push(s); else console.warn('卡片組合看不懂', s && s.id);
  return { cards: out, sets };
}
