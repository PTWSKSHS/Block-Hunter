// 標題畫面、暫停選單、設定、存檔欄位
import { openPanel, confirmBox, closeAll } from './panel.js';
import { SLOTS, saveSummary, readSave, writeSave, deleteSave, exportSave, importSaveFile } from '../game/save.js';

const SLOT_NAMES = { auto: '自動存檔', 1: '存檔欄 1', 2: '存檔欄 2', 3: '存檔欄 3' };

export function showTitle(game) {
  const hasAuto = !!saveSummary('auto');
  const p = openPanel(`
    <div class="menu-col">
      <h1 class="title-big">方塊獵人</h1>
      <div class="title-sub">小六學習冒險</div>
      ${hasAuto ? '<button class="btn green" id="tContinue">繼續冒險</button>' : ''}
      <button class="btn" id="tNew">開始新冒險</button>
      <button class="btn gray" id="tLoad">讀取存檔</button>
      <button class="btn gray" id="tSettings">設定</button>
      <p class="muted" style="text-align:center;margin-top:14px">${game.input.isTouch ? '左下拖曳移動、右半邊拖曳轉視角' : 'WASD 移動、滑鼠轉視角、左鍵挖掘、右鍵放置、E 背包'}</p>
    </div>`, { closable: false });
  const c = p.querySelector('#tContinue');
  if (c) c.onclick = () => { const d = readSave('auto'); p.close(); game.startFromSave(d); };
  p.querySelector('#tNew').onclick = () => showNewGame(game, p);
  p.querySelector('#tLoad').onclick = () => showSaves(game, 'load', p);
  p.querySelector('#tSettings').onclick = () => showSettings(game);
}

function showNewGame(game, titlePanel) {
  const p = openPanel(`
    <h2>開始新冒險</h2>
    <label class="set">世界種子（同一個數字會產生同樣的世界）<input id="nSeed" type="number" style="width:140px;font-size:18px" value="${Math.floor(Math.random() * 999999)}"></label>
    <p class="muted">開始新冒險不會刪除手動存檔，但會覆蓋「自動存檔」。</p>
    <div class="row" style="justify-content:flex-end"><button class="btn gray" id="nCancel">取消</button><button class="btn green" id="nGo">出發！</button></div>`);
  p.querySelector('#nCancel').onclick = () => p.close();
  p.querySelector('#nGo').onclick = () => {
    const seed = Number(p.querySelector('#nSeed').value) || 1;
    p.close(); titlePanel.close();
    game.startNew(seed);
  };
}

