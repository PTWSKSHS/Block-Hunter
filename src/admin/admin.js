// 家長管理介面：PIN、題目範圍、出題設定、GitHub 發布、學習報告
import { loadAllQuestions, loadQuizSettings, unitKey, SUBJECTS, SUBJECT_NAMES, DEFAULT_SETTINGS, answerText } from '../quiz/quizEngine.js';
import { cloud, initCloud, signIn, signOut, listChildren, downloadRecord, ensureLoaded, setRequireAllow, isAdmin, listAccounts, createAccount, changeAccountPassword, removeAccount, allowSelf, authErrorText } from '../net/cloud.js';

const PIN_KEY = 'bh_admin_pin';
const TOKEN_KEY = 'bh_gh_token';
const REPO_KEY = 'bh_gh_repo';
const DEFAULT_REPO = 'PTWSKSHS/Block-Hunter';   // 找不到時用這個（公開儲存庫名稱）
const LOCAL_SETTINGS_KEY = 'bh_admin_settings';
const RECORD_KEY = 'bh_quiz_record';
const app = document.getElementById('app');

let questions = [];
let settings = null;
let selected = new Set();   // 勾選的單元 key
let importedRecord = null;
let publishedSnap = '';   // 上次發布（或讀進來）的設定，用來判斷有沒有改過
let importedLabel = '';   // 目前看的是誰的紀錄（匯入檔或雲端）
setRequireAllow(false);   // 家長管理介面不檢查允許名單（家長要先登入才能管理名單）
initCloud();

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function hashPin(pin) {
  const data = new TextEncoder().encode('bh-salt:' + pin);
  if (crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', data);
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  let h = 0; for (const b of data) h = (h * 31 + b) | 0; return 'x' + h;
}

// ---------- PIN ----------
function showPin() {
  const has = !!localStorage.getItem(PIN_KEY);
  app.innerHTML = `<div class="card pin-box">
    <h2>${has ? '請輸入家長 PIN 碼' : '第一次使用：請設定家長 PIN 碼'}</h2>
    <input type="password" id="pin" inputmode="numeric" maxlength="8" autocomplete="off">
    ${has ? '' : '<p class="muted">請輸入 4～8 位數字，之後進入管理介面都要用到。</p><input type="password" id="pin2" inputmode="numeric" maxlength="8" placeholder="再輸入一次" autocomplete="off" style="margin-top:8px">'}
    <div><button class="btn" id="pinGo">${has ? '進入' : '設定並進入'}</button></div>
    <p id="pinMsg" class="msg-err"></p>
    <div class="note" style="text-align:left">PIN 碼只是簡單的防護，用來避免孩子不小心改到設定，並不是真正的安全機制。PIN 碼只存在這台裝置的瀏覽器裡。</div>
    ${has ? '<p class="muted">忘記 PIN 碼？可以在瀏覽器清除這個網站的資料後重新設定（不會影響 GitHub 上的設定）。</p>' : ''}
  </div>`;
  const go = async () => {
    const pin = app.querySelector('#pin').value.trim();
    const msg = app.querySelector('#pinMsg');
    if (!/^\d{4,8}$/.test(pin)) { msg.textContent = '請輸入 4～8 位數字'; return; }
    if (!has) {
      if (pin !== app.querySelector('#pin2').value.trim()) { msg.textContent = '兩次輸入的不一樣'; return; }
      localStorage.setItem(PIN_KEY, await hashPin(pin));
      return start();
    }
    if (await hashPin(pin) === localStorage.getItem(PIN_KEY)) start();
    else msg.textContent = 'PIN 碼不正確';
  };
  app.querySelector('#pinGo').onclick = go;
  app.querySelectorAll('input').forEach((i) => i.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); }));
  app.querySelector('#pin').focus();
}

// ---------- 主畫面 ----------
async function start() {
  app.innerHTML = '<p>讀取題庫與設定中……</p>';
  questions = await loadAllQuestions();
  settings = await loadQuizSettings();
  const allKeys = [...new Set(questions.map(unitKey))];
  selected = new Set(settings.units && settings.units.length ? settings.units.filter((k) => allKeys.includes(k)) : allKeys);
  publishedSnap = snap();
  render('range');
}

