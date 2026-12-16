// 存檔：localStorage（自動存檔 + 3 個手動欄位），可匯出／匯入 JSON
const PREFIX = 'bh_save_';
export const SLOTS = ['auto', '1', '2', '3'];

export function readSave(slot) {
  try {
    const s = localStorage.getItem(PREFIX + slot);
    return s ? JSON.parse(s) : null;
  } catch (e) {
    console.warn('讀取存檔失敗', e);
    return null;
  }
}

export function writeSave(slot, data) {
  try {
    data.savedAt = Date.now();
    localStorage.setItem(PREFIX + slot, JSON.stringify(data));
    return true;
  } catch (e) {
    console.warn('寫入存檔失敗（可能空間不足）', e);
    return false;
  }
}

export function deleteSave(slot) {
  try { localStorage.removeItem(PREFIX + slot); } catch (e) { /* 忽略 */ }
}

export function saveSummary(slot) {
  const d = readSave(slot);
  if (!d) return null;
  const date = new Date(d.savedAt || 0);
  const pad = (n) => String(n).padStart(2, '0');
  return {
    when: `${date.getMonth() + 1}/${date.getDate()} ${pad(date.getHours())}:${pad(date.getMinutes())}`,
    day: d.day || 1,
    seed: d.seed,
  };
}

export function exportSave(data) {
  const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  const d = new Date();
  a.download = `方塊獵人存檔_${d.getFullYear()}${d.getMonth() + 1}${d.getDate()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export function importSaveFile() {
  return new Promise((resolve) => {
    const inp = document.createElement('input');
    inp.type = 'file'; inp.accept = '.json,application/json';
    inp.onchange = () => {
      const f = inp.files[0];
      if (!f) return resolve(null);
      const r = new FileReader();
      r.onload = () => { try { resolve(JSON.parse(r.result)); } catch (e) { resolve(null); } };
      r.readAsText(f);
    };
    inp.click();
  });
}

// 設定
const SETTINGS_KEY = 'bh_settings';
export function loadSettings(defaults) {
  try { return { ...defaults, ...(JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {}) }; } catch (e) { return { ...defaults }; }
}
export function storeSettings(s) {
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)); } catch (e) { /* 忽略 */ }
}
