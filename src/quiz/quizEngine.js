// 出題引擎：讀題庫與設定、抽題（錯題優先、間隔重複）、判斷對錯、記錄
import { GENERATORS, UNIT_GENERATORS } from './generators.js';

export const SUBJECTS = ['chinese', 'math', 'science', 'social', 'english'];
export const SUBJECT_NAMES = { chinese: '國語', math: '數學', science: '自然', social: '社會', english: '英語' };
const RECORD_KEY = 'bh_quiz_record';
const ADMIN_SETTINGS_KEY = 'bh_admin_settings';
export const FREQ_COOLDOWN = { low: 150, mid: 60, high: 20 }; // 非大絕題目的最短間隔（秒）

export const unitKey = (q) => `${q.subject}|${q.version}|${q.volume}|${q.unit}`;

export const DEFAULT_SETTINGS = {
  version: 1, units: null, frequency: 'mid',
  weights: { chinese: 1, math: 1, science: 1, social: 1, english: 1 },
  difficulty: [1, 3],
};

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export async function loadAllQuestions(base = '') {
  const all = [];
  for (const s of SUBJECTS) {
    try {
      const r = await fetch(`${base}data/questions/${s}.json?t=${Date.now()}`);
      if (!r.ok) continue;
      const j = await r.json();
      for (const q of j.questions || []) all.push(q);
    } catch (e) { console.warn('題庫載入失敗', s, e); }
  }
  return all;
}

// 讀取設定：settings.json → localStorage → 預設（全部題目）
export async function loadQuizSettings(base = '') {
  try {
    const r = await fetch(`${base}settings.json?t=${Date.now()}`, { cache: 'no-store' });
    if (r.ok) { const j = await r.json(); return { ...DEFAULT_SETTINGS, ...j, _source: 'settings.json' }; }
  } catch (e) { /* 讀不到就用下一個 */ }
  try {
    const s = localStorage.getItem(ADMIN_SETTINGS_KEY);
    if (s) return { ...DEFAULT_SETTINGS, ...JSON.parse(s), _source: 'localStorage' };
  } catch (e) { /* 忽略 */ }
  return { ...DEFAULT_SETTINGS, _source: 'default' };
}

export function loadRecord() {
  try {
    const r = JSON.parse(localStorage.getItem(RECORD_KEY));
    if (r) return { history: [], wrong: {}, answered: 0, streak: {}, best: {}, ...r };
  } catch (e) { /* 忽略 */ }
  return { history: [], wrong: {}, answered: 0, streak: {}, best: {} };
}
// 雲端同步用：答題紀錄存檔後通知
export const recordHooks = { saved: null };
export function saveRecord(r, { silent = false } = {}) {
  if (window.__game && window.__game.testMode) return;   // 自動測試不寫入答題紀錄
  try {
    if (r.history.length > 3000) r.history = r.history.slice(-3000);
    if (!silent) r.updatedAt = Date.now();
    localStorage.setItem(RECORD_KEY, JSON.stringify(r));
    if (!silent && recordHooks.saved) recordHooks.saved(r);
  } catch (e) { console.warn('答題紀錄儲存失敗', e); }
}

export class QuizEngine {
  constructor() {
    this.questions = [];
    this.byId = {};
    this.settings = { ...DEFAULT_SETTINGS };
    this.record = loadRecord();
    this.recent = [];
    this.lastAsk = -1e9;
    this.onRecord = null;
  }

  async load() {
    this.questions = await loadAllQuestions();
    for (const q of this.questions) this.byId[q.id] = q;
    this.settings = await loadQuizSettings();
    console.info(`題庫 ${this.questions.length} 題，設定來源：${this.settings._source}`);
  }

  unitEnabled(key) {
    const u = this.settings.units;
    return !u || u.length === 0 || u.includes(key);
  }

  enabledPool() {
    const [dmin, dmax] = this.settings.difficulty || [1, 3];
    return this.questions.filter((q) => this.unitEnabled(unitKey(q)) && (q.difficulty || 1) >= dmin && (q.difficulty || 1) <= dmax);
  }

  // 非大絕的入口要看出題頻率
  canAsk(now) {
    return now - this.lastAsk >= (FREQ_COOLDOWN[this.settings.frequency] || 60) * 1000;
  }
  cooldownLeft(now) {
    return Math.max(0, (FREQ_COOLDOWN[this.settings.frequency] || 60) * 1000 - (now - this.lastAsk));
  }

  // 到期、而且在出題範圍內的錯題（最早到期的在前面）
  dueWrong(subject) {
    const rec = this.record;
    return Object.entries(rec.wrong).map(([id, w]) => ({ id, w, q: this.byId[id] || w.q }))
      .filter((x) => x.q && x.w.due <= rec.answered && this.unitEnabled(unitKey(x.q)) && (!subject || x.q.subject === subject))
      .sort((a, b) => a.w.due - b.w.due);
  }

