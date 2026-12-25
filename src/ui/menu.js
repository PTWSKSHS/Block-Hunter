// 標題畫面、暫停選單、設定、存檔欄位
import { showKeybinds } from './keybinds.js';
import { openPanel, confirmBox, closeAll } from './panel.js';
import { SLOTS, saveSummary, readSave, writeSave, deleteSave, exportSave, importSaveFile } from '../game/save.js';
import { cloud, signIn, signOut, getProfile, setGuardians, ensureLoaded, signInPassword, authErrorText } from '../net/cloud.js';
import { syncAll, syncState, flushAuto } from '../net/sync.js';

const SLOT_NAMES = { auto: '自動存檔', 1: '存檔欄 1', 2: '存檔欄 2', 3: '存檔欄 3' };
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// 倒下懲罰與晶核順序的選項（開始新冒險時選）
export const DEATH_MODES = {
  easy: { name: '親切', desc: '什麼都不掉，回到出生地或床邊' },
  normal: { name: '標準', desc: '一半的金幣掉在倒下的地方，回去撿就拿得回來' },
  hard: { name: '挑戰', desc: '一半的金幣和素材掉在原地；還沒撿回來又倒下，舊的就會消失' },
};
export const CRYSTAL_ORDERS = {
  fixed: { name: '固定順序', desc: '照劇情章節一個一個解鎖（推薦第一次玩）' },
  free: { name: '彈性順序', desc: '序章後四個區域都能先去，魔物強度會自動調整' },
};
const BAD_WORDS = ['幹', '屎', '白痴', '白癡', '智障', '靠北', '王八', '去死', 'fuck', 'shit'];

async function doSignIn(game) {
  try {
    await signIn();
    for (let i = 0; i < 40 && !cloud.user && !cloud.blocked; i++) await new Promise((r) => setTimeout(r, 100));
    if (cloud.blocked) await confirmBox(`「${cloud.blocked}」不在家長的名單上，不能登入。請家長到「家長管理 → 帳號管理」把你加進來。`, '好', '關閉');
  }
  catch (e) {
    console.warn('登入失敗', e);
    await confirmBox(`登入失敗：${e.code === 'auth/unauthorized-domain' ? '這個網址還沒有被允許登入' : (e.message || cloud.error || '請檢查網路')}`, '好', '關閉');
  }
}

// 帳號密碼登入（帳號由家長在管理介面建立）；成功時回傳 true
function showPasswordLogin() {
  return new Promise((resolve) => {
    const p = openPanel(`<h2>用帳號密碼登入</h2>
      <label class="set">帳號名稱<input id="pwName" maxlength="16" autocomplete="username" style="width:200px;font-size:18px"></label>
      <label class="set">密碼<input id="pwPass" type="password" autocomplete="current-password" style="width:200px;font-size:18px"></label>
      <p class="muted">帳號和密碼由家長在「家長管理 → 帳號管理」建立。還沒有帳號，請找爸爸媽媽。</p>
      <p id="pwErr" style="color:#ff8a80;min-height:1.2em"></p>
      <div class="row" style="justify-content:flex-end"><button class="btn gray" id="pwCancel">取消</button><button class="btn green" id="pwGo">登入</button></div>`, { onClose: () => resolve(!!cloud.user) });
    const $ = (id) => p.querySelector(id);
    $('#pwCancel').onclick = () => p.close();
    $('#pwPass').onkeydown = (e) => { if (e.key === 'Enter') $('#pwGo').click(); };
    $('#pwGo').onclick = async () => {
      const name = $('#pwName').value.trim(), pw = $('#pwPass').value;
      const err = (t) => { $('#pwErr').textContent = t; };
      if (!name || !pw) return err('請輸入帳號和密碼');
      $('#pwGo').disabled = true; err('連線中……');
      try { await signInPassword(name, pw); p.close(); }
      catch (e) { console.warn(e); err(authErrorText(e)); $('#pwGo').disabled = false; }
    };
  });
}

// 登入後同步一次；本機存檔屬於別的帳號又不想換時就登出
async function syncAfterLogin(game) {
  const r = await syncAll();
  if (r && r.aborted) await signOut();
  if (r && !r.aborted && (r.down || r.up) && game.hud) game.hud.toast(`雲端同步完成（上傳 ${r.up}、下載 ${r.down}）`, 'good');
  return r;
}