function render(tab) {
  const tabs = { range: '題目範圍', quiz: '出題設定', report: '學習報告', accounts: '帳號管理', bank: '題庫總覽', publish: '進階（備案）' };
  const withBar = tab === 'range' || tab === 'quiz';
  app.innerHTML = `<div class="tabs">${Object.entries(tabs).map(([k, v]) => `<button class="btn small ${k === tab ? 'on' : 'gray'}" data-tab="${k}">${v}</button>`).join('')}</div><div id="tabBody"></div>
    ${withBar ? '<div class="save-bar"><span id="saveState"></span><button class="btn green" id="saveBtn">儲存並發布</button></div>' : ''}`;
  app.querySelectorAll('[data-tab]').forEach((b) => b.onclick = () => render(b.dataset.tab));
  const body = app.querySelector('#tabBody');
  ({ range: renderRange, quiz: renderQuiz, publish: renderPublish, report: renderReport, accounts: renderAccounts, bank: renderBank })[tab](body);
  if (withBar) {
    app.querySelector('#saveBtn').onclick = () => saveAndPublish();
    // 勾選、拉桿一改就更新「還沒發布」提示
    body.addEventListener('input', () => setTimeout(updateSaveState));
    body.addEventListener('click', () => setTimeout(updateSaveState));
    updateSaveState();
  }
}

// ---------- 一鍵儲存並發布 ----------
function snap() { const j = currentSettingsJSON(); delete j.updatedAt; return JSON.stringify(j); }
function updateSaveState(text, cls) {
  const el = document.getElementById('saveState');
  if (!el) return;
  if (text) { el.className = cls || ''; el.textContent = text; return; }
  const dirty = snap() !== publishedSnap;
  el.className = dirty ? 'msg-warn' : 'msg-ok';
  el.textContent = dirty ? '● 有改過，還沒發布' : '✓ 已是最新設定';
}

// 第一次使用時請家長貼上 Token，之後這台裝置記住，不用再輸入
function askToken() {
  return new Promise((resolve) => {
    const d = document.createElement('div');
    d.className = 'pin-mask';
    d.innerHTML = `<div class="card" style="max-width:520px">
      <h2>第一次發布：請貼上 GitHub Token</h2>
      <p>只要在這台裝置輸入一次，之後按「儲存並發布」就會直接發布。</p>
      <div class="field">Token<input type="password" id="tkIn" placeholder="github_pat_……" autocomplete="off"></div>
      <div class="note">Token 只存在這台裝置的瀏覽器，不會寫進程式碼，也不會上傳到其他地方。<br>
      建立方式：GitHub → Settings → Developer settings → Fine-grained tokens，只授權 <b>${esc(guessRepo())}</b> 的 <b>Contents：Read and write</b>（詳見 README）。</div>
      <div class="row" style="justify-content:flex-end"><button class="btn gray" id="tkNo">取消</button><button class="btn green" id="tkOk">發布</button></div></div>`;
    document.body.appendChild(d);
    const inp = d.querySelector('#tkIn'); inp.focus();
    const done = (v) => { d.remove(); resolve(v); };
    d.querySelector('#tkNo').onclick = () => done(null);
    d.querySelector('#tkOk').onclick = () => done(inp.value.trim() || null);
    inp.onkeydown = (e) => { if (e.key === 'Enter') done(inp.value.trim() || null); };
  });
}

async function saveAndPublish() {
  const btn = document.getElementById('saveBtn');
  const json = JSON.stringify(currentSettingsJSON(), null, 2);
  // 先存在這台裝置（在孩子的裝置上按就立刻生效）
  try { localStorage.setItem(LOCAL_SETTINGS_KEY, json); } catch (e) { /* 忽略 */ }
  let token = localStorage.getItem(TOKEN_KEY), fresh = false;
  if (!token) { token = await askToken(); fresh = true; }
  if (!token) { updateSaveState('已存在這台裝置，但還沒發布到網路（需要 Token）', 'msg-warn'); return; }
  if (btn) btn.disabled = true;
  updateSaveState('發布中……', '');
  try {
    await publishToGitHub(guessRepo(), token, json);
    if (fresh) localStorage.setItem(TOKEN_KEY, token);
    publishedSnap = snap();
    updateSaveState('✓ 發布成功！約 1～10 分鐘後，孩子重新整理遊戲就會套用', 'msg-ok');
  } catch (e) {
    if (e.status === 401 || e.status === 403) localStorage.removeItem(TOKEN_KEY);
    updateSaveState(e.message + (e.status === 401 || e.status === 403 ? '（Token 可能過期或權限不足，下次按會請你重新貼上）' : ''), 'msg-err');
  } finally { if (btn) btn.disabled = false; }
}

