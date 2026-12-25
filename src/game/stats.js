// 冒險紀錄：圖鑑（魔物、物品）、成就
import { elTag, ELEMENTS, BEATS } from './elements.js';
import { reactionsHTML } from './react.js';
import { studyPage, studyProgress, masteredCount } from './research.js';
import { openPanel, esc } from '../ui/panel.js';
import { iconURL } from '../ui/icons.js';
import { ITEMS } from './items.js';
import { FISH, RARITY_NAME, fishWhen } from './fishData.js';
import { SUBJECTS, SUBJECT_NAMES } from '../quiz/quizEngine.js';

export const ACHIEVEMENTS = [
  { id: 'first_log', name: '第一塊木頭', desc: '挖到第一個原木' },
  { id: 'wood_pick', name: '動手做工具', desc: '做出木鎬' },
  { id: 'stone_pick', name: '石器時代', desc: '做出石鎬' },
  { id: 'iron_pick', name: '鐵匠學徒', desc: '做出鐵鎬' },
  { id: 'diamond', name: '鑽石獵人', desc: '挖到鑽礦石' },
  { id: 'puzzle', name: '謎題解答者', desc: '答對謎題礦的題目' },
  { id: 'builder', name: '小小建築師', desc: '放置 100 個方塊' },
  { id: 'day3', name: '生存高手', desc: '撐到第 3 天' },
  { id: 'first_kill', name: '初次狩獵', desc: '打倒一隻小型魔物' },
  { id: 'boss', name: '巨獸獵人', desc: '第一次打倒大型魔物' },
  { id: 'parts', name: '部位破壞大師', desc: '一場戰鬥中破壞苔岩巨獸的背岩和前爪' },
  { id: 'combo3', name: '大絕連擊', desc: '大絕招連續答對 3 次' },
  { id: 'forge', name: '獵人的裝備', desc: '在鍛造台打造一件裝備' },
  { id: 'review', name: '錯題剋星', desc: '把一題錯題從錯題本移除' },
  { id: 'lv5', name: '成長的獵人', desc: '升到 Lv 5' },
  { id: 'skill', name: '學會新招', desc: '在技能樹學會第一個技能' },
  { id: 'math10', name: '數學連對 10 題', desc: '數學連續答對 10 題' },
  { id: 'chinese10', name: '國語連對 10 題', desc: '國語連續答對 10 題' },
  { id: 'science10', name: '自然連對 10 題', desc: '自然連續答對 10 題' },
  { id: 'social10', name: '社會連對 10 題', desc: '社會連續答對 10 題' },
  { id: 'english10', name: '英語連對 10 題', desc: '英語連續答對 10 題' },
  { id: 'ruin', name: '遺跡探險家', desc: '連答 3 題打開遺跡的機關門' },
  { id: 'terrain1', name: '踏上新大地', desc: '第一次走進森林、沙漠、海岸或沼澤' },
  { id: 'terrain4', name: '四方探險家', desc: '森林、沙漠、海岸、沼澤都去過' },
  { id: 'ruin5', name: '遺跡尋寶王', desc: '打開 5 個遺跡寶箱' },
  { id: 'farm1', name: '第一次收成', desc: '收成自己種的作物' },
  { id: 'farm5', name: '小小農夫', desc: '五種作物都收成過' },
  { id: 'fish1', name: '第一次上鉤', desc: '釣到第一條魚' },
  { id: 'fish6', name: '湖邊的常客', desc: '釣到 6 種不同的魚' },
  { id: 'fishall', name: '釣魚大師', desc: '釣到全部種類的魚' },
  { id: 'treasure1', name: '第一次尋寶', desc: '照著藏寶圖挖到寶藏' },
  { id: 'treasure5', name: '尋寶獵人', desc: '挖到 5 個寶藏' },
  { id: 'build1', name: '照圖施工', desc: '照著藍圖蓋好一座建築' },
  { id: 'buildall', name: '建築大師', desc: '六張藍圖都蓋好過' },
  { id: 'fest1', name: '節日同樂', desc: '完成一個節日的全部任務' },
  { id: 'fest3', name: '歡慶全年', desc: '完成三個節日的全部任務' },
  { id: 'wchest1', name: '失而復得', desc: '打開一個錯題寶箱並答對' },
  { id: 'wchest10', name: '越挫越勇', desc: '打開 10 個錯題寶箱並答對' },
  { id: 'friend1', name: '第一個朋友', desc: '和一位村民漸漸熟悉' },
  { id: 'friend5', name: '人緣超級好', desc: '和 5 位村民成為要好朋友' },
  { id: 'friendmax', name: '一輩子的朋友', desc: '和一位村民成為最佳摯友' },
  { id: 'legend', name: '傳說鐵匠', desc: '在鍛造台打出一件傳說品' },
  { id: 'tower5', name: '踏進高塔', desc: '通過試煉之塔第 5 層' },
  { id: 'tower15', name: '高塔勇者', desc: '通過試煉之塔第 15 層' },
  { id: 'tower30', name: '塔頂的傳說', desc: '通過試煉之塔第 30 層' },
  { id: 'raid1', name: '村莊守護者', desc: '守住一次魔物夜襲' },
  { id: 'raid5', name: '青苔村的盾牌', desc: '守住 5 次魔物夜襲' },
  { id: 'raidp', name: '滴水不漏', desc: '夜襲時廣場完全沒被碰到' },
  { id: 'variant1', name: '挑戰強者', desc: '打倒一隻強化個體' },
  { id: 'variant5', name: '強者全制霸', desc: '五種強化個體都打倒過' },
  { id: 'react1', name: '小小科學家', desc: '發現第一種元素互動' },
  { id: 'react9', name: '元素大師', desc: '發現全部的元素互動' },
  { id: 'card1', name: '第一張卡片', desc: '得到第一張魔物卡片' },
  { id: 'cardp', name: '插卡入門', desc: '把卡片插進裝備' },
  { id: 'cardb', name: '巨獸之卡', desc: '得到大型魔物的卡片' },
  { id: 'cards', name: '卡片搭配家', desc: '發動一種卡片組合效果' },
  { id: 'card20', name: '卡片收藏家', desc: '收集 20 種魔物卡片' },
  { id: 'tablet1', name: '神祕碎片', desc: '找到第一片石板碎片' },
  { id: 'tablet', name: '解讀古文', desc: '拼好並解開一塊石板' },
  { id: 'tablets', name: '古史學者', desc: '解開八個地區的石板' },
  { id: 'tabletf', name: '最後的石板', desc: '解開最後一塊石板' },
  { id: 'record1', name: '超越自己', desc: '打破自己的討伐或賽道紀錄' },
  { id: 'race1', name: '站上跑道', desc: '跑完一次競速賽道' },
  { id: 'raceg', name: '風之跑者', desc: '拿到一面賽道金牌' },
  { id: 'race5', name: '環遊跑者', desc: '跑完 5 座村鎮的賽道' },
  { id: 'study1', name: '第一份研究', desc: '把一種魔物的研究度練滿' },
  { id: 'study10', name: '魔物學者', desc: '把 10 種魔物的研究度練滿' },
  { id: 'final', name: '晶核大陸的英雄', desc: '打倒晶核守衛，讓晶核恢復光芒' },
];