// 進入線上世界：登入而且在家長名單上的人，都在同一個世界裡
async function goOnline(game, titlePanel, btn) {
  btn.disabled = true; btn.textContent = '連線中……';
  const r = await game.checkOnline();
  if (!r.ok) {
    btn.disabled = false; btn.textContent = '🌐 進入線上世界';
    const why = { login: '要先登入才能進入線上世界。', allow: '這個帳號不在家長的名單上，請家長到「家長管理 → 帳號管理」加入。', net: '連不上線上世界，請檢查網路後再試一次。' }[r.reason];
    await confirmBox(why || '暫時不能進入線上世界。', '好', '關閉');
    return;
  }
  const ok = await confirmBox('線上世界裡大家一起玩：\n・你的等級、背包、技能會帶進去（和自己的冒險分開存）\n・大家看得到彼此，挖掉或放上的方塊每個人都會看到\n・按「訊息」鍵（電腦按 Y 或 Enter）可以送快捷訊息\n・大家共用同一個時間，不能睡覺跳過夜晚', '進入');
  if (!ok) { btn.disabled = false; btn.textContent = '🌐 進入線上世界'; return; }
  try {
    titlePanel.close();
    await game.enterOnline();
    game.input.requestLock();
  } catch (e) {
    console.warn('進入線上世界失敗', e);
    await confirmBox('進入線上世界失敗：' + (e.message || '請檢查網路'), '好', '關閉');
    location.reload();
  }
}

export function showTitle(game) {
  let off = null;
  const p = openPanel(`
    <div class="menu-col">
      <h1 class="title-big">方塊獵人</h1>
      <div class="title-sub">小六學習冒險</div>
      <div id="tAcct" class="acct"></div>
      <div id="tContWrap" class="menu-col"></div>
      <button class="btn" id="tNew">開始新冒險</button>
      <button class="btn gray" id="tLoad">讀取存檔</button>
      <button class="btn gray" id="tSettings">設定</button>
      <button class="btn small gray" id="tAdmin" style="align-self:center;margin-top:6px">👪 家長管理（需要 PIN 碼）</button>
      <p class="muted" style="text-align:center;margin-top:14px">${game.input.isTouch ? '左下拖曳移動、右半邊拖曳轉視角' : 'WASD 移動、滑鼠轉視角、左鍵挖掘、右鍵放置、E 背包'}</p>
    </div>`, { closable: false, onClose: () => off && off() });
  const renderCont = () => {
    const sum = saveSummary('auto');
    const w = p.querySelector('#tContWrap');
    w.innerHTML = sum ? `<button class="btn green" id="tContinue">繼續冒險${sum.name ? `（${esc(sum.name)}，第 ${sum.day} 天）` : ''}</button>` : '';
    const c = w.querySelector('#tContinue');
    if (c) c.onclick = () => { const d = readSave('auto'); p.close(); game.startFromSave(d); };
  };
  const renderAcct = () => {
    const el = p.querySelector('#tAcct');
    if (game.testMode) {
      el.innerHTML = '<div class="muted">🧪 自動測試模式：不存檔、不連雲端</div>';
    } else if (cloud.user) {
      el.innerHTML = `<div>☁ 已登入：<b>${esc(cloud.user.name || cloud.user.account || cloud.user.email)}</b></div><div class="muted">${esc(syncState.status || '')}</div>
        ${game.enterOnline ? '<button class="btn green" id="aOnline">🌐 進入線上世界</button>' : ''}
        <button class="btn small gray" id="aOut">登出</button>`;
      const ob = el.querySelector('#aOnline');
      if (ob) ob.onclick = () => goOnline(game, p, ob);
      el.querySelector('#aOut').onclick = async () => {
        if (await confirmBox('登出後，這台裝置上的存檔還會保留，但不會再同步到雲端。確定要登出嗎？', '登出')) { await signOut(); renderAcct(); }
      };
    } else if (!cloud.ready) {
      el.innerHTML = '<div class="muted">正在確認帳號……</div>';
    } else {
      el.innerHTML = `<div class="row" style="justify-content:center"><button class="btn small" id="aIn">用 Google 帳號登入</button><button class="btn small" id="aPw">用帳號密碼登入</button></div>
        <div class="muted">登入後可以在電腦和平板接續進度。不登入也能玩，進度只存在這台裝置。</div>`;
      el.querySelector('#aIn').onclick = () => doSignIn(game);
      el.querySelector('#aPw').onclick = () => showPasswordLogin();
    }
  };
  let syncedUid = null;
  const onUser = async (u) => {
    renderAcct();
    if (u && syncedUid !== u.uid) { syncedUid = u.uid; await syncAfterLogin(game); renderAcct(); renderCont(); }
  };
  off = cloud.onChange(onUser);
  game.onSyncStatus = () => { if (p.isConnected) renderAcct(); };
  renderAcct(); renderCont();
  if (cloud.user) onUser(cloud.user);
  p.querySelector('#tNew').onclick = () => showNewGame(game, p);
  p.querySelector('#tLoad').onclick = () => showSaves(game, 'load', p);
  p.querySelector('#tSettings').onclick = () => showSettings(game);
  p.querySelector('#tAdmin').onclick = () => openAdmin(game);
}