async function publishToGitHub(repo, token, json) {
  const url = `https://api.github.com/repos/${repo}/contents/settings.json`;
  const headers = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' };
  let sha;
  const cur = await fetch(url, { headers, cache: 'no-store' });
  if (cur.ok) sha = (await cur.json()).sha;
  else if (cur.status !== 404) { const e = new Error(`讀取失敗（${cur.status}）`); e.status = cur.status; throw e; }
  const res = await fetch(url, {
    method: 'PUT', headers,
    body: JSON.stringify({ message: '更新題目範圍設定（管理介面）', content: utf8ToB64(json + '\n'), sha }),
  });
  if (!res.ok) { const t = await res.json().catch(() => ({})); const e = new Error(`發布失敗（${res.status}）${t.message ? '：' + t.message : ''}`); e.status = res.status; throw e; }
}

// 樹狀資料：科目 → 版本 → 冊次 → 單元
function buildTree() {
  const tree = {};
  for (const q of questions) {
    const t = ((tree[q.subject] ||= {})[q.version] ||= {});
    const u = (t[q.volume] ||= {});
    (u[q.unit] ||= { key: unitKey(q), n: 0 }).n++;
  }
  return tree;
}

function renderRange(body) {
  const tree = buildTree();
  const keysUnder = (obj) => { const out = []; const walk = (o) => { if (o.key) out.push(o.key); else Object.values(o).forEach(walk); }; walk(obj); return out; };
  const state = (keys) => { const n = keys.filter((k) => selected.has(k)).length; return n === 0 ? 'none' : n === keys.length ? 'all' : 'some'; };
  let html = '<ul>';
  for (const s of SUBJECTS) {
    if (!tree[s]) continue;
    html += node(SUBJECT_NAMES[s], keysUnder(tree[s]), () => {
      let h = '<ul>';
      for (const [ver, vols] of Object.entries(tree[s])) {
        h += node(`版本：${ver}`, keysUnder(vols), () => {
          let h2 = '<ul>';
          for (const [vol, units] of Object.entries(vols)) {
            h2 += node(`冊次：${vol}`, keysUnder(units), () => {
              let h3 = '<ul>';
              for (const [unit, info] of Object.entries(units)) h3 += `<li><label><input type="checkbox" data-keys="${esc(info.key)}" ${selected.has(info.key) ? 'checked' : ''}>${esc(unit)} <span class="cnt">（${info.n} 題）</span></label></li>`;
              return h3 + '</ul>';
            });
          }
          return h2 + '</ul>';
        });
      }
      return h + '</ul>';
    });
  }
  html += '</ul>';
  function node(label, keys, children) {
    const st = state(keys);
    return `<li><label><input type="checkbox" data-keys="${esc(keys.join('\n'))}" ${st === 'all' ? 'checked' : ''} data-some="${st === 'some' ? 1 : 0}"><b>${esc(label)}</b> <span class="cnt">（已選 ${keys.filter((k) => selected.has(k)).length}/${keys.length} 單元）</span></label>${children()}</li>`;
  }
  body.innerHTML = `<div class="card"><h2>題目範圍</h2>
    <p>依照孩子的教學進度，勾選要出的單元。全部不勾等於「出所有題目」。</p>
    <div class="row"><button class="btn small" id="selAll">全選</button><button class="btn small gray" id="selNone">清除</button></div>
    <div class="tree">${html}</div>
    <div class="note">勾選完記得到「發布設定」分頁按「發布」，孩子的遊戲才會套用。</div></div>`;
  body.querySelectorAll('input[data-some="1"]').forEach((i) => { i.indeterminate = true; });
  body.querySelectorAll('input[data-keys]').forEach((i) => i.onchange = () => {
    const keys = i.dataset.keys.split('\n');
    for (const k of keys) { if (i.checked) selected.add(k); else selected.delete(k); }
    renderRange(body);
  });
  body.querySelector('#selAll').onclick = () => { questions.forEach((q) => selected.add(unitKey(q))); renderRange(body); };
  body.querySelector('#selNone').onclick = () => { selected.clear(); renderRange(body); };
}