const MONSTER_INFO = {
  fluffbun: '頭上長著小角的兔子，很膽小，白天在草原上跳來跳去。',
  mudblob: '晚上才會出現的泥巴團，會一跳一跳地撞過來。',
  shadebat: '住在黑暗的地方，眼睛發紅，會繞著你飛。',
  mossbeast: '背上長滿青苔的岩石巨獸。眼睛變紅時要小心：會衝撞、拍地震波、丟落石！破壞背岩和前爪可以拿到稀有素材。',
};

export class Stats {
  constructor(game) {
    this.game = game;
    this.reset();
  }
  reset() {
    this.d = { ach: {}, seen: {}, kills: {}, items: {}, placed: 0, broken: 0, fightParts: {} };
  }
  load(d) { this.reset(); if (d) Object.assign(this.d, d); }

  unlock(id) {
    if (this.d.ach[id]) return;
    const a = ACHIEVEMENTS.find((x) => x.id === id);
    if (!a) return;
    this.d.ach[id] = Date.now();
    this.game.hud.toast(`🏆 成就達成：${a.name}`, 'big');
    this.game.audio.correct();
  }

  blockBroken(def) {
    this.d.broken++;
    if (def.key === 'log') this.unlock('first_log');
    if (def.key === 'diamond_ore') this.unlock('diamond');
  }
  harvested(key) {
    const h = (this.d.crops ||= {});
    h[key] = (h[key] || 0) + 1;
    this.unlock('farm1');
    if (Object.keys(h).length >= 5) this.unlock('farm5');
  }
  // 釣到魚：記錄數量與最大的一條；回傳是不是第一次、有沒有破紀錄
  fished(f, cm) {
    const all = (this.d.fish ||= {}), r = all[f.id];
    all[f.id] = { n: (r ? r.n : 0) + 1, max: Math.max(r ? r.max : 0, cm) };
    const kinds = Object.keys(all).length;
    this.unlock('fish1');
    if (kinds >= 6) this.unlock('fish6');
    if (kinds >= FISH.length) this.unlock('fishall');
    return { first: !r, record: !!r && cm > r.max };
  }
  placed() { if (++this.d.placed >= 100) this.unlock('builder'); }
  crafted(id) {
    this.game.emit && this.game.emit('craft', { id });
    this.gotItem(id);
    if (id === 'wood_pickaxe') this.unlock('wood_pick');
    if (id === 'stone_pickaxe') this.unlock('stone_pick');
    if (id === 'iron_pickaxe') this.unlock('iron_pick');
    const it = ITEMS[id];
    if (it && (it.type === 'armor' || id === 'moss_sword')) this.unlock('forge');
  }
  gotItem(id) { this.d.items[id] = 1; this.game.emit && this.game.emit('collect', { id }); }
  seen(key) { this.d.seen[key] = (this.d.seen[key] || 0) + 1; }
  killed(mob) {
    this.game.emit && this.game.emit('kill', { key: mob.key, name: mob.name, boss: !!mob.isBoss });
    this.d.kills[mob.key] = (this.d.kills[mob.key] || 0) + 1;
    if (!mob.isBoss) this.unlock('first_kill');
    this.studied(mob.key, mob.name);
  }
  partBroken(key, part) {
    (this.d.fightParts[key] ||= {})[part] = 1;
    const f = this.d.fightParts[key];
    if (f.backRock && f.claws) this.unlock('parts');
  }
  // 研究度升級提示與成就
  studied(key, name) {
    const d = this.game.monsterDefs || { small: {}, large: {} };
    const def = d.small[key] || d.large[key];
    if (!def) return;
    studyProgress(this.game, key, def.name || name);
    const n = masteredCount(this.game);
    if (n >= 1) this.unlock('study1');
    if (n >= 10) this.unlock('study10');
  }
  bossDefeated(key) { this.d.kills[key] = (this.d.kills[key] || 0) + 1; this.d.fightParts[key] = {}; this.unlock('boss'); this.studied(key); }
  leveled(lv) { if (lv >= 5) this.unlock('lv5'); }
  learned() { this.unlock('skill'); }
  ultCast(combo) { if (combo >= 3) this.unlock('combo3'); }
  quiz(q, correct, entry, info) {
    this.game.emit && this.game.emit('answer', { correct, subject: q.subject, entry });
    if (correct && entry === 'ore') this.unlock('puzzle');
    const st = this.game.quiz.record.streak[q.subject] || 0;
    if (st >= 10) this.unlock(q.subject + '10');
  }
  day(n) { if (n >= 3) this.unlock('day3'); }
}