export function showPause(game) {
  const p = openPanel(`
    <div class="menu-col">
      <h2 style="text-align:center">遊戲暫停</h2>
      <button class="btn green" id="pResume">回到遊戲</button>
      <button class="btn" id="pSave">存檔</button>
      <button class="btn gray" id="pLoad">讀取存檔</button>
      <button class="btn gray" id="pBook">錯題本</button>
      <button class="btn gray" id="pDex">冒險圖鑑</button>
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
  p.querySelector('#pSettings').onclick = () => showSettings(game);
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
    if (await confirmBox('回到標題畫面前會先自動存檔，確定嗎？')) { game.autoSave(); location.reload(); }
  };
  return p;
}

export function showSaves(game, mode, titlePanel) {
  const render = () => SLOTS.map((s) => {
    const sum = saveSummary(s);
    const canSave = mode === 'save' && s !== 'auto';
    return `<div class="row" style="justify-content:space-between;background:#1a1d24;padding:8px 12px;border-radius:8px;margin-bottom:6px">
      <div><b>${SLOT_NAMES[s]}</b><div class="muted">${sum ? `第 ${sum.day} 天．${sum.when}．種子 ${sum.seed}` : '（空的）'}</div></div>
      <div>${canSave ? `<button class="btn small" data-save="${s}">存到這裡</button>` : ''}
      ${mode === 'load' && sum ? `<button class="btn small green" data-load="${s}">讀取</button>` : ''}
      ${sum && s !== 'auto' ? `<button class="btn small gray" data-exp="${s}">匯出</button><button class="btn small red" data-del="${s}">刪除</button>` : ''}
      ${sum && s === 'auto' ? `<button class="btn small gray" data-exp="${s}">匯出</button>` : ''}</div></div>`;
  }).join('');
  const p = openPanel(`<h2>${mode === 'save' ? '存檔' : '讀取存檔'}</h2><div id="slotList">${render()}</div>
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
      if (await confirmBox(`確定要刪除「${SLOT_NAMES[b.dataset.del]}」嗎？刪除後無法復原。`, '刪除')) { deleteSave(b.dataset.del); refresh(); }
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

export function showSettings(game) {
  const s = game.settings;
  const p = openPanel(`
    <h2>設定</h2>
    <label class="set">視距（chunk）<span><input type="range" id="sView" min="2" max="10" value="${s.viewDist}"> <b id="sViewV">${s.viewDist}</b></span></label>
    <label class="set">畫面解析度<span><input type="range" id="sRes" min="0.5" max="2" step="0.25" value="${s.pixelRatio}"> <b id="sResV">${s.pixelRatio}</b></span></label>
    <label class="set">視角靈敏度<span><input type="range" id="sSens" min="0.3" max="2.5" step="0.1" value="${s.sensitivity}"> <b id="sSensV">${s.sensitivity}</b></span></label>
    <label class="set">音量<span><input type="range" id="sVol" min="0" max="1" step="0.1" value="${s.volume}"> <b id="sVolV">${s.volume}</b></span></label>
    <label class="set">觸控按鈕大小<span><input type="range" id="sTb" min="56" max="100" step="4" value="${s.touchSize}"> <b id="sTbV">${s.touchSize}</b></span></label>
    <label class="set">觸控按鈕透明度<span><input type="range" id="sTo" min="0.2" max="1" step="0.05" value="${s.touchOpacity}"> <b id="sToV">${s.touchOpacity}</b></span></label>
    <label class="set">顯示觸控按鈕<input type="checkbox" id="sTouch" ${s.showTouch ? 'checked' : ''}></label>
    <label class="set">自動跳上一格高的方塊<input type="checkbox" id="sAuto" ${s.autoJump ? 'checked' : ''}></label>
    <label class="set">顯示座標與 FPS<input type="checkbox" id="sFps" ${s.showInfo ? 'checked' : ''}></label>
    <div class="row" style="justify-content:flex-end"><button class="btn green" id="sOk">完成</button></div>`);
  const bindRange = (id, key, num = true) => {
    const el = p.querySelector('#' + id);
    el.oninput = () => { s[key] = num ? Number(el.value) : el.value; p.querySelector('#' + id + 'V').textContent = el.value; game.applySettings(); };
  };
  bindRange('sView', 'viewDist'); bindRange('sRes', 'pixelRatio'); bindRange('sSens', 'sensitivity');
  bindRange('sVol', 'volume'); bindRange('sTb', 'touchSize'); bindRange('sTo', 'touchOpacity');
  const bindCheck = (id, key) => { const el = p.querySelector('#' + id); el.onchange = () => { s[key] = el.checked; game.applySettings(); }; };
  bindCheck('sTouch', 'showTouch'); bindCheck('sAuto', 'autoJump'); bindCheck('sFps', 'showInfo');
  p.querySelector('#sOk').onclick = () => p.close();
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
      <tr><td>挖掘／攻擊</td><td>按住左鍵</td><td>按住攻擊鍵</td></tr>
      <tr><td>放置／使用</td><td>右鍵（或 F）</td><td>放置鍵或輕點畫面</td></tr>
      <tr><td>閃避翻滾</td><td>Shift</td><td>翻滾鍵</td></tr>
      <tr><td>大絕招</td><td>Q</td><td>大絕鍵</td></tr>
      <tr><td>背包／合成</td><td>E</td><td>背包鍵</td></tr>
      <tr><td>吃東西</td><td>T（手上拿食物按右鍵也可以）</td><td>吃東西鍵</td></tr>
      <tr><td>快捷欄</td><td>1～9、滑鼠滾輪</td><td>點選下方快捷欄</td></tr>
      <tr><td>地圖</td><td>M</td><td>選單 → 地圖</td></tr>
      <tr><td>暫停</td><td>Esc</td><td>選單鍵</td></tr>
    </table>
    <h3>小提示</h3>
    <p style="font-size:16px;line-height:1.6">先用手撿木頭（挖原木）→ 做木板 → 做工作台 → 做木鎬去挖石頭。<br>
    挖到會發光、有問號的「謎題礦」可以答題拿「智慧晶石」！<br>晚上魔物會變多，記得蓋房子、插火把。</p>
    <div class="row" style="justify-content:flex-end"><button class="btn" id="hOk">知道了</button></div>`);
  p.querySelector('#hOk').onclick = () => p.close();
}
