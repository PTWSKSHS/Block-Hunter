// 答題介面：選擇、是非、填空、排序、配對
import { openPanel, esc } from '../ui/panel.js';
import { SUBJECT_NAMES, answerText } from './quizEngine.js';

// 回傳 Promise<{ correct }>
export function askQuestion(game, q, { title = '答題挑戰', reward = '', hint = false, record = true } = {}) {
  return new Promise((resolve) => {
    const eng = game.quiz;
    const typeHint = { choice: '選出正確答案', truefalse: '判斷對或錯', fill: '填入答案', order: '排出正確順序', match: '把左右兩邊配對' }[q.type];
    const p = openPanel(`
      <div class="quiz">
        <div class="qhead"><span><span class="subject-tag s-${q.subject}">${SUBJECT_NAMES[q.subject]}</span> ${esc(q.unit || '')}${q.isReview ? ' <b style="color:#ffb04a">（錯題複習）</b>' : ''}</span><span>${esc(title)}</span></div>
        <div class="muted">${typeHint}${reward ? '．答對獎勵：' + esc(reward) : ''}</div>
        <div class="qtext">${esc(q.question)}</div>
        <div id="qBody"></div>
        <div id="qHint"></div>
        <div id="qResult"></div>
      </div>`, { closable: false, cls: 'quiz-panel' });
    const body = p.querySelector('#qBody');
    let answered = false;

    const finish = (resp) => {
      if (answered) return;
      answered = true;
      // 自動測試（window.__test.quiz）用特殊回答直接指定對錯
      const correct = resp === '__test_right__' ? true : resp === '__test_wrong__' ? false : eng.check(q, resp);
      const info = record ? eng.recordAnswer(q, correct, game.currentQuizEntry || 'other') : { streak: 0 };   // 節日問答不算進學科紀錄
      try { markAnswer(body, q, resp, correct); } catch (e) { if (typeof resp !== 'string' || !resp.startsWith('__test_')) throw e; }
      if (correct) game.audio.correct(); else game.audio.wrong();
      const res = p.querySelector('#qResult');
      res.innerHTML = `
        <div class="result" style="color:${correct ? '#7f7' : '#f77'}">${correct ? '答對了！🎉' : '答錯了，沒關係！'}</div>
        ${correct && info.streak >= 2 ? `<div style="text-align:center;color:#ffe27a">${SUBJECT_NAMES[q.subject]}連續答對 ${info.streak} 題！</div>` : ''}
        ${info.removed ? '<div style="text-align:center;color:#8f8">這題已經從錯題本移除了！</div>' : ''}
        ${!correct ? `<div class="explain"><b>正確答案：</b>${esc(answerText(q))}</div>` : ''}
        <div class="explain"><b>解說：</b>${esc(q.explain || '')}</div>
        ${!correct && record ? '<div class="muted" style="margin-top:6px">這題已經放進錯題本，之後會再出現讓你複習。</div>' : ''}
        <div class="row" style="justify-content:center;margin-top:12px"><button class="btn green" id="qNext">繼續冒險</button></div>`;
      p.querySelector('#qNext').onclick = () => { p.close(); game.input.requestLock(); resolve({ correct, streak: info.streak, isReview: !!q.isReview }); };
      res.scrollIntoView && res.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };

    if (game.testMode && game.__testAnswer) {
      const want = game.__testAnswer; game.__testAnswer = null;
      setTimeout(() => { finish(want); setTimeout(() => { const n = p.querySelector('#qNext'); if (n) n.click(); }, 30); }, 30);
    }
    if (q.type === 'choice') {
      body.innerHTML = `<div class="opts">${q.options.map((o, i) => `<button class="opt" data-i="${i}">${'ABCD'[i]}. ${esc(o)}</button>`).join('')}</div>`;
      // 提示之光（技能）：刪掉一個錯誤選項
      const gr = game.growth;
      if (hint && gr && gr.hintsLeft() > 0) {
        const hb = p.querySelector('#qHint');
        hb.innerHTML = `<div class="row" style="justify-content:center;margin-top:8px"><button class="btn small" id="qHintBtn">💡 提示之光：刪掉一個錯的（今天還有 ${gr.hintsLeft()} 次）</button></div>`;
        hb.querySelector('#qHintBtn').onclick = () => {
          if (answered || !gr.useHint()) return;
          const wrong = [...body.querySelectorAll('.opt')].filter((b) => Number(b.dataset.i) !== q.answer && !b.disabled);
          const pick = wrong[Math.floor(Math.random() * wrong.length)];
          if (pick) { pick.disabled = true; pick.style.opacity = 0.3; pick.style.textDecoration = 'line-through'; }
          hb.innerHTML = '';
        };
      }
      body.querySelectorAll('.opt').forEach((b) => b.onclick = () => finish(Number(b.dataset.i)));
    } else if (q.type === 'truefalse') {
      body.innerHTML = `<div class="opts"><button class="opt" data-v="1" style="text-align:center">⭕ 對</button><button class="opt" data-v="0" style="text-align:center">❌ 錯</button></div>`;
      body.querySelectorAll('.opt').forEach((b) => b.onclick = () => finish(b.dataset.v === '1'));
    } else if (q.type === 'fill') {
      body.innerHTML = `<input class="fill" id="qFill" autocomplete="off" placeholder="在這裡輸入答案"><div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn" id="qSubmit">送出答案</button></div>`;
      const inp = body.querySelector('#qFill');
      setTimeout(() => inp.focus(), 50);
      const submit = () => { if (inp.value.trim()) finish(inp.value); };
      body.querySelector('#qSubmit').onclick = submit;
      inp.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') submit(); });
    } else if (q.type === 'order') {
      let cur = [...q.shuffled];
      const render = () => {
        body.innerHTML = `<div class="order-list">${cur.map((t, i) => `<div class="order-item"><b>${i + 1}.</b><span style="flex:1">${esc(t)}</span>
          <button class="btn small gray" data-up="${i}" ${i === 0 ? 'disabled' : ''}>▲</button><button class="btn small gray" data-dn="${i}" ${i === cur.length - 1 ? 'disabled' : ''}>▼</button></div>`).join('')}</div>
          <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn" id="qSubmit">確定順序</button></div>`;
        body.querySelectorAll('[data-up]').forEach((b) => b.onclick = () => { const i = +b.dataset.up; [cur[i - 1], cur[i]] = [cur[i], cur[i - 1]]; render(); });
        body.querySelectorAll('[data-dn]').forEach((b) => b.onclick = () => { const i = +b.dataset.dn; [cur[i + 1], cur[i]] = [cur[i], cur[i + 1]]; render(); });
        body.querySelector('#qSubmit').onclick = () => finish(cur);
      };
      render();
      body.finalOrder = () => cur;
    } else if (q.type === 'match') {
      const lefts = q.pairs.map((x) => x[0]);
      const pairs = {};
      let selL = null;
      const colors = ['#e74c3c', '#3498db', '#2ecc71', '#f1c40f', '#9b59b6'];
      const render = () => {
        body.innerHTML = `<div class="muted">先點左邊，再點右邊配成一對；點已配對的項目可以取消。</div><div class="match-grid">
          <div style="display:flex;flex-direction:column;gap:8px">${lefts.map((l, i) => { const ci = pairs[l] !== undefined ? lefts.indexOf(l) : -1; return `<button class="opt ${selL === l ? 'picked' : ''}" data-l="${i}" style="${ci >= 0 ? `border-color:${colors[ci]};` : ''}">${esc(l)}</button>`; }).join('')}</div>
          <div style="display:flex;flex-direction:column;gap:8px">${q.rights.map((r, i) => { const owner = Object.keys(pairs).find((k) => pairs[k] === r); const ci = owner ? lefts.indexOf(owner) : -1; return `<button class="opt" data-r="${i}" style="${ci >= 0 ? `border-color:${colors[ci]};` : ''}">${esc(r)}</button>`; }).join('')}</div></div>
          <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn" id="qSubmit" ${Object.keys(pairs).length < lefts.length ? 'disabled' : ''}>確定配對</button></div>`;
        body.querySelectorAll('[data-l]').forEach((b) => b.onclick = () => { const l = lefts[+b.dataset.l]; if (pairs[l] !== undefined) { delete pairs[l]; selL = null; } else selL = l; render(); });
        body.querySelectorAll('[data-r]').forEach((b) => b.onclick = () => {
          const r = q.rights[+b.dataset.r];
          const owner = Object.keys(pairs).find((k) => pairs[k] === r);
          if (owner) { delete pairs[owner]; render(); return; }
          if (selL) { pairs[selL] = r; selL = null; render(); }
        });
        body.querySelector('#qSubmit').onclick = () => finish({ ...pairs });
      };
      render();
    }
  });
}

