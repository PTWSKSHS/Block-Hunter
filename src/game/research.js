// 魔物研究度：同一種魔物打倒越多次，圖鑑記得越清楚；研究滿了還有加成
import { VARIANTS } from './variants.js';
import { esc } from '../ui/panel.js';
import { ITEMS } from './items.js';
import { iconURL } from '../ui/icons.js';
import { keyElement, weakTo, elTag } from './elements.js';
import { BIOME_NAMES, BIOME_KEYS } from '../engine/worldgen.js';

// 打倒幾次升到第 1～4 級（大型魔物比較難打，次數少一些）
const NEED = { small: [1, 3, 8, 15], large: [1, 2, 4, 6] };
const UNLOCK = ['屬性與弱點', '習性與生命', '掉落物與機率', '研究完成（加成）'];
export const STUDY_MAX = 4;

const needOf = (game, key) => (game.monsterDefs && game.monsterDefs.large[key] ? NEED.large : NEED.small);
export function studyLevel(game, key) {
  const n = game.stats.d.kills[key] || 0;
  return needOf(game, key).filter((x) => n >= x).length;
}
export const mastered = (game, key) => !!(game.stats && key) && studyLevel(game, key) >= STUDY_MAX;
// 研究完成：武器傷害 +10%
export const studyMul = (game, mob) => (mastered(game, mob.key) ? 1.1 : 1);

export function masteredCount(game) {
  const d = game.monsterDefs || { small: {}, large: {} };
  return Object.keys(game.stats.d.kills).filter((k) => (d.small[k] || d.large[k]) && mastered(game, k)).length;
}

// 打倒之後（次數已經加上去）檢查有沒有升級
export function studyProgress(game, key, name) {
  const i = needOf(game, key).indexOf(game.stats.d.kills[key]);
  if (i < 0) return;
  if (i + 1 === STUDY_MAX) game.hud.toast(`📖 「${name}」研究完成！對牠的武器傷害 +10%，素材也更容易多拿`, 'big');
  else game.hud.toast(`📖 ${name}研究度 ${'★'.repeat(i + 1)}：圖鑑解鎖了「${UNLOCK[i]}」`, 'good');
}

const pct = (x) => (x >= 1 ? '一定會掉' : `${Math.round(x * 100)}%`);
const chip = (id, text) => (ITEMS[id] ? `<span class="st-chip"><img src="${iconURL(id)}">${esc(ITEMS[id].name)} <b>${text}</b></span>` : '');
const TIME = { day: '白天', night: '夜晚', dark: '黑暗的地方或夜晚', any: '白天晚上都會' };
const TEMPER = { hostile: '看到獵人就會攻擊', retaliate: '平常很溫和，被打才會反擊', flee: '膽子小，被打會逃跑', pack: '打一隻，附近的同伴會一起來' };

function habits(d, large) {
  const where = large ? [{ sea: '大海', lake: '巨大湖泊' }[d.water] || BIOME_NAMES[d.biome] || ''] : [...(d.biomes || []).map((b) => BIOME_NAMES[b]), ...(d.cave ? [BIOME_NAMES[3]] : [])];
  const out = [`出沒：${where.filter(Boolean).join('、') || BIOME_NAMES[BIOME_KEYS.indexOf('cave')]}`];
  if (large) {
    out.push(`每 ${d.respawnDays || 2} 天會重新出現`);
    const rage = (d.attacks || []).filter((a) => a.enragedOnly && a.name).map((a) => a.name), norm = (d.attacks || []).filter((a) => !a.enragedOnly && a.name).map((a) => a.name);
    out.push(`生命 ${d.hp}`);
    if (norm.length) out.push(`招式：${norm.join('、')}`);
    if (rage.length) out.push(`<span style="color:#ff9a8a">生氣後才用：${rage.map(esc).join('、')}</span>`);
  } else {
    out.push(`${TIME[d.time] || TIME.any}出現`, `生命 ${d.hp}`);
    if (d.damage) out.push(`攻擊力 ${d.damage}`);
    out.push(d.temper ? TEMPER[d.temper] : d.hostile ? TEMPER.hostile : TEMPER.flee);
    if (d.flying) out.push('會飛');
    if (d.group && d.group[1] > 1) out.push(`常常 ${d.group[0]}～${d.group[1]} 隻一起`);
  }
  return out;
}
function dropsHTML(d, large) {
  if (!large) return (d.drops || []).map(([id, a, b, c]) => chip(id, `${pct(c)}${b > 1 ? `（${a === b ? a : `${a}～${b}`} 個）` : ''}`)).join('') || '不會掉東西';
  const list = (d.carve || []).map((c) => (Array.isArray(c) ? c : [c.id, c.chance || 1])), sum = list.reduce((s, c) => s + c[1], 0) || 1;
  return `<div>剝取（每次）：${list.map(([id, w]) => chip(id, pct(w / sum))).join('')}</div>`
    + (Object.keys(d.parts || {}).length ? `<div>破壞部位：${Object.values(d.parts).map((p) => (ITEMS[p.drop] ? chip(p.drop, `破壞${esc(p.name)}`) : '')).join('')}</div>` : '');
}