function showNewGame(game, titlePanel) {
  let lastName = '';
  try { lastName = localStorage.getItem('bh_last_name') || ''; } catch (e) { /* 忽略 */ }
  const radios = (name, opts, def) => Object.entries(opts).map(([k, v]) => `
    <label class="opt"><input type="radio" name="${name}" value="${k}" ${k === def ? 'checked' : ''}><b>${v.name}</b><span class="muted">${v.desc}</span></label>`).join('');
  const p = openPanel(`
    <h2>開始新冒險</h2>
    <label class="set">你的名字（1～8 個字，村民會這樣叫你）<input id="nName" maxlength="8" style="width:180px;font-size:18px" value="${esc(lastName)}" placeholder="輸入名字"></label>
    <div class="opt-group"><div class="opt-title">倒下的時候</div>${radios('nDeath', DEATH_MODES, 'easy')}</div>
    <div class="opt-group"><div class="opt-title">晶核碎片的解鎖順序</div>${radios('nOrder', CRYSTAL_ORDERS, 'fixed')}
      <div class="muted">兩種都會有任務提示、地圖標記和村民的線索，不會不知道要去哪裡。（劇情章節之後的版本加入）</div></div>
    <details class="muted"><summary>進階：指定世界種子（不填會自動產生；想和線上的人一起玩，請按標題畫面的「進入線上世界」）</summary>
      <label class="set">世界種子（同一個數字會產生同樣的世界）<input id="nSeed" type="number" style="width:140px;font-size:18px" value="${Math.floor(Math.random() * 999999)}"></label></details>
    <p class="muted">這裡開始的是自己一個人的世界。開始新冒險不會刪除手動存檔，但會覆蓋「自動存檔」。倒下的懲罰之後也可以在「設定」裡改。</p>
    <div class="row" style="justify-content:flex-end"><button class="btn gray" id="nCancel">取消</button><button class="btn green" id="nGo">出發！</button></div>`);
  p.querySelector('#nCancel').onclick = () => p.close();
  p.querySelector('#nGo').onclick = async () => {
    const name = p.querySelector('#nName').value.trim();
    if (!name) { await confirmBox('請先幫你的角色取一個名字！', '好', '關閉'); return; }
    if (BAD_WORDS.some((w) => name.toLowerCase().includes(w))) { await confirmBox('這個名字不太適合，換一個吧！', '好', '關閉'); return; }
    try { localStorage.setItem('bh_last_name', name); } catch (e) { /* 忽略 */ }
    const seed = Number(p.querySelector('#nSeed').value) || 1;
    const options = {
      name,
      deathMode: p.querySelector('input[name=nDeath]:checked').value,
      crystalOrder: p.querySelector('input[name=nOrder]:checked').value,
    };
    p.close(); titlePanel.close();
    game.startNew(seed, options);
  };
}

