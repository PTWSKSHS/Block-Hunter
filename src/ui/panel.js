// 面板共用工具：開啟／關閉全螢幕面板，並在開啟時暫停遊戲操作
const root = () => document.getElementById('ui');
let stack = [];
let onChange = null;

export function setPanelListener(fn) { onChange = fn; }
export function panelOpen() { return stack.length > 0; }

export function openPanel(html, { cls = '', onClose = null, closable = true } = {}) {
  const bg = document.createElement('div');
  bg.className = 'panel-bg';
  bg.innerHTML = `<div class="panel ${cls}">${html}</div>`;
  root().appendChild(bg);
  const entry = { bg, onClose, closable };
  stack.push(entry);
  if (onChange) onChange(true);
  const panel = bg.firstChild;
  panel.close = () => closePanel(entry);
  // 觸控面板中阻止事件冒泡到畫布
  bg.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true });
  return panel;
}

function closePanel(entry) {
  const i = stack.indexOf(entry);
  if (i < 0) return;
  stack.splice(i, 1);
  entry.bg.remove();
  if (entry.onClose) entry.onClose();
  if (onChange) onChange(stack.length > 0);
}

// 關閉最上層（Esc）
export function closeTop() {
  const e = stack[stack.length - 1];
  if (e && e.closable) { closePanel(e); return true; }
  return false;
}

export function closeAll() {
  while (stack.length) closePanel(stack[stack.length - 1]);
}

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function confirmBox(msg, okText = '確定', cancelText = '取消') {
  return new Promise((resolve) => {
    const p = openPanel(`<p style="font-size:19px;max-width:420px;white-space:pre-line">${esc(msg)}</p>
      <div class="row" style="justify-content:flex-end"><button class="btn gray" data-r="0">${cancelText}</button><button class="btn" data-r="1">${okText}</button></div>`,
    { onClose: () => resolve(false) });
    // 先回傳結果再關閉（關閉時的 onClose 會回傳 false，順序錯了「確定」會失效）
    p.querySelectorAll('button').forEach((b) => b.onclick = () => { resolve(b.dataset.r === '1'); p.close(); });
  });
}