function renderQuiz(body) {
  const s = settings;
  const w = { ...DEFAULT_SETTINGS.weights, ...(s.weights || {}) };
  const [dmin, dmax] = s.difficulty || [1, 3];
  body.innerHTML = `<div class="card"><h2>出題設定</h2>
    <h3>出題頻率</h3><p class="muted">影響「謎題礦」等入口多久可以出一次題（大絕招不受影響，因為是孩子自己選擇施放的）。</p>
    <div class="row">${[['low', '低（約 2.5 分鐘一次）'], ['mid', '中（約 1 分鐘一次）'], ['high', '高（約 20 秒一次）']].map(([k, t]) => `<label class="row" style="gap:6px;font-size:17px"><input type="radio" name="freq" value="${k}" ${s.frequency === k ? 'checked' : ''}>${t}</label>`).join('')}</div>
    <h3>各科比重</h3><p class="muted">0 表示這一科不出題，數字越大越常出。</p>
    ${SUBJECTS.map((k) => `<label class="set">${SUBJECT_NAMES[k]}<span><input type="range" min="0" max="3" step="1" data-w="${k}" value="${w[k]}"> <b id="wv-${k}">${w[k]}</b></span></label>`).join('')}
    <h3>難度範圍</h3>
    <div class="row">最簡單 <select id="dmin">${[1, 2, 3].map((d) => `<option ${d === dmin ? 'selected' : ''}>${d}</option>`).join('')}</select>
    到 最難 <select id="dmax">${[1, 2, 3].map((d) => `<option ${d === dmax ? 'selected' : ''}>${d}</option>`).join('')}</select></div>
    <p class="muted">難度 1：基本觀念；2：需要想一下；3：應用題或比較難的題目。</p></div>`;
  body.querySelectorAll('input[name=freq]').forEach((r) => r.onchange = () => { s.frequency = r.value; });
  body.querySelectorAll('[data-w]').forEach((r) => r.oninput = () => { s.weights = { ...w, ...(s.weights || {}), [r.dataset.w]: Number(r.value) }; body.querySelector('#wv-' + r.dataset.w).textContent = r.value; });
  const dsel = () => { let a = Number(body.querySelector('#dmin').value), b = Number(body.querySelector('#dmax').value); if (a > b) [a, b] = [b, a]; s.difficulty = [a, b]; };
  body.querySelector('#dmin').onchange = dsel; body.querySelector('#dmax').onchange = dsel;
}

function currentSettingsJSON() {
  const allKeys = [...new Set(questions.map(unitKey))];
  const units = selected.size === 0 || selected.size === allKeys.length ? null : [...selected].sort();
  return {
    version: 1, units,
    frequency: settings.frequency || 'mid',
    weights: { ...DEFAULT_SETTINGS.weights, ...(settings.weights || {}) },
    difficulty: settings.difficulty || [1, 3],
    updatedAt: new Date().toISOString(),
  };
}

function guessRepo() {
  const saved = localStorage.getItem(REPO_KEY);
  if (saved) return saved;
  const m = location.hostname.match(/^([^.]+)\.github\.io$/);
  if (m) { const repo = location.pathname.split('/').filter(Boolean)[0] || `${m[1]}.github.io`; return `${m[1]}/${repo}`; }
  return DEFAULT_REPO;
}

function utf8ToB64(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

function renderPublish(body) {
  const json = JSON.stringify(currentSettingsJSON(), null, 2);
  const hasToken = !!localStorage.getItem(TOKEN_KEY);
  body.innerHTML = `<div class="card"><h2>進階（備案）</h2>
    <p class="muted">平常在「題目範圍」或「出題設定」改好，按下方的「儲存並發布」就好。這一頁是更換 Token、換儲存庫或手動備案用的。</p>
    <p>目前設定預覽（共勾選 ${selected.size} 個單元）：</p>
    <pre style="background:#1a1d24;padding:10px;border-radius:8px;max-height:220px;overflow:auto;font-size:13px">${esc(json)}</pre>
    <h3>手動發布到 GitHub</h3>
    <div class="field">儲存庫（帳號/儲存庫名稱）<input type="text" id="repo" value="${esc(guessRepo())}" placeholder="例如 myname/Block-Hunter"></div>
    <div class="field">Personal Access Token ${hasToken ? '<span class="msg-ok">（這台裝置已儲存，留空就用已儲存的）</span>' : ''}<input type="password" id="token" placeholder="${hasToken ? '已儲存' : 'github_pat_……'}" autocomplete="off"></div>
    <div class="row"><button class="btn green" id="pub">發布到 GitHub</button>${hasToken ? '<button class="btn small red" id="forget">刪除這台裝置儲存的 Token</button>' : ''}</div>
    <p id="pubMsg"></p>
    <div class="note">Token 只會存在這台裝置的瀏覽器（localStorage），不會寫進程式碼，也不會上傳到其他地方。<br>
    請建立「Fine-grained token」，只授權這個儲存庫的 <b>Contents：Read and write</b> 權限（做法見 README）。<br>
    發布後，GitHub Pages 大約需要 <b>1～10 分鐘</b> 才會更新，孩子重新整理遊戲頁面後就會套用。</div>
    <h3>方法二：備案</h3>
    <div class="row"><button class="btn" id="dl">下載 settings.json</button><button class="btn gray" id="local">只套用在這台裝置</button></div>
    <p class="muted">「下載」後可以手動上傳到 GitHub 儲存庫，取代原本的 settings.json。<br>「只套用在這台裝置」：在孩子的裝置上按，遊戲讀不到網路上的設定時會用這份。</p>
    <p id="localMsg"></p></div>`;
  body.querySelector('#dl').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    a.download = 'settings.json'; a.click();
  };
  body.querySelector('#local').onclick = () => {
    try { localStorage.setItem(LOCAL_SETTINGS_KEY, json); body.querySelector('#localMsg').innerHTML = '<span class="msg-ok">已儲存在這台裝置。</span>'; }
    catch (e) { body.querySelector('#localMsg').innerHTML = '<span class="msg-err">儲存失敗。</span>'; }
  };
  const fg = body.querySelector('#forget');
  if (fg) fg.onclick = () => { localStorage.removeItem(TOKEN_KEY); renderPublish(body); };
  body.querySelector('#pub').onclick = async () => {
    const msg = body.querySelector('#pubMsg');
    const repo = body.querySelector('#repo').value.trim();
    const tokenIn = body.querySelector('#token').value.trim();
    const token = tokenIn || localStorage.getItem(TOKEN_KEY);
    if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) { msg.innerHTML = '<span class="msg-err">儲存庫格式不正確，應該像「帳號/儲存庫名稱」。</span>'; return; }
    if (!token) { msg.innerHTML = '<span class="msg-err">請輸入 Token。</span>'; return; }
    msg.textContent = '發布中……';
    try {
      await publishToGitHub(repo, token, json);
      publishedSnap = snap();
      if (tokenIn) localStorage.setItem(TOKEN_KEY, tokenIn);
      localStorage.setItem(REPO_KEY, repo);
      msg.innerHTML = '<span class="msg-ok">發布成功！大約 1～10 分鐘後，遊戲重新整理就會套用新設定。</span>';
    } catch (e) {
      msg.innerHTML = `<span class="msg-err">${esc(e.message)}</span>`;
    }
  };
}