function markAnswer(body, q, resp, correct) {
  if (q.type === 'choice') {
    body.querySelectorAll('.opt').forEach((b) => {
      const i = Number(b.dataset.i);
      b.disabled = true;
      if (i === q.answer) b.classList.add('correct');
      else if (i === resp) b.classList.add('wrong');
    });
  } else if (q.type === 'truefalse') {
    body.querySelectorAll('.opt').forEach((b) => {
      const v = b.dataset.v === '1';
      b.disabled = true;
      if (v === q.answer) b.classList.add('correct');
      else if (v === resp) b.classList.add('wrong');
    });
  } else {
    body.querySelectorAll('button, input').forEach((b) => { b.disabled = true; });
  }
}

// 錯題本
export function showWrongBook(game) {
  const eng = game.quiz;
  let tab = 'all';
  const p = openPanel(`<h2>📕 錯題本</h2><div class="tabs" id="wbTabs"></div><div id="wbList" style="max-width:720px"></div>
    <div class="row" style="justify-content:space-between"><span class="muted">錯題答對兩次才會從錯題本移除。到期的錯題會變成地圖上的 📕 發光寶箱！</span><button class="btn green" id="wbClose">關閉</button></div>`);
  const render = () => {
    const list = eng.wrongList();
    const tabs = ['all', 'chinese', 'math', 'science', 'social', 'english'];
    p.querySelector('#wbTabs').innerHTML = tabs.map((t) => {
      const n = t === 'all' ? list.length : list.filter((x) => x.q.subject === t).length;
      return `<button class="btn small ${tab === t ? 'on' : 'gray'}" data-t="${t}">${t === 'all' ? '全部' : SUBJECT_NAMES[t]}（${n}）</button>`;
    }).join('');
    p.querySelectorAll('[data-t]').forEach((b) => b.onclick = () => { tab = b.dataset.t; render(); });
    const items = list.filter((x) => tab === 'all' || x.q.subject === tab).sort((a, b) => b.w.t - a.w.t);
    p.querySelector('#wbList').innerHTML = items.length ? items.map(({ q, w }) => `
      <div class="book-item"><div class="muted"><span class="subject-tag s-${q.subject}">${SUBJECT_NAMES[q.subject]}</span> ${esc(q.unit)}．錯了 ${w.count} 次${w.streak ? `．已複習答對 ${w.streak} 次` : ''}</div>
      <div class="q">${esc(q.question)}</div>
      ${q.type === 'choice' ? `<div class="muted">${q.options.map((o, i) => `${'ABCD'[i]}. ${esc(o)}`).join('　')}</div>` : ''}
      <div class="a">✔ 正確答案：${esc(answerText(q))}</div><div class="e">${esc(q.explain)}</div></div>`).join('')
      : '<p style="font-size:18px">太棒了，這裡沒有錯題！</p>';
  };
  render();
  p.querySelector('#wbClose').onclick = () => p.close();
}