// 帳號與家長連結
export function showAccount(game) {
  const p = openPanel('<h2>帳號與家長</h2><div id="accBody"><p class="muted">載入中……</p></div><div class="row" style="justify-content:flex-end"><button class="btn gray" id="accClose">關閉</button></div>');
  p.querySelector('#accClose').onclick = () => p.close();
  const body = p.querySelector('#accBody');
  const off = cloud.onChange(() => { if (p.isConnected) render(); else off(); });
  const render = async () => {
    if (!cloud.user) {
      body.innerHTML = `<p style="font-size:17px">登入 Google 帳號後：</p>
        <ul style="font-size:16px;line-height:1.7"><li>電腦和平板可以接續同一份進度</li><li>家長可以在自己的手機或電腦看學習報告</li></ul>
        <p class="muted">不登入也可以玩，進度只存在這台裝置。</p>
        <div class="row"><button class="btn green" id="accIn">用 Google 帳號登入</button><button class="btn green" id="accPw">用帳號密碼登入</button></div>`;
      body.querySelector('#accIn').onclick = async () => { await doSignIn(game); if (cloud.user) { await syncAfterLogin(game); render(); } };
      body.querySelector('#accPw').onclick = async () => { if (await showPasswordLogin()) { await syncAfterLogin(game); render(); } };
      return;
    }
    let prof = null;
    try { prof = await getProfile(); } catch (e) { /* 離線 */ }
    const gs = (prof && prof.guardianEmails) || [];
    body.innerHTML = `<p style="font-size:17px">☁ 已登入：<b>${esc(cloud.user.name)}</b><br><span class="muted">${cloud.user.account ? `帳號：${esc(cloud.user.account)}（帳號密碼登入）` : esc(cloud.user.email)}</span></p>
      <p class="muted">雲端同步：${esc(syncState.status || '尚未同步')}</p>
      <div class="row"><button class="btn small" id="accSync">立即同步</button><button class="btn small gray" id="accOut">登出</button></div>
      <h3>家長帳號</h3>
      <p class="muted">把爸爸或媽媽的 Gmail 加進來，他們就能在「家長管理介面」看到你的學習報告（只能看，不能改你的存檔）。</p>
      ${gs.map((g) => `<div class="row" style="justify-content:space-between;background:#1a1d24;padding:6px 10px;border-radius:8px;margin-bottom:4px"><span>${esc(g)}</span><button class="btn small red" data-rm="${esc(g)}">移除</button></div>`).join('') || '<p class="muted">（還沒有加入家長）</p>'}
      ${gs.length < 4 ? '<div class="row"><input id="accG" type="email" placeholder="家長的 Gmail" style="flex:1;min-width:200px;font-size:17px;padding:8px"><button class="btn small green" id="accAdd">加入</button></div>' : ''}`;
    body.querySelector('#accSync').onclick = async () => { flushAuto(); const r = await syncAll(); if (r && r.aborted) await signOut(); render(); };
    body.querySelector('#accOut').onclick = async () => {
      if (await confirmBox('登出後，這台裝置上的存檔還會保留，但不會再同步到雲端。確定要登出嗎？', '登出')) { await signOut(); render(); }
    };
    body.querySelectorAll('[data-rm]').forEach((b) => b.onclick = async () => {
      try { await setGuardians(gs.filter((g) => g !== b.dataset.rm)); } catch (e) { await confirmBox('移除失敗，請檢查網路。', '好', '關閉'); }
      render();
    });
    const add = body.querySelector('#accAdd');
    if (add) add.onclick = async () => {
      const v = body.querySelector('#accG').value.trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { await confirmBox('請輸入正確的電子郵件地址。', '好', '關閉'); return; }
      try { await setGuardians([...gs, v]); game.hud && game.hud.toast('已加入家長帳號', 'good'); } catch (e) { await confirmBox('加入失敗，請檢查網路。', '好', '關閉'); }
      render();
    };
  };
  if (!cloud.ready || (!cloud.user && !cloud.error)) ensureLoaded().catch(() => {}).finally(render); else render();
}

