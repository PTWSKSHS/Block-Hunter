// 本機 ↔ 雲端同步：存檔（自動＋3 欄）、答題紀錄
// 規則：以「存檔時間」新的為準；兩邊都在上次同步後改過時，請玩家選要留哪一份。
import { cloud, listCloudSaves, uploadSave, downloadSave, deleteCloudSave, uploadRecord, downloadRecord, ensureProfile } from './cloud.js';
import { SLOTS, readSave, putLocalSave, deleteSave, setSaveHooks } from '../game/save.js';
import { loadRecord, saveRecord, recordHooks } from '../quiz/quizEngine.js';
import { confirmBox } from '../ui/panel.js';

const OWNER_KEY = 'bh_local_owner';           // 這台裝置的本機存檔屬於哪個帳號
const syncKey = (uid) => `bh_sync_${uid}`;    // 上次同步時各欄位的存檔時間
const SLOT_NAMES = { auto: '自動存檔', 1: '存檔欄 1', 2: '存檔欄 2', 3: '存檔欄 3' };
const AUTO_GAP = 120000;                      // 自動存檔最快每 2 分鐘上傳一次

export const syncState = { busy: false, last: 0, status: '' };
let game = null;
let lastAutoUp = 0;
let pendingAuto = null;
let pendingSlot = 'auto';   // 自動存檔或線上角色存檔（都節流上傳）
let lastRecUp = 0;
let recTimer = null;

const getLS = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const setLS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 忽略 */ } };