// 屬性相剋圖：九種屬性排成一圈，箭頭指向被剋的一方；點一個屬性只看它的關係
function elementChart(sel) {
  const ids = Object.keys(ELEMENTS), R = 118, C = 150;
  const at = (id) => { const a = ids.indexOf(id) / ids.length * Math.PI * 2 - Math.PI / 2; return [C + Math.cos(a) * R, C + Math.sin(a) * R]; };
  const both = (a, d) => BEATS.some(([x, y]) => x === d && y === a);
  const lines = BEATS.map(([a, d]) => {
    const [x0, y0] = at(a), [x1, y1] = at(d), L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, o = both(a, d) ? 5 : 0;
    const kind = !sel ? 'n' : a === sel ? 'g' : d === sel ? 'r' : 'x';
    return `<line class="el-${kind}" x1="${x0 + ux * 25 - uy * o}" y1="${y0 + uy * 25 + ux * o}" x2="${x1 - ux * 31 - uy * o}" y2="${y1 - uy * 31 + ux * o}" marker-end="url(#elm-${kind})"/>`;
  }).join('');
  const color = { n: '#9fb0cc', g: '#5fe07a', r: '#ff7a6a', x: '#3c4454' };
  const defs = Object.entries(color).map(([k, c]) => `<marker id="elm-${k}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`).join('');
  const nodes = ids.map((id) => { const [x, y] = at(id), e = ELEMENTS[id]; return `<g data-el="${id}" class="el-node"><circle cx="${x}" cy="${y}" r="24" fill="#1b2330" stroke="#${e.color.toString(16).padStart(6, '0')}" stroke-width="${sel === id ? 5 : 2.5}"/><text x="${x}" y="${y - 1}" font-size="17">${e.icon}</text><text x="${x}" y="${y + 16}" font-size="13" font-weight="bold">${e.name}</text></g>`; }).join('');
  const row = (el, why) => `<div>${elTag(el)}<span class="muted">：${esc(why)}</span></div>`;
  const side = sel ? `<h3>${elTag(sel)}屬性</h3>
      <p style="color:#5fe07a"><b>剋（傷害 ×1.5）</b></p>${BEATS.filter(([a]) => a === sel).map(([, d, w]) => row(d, w)).join('') || '沒有'}
      <p style="color:#ff7a6a"><b>怕</b></p>${BEATS.filter(([, d]) => d === sel).map(([a, , w]) => row(a, w)).join('') || '沒有'}`
    : `<h3>怎麼看</h3><p>箭頭指向<b>被剋</b>的屬性。點一個屬性，看它剋誰、怕誰。</p>
      <p>⚔ 武器剋魔物：傷害 ×1.5<br>⚔ 武器和魔物同屬性：傷害剩一半<br>🛡 防具和大型魔物的招式同屬性：每件少受 7.5% 傷害</p>`;
  return `<div class="el-wrap"><svg viewBox="0 0 300 300"><defs>${defs}</defs>${lines}${nodes}</svg><div class="el-side">${side}</div></div>`;
}