  pick(opts = {}) {
    // 錯題寶箱：指定要複習的那一題
    if (opts.wrongId) { const w = this.record.wrong[opts.wrongId], q = this.byId[opts.wrongId] || (w && w.q); return q ? this.prepare(q, true) : null; }
    const pool = this.enabledPool();
    // 1) 錯題優先（到期的）；最近 3 題剛出過的、已經放進錯題寶箱的先跳過
    const lately = this.recent.slice(-3);
    const due = this.dueWrong(opts.subject).find((x) => !lately.includes(x.id) && !(this.held && this.held.has(x.id)));
    if (due) return this.prepare(due.q, true);
    if (!pool.length) return null;
    // 2) 依科目比重抽
    const weights = this.settings.weights || {};
    const subjects = SUBJECTS.filter((s) => (weights[s] ?? 1) > 0 && pool.some((q) => q.subject === s) && (!opts.subject || s === opts.subject));
    if (!subjects.length) return null;
    const total = subjects.reduce((a, s) => a + (weights[s] ?? 1), 0);
    let r = Math.random() * total, subj = subjects[0];
    for (const s of subjects) { r -= weights[s] ?? 1; if (r <= 0) { subj = s; break; } }
    const sp = pool.filter((q) => q.subject === subj);
    // 數學單元有動態題目時，三分之一機率出動態題
    const units = [...new Set(sp.map(unitKey))];
    const unit = units[Math.floor(Math.random() * units.length)];
    const gens = UNIT_GENERATORS[unit];
    if (gens && Math.random() < 0.35) {
      const g = gens[Math.floor(Math.random() * gens.length)];
      const base = sp.find((q) => unitKey(q) === unit);
      const q = { ...GENERATORS[g](), subject: base.subject, version: base.version, volume: base.volume, unit: base.unit, generator: g };
      q.id = `gen-${g}-${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
      return this.prepare(q, false);
    }
    let cand = sp.filter((q) => unitKey(q) === unit && !this.recent.includes(q.id));
    if (!cand.length) cand = sp.filter((q) => !this.recent.includes(q.id));
    if (!cand.length) cand = sp;
    return this.prepare(cand[Math.floor(Math.random() * cand.length)], false);
  }

  // 複製題目並打亂選項
  prepare(q, isReview) {
    const p = JSON.parse(JSON.stringify(q));
    p.isReview = isReview;
    if (p.type === 'choice') {
      const order = shuffle(p.options.map((_, i) => i));
      p.options = order.map((i) => q.options[i]);
      p.answer = order.indexOf(q.answer);
    } else if (p.type === 'order') {
      p.shuffled = shuffle([...p.items]);
      let tries = 0;
      while (p.shuffled.join('|') === p.items.join('|') && tries++ < 10) shuffle(p.shuffled);
    } else if (p.type === 'match') {
      p.rights = shuffle(p.pairs.map((x) => x[1]));
    }
    this.recent.push(p.id);
    if (this.recent.length > 30) this.recent.shift();
    return p;
  }

  check(q, resp) {
    switch (q.type) {
      case 'choice': return resp === q.answer;
      case 'truefalse': return resp === q.answer;
      case 'fill': {
        const norm = (s) => String(s).trim().replace(/\s+/g, ' ').replace(/：/g, ':').toLowerCase();
        return q.answer.some((a) => norm(a) === norm(resp));
      }
      case 'order': return Array.isArray(resp) && resp.join('|') === q.items.join('|');
      case 'match': return q.pairs.every(([l, r]) => resp && resp[l] === r);
      default: return false;
    }
  }

  // 記錄答題結果；回傳 { streak }
  recordAnswer(q, correct, entry) {
    const rec = this.record;
    rec.answered++;
    rec.history.push({ id: q.id, s: q.subject, u: q.unit, v: q.version, vol: q.volume, c: correct ? 1 : 0, e: entry, t: Date.now(), gen: q.generator || undefined });
    rec.streak[q.subject] = correct ? (rec.streak[q.subject] || 0) + 1 : 0;
    rec.best[q.subject] = Math.max(rec.best[q.subject] || 0, rec.streak[q.subject]);
    const w = rec.wrong[q.id];
    if (!correct) {
      // 加入錯題本：3 題之後再出
      const snap = q.generator || !this.byId[q.id] ? { ...q, isReview: undefined } : null;
      if (snap && snap.type === 'choice') { /* 已經是打亂後的版本，答案索引也一起存 */ }
      rec.wrong[q.id] = { streak: 0, due: rec.answered + 3, count: (w ? w.count : 0) + 1, t: Date.now(), q: snap || undefined };
    } else if (w) {
      // 錯題答對兩次才移除
      w.streak++;
      if (w.streak >= 2) delete rec.wrong[q.id];
      else w.due = rec.answered + 6;
    }
    if (entry !== 'ult') this.lastAsk = performance.now();
    saveRecord(rec);
    const removed = !!(w && correct && !rec.wrong[q.id]);
    if (this.onRecord) this.onRecord(q, correct, entry, { removed });
    return { streak: rec.streak[q.subject], removed };
  }

  wrongList() {
    return Object.entries(this.record.wrong).map(([id, w]) => ({ id, w, q: this.byId[id] || w.q })).filter((x) => x.q);
  }

  stats() {
    const out = {};
    for (const s of SUBJECTS) out[s] = { n: 0, c: 0 };
    for (const h of this.record.history) { if (out[h.s]) { out[h.s].n++; out[h.s].c += h.c; } }
    return out;
  }
}

// 正確答案的文字
export function answerText(q) {
  switch (q.type) {
    case 'choice': return q.options[q.answer];
    case 'truefalse': return q.answer ? '⭕ 對' : '❌ 錯';
    case 'fill': return q.answer[0];
    case 'order': return q.items.join(' → ');
    case 'match': return q.pairs.map(([l, r]) => `${l} ＝ ${r}`).join('；');
    default: return '';
  }
}