// ---------- 學習報告 ----------
function getRecord() {
  if (importedRecord) return importedRecord;
  try { return JSON.parse(localStorage.getItem(RECORD_KEY)) || null; } catch (e) { return null; }
}

function renderReport(body) {
  const rec = getRecord();
  const byId = {}; questions.forEach((q) => { byId[q.id] = q; });
  let html = `<div class="card"><h2>學習報告</h2>
    <p>${importedRecord ? `正在看「${esc(importedLabel || '匯入的紀錄檔')}」。` : '正在看「這台裝置」上的答題紀錄。'}</p>
    <div class="row"><button class="btn small" id="imp">匯入學習紀錄檔</button>${importedRecord ? '<button class="btn small gray" id="useLocal">改看這台裝置的紀錄</button>' : ''}</div></div>
    <div class="card" id="cloudBox"><h2>☁ 雲端學習報告</h2><p class="muted">載入中……</p></div>`;
  if (!rec || !rec.history || !rec.history.length) {
    body.innerHTML = html + '<div class="card"><p>還沒有答題紀錄。</p></div>';
    bindReport(body);
    return;
  }
  const h = rec.history;
  const subj = {}; const units = {}; const wrongCount = {};
  for (const x of h) {
    (subj[x.s] ||= { n: 0, c: 0 }); subj[x.s].n++; subj[x.s].c += x.c;
    const uk = `${x.s}|${x.u}`;
    (units[uk] ||= { s: x.s, u: x.u, n: 0, c: 0 }); units[uk].n++; units[uk].c += x.c;
    if (!x.c) wrongCount[x.id] = (wrongCount[x.id] || 0) + 1;
  }
  const bar = (c, n) => { const p = n ? Math.round(c / n * 100) : 0; return `<div class="row" style="gap:8px"><div class="bar-bg" style="flex:1"><i class="${p < 60 ? 'low' : ''}" style="width:${p}%"></i></div><b>${p}%</b></div>`; };
  const days = {};
  for (const x of h) { const d = new Date(x.t); const k = `${d.getMonth() + 1}/${d.getDate()}`; (days[k] ||= { n: 0, c: 0 }); days[k].n++; days[k].c += x.c; }
  const entryName = { ore: '謎題礦', ult: '大絕招', chest: '寶箱', ruin: '遺跡', villager: '村民', farm: '種田', fish: '釣魚寶箱', treasure: '藏寶圖', review: '錯題寶箱', build: '完工驗收', forge: '鍛造', other: '其他' };
  const entries = {}; for (const x of h) entries[x.e] = (entries[x.e] || 0) + 1;
  html += `<div class="card"><h2>總覽</h2><p style="font-size:18px">總共答了 <b>${h.length}</b> 題，答對 <b>${h.filter((x) => x.c).length}</b> 題。錯題本裡還有 <b>${Object.keys(rec.wrong || {}).length}</b> 題。</p>
    <p class="muted">答題來源：${Object.entries(entries).map(([k, v]) => `${entryName[k] || k} ${v} 題`).join('、')}</p>
    <table class="rep"><tr><th>科目</th><th>答題數</th><th>答對率</th><th>最高連對</th></tr>
    ${SUBJECTS.map((s) => subj[s] ? `<tr><td>${SUBJECT_NAMES[s]}</td><td>${subj[s].n}</td><td>${bar(subj[s].c, subj[s].n)}</td><td>${(rec.best || {})[s] || 0}</td></tr>` : '').join('')}</table></div>
    <div class="card"><h2>各單元答對率</h2><table class="rep"><tr><th>科目</th><th>單元</th><th>答題數</th><th>答對率</th></tr>
    ${Object.values(units).sort((a, b) => a.c / a.n - b.c / b.n).map((u) => `<tr><td>${SUBJECT_NAMES[u.s]}</td><td>${esc(u.u)}</td><td>${u.n}</td><td>${bar(u.c, u.n)}</td></tr>`).join('')}</table></div>
    <div class="card"><h2>最常答錯的題目</h2>
    ${Object.entries(wrongCount).sort((a, b) => b[1] - a[1]).slice(0, 15).map(([id, n]) => {
      const q = byId[id] || (rec.wrong && rec.wrong[id] && rec.wrong[id].q);
      if (!q) return '';
      return `<div class="book-item"><div class="muted">${SUBJECT_NAMES[q.subject]}．${esc(q.unit)}．錯 ${n} 次${rec.wrong && rec.wrong[id] ? '．還在錯題本' : '．已經學會了'}</div><div class="q">${esc(q.question)}</div><div class="a">正確答案：${esc(answerText(q))}</div></div>`;
    }).join('') || '<p>沒有答錯的題目，太棒了！</p>'}</div>
    <div class="card"><h2>每天的答題情形</h2><table class="rep"><tr><th>日期</th><th>答題數</th><th>答對率</th></tr>
    ${Object.entries(days).slice(-14).reverse().map(([d, v]) => `<tr><td>${d}</td><td>${v.n}</td><td>${bar(v.c, v.n)}</td></tr>`).join('')}</table></div>
    ${importedRecord ? '' : '<div class="card"><h2>清除紀錄</h2><p class="muted">會清除這台裝置的答題紀錄和錯題本（遊戲存檔不受影響），無法復原。</p><button class="btn red small" id="clr">清除這台裝置的答題紀錄</button></div>'}`;
  body.innerHTML = html;
  bindReport(body);
}