export function openDex(game, first) {
  let tab = first || 'monster', el = null;
  const p = openPanel(`<h2>📖 冒險圖鑑</h2><div class="tabs" id="dxTabs"></div><div id="dxBody" style="max-width:720px;min-width:min(620px,85vw)"></div>
    <div class="row" style="justify-content:flex-end"><button class="btn green" id="dxClose">關閉</button></div>`);
  const S = game.stats.d;
  const render = () => {
    const tabs = { monster: '魔物', element: '屬性', item: '物品', fish: '魚類', friend: '村民', study: '學習成績', card: '卡片', tablet: '石板', record: '紀錄', ach: '成就' };
    p.querySelector('#dxTabs').innerHTML = Object.entries(tabs).map(([k, v]) => `<button class="btn small ${tab === k ? 'on' : 'gray'}" data-t="${k}">${v}</button>`).join('');
    p.querySelectorAll('[data-t]').forEach((b) => b.onclick = () => { tab = b.dataset.t; render(); });
    const body = p.querySelector('#dxBody');
    if (tab === 'monster') {
      studyPage(game, body, MONSTER_INFO);
    } else if (tab === 'element') {
      body.innerHTML = elementChart(el) + reactionsHTML(game);
      body.querySelectorAll('[data-el]').forEach((n) => { n.onclick = () => { el = el === n.dataset.el ? null : n.dataset.el; render(); }; });
    } else if (tab === 'item') {
      const ids = Object.keys(ITEMS);
      const got = ids.filter((id) => S.items[id]).length;
      body.innerHTML = `<p>已蒐集 ${got} / ${ids.length} 種物品</p><div class="recipe-list" style="max-width:none">${ids.map((id) => S.items[id]
        ? `<div class="slot" title="${esc(ITEMS[id].name)}"><img src="${iconURL(id)}"></div>`
        : '<div class="slot" style="opacity:.3;display:flex;align-items:center;justify-content:center">？</div>').join('')}</div><div class="tip" id="dxTip">把滑鼠移到圖示上可以看名稱。</div>`;
    } else if (tab === 'fish') {
      const got = S.fish || {};
      body.innerHTML = `<p>已釣到 ${Object.keys(got).length} / ${FISH.length} 種魚。拿釣魚竿對著水面按「使用」就能釣魚。</p>` + FISH.map((f) => {
        const r = got[f.id];
        return `<div class="book-item" style="display:flex;gap:10px;align-items:center"><div class="slot" style="flex:none;${r ? '' : 'filter:brightness(0) opacity(.5)'}"><img src="${iconURL(f.id)}"></div>
          <div><b style="font-size:19px">${r ? esc(f.name) : '？？？'}</b> <span class="muted">${RARITY_NAME[f.rarity]}．${esc(fishWhen(f))}</span>
          <div class="e">${r ? `釣到 ${r.n} 條，最大 ${r.max} 公分。${esc(f.fact)}` : '還沒有釣到過。'}</div></div></div>`;
      }).join('');
    } else if (tab === 'friend') {
      body.innerHTML = game.friends.dexHTML();
    } else if (tab === 'card') {
      game.cards.dex(body);
    } else if (tab === 'tablet') {
      game.tablets.dex(body, () => p.close());
    } else if (tab === 'record') {
      body.innerHTML = game.records.html();
    } else if (tab === 'study') {
      const st = game.quiz.stats();
      const rec = game.quiz.record;
      body.innerHTML = `<table style="width:100%;font-size:18px;border-spacing:0 8px"><tr><th align="left">科目</th><th>答題數</th><th>答對率</th><th>最高連對</th></tr>
        ${SUBJECTS.map((s) => { const x = st[s]; const pc = x.n ? Math.round(x.c / x.n * 100) : 0; return `<tr><td><span class="subject-tag s-${s}">${SUBJECT_NAMES[s]}</span></td><td align="center">${x.n}</td><td align="center">${x.n ? pc + '%' : '—'}</td><td align="center">${(rec.best || {})[s] || 0}</td></tr>`; }).join('')}</table>
        <p>錯題本裡還有 <b>${Object.keys(rec.wrong).length}</b> 題等你複習。</p>`;
    } else {
      body.innerHTML = ACHIEVEMENTS.map((a) => `<div class="book-item" style="opacity:${S.ach[a.id] ? 1 : 0.5}">${S.ach[a.id] ? '🏆' : '🔒'} <b>${esc(a.name)}</b><div class="e">${esc(a.desc)}</div></div>`).join('');
    }
  };
  render();
  p.querySelector('#dxClose').onclick = () => p.close();
}