export function showPause(game) {
  const p = openPanel(`
    <div class="menu-col">
      <h2 style="text-align:center">遊戲暫停</h2>
      <button class="btn green" id="pResume">回到遊戲</button>
      <button class="btn" id="pSave">存檔</button>
      <button class="btn gray" id="pLoad">讀取存檔</button>
      <button class="btn gray" id="pBook">錯題本</button>
      <button class="btn gray" id="pChar">角色與技能</button>
      <button class="btn gray" id="pDex">冒險圖鑑</button>
      <button class="btn gray" id="pFest">節日活動${game.festival && game.festival.act.length ? `（${game.festival.act[0].f.icon} 進行中）` : ''}</button>
      <button class="btn gray" id="pAcct">帳號與家長${cloud.user ? '（☁ 已登入）' : ''}</button>
      <button class="btn gray" id="pExport">匯出學習紀錄（給家長）</button>
      <button class="btn gray" id="pSettings">設定</button>
      <button class="btn gray" id="pHelp">操作說明</button>
      <button class="btn red" id="pTitle">回到標題畫面</button>
    </div>`);
  p.querySelector('#pResume').onclick = () => p.close();
  p.querySelector('#pSave').onclick = () => showSaves(game, 'save');
  p.querySelector('#pLoad').onclick = () => showSaves(game, 'load');
  p.querySelector('#pBook').onclick = () => game.openWrongBook && game.openWrongBook();
  p.querySelector('#pDex').onclick = () => game.openDex && game.openDex();
  p.querySelector('#pFest').onclick = () => game.festival && game.festival.open();
  p.querySelector('#pChar').onclick = () => game.openCharacter && game.openCharacter();
  p.querySelector('#pSettings').onclick = () => showSettings(game);
  p.querySelector('#pAcct').onclick = () => showAccount(game);
  p.querySelector('#pExport').onclick = () => {
    const data = { type: 'bh-record', exportedAt: new Date().toISOString(), record: game.quiz.record };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
    const d = new Date();
    a.download = `方塊獵人學習紀錄_${d.getFullYear()}${d.getMonth() + 1}${d.getDate()}.json`;
    a.click();
  };
  p.querySelector('#pHelp').onclick = () => showHelp(game);
  p.querySelector('#pTitle').onclick = async () => {
    if (await confirmBox('回到標題畫面前會先自動存檔，確定嗎？')) { game.autoSave(); flushAuto(); setTimeout(() => location.reload(), cloud.user ? 1500 : 0); }
  };
  return p;
}

export function showSaves(game, mode, titlePanel) {
  const render = () => SLOTS.map((s) => {
    const sum = saveSummary(s);
    const canSave = mode === 'save' && s !== 'auto';
    return `<div class="row" style="justify-content:space-between;background:#1a1d24;padding:8px 12px;border-radius:8px;margin-bottom:6px">
      <div><b>${SLOT_NAMES[s]}</b><div class="muted">${sum ? `${sum.name ? esc(sum.name) + '．' : ''}第 ${sum.day} 天．${sum.when}．種子 ${sum.seed}` : '（空的）'}</div></div>
      <div>${canSave ? `<button class="btn small" data-save="${s}">存到這裡</button>` : ''}
      ${mode === 'load' && sum ? `<button class="btn small green" data-load="${s}">讀取</button>` : ''}
      ${sum && s !== 'auto' ? `<button class="btn small gray" data-exp="${s}">匯出</button><button class="btn small red" data-del="${s}">刪除</button>` : ''}
      ${sum && s === 'auto' ? `<button class="btn small gray" data-exp="${s}">匯出</button>` : ''}</div></div>`;
  }).join('');
  const p = openPanel(`<h2>${mode === 'save' ? '存檔' : '讀取存檔'}</h2>
    <p class="muted">${cloud.user ? '☁ 已登入：存檔會自動備份到雲端，換裝置登入同一個帳號就能讀取。' : '沒有登入：存檔只在這台裝置。到「帳號與家長」登入就能跨裝置接續。'}</p><div id="slotList">${render()}</div>
    <div class="row"><button class="btn gray" id="sImport">匯入存檔檔案（JSON）</button><button class="btn gray" id="sClose">關閉</button></div>`);
  const bind = () => {
    p.querySelectorAll('[data-save]').forEach((b) => b.onclick = async () => {
      const s = b.dataset.save;
      if (saveSummary(s) && !(await confirmBox(`要覆蓋「${SLOT_NAMES[s]}」嗎？`))) return;
      if (writeSave(s, game.serialize())) game.hud && game.hud.toast('存檔完成！', 'good');
      else game.hud && game.hud.toast('存檔失敗：瀏覽器空間不足', 'warn');
      refresh();
    });
    p.querySelectorAll('[data-load]').forEach((b) => b.onclick = async () => {
      const d = readSave(b.dataset.load);
      if (!d) return;
      if (game.running && !(await confirmBox('讀取後，目前沒存的進度會不見，確定嗎？'))) return;
      closeAll();
      if (game.running) { writeSave('auto', d); location.reload(); } else game.startFromSave(d);
    });
    p.querySelectorAll('[data-exp]').forEach((b) => b.onclick = () => { const d = readSave(b.dataset.exp); if (d) exportSave(d); });
    p.querySelectorAll('[data-del]').forEach((b) => b.onclick = async () => {
      if (await confirmBox(`確定要刪除「${SLOT_NAMES[b.dataset.del]}」嗎？${cloud.user ? '雲端的這一份也會一起刪除，' : ''}刪除後無法復原。`, '刪除')) { deleteSave(b.dataset.del); refresh(); }
    });
  };
  const refresh = () => { p.querySelector('#slotList').innerHTML = render(); bind(); };
  bind();
  p.querySelector('#sClose').onclick = () => p.close();
  p.querySelector('#sImport').onclick = async () => {
    const d = await importSaveFile();
    if (!d || !d.seed) { await confirmBox('這不是正確的存檔檔案。', '好', '關閉'); return; }
    if (!(await confirmBox('匯入的存檔會放到「存檔欄 3」，確定嗎？'))) return;
    writeSave('3', d); refresh();
  };
}