// 圖鑑裡的一張卡
export function studyCard(game, key, d, info) {
  const S = game.stats.d, large = !!game.monsterDefs.large[key], n = S.kills[key] || 0, seen = S.seen[key] || n;
  if (!seen) return `<div class="book-item" style="opacity:.6"><b style="font-size:19px">？？？</b> <span class="muted">${large ? '大型魔物' : '小型魔物'}</span><div class="e">還沒有遇到過。</div></div>`;
  const lv = studyLevel(game, key), need = needOf(game, key), el = keyElement(key, d);
  const locked = (i) => `<div class="st-lock">🔒 ${UNLOCK[i]}（再打倒 ${need[i] - n} 次）</div>`;
  const rows = [];
  if (lv >= 1) rows.push(el ? `<div>屬性 ${elTag(el)}．<span style="color:#ffd84a">弱點 ${weakTo(el).map(elTag).join('、') || '沒有'}</span></div>` : '<div>沒有屬性，也沒有特別的弱點</div>');
  if (lv >= 2) rows.push(`<div>${habits(d, large).join('．')}</div>`);
  if (lv >= 3) rows.push(`<div class="st-drops">${dropsHTML(d, large)}</div>`);
  if (lv >= STUDY_MAX) rows.push(`<div style="color:#8fe08a">✔ 研究完成：武器傷害 +10%，${large ? '多剝取 1 次' : '更容易多掉 1 個素材'}</div>`);
  else rows.push(locked(lv));
  return `<div class="book-item"><b style="font-size:19px">${esc(d.name)}</b> <span class="st-stars">${'★'.repeat(lv)}<i>${'★'.repeat(STUDY_MAX - lv)}</i></span>
    <span class="muted">${large ? '大型魔物' : '小型魔物'}．打倒 ${n} 次</span><div class="e">${esc(info || d.desc || '')}</div><div class="st-rows">${rows.join('')}</div></div>`;
}

const F = { kind: 'all', biome: 'all', show: 'seen' };
export function studyPage(game, body, info) {
  const defs = game.monsterDefs, all = [...Object.entries(defs.large), ...Object.entries(defs.small)], S = game.stats.d;
  const sel = (k, list) => `<select data-f="${k}">${list.map(([v, t]) => `<option value="${v}"${F[k] === v ? ' selected' : ''}>${t}</option>`).join('')}</select>`;
  const list = all.filter(([k, d]) => {
    const large = !!defs.large[k], seen = S.seen[k] || S.kills[k], lv = studyLevel(game, k);
    if (F.kind !== 'all' && (F.kind === 'large') !== large) return false;
    if (F.biome !== 'all') { const b = Number(F.biome); if (large ? d.biome !== b : !((d.biomes || []).includes(b) || (b === 3 && d.cave))) return false; }
    return F.show === 'all' || (F.show === 'seen' ? seen : F.show === 'todo' ? seen && lv < STUDY_MAX : F.show === 'done' ? lv >= STUDY_MAX : !seen);
  });
  const met = all.filter(([k]) => S.seen[k] || S.kills[k]).length;
  const vs = S.variants || {};
  body.innerHTML = `<p>💠 強化個體：${Object.entries(VARIANTS).map(([k, v]) => `${v.name} ${vs[k] || 0}`).join('　')}<br><span class="muted">打倒過的大型魔物再次出現時，有機會變成強化個體：更壯、更快、會多兩招，屬性也會改變。</span></p><p>遇過 ${met} / ${all.length} 種，研究完成 ${masteredCount(game)} 種。打倒越多次，知道得越多。</p>
    <div class="st-filter">${sel('show', [['seen', '遇過的'], ['todo', '研究中'], ['done', '研究完成'], ['new', '還沒遇過'], ['all', '全部']])}
    ${sel('kind', [['all', '大型＋小型'], ['large', '大型魔物'], ['small', '小型魔物']])}
    ${sel('biome', [['all', '全部區域'], ...BIOME_NAMES.map((n, i) => [String(i), n])])}</div>`
    + (list.map(([k, d]) => studyCard(game, k, d, info[k])).join('') || '<p class="muted">沒有符合的魔物。</p>');
  body.querySelectorAll('[data-f]').forEach((s) => { s.onchange = () => { F[s.dataset.f] = s.value; studyPage(game, body, info); }; });
}
