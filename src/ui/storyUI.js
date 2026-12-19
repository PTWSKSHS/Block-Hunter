// 劇情對話與任務日誌介面
import { openPanel, esc } from './panel.js';
import { ITEMS } from '../game/items.js';

export function openStoryPanel(game, chapters, state, api) {
  let tab = 'quests'; // 'quests' | 'talk' | 'dialogue'
  let dlgState = null; // { key, idx, onFinish }

  const playerName = game.playerName || (game.growth && game.growth.d && game.growth.d.name) || '小獵人';
  const fmtText = (t) => String(t || '').replace(/\{name\}/g, playerName);

  const p = openPanel(`
    <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
      <h2 style="margin:0" id="stTitle">📜 劇情與任務</h2>
      <div class="row">
        <button class="btn small" id="stTabQ">任務日誌</button>
        <button class="btn small gray" id="stTabNpc">村莊夥伴</button>
        <button class="btn small gray" id="stClose">關閉</button>
      </div>
    </div>
    <div id="stBody" style="margin-top:10px;max-height:66vh;overflow-y:auto;min-width:min(540px,84vw)"></div>
  `);

  const titleEl = p.querySelector('#stTitle');
  const body = p.querySelector('#stBody');
  const tabQ = p.querySelector('#stTabQ');
  const tabNpc = p.querySelector('#stTabNpc');
  p.querySelector('#stClose').onclick = () => p.close();

  function startDialogue(key, onFinish = null) {
    const ch = api.currentChapter();
    if (!ch || !ch.dialogues || !ch.dialogues[key]) {
      if (onFinish) onFinish();
      return;
    }
    dlgState = { key, idx: 0, onFinish };
    tab = 'dialogue';
    render();
  }

  function npcName(ch, who) {
    if (who === 'player') return playerName;
    if (who === 'narrator') return '旁白';
    const npc = (ch.npcs || []).find((n) => n.id === who);
    return npc ? npc.name : who;
  }

  function rewardText(rw = {}) {
    const parts = [];
    for (const it of rw.items || []) {
      const nm = ITEMS[it.id] ? ITEMS[it.id].name : it.id;
      parts.push(`${nm}×${it.count || 1}`);
    }
    if (rw.gold) parts.push(`金幣×${rw.gold}`);
    if (rw.xp) parts.push(`經驗+${rw.xp}`);
    return parts.join('、') || '無';
  }

  function render() {
    const ch = api.currentChapter();
    titleEl.textContent = `📜 ${ch.title}`;
    tabQ.className = 'btn small ' + (tab === 'quests' ? 'green' : 'gray');
    tabNpc.className = 'btn small ' + (tab === 'talk' ? 'green' : 'gray');

    if (tab === 'dialogue' && dlgState) {
      const lines = ch.dialogues[dlgState.key] || [];
      const line = lines[dlgState.idx];
      if (!line) {
        const cb = dlgState.onFinish;
        dlgState = null;
        tab = 'quests';
        if (cb) cb();
        render();
        return;
      }

      if (line.choice) {
        body.innerHTML = `
          <div style="border:1px solid #3c4f6e;border-radius:12px;padding:16px;background:#192230">
            <p style="margin-top:0"><b>請選擇回應：</b></p>
            <div class="menu-col" style="gap:8px">
              ${line.choice.map((c, i) => `<button class="btn" data-ch="${i}">${esc(fmtText(c.text))}</button>`).join('')}
            </div>
          </div>
        `;
        body.querySelectorAll('[data-ch]').forEach((b) => {
          b.onclick = () => {
            game.audio.click();
            const chosen = line.choice[+b.dataset.ch];
            if (chosen && chosen.next) {
              startDialogue(chosen.next, dlgState.onFinish);
            } else {
              const cb = dlgState.onFinish;
              dlgState = null;
              tab = 'quests';
              if (cb) cb();
              render();
            }
          };
        });
        return;
      }

      const isLast = dlgState.idx >= lines.length - 1;
      body.innerHTML = `
        <div style="border:1px solid #3c4f6e;border-radius:12px;padding:18px;background:#192230">
          <div style="font-size:13px;color:#8de0b5;margin-bottom:6px"><b>${esc(npcName(ch, line.who))}</b></div>
          <p style="font-size:18px;line-height:1.6;margin:0 0 16px">${esc(fmtText(line.text))}</p>
          <div class="row" style="justify-content:flex-end">
            <span class="muted" style="font-size:12px;margin-right:auto">第 ${dlgState.idx + 1} / ${lines.length} 句</span>
            <button class="btn green" id="dlgNext">${isLast ? '結束對話' : '下一句 ▶'}</button>
          </div>
        </div>
      `;
      body.querySelector('#dlgNext').onclick = () => {
        game.audio.click();
        dlgState.idx++;
        render();
      };
      return;
    }

    if (tab === 'talk') {
      body.innerHTML = `
        <p class="muted" style="margin-top:0">點選村莊夥伴就能聊天、接取支線委託或完成對話任務。</p>
        <div style="display:grid;gap:8px">
          ${(ch.npcs || []).map((npc) => {
            const talkQ = ch.quests.find((q) => state.active[q.id] !== undefined && q.goal.type === 'talk' && q.goal.target === npc.id);
            return `<div style="border:1px solid #39465c;border-radius:10px;padding:10px;background:#1b2330;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
              <div>
                <b>${esc(npc.name)}</b> <span class="muted" style="font-size:12px">${esc(npc.role)}</span>
                <div class="muted" style="font-size:13px;margin-top:2px">${esc(npc.desc)}</div>
              </div>
              <button class="btn small ${talkQ ? 'green' : ''}" data-talk="${npc.id}">${talkQ ? '💬 任務對話' : '💬 打招呼'}</button>
            </div>`;
          }).join('')}
        </div>
      `;
      body.querySelectorAll('[data-talk]').forEach((b) => {
        b.onclick = () => {
          const nid = b.dataset.talk;
          api.markTalked(nid);
          const relatedQ = ch.quests.find((q) => state.active[q.id] !== undefined && q.giver === nid && q.start);
          const dlgKey = (relatedQ && relatedQ.start) || (ch.dialogues.elder_intro && nid === 'elder' ? 'elder_intro' : Object.keys(ch.dialogues)[0]);
          startDialogue(dlgKey);
        };
      });
      return;
    }

    // 任務日誌
    const activeQs = ch.quests.filter((q) => state.active[q.id] !== undefined);
    const availQs = ch.quests.filter((q) => api.isAvailable(q));
    const doneQs = ch.quests.filter((q) => state.done[q.id]);

    body.innerHTML = `
      <h3 style="margin:0 0 6px">進行中的任務（${activeQs.length}）</h3>
      <div style="display:grid;gap:8px;margin-bottom:14px">
        ${activeQs.length ? activeQs.map((q) => {
          const cur = state.active[q.id] || 0;
          const need = q.goal.count || 1;
          const ready = api.canClaim(q);
          return `<div style="border:1px solid ${ready ? '#48b878' : '#39465c'};border-radius:10px;padding:10px;background:#1b2330">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
              <div>
                <span style="font-size:12px;padding:2px 6px;border-radius:6px;background:${q.type === 'main' ? '#5c3c1e' : '#253952'};color:#ffe29a">${q.type === 'main' ? '主線' : '委託'}</span>
                <b>${esc(q.title)}</b>
                <span class="muted" style="font-size:12px">進度 ${cur} / ${need}</span>
              </div>
              <div class="row">
                <button class="btn small gray" data-qstory="${q.id}">聽說明</button>
                ${ready ? `<button class="btn small green" data-claim="${q.id}">🎉 回報領獎</button>` : ''}
              </div>
            </div>
            <div class="muted" style="font-size:13px;margin-top:4px">${esc(q.desc)}</div>
            <div style="font-size:12px;color:#9cd4ff;margin-top:4px">獎勵：${esc(rewardText(q.reward))}</div>
          </div>`;
        }).join('') : '<p class="muted">目前沒有進行中的任務。</p>'}
      </div>

      ${availQs.length ? `
        <h3 style="margin:0 0 6px">可接取的委託（${availQs.length}）</h3>
        <div style="display:grid;gap:8px;margin-bottom:14px">
          ${availQs.map((q) => `<div style="border:1px solid #39465c;border-radius:10px;padding:10px;background:#18202b;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
            <div>
              <span style="font-size:12px;padding:2px 6px;border-radius:6px;background:#253952;color:#b7d8ff">${q.type === 'main' ? '主線' : '委託'}</span>
              <b>${esc(q.title)}</b>
              <div class="muted" style="font-size:12px;margin-top:2px">${esc(q.desc)}</div>
            </div>
            <button class="btn small green" data-accept="${q.id}">接取任務</button>
          </div>`).join('')}
        </div>
      ` : ''}

      <h3 style="margin:0 0 6px">已完成（${doneQs.length}）</h3>
      <div class="muted" style="font-size:13px">
        ${doneQs.length ? doneQs.map((q) => `✔ ${esc(q.title)}`).join('　') : '尚未完成任何任務'}
      </div>
    `;

    body.querySelectorAll('[data-qstory]').forEach((b) => {
      b.onclick = () => {
        const q = ch.quests.find((x) => x.id === b.dataset.qstory);
        if (q && q.goal.type === 'talk') api.markTalked(q.goal.target);
        if (q && q.start) startDialogue(q.start);
      };
    });
    body.querySelectorAll('[data-accept]').forEach((b) => {
      b.onclick = () => {
        const q = ch.quests.find((x) => x.id === b.dataset.accept);
        if (api.startQuest(b.dataset.accept) && q && q.start) startDialogue(q.start);
        else render();
      };
    });
    body.querySelectorAll('[data-claim]').forEach((b) => {
      b.onclick = () => {
        const q = ch.quests.find((x) => x.id === b.dataset.claim);
        if (q && q.done) {
          startDialogue(q.done, () => api.claimReward(q.id));
        } else {
          api.claimReward(b.dataset.claim);
          render();
        }
      };
    });
  }

  tabQ.onclick = () => { tab = 'quests'; render(); };
  tabNpc.onclick = () => { tab = 'talk'; render(); };
  render();
}