// 家長管理介面：同一個網站的 admin.html，進去要輸入 PIN 碼；遊戲中先自動存檔
async function openAdmin(game) {
  if (game.running) {
    if (!await confirmBox('要離開遊戲、進入家長管理介面嗎？進度會先自動存檔，之後按「回到遊戲」→「繼續冒險」就能接著玩。', '進入家長管理', '取消')) return;
    game.autoSave();
  }
  location.href = 'admin.html';
}

export function showSettings(game) {
  const s = game.settings;
  const p = openPanel(`
    <h2>設定</h2>
    <label class="set">視距（chunk）<span><input type="range" id="sView" min="2" max="10" value="${s.viewDist}"> <b id="sViewV">${s.viewDist}</b></span></label>
    <label class="set">畫面解析度<span><input type="range" id="sRes" min="0.5" max="2" step="0.25" value="${s.pixelRatio}"> <b id="sResV">${s.pixelRatio}</b></span></label>
    <label class="set">視角靈敏度<span><input type="range" id="sSens" min="0.3" max="2.5" step="0.1" value="${s.sensitivity}"> <b id="sSensV">${s.sensitivity}</b></span></label>
    <label class="set">音樂音量<span><input type="range" id="sMus" min="0" max="1" step="0.1" value="${s.musicVolume ?? 0.4}"> <b id="sMusV">${s.musicVolume ?? 0.4}</b></span></label>
    <label class="set">音效音量<span><input type="range" id="sVol" min="0" max="1" step="0.1" value="${s.volume}"> <b id="sVolV">${s.volume}</b></span></label>
    <label class="set">觸控按鈕大小<span><input type="range" id="sTb" min="56" max="100" step="4" value="${s.touchSize}"> <b id="sTbV">${s.touchSize}</b></span></label>
    <label class="set">觸控按鈕透明度<span><input type="range" id="sTo" min="0.2" max="1" step="0.05" value="${s.touchOpacity}"> <b id="sToV">${s.touchOpacity}</b></span></label>
    <label class="set">顯示觸控按鈕<input type="checkbox" id="sTouch" ${s.showTouch ? 'checked' : ''}></label>
    <label class="set">自動跳上一格高的方塊<input type="checkbox" id="sAuto" ${s.autoJump ? 'checked' : ''}></label>
    <label class="set">顯示座標與 FPS<input type="checkbox" id="sFps" ${s.showInfo ? 'checked' : ''}></label>
    ${game.running && game.options ? `<label class="set">倒下的時候<select id="sDeath" style="font-size:17px">${Object.entries(DEATH_MODES).map(([k, v]) => `<option value="${k}" ${game.options.deathMode === k ? 'selected' : ''}>${v.name}：${v.desc}</option>`).join('')}</select></label>` : ''}
    ${game.input.isTouch ? '' : '<label class="set">鍵盤按鍵<button class="btn small" id="sKeys">⌨️ 自訂按鍵</button></label>'}
    <div class="row" style="justify-content:space-between"><button class="btn small gray" id="sAdmin">👪 家長管理（需要 PIN 碼）</button><button class="btn green" id="sOk">完成</button></div>`);
  const bindRange = (id, key, num = true) => {
    const el = p.querySelector('#' + id);
    el.oninput = () => { s[key] = num ? Number(el.value) : el.value; p.querySelector('#' + id + 'V').textContent = el.value; game.applySettings(); };
  };
  bindRange('sView', 'viewDist'); bindRange('sRes', 'pixelRatio'); bindRange('sSens', 'sensitivity');
  bindRange('sVol', 'volume'); bindRange('sMus', 'musicVolume'); bindRange('sTb', 'touchSize'); bindRange('sTo', 'touchOpacity');
  const bindCheck = (id, key) => { const el = p.querySelector('#' + id); el.onchange = () => { s[key] = el.checked; game.applySettings(); }; };
  bindCheck('sTouch', 'showTouch'); bindCheck('sAuto', 'autoJump'); bindCheck('sFps', 'showInfo');
  const sd = p.querySelector('#sDeath');
  if (sd) sd.onchange = () => { game.options.deathMode = sd.value; game.hud && game.hud.toast(`倒下懲罰改為「${DEATH_MODES[sd.value].name}」`, 'good'); };
  const sk = p.querySelector('#sKeys'); if (sk) sk.onclick = () => showKeybinds(game);
  p.querySelector('#sOk').onclick = () => p.close();
  p.querySelector('#sAdmin').onclick = () => openAdmin(game);
}