// 雲端：家長用 Google 登入，看把自己設為家長的孩子的紀錄
async function renderCloudBox(body) {
  const box = body.querySelector('#cloudBox');
  if (!box) return;
  const head = '<h2>☁ 雲端學習報告</h2>';
  const howto = '<p class="muted">第一次使用：在孩子的遊戲裡按「選單 → 帳號與家長」，用孩子的帳號登入（Google 帳號或帳號密碼都可以），再把你的 Gmail 加進「家長帳號」。之後你在這裡登入，就能隨時看到孩子最新的學習報告，不用再匯出檔案。</p>';
  if (!cloud.user) {
    box.innerHTML = `${head}${howto}<button class="btn small green" id="cIn">用 Google 帳號登入</button>`;
    box.querySelector('#cIn').onclick = async () => {
      try { await signIn(); } catch (e) { alert('登入失敗：' + (e.message || '請檢查網路')); }
      if (!cloud.user) return renderCloudBox(body);
      renderCloudBox(body);
    };
    return;
  }
  box.innerHTML = `${head}<p>已登入：<b>${esc(cloud.user.email)}</b> <button class="btn small gray" id="cOut">登出</button></p><p class="muted">正在找孩子的帳號……</p>`;
  box.querySelector('#cOut').onclick = async () => { await signOut(); renderCloudBox(body); };
  let kids = [];
  try {
    kids = (await isAdmin()) ? (await listAccounts()).filter((a) => a.uid !== cloud.user.uid).map((a) => ({ uid: a.uid, playerName: a.name })) : await listChildren();
  } catch (e) {
    console.warn(e);
    box.querySelector('.muted').textContent = '讀取失敗，請檢查網路後重新整理。';
    return;
  }
  const list = kids.length
    ? kids.map((k) => `<button class="btn small" data-kid="${esc(k.uid)}" data-name="${esc(k.playerName || k.googleName || k.email)}">看 ${esc(k.playerName || k.googleName || k.email)} 的報告</button>`).join('')
    : `<p>還沒有孩子把你（${esc(cloud.user.email)}）設為家長。</p>${howto}`;
  box.innerHTML = `${head}<p>已登入：<b>${esc(cloud.user.email)}</b> <button class="btn small gray" id="cOut">登出</button></p><div class="row">${list}</div>`;
  box.querySelector('#cOut').onclick = async () => { await signOut(); renderCloudBox(body); };
  box.querySelectorAll('[data-kid]').forEach((b) => b.onclick = async () => {
    b.disabled = true; b.textContent = '讀取中……';
    try {
      const rec = await downloadRecord(b.dataset.kid);
      if (!rec) { alert('這個帳號還沒有上傳答題紀錄。'); b.disabled = false; b.textContent = `看 ${b.dataset.name} 的報告`; return; }
      importedRecord = rec; importedLabel = `${b.dataset.name} 的雲端紀錄`;
      renderReport(body);
    } catch (e) { alert('讀取失敗：' + (e.message || '')); b.disabled = false; }
  });
}