function fmt(t) {
  const d = new Date(t || 0);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getMonth() + 1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
function setStatus(s) { syncState.status = s; if (game && game.onSyncStatus) game.onSyncStatus(s); }

// ---------- 答題紀錄合併：歷史紀錄取聯集；錯題本、連對以較新的一份為主 ----------
export function mergeRecords(a, b) {
  if (!a) return b; if (!b) return a;
  const newer = (a.updatedAt || 0) >= (b.updatedAt || 0) ? a : b;
  const older = newer === a ? b : a;
  const seen = new Set();
  const history = [...(a.history || []), ...(b.history || [])]
    .filter((x) => { const k = `${x.t}|${x.id}`; if (seen.has(k)) return false; seen.add(k); return true; })
    .sort((x, y) => x.t - y.t);
  const best = { ...(older.best || {}) };
  for (const [k, v] of Object.entries(newer.best || {})) best[k] = Math.max(best[k] || 0, v);
  return { ...newer, history, best, answered: Math.max(a.answered || 0, b.answered || 0, history.length), updatedAt: Math.max(a.updatedAt || 0, b.updatedAt || 0) };
}

// ---------- 帳號切換：本機存檔屬於別的帳號時 ----------
function localSlots() { return SLOTS.filter((s) => readSave(s)); }

async function checkOwner(uid) {
  const owner = getLS(OWNER_KEY);
  if (!owner || owner === uid) { setLS(OWNER_KEY, uid); return true; }
  if (!localSlots().length) { setLS(OWNER_KEY, uid); return true; }
  const ok = await confirmBox('這台裝置上的存檔屬於另一個帳號。\n要改用「目前登入帳號」的雲端存檔嗎？\n（原本的本機存檔會先另外保留一份備份）', '改用目前帳號', '先登出');
  if (!ok) return false;
  for (const s of SLOTS) {
    const d = readSave(s);
    if (d) { try { localStorage.setItem(`bh_bak_${owner}_${s}`, JSON.stringify(d)); } catch (e) { /* 空間不足就算了 */ } }
    deleteSave(s, { local: true });
  }
  try {
    const rec = localStorage.getItem('bh_quiz_record');
    if (rec) localStorage.setItem(`bh_bak_${owner}_record`, rec);
    localStorage.removeItem('bh_quiz_record');
  } catch (e) { /* 忽略 */ }
  setLS(OWNER_KEY, uid);
  return true;
}

// ---------- 完整同步（登入後、回到標題、手動按「立即同步」） ----------
export async function syncAll({ quiet = false } = {}) {
  if (!cloud.user || syncState.busy) return null;
  syncState.busy = true;
  setStatus('同步中……');
  const uid = cloud.user.uid;
  const result = { up: 0, down: 0, conflicts: 0, aborted: false };
  try {
    if (!(await checkOwner(uid))) { result.aborted = true; return result; }
    const pname = (game && game.options && game.options.name) || ((readSave('auto') || {}).options || {}).name;
    await ensureProfile(pname ? { playerName: pname } : {});
    const remote = await listCloudSaves();
    const last = getLS(syncKey(uid)) || {};
    for (const slot of SLOTS) {
      const local = readSave(slot);
      const lt = local ? local.savedAt || 0 : 0;
      const r = remote[slot];
      const rt = r ? r.savedAt || 0 : 0;
      const base = last[slot] || 0;
      if (!local && !r) continue;
      if (lt === rt) { last[slot] = lt; continue; }
      let use = lt > rt ? 'local' : 'remote';
      // 兩邊都在上次同步之後改過 → 衝突，請玩家選
      if (local && r && lt > base && rt > base && base > 0) {
        result.conflicts++;
        const keepLocal = await confirmBox(
          `「${SLOT_NAMES[slot]}」在兩台裝置都有新進度：\n這台裝置：第 ${local.day || 1} 天（${fmt(lt)}）\n雲端：第 ${r.day || 1} 天（${fmt(rt)}）\n要保留哪一份？`,
          '保留這台裝置的', '改用雲端的');
        use = keepLocal ? 'local' : 'remote';
      }
      if (use === 'local' && local) {
        await uploadSave(slot, local); result.up++; last[slot] = lt;
      } else if (r) {
        const d = await downloadSave(slot);
        if (d) { putLocalSave(slot, d); result.down++; last[slot] = d.savedAt || rt; }
      }
    }
    setLS(syncKey(uid), last);
    // 答題紀錄
    const localRec = loadRecord();
    const remoteRec = await downloadRecord().catch(() => null);
    const hasLocal = localRec.history.length > 0 || Object.keys(localRec.wrong || {}).length > 0;
    const merged = mergeRecords(hasLocal ? localRec : null, remoteRec) || localRec;
    saveRecord(merged, { silent: true });
    if (game && game.quiz) game.quiz.record = merged;
    const remoteLen = remoteRec ? (remoteRec.history || []).length : -1;
    if (hasLocal && (remoteLen !== merged.history.length || (remoteRec.updatedAt || 0) < (merged.updatedAt || 0))) {
      await uploadRecord(merged); result.up++;
    }
    syncState.last = Date.now();
    setStatus(`已同步（${fmt(syncState.last)}）`);
  } catch (e) {
    console.warn('同步失敗', e);
    setStatus('同步失敗，稍後會再試');
    if (!quiet && game && game.hud) game.hud.toast('雲端同步失敗（可能沒有網路），進度仍保存在這台裝置', 'warn');
  } finally {
    syncState.busy = false;
  }
  return result;
}

// ---------- 平常遊玩時的自動上傳 ----------
async function pushSlot(slot, data) {
  if (!cloud.user) return;
  try {
    await uploadSave(slot, data);
    const last = getLS(syncKey(cloud.user.uid)) || {};
    last[slot] = data.savedAt; setLS(syncKey(cloud.user.uid), last);
    syncState.last = Date.now();
    setStatus(`已同步（${fmt(syncState.last)}）`);
  } catch (e) {
    console.warn('上傳存檔失敗', e);
    setStatus('上傳失敗，稍後會再試');
  }
}

export function flushAuto() {
  if (pendingAuto) { const d = pendingAuto; pendingAuto = null; lastAutoUp = Date.now(); pushSlot(pendingSlot, d); }
  flushRecord();
}

function flushRecord() {
  if (!cloud.user) return;
  clearTimeout(recTimer); recTimer = null;
  lastRecUp = Date.now();
  uploadRecord(loadRecord()).catch((e) => console.warn('上傳答題紀錄失敗', e));
}

export function setupSync(g) {
  game = g;
  setSaveHooks({
    write(slot, data) {
      if (!cloud.user) return;
      if (getLS(OWNER_KEY) && getLS(OWNER_KEY) !== cloud.user.uid) return;
      if (slot !== 'auto' && slot !== 'online') { pushSlot(slot, data); return; }
      if (pendingAuto && pendingSlot !== slot) flushAuto();
      pendingAuto = data; pendingSlot = slot;
      if (Date.now() - lastAutoUp > AUTO_GAP) flushAuto();
    },
    del(slot) {
      if (!cloud.user) return;
      deleteCloudSave(slot).catch((e) => console.warn('刪除雲端存檔失敗', e));
      const last = getLS(syncKey(cloud.user.uid)) || {};
      delete last[slot]; setLS(syncKey(cloud.user.uid), last);
    },
  });
  recordHooks.saved = () => {
    if (!cloud.user) return;
    if (Date.now() - lastRecUp > AUTO_GAP) flushRecord();
    else if (!recTimer) recTimer = setTimeout(flushRecord, AUTO_GAP);
  };
  // 切到背景（平板按 Home、切換分頁）時立刻上傳
  // （延後一下，讓遊戲先寫入最新的自動存檔）
  addEventListener('visibilitychange', () => { if (document.hidden) setTimeout(flushAuto, 0); });
}
