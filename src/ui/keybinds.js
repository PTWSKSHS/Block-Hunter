// 自訂按鍵：每個動作對應一個鍵；瀏覽器（Edge／Chrome）會用到的鍵不能設
import { openPanel, esc } from './panel.js';

export const KEY_ACTIONS = [
  { id: 'forward', name: '前進', def: 'KeyW', hold: true },
  { id: 'back', name: '後退', def: 'KeyS', hold: true },
  { id: 'left', name: '左移', def: 'KeyA', hold: true },
  { id: 'right', name: '右移', def: 'KeyD', hold: true },
  { id: 'jump', name: '跳躍／游泳', def: 'Space', hold: true },
  { id: 'sprint', name: '衝刺（按住）', def: 'KeyR', hold: true },
  { id: 'roll', name: '閃避翻滾', def: 'ShiftLeft' },
  { id: 'ult', name: '大絕招', def: 'KeyQ' },
  { id: 'use', name: '使用（門、傳送點）', def: 'KeyF' },
  { id: 'bag', name: '背包／合成', def: 'KeyE' },
  { id: 'eat', name: '吃東西', def: 'KeyT' },
  { id: 'map', name: '大地圖', def: 'KeyM' },
  { id: 'char', name: '角色', def: 'KeyC' },
  { id: 'skill', name: '技能樹', def: 'KeyK' },
  { id: 'chat', name: '訊息', def: 'Enter' },
  { id: 'fly', name: '飛行（測試用）', def: 'KeyG' },
  { id: 'descend', name: '飛行時往下', def: 'KeyC', hold: true },
  { id: 'ride', name: '騎乘夥伴', def: 'KeyH' },
  { id: 'pet', name: '夥伴', def: 'KeyP' },
  { id: 'sk0', name: '技能快捷 1', def: 'KeyZ' },
  { id: 'sk1', name: '技能快捷 2', def: 'KeyX' },
  { id: 'sk2', name: '技能快捷 3', def: 'KeyV' },
  { id: 'sk3', name: '技能快捷 4', def: 'KeyB' },
  { id: 'sk4', name: '技能快捷 5', def: 'KeyN' },
];

// 不能設的鍵：F1～F12（重新整理、全螢幕、開發者工具、搜尋…）、Ctrl／Alt／Windows（會和其他鍵組成
// 瀏覽器快捷鍵，例如按住 Ctrl 再按 W 會關掉分頁）、Tab、Esc（固定是選單／放開滑鼠）、數字鍵（快捷欄）
export function forbiddenReason(code) {
  if (/^F\d+$/.test(code)) return 'F1～F12 是瀏覽器的功能鍵（重新整理、全螢幕等）';
  if (/^(Control|Alt|Meta|OS)/.test(code)) return 'Ctrl、Alt、Windows 鍵會和其他鍵組成瀏覽器快捷鍵（例如 Ctrl＋W 會關掉分頁）';
  if (code === 'Escape') return 'Esc 固定是「選單／放開滑鼠」';
  if (code === 'Tab') return 'Tab 是瀏覽器切換焦點用的';
  if (/^Digit[0-9]$/.test(code)) return '數字鍵固定是快捷欄';
  if (/^(CapsLock|NumLock|ScrollLock|PrintScreen|Pause|ContextMenu|Backspace|Browser|Media|Audio|Launch|Power|Sleep|WakeUp|Help)/.test(code)) return '這個鍵是系統或瀏覽器用的';
  return '';
}

export function keyLabel(code) {
  if (!code) return '（未設定）';
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Numpad')) return '數字盤 ' + code.slice(6);
  const map = { Space: '空白鍵', ShiftLeft: '左 Shift', ShiftRight: '右 Shift', Enter: 'Enter', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Delete: 'Delete', Insert: 'Insert', Home: 'Home', End: 'End', PageUp: 'PageUp', PageDown: 'PageDown' };
  return map[code] || code;
}

// 目前的對照表：settings.keys 只存改過的
export function currentBinds(settings) {
  const out = {};
  for (const a of KEY_ACTIONS) out[a.id] = (settings.keys && settings.keys[a.id]) || a.def;
  return out;
}

export function showKeybinds(game) {
  const s = game.settings;
  let waiting = null;
  const p = openPanel(`<h2>⌨️ 自訂按鍵</h2>
    <p class="muted">點右邊的按鍵，再按下想要的新按鍵。已經被別的動作用掉的鍵會互換。<br>為了不誤觸瀏覽器功能，F1～F12、Ctrl、Alt、Windows 鍵、Tab、Esc、數字鍵不能設。</p>
    <div id="kbList" class="kb-list"></div>
    <div class="tip" id="kbTip">&nbsp;</div>
    <div class="row" style="justify-content:space-between"><button class="btn small gray" id="kbReset">全部恢復預設</button><button class="btn green" id="kbOk">完成</button></div>`, { onClose: () => { removeEventListener('keydown', onKey, true); } });
  const tip = (t) => { p.querySelector('#kbTip').textContent = t; };
  const render = () => {
    const b = currentBinds(s);
    p.querySelector('#kbList').innerHTML = KEY_ACTIONS.map((a) => `<div class="kb-row"><span>${esc(a.name)}</span><button class="btn small ${waiting === a.id ? 'on' : 'gray'}" data-k="${a.id}">${waiting === a.id ? '請按新按鍵…' : esc(keyLabel(b[a.id]))}</button></div>`).join('');
    p.querySelectorAll('[data-k]').forEach((el) => el.onclick = () => { waiting = el.dataset.k; tip('請按下新的按鍵（按 Esc 取消）'); render(); });
  };
  function onKey(e) {
    if (!waiting) return;
    e.preventDefault(); e.stopPropagation();
    if (e.code === 'Escape') { waiting = null; tip('已取消'); render(); return; }
    const why = forbiddenReason(e.code);
    if (why) { tip(`不能設成「${keyLabel(e.code)}」：${why}`); return; }
    const b = currentBinds(s);
    s.keys = s.keys || {};
    const other = KEY_ACTIONS.find((a) => a.id !== waiting && b[a.id] === e.code);
    if (other) s.keys[other.id] = b[waiting];   // 互換
    s.keys[waiting] = e.code;
    tip(other ? `「${keyLabel(e.code)}」原本是「${other.name}」，已經互換` : `已經設定為「${keyLabel(e.code)}」`);
    waiting = null;
    game.applySettings();
    render();
  }
  addEventListener('keydown', onKey, true);
  p.querySelector('#kbReset').onclick = () => { s.keys = {}; game.applySettings(); tip('已經全部恢復預設'); render(); };
  p.querySelector('#kbOk').onclick = () => p.close();
  render();
}