function bindReport(body) {
  if (cloud.ready && !cloud.user) renderCloudBox(body);
  else ensureLoaded().catch(() => {}).finally(() => renderCloudBox(body));
  body.querySelector('#imp').onclick = () => {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
    inp.onchange = () => {
      const f = inp.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try { const d = JSON.parse(r.result); importedRecord = d.record || d; importedLabel = '匯入的紀錄檔'; if (!importedRecord.history) throw new Error(); renderReport(body); }
        catch (e) { alert('這不是正確的學習紀錄檔。'); importedRecord = null; }
      };
      r.readAsText(f);
    };
    inp.click();
  };
  const ul = body.querySelector('#useLocal');
  if (ul) ul.onclick = () => { importedRecord = null; renderReport(body); };
  const clr = body.querySelector('#clr');
  if (clr) clr.onclick = () => { if (confirm('確定要清除這台裝置的答題紀錄和錯題本嗎？清除後無法復原。')) { localStorage.removeItem(RECORD_KEY); renderReport(body); } };
}

function renderBank(body) {
  const tree = buildTree();
  body.innerHTML = `<div class="card"><h2>題庫總覽</h2><p>目前題庫共 <b>${questions.length}</b> 題。題目檔放在儲存庫的 <code>data/questions/</code>，每科一個檔案。</p>
    <table class="rep"><tr><th>科目</th><th>版本</th><th>冊次</th><th>單元</th><th>題數</th></tr>
    ${SUBJECTS.flatMap((s) => tree[s] ? Object.entries(tree[s]).flatMap(([v, vols]) => Object.entries(vols).flatMap(([vol, us]) => Object.entries(us).map(([u, info]) => `<tr><td>${SUBJECT_NAMES[s]}</td><td>${esc(v)}</td><td>${esc(vol)}</td><td>${esc(u)}</td><td>${info.n}</td></tr>`))) : []).join('')}</table>
    <div class="note">題庫編輯功能會在之後的版本加入。現在要新增題目，可以直接編輯 <code>data/questions/</code> 裡的 JSON 檔（格式見 README）。</div></div>`;
}

showPin();