export function showHelp(game) {
  const p = openPanel(`
    <h2>操作說明</h2>
    <table style="font-size:17px;border-spacing:12px 6px">
      <tr><th align="left">動作</th><th align="left">電腦</th><th align="left">平板</th></tr>
      <tr><td>移動</td><td>W A S D</td><td>左下虛擬搖桿</td></tr>
      <tr><td>衝刺</td><td>連按兩下 W 或按住 R</td><td>搖桿推到最外圈</td></tr>
      <tr><td>視角</td><td>滑鼠</td><td>右半邊螢幕拖曳</td></tr>
      <tr><td>跳躍／游泳</td><td>空白鍵</td><td>跳躍鍵</td></tr>
      <tr><td>挖掘／攻擊</td><td>按住左鍵</td><td>長按要挖的方塊，或按住攻擊鍵</td></tr>
      <tr><td>放置／使用</td><td>右鍵（或 F）</td><td>輕點要放的位置，或按放置鍵</td></tr>
      <tr><td>閃避翻滾</td><td>Shift</td><td>翻滾鍵</td></tr>
      <tr><td>大絕招</td><td>Q</td><td>大絕鍵</td></tr>
      <tr><td>背包／合成</td><td>E</td><td>背包鍵</td></tr>
      <tr><td>吃東西</td><td>T（手上拿食物按右鍵也可以）</td><td>吃東西鍵</td></tr>
      <tr><td>快捷欄</td><td>1～9、滑鼠滾輪</td><td>點選下方快捷欄</td></tr>
      <tr><td>技能快捷欄</td><td>Z X V B N</td><td>點左邊的技能格</td></tr>
      <tr><td>夥伴／騎乘</td><td>P／H</td><td>「夥伴」「騎乘」鍵</td></tr>
      <tr><td>使用（傳送點）</td><td>F</td><td>使用鍵</td></tr>
      <tr><td>暫停</td><td>Esc</td><td>選單鍵</td></tr>
      <tr><td colspan="3" class="muted">電腦的按鍵都可以在「設定 → 自訂按鍵」改。</td></tr>
    </table>
    <h3>小提示</h3>
    <p style="font-size:16px;line-height:1.6">先用手撿木頭（挖原木）→ 做木板 → 做工作台 → 做木鎬去挖石頭。<br>
    挖到會發光、有問號的「謎題礦」可以答題拿「智慧晶石」！<br>晚上魔物會變多，記得蓋房子、插火把。</p>
    <div class="row" style="justify-content:flex-end"><button class="btn" id="hOk">知道了</button></div>`);
  p.querySelector('#hOk').onclick = () => p.close();
}