// ---------- 帳號管理：只有名單上的帳號能登入遊戲、進線上世界 ----------
const NAME_OK = (n) => n.length >= 2 && n.length <= 16 && !/[\s@]/.test(n);
async function renderAccounts(body) {
  const head = `<div class="card"><h2>👪 帳號管理</h2>
    <p>遊戲的帳號由你建立。<b>不在名單上的帳號不能登入遊戲，也進不了線上世界</b>；孩子不能自己註冊。</p>`;
  body.innerHTML = `${head}<p class="muted">讀取中……</p></div>`;
  try { await ensureLoaded(); } catch (e) { /* 下面處理 */ }
  if (!cloud.user) {
    body.innerHTML = `${head}<p>請先用<b>你的 Google 帳號</b>登入（只有設定為管理者的 Google 帳號才能管理名單）。</p>
      <button class="btn green" id="aIn">用 Google 帳號登入</button><p id="aErr" class="msg-warn" style="display:none"></p></div>`;
    body.querySelector('#aIn').onclick = async () => {
      try { await signIn(); } catch (e) { const x = body.querySelector('#aErr'); x.style.display = ''; x.textContent = '登入失敗：' + (e.message || '請檢查網路'); return; }
      renderAccounts(body);
    };
    return;
  }
  const me = `<p>已登入：<b>${esc(cloud.user.email || cloud.user.name)}</b> <button class="btn small gray" id="aOut">登出</button></p>`;
  if (!(await isAdmin())) {
    body.innerHTML = `${head}${me}<p class="msg-warn">這個帳號不是管理者，不能管理名單。請換成家長的 Google 帳號。</p></div>`;
    body.querySelector('#aOut').onclick = async () => { await signOut(); renderAccounts(body); };
    return;
  }
  let list = [];
  try {
    list = await listAccounts();
    // 家長自己第一次進來：自動加進名單，家長也能玩、能上線
    if (!list.some((a) => a.uid === cloud.user.uid)) { await allowSelf(); list = await listAccounts(); }
  } catch (e) {
    body.innerHTML = `${head}${me}<p class="msg-warn">讀取名單失敗：${esc(e.message || '')}</p></div>`;
    return;
  }
  const row = (a) => `<tr><td>${esc(a.name || '')}${a.uid === cloud.user.uid ? '（你）' : ''}</td>
    <td>${a.type === 'google' ? 'Google 帳號' : '帳號密碼'}</td>
    <td>${a.createdAt ? new Date(a.createdAt).toLocaleDateString('zh-TW') : ''}</td>
    <td>${a.type === 'password' ? `<button class="btn small gray" data-pw="${esc(a.uid)}" data-name="${esc(a.account || a.name)}">改密碼</button>` : ''}
      ${a.uid === cloud.user.uid ? '' : `<button class="btn small red" data-del="${esc(a.uid)}" data-name="${esc(a.name || '')}">停用</button>`}</td></tr>`;
  body.innerHTML = `${head}${me}
    <table class="rep"><tr><th>名稱</th><th>種類</th><th>加入日期</th><th>操作</th></tr>${list.map(row).join('')}</table></div>
    <div class="card"><h2>➕ 新增帳號</h2>
      <p class="muted">帳號名稱 2～16 個字（中文英文數字都可以，不能有空白或 @），密碼至少 6 個字。建好後把帳號密碼告訴孩子，在遊戲首頁按「用帳號密碼登入」。</p>
      <div class="row"><label>帳號名稱 <input id="nName" maxlength="16" autocomplete="off"></label>
      <label>密碼 <input id="nPw" type="text" autocomplete="off"></label>
      <button class="btn green" id="nGo">建立並加入名單</button></div>
      <p id="nMsg"></p>
      <p class="muted">停用的帳號可以用同樣的帳號名稱和原本的密碼再「建立」一次，就會重新加入名單（存檔還在）。</p></div>`;
  body.querySelector('#aOut').onclick = async () => { await signOut(); renderAccounts(body); };
  const msg = (t, ok) => { const m = body.querySelector('#nMsg'); m.textContent = t; m.className = ok ? 'msg-ok' : 'msg-warn'; };
  body.querySelector('#nGo').onclick = async (ev) => {
    const name = body.querySelector('#nName').value.trim(), pw = body.querySelector('#nPw').value;
    if (!NAME_OK(name)) return msg('帳號名稱要 2～16 個字，不能有空白或 @');
    if (pw.length < 6) return msg('密碼至少要 6 個字');
    ev.target.disabled = true; msg('建立中……', true);
    try { await createAccount(name, pw); renderAccounts(body); }
    catch (e) {
      ev.target.disabled = false;
      msg(e.code === 'auth/invalid-credential' || e.code === 'auth/wrong-password' ? '這個帳號名稱已經存在，但密碼不對（要恢復停用的帳號，請輸入原本的密碼）' : authErrorText(e));
    }
  };
  body.querySelectorAll('[data-del]').forEach((b) => b.onclick = async () => {
    if (!confirm(`停用「${b.dataset.name}」？停用後這個帳號不能登入遊戲（存檔會保留）。`)) return;
    try { await removeAccount(b.dataset.del); renderAccounts(body); } catch (e) { alert('停用失敗：' + (e.message || '')); }
  });
  body.querySelectorAll('[data-pw]').forEach((b) => b.onclick = async () => {
    const oldPw = prompt(`「${b.dataset.name}」目前的密碼：`); if (!oldPw) return;
    const newPw = prompt('新密碼（至少 6 個字）：'); if (!newPw) return;
    if (newPw.length < 6) return alert('密碼至少要 6 個字');
    try { await changeAccountPassword(b.dataset.name, oldPw, newPw); alert('密碼已更改。'); }
    catch (e) { alert('更改失敗：' + (e.code === 'auth/invalid-credential' ? '目前的密碼不對' : authErrorText(e))); }
  });
}
