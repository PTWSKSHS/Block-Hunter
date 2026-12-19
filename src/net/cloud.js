// 雲端帳號（Firebase）：Google 登入、雲端存檔、答題紀錄、家長連結
// 設計：遊戲平常仍存在本機 localStorage（離線也能玩），雲端是備份與跨裝置同步。
// Firebase SDK 從 gstatic 用動態 import 載入，只有需要登入時才下載，不影響離線遊玩。
import { firebaseConfig, FIREBASE_SDK_VERSION } from './firebaseConfig.js';

const CDN = `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}`;
// 線上世界用的即時資料庫（新加坡）
export const DB_URL = 'https://blockhunter-c4465-default-rtdb.asia-southeast1.firebasedatabase.app';
const HINT_KEY = 'bh_cloud_hint';      // 曾經登入過：下次開啟自動恢復登入狀態
const PART_SIZE = 700000;              // 每份資料最多 70 萬字（Firestore 單筆上限約 1MB）

let fb = null;
let loading = null;
const listeners = new Set();

let requireAllow = true;   // 遊戲：只有允許名單上的帳號能登入；家長管理介面關掉這個檢查
export function setRequireAllow(v) { requireAllow = !!v; }

export const cloud = {
  user: null,       // { uid, name, email, photo }
  blocked: '',      // 剛剛被擋下的帳號名稱（不在允許名單上）
  ready: false,     // 已確認登入狀態
  error: '',
  onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
};
const emit = () => listeners.forEach((fn) => { try { fn(cloud.user); } catch (e) { console.warn(e); } });

// 載入 Firebase（只載一次）
async function load() {
  if (fb) return fb;
  if (!loading) {
    loading = (async () => {
      const [appM, A, F] = await Promise.all([
        import(`${CDN}/firebase-app.js`),
        import(`${CDN}/firebase-auth.js`),
        import(`${CDN}/firebase-firestore.js`),
      ]);
      const app = appM.initializeApp(firebaseConfig);
      const auth = A.getAuth(app);
      const db = F.getFirestore(app);
      fb = { app, auth, db, A, F, appM };
      await new Promise((resolve) => {
        let first = true;
        A.onAuthStateChanged(auth, async (u) => {
          // 帳號由家長管理：不在允許名單上就登出
          if (u && requireAllow) {
            let ok = false;
            try { ok = (await F.getDoc(F.doc(db, `allow/${u.uid}`))).exists(); } catch (e) { ok = false; }
            if (!ok) {
              const who = toUser(u);
              cloud.blocked = who.account || who.name || who.email || '這個帳號';
              await A.signOut(auth);
              return;
            }
          }
          if (u) cloud.blocked = '';
          cloud.user = u ? toUser(u) : null;
          cloud.ready = true;
          try { if (u) localStorage.setItem(HINT_KEY, '1'); else if (!first) localStorage.removeItem(HINT_KEY); } catch (e) { /* 忽略 */ }
          emit();
          if (first) { first = false; resolve(); }
        });
      });
      return fb;
    })().catch((e) => { loading = null; cloud.error = '無法連上雲端（可能沒有網路）'; throw e; });
  }
  return loading;
}

// 帳號密碼登入：Firebase 需要電子郵件格式，把名字轉成一個不會真的收信的假地址
const PW_DOMAIN = 'player.blockhunter.invalid';
const toHex = (t) => Array.from(new TextEncoder().encode(t)).map((b) => b.toString(16).padStart(2, '0')).join('');
const fromHex = (h) => { try { return new TextDecoder().decode(new Uint8Array(h.match(/../g).map((x) => parseInt(x, 16)))); } catch (e) { return ''; } };
export const accountEmail = (name) => `u${toHex(name.trim().toLowerCase())}@${PW_DOMAIN}`;

function toUser(u) {
  const email = (u.email || '').toLowerCase();
  const isPw = email.endsWith('@' + PW_DOMAIN);
  return {
    uid: u.uid,
    name: u.displayName || (isPw ? fromHex(email.slice(1, email.indexOf('@'))) : ''),
    email: isPw ? '' : email,      // 帳號密碼登入沒有真的信箱
    account: isPw ? fromHex(email.slice(1, email.indexOf('@'))) : '',
    photo: u.photoURL || '',
  };
}

// 開啟遊戲時：曾經登入過就在背景恢復登入狀態；沒登入過也在閒置時先載入，
// 這樣按「登入」時可以立刻開彈出視窗（等太久瀏覽器會擋）
export function initCloud() {
  let hint = false;
  try { hint = !!localStorage.getItem(HINT_KEY); } catch (e) { /* 忽略 */ }
  if (hint) load().catch((e) => console.warn('雲端載入失敗', e));
  else {
    cloud.ready = true;
    setTimeout(() => load().catch(() => { /* 離線時不影響遊戲 */ }), 2500);
  }
}

const PW_ERRORS = {
  'auth/email-already-in-use': '這個帳號名稱已經有人用了，換一個吧',
  'auth/invalid-credential': '帳號或密碼不對',
  'auth/wrong-password': '帳號或密碼不對',
  'auth/user-not-found': '找不到這個帳號',
  'auth/weak-password': '密碼至少要 6 個字',
  'auth/too-many-requests': '試太多次了，請等一下再試',
  'auth/network-request-failed': '連不上網路',
  'auth/operation-not-allowed': '帳號密碼登入還沒開放',
  'app/not-allowed': '這個帳號不在家長的名單上，請家長在管理介面建立帳號',
  'auth/requires-recent-login': '請重新登入後再試',
};
export const authErrorText = (e) => PW_ERRORS[e && e.code] || (e && e.message) || '發生錯誤';

// 帳號密碼：註冊與登入
export async function signInPassword(name, password) {
  const { auth, A } = await load();
  cloud.blocked = '';
  await A.signInWithEmailAndPassword(auth, accountEmail(name), password);
  // 等允許名單檢查跑完
  for (let i = 0; i < 40 && !cloud.user && !cloud.blocked; i++) await new Promise((r) => setTimeout(r, 100));
  if (cloud.blocked) { const e = new Error('blocked'); e.code = 'app/not-allowed'; throw e; }
  return cloud.user;
}

// ---------- 家長管理帳號（只有管理者能用；安全規則會再檢查一次） ----------
// 用另一個暫時的 Firebase 連線建立或驗證帳號，才不會把家長自己登出
async function withTempAuth(fn) {
  const { appM, A } = await load();
  const app2 = appM.initializeApp(firebaseConfig, 'tmp' + Date.now());
  const auth2 = A.getAuth(app2);
  try { return await fn(auth2, A); }
  finally { try { await A.signOut(auth2); } catch (e) { /* 忽略 */ } try { await appM.deleteApp(app2); } catch (e) { /* 忽略 */ } }
}
export async function isAdmin() {
  const { db, F } = need();
  try { await F.getDocs(F.query(F.collection(db, 'allow'), F.limit(1))); return true; } catch (e) { return false; }
}
export async function listAccounts() {
  const { db, F } = need();
  const snap = await F.getDocs(F.collection(db, 'allow'));
  const out = [];
  snap.forEach((d) => out.push({ uid: d.id, ...d.data() }));
  return out.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
}
// 允許名單同時寫在 Firestore（存檔、紀錄用）和即時資料庫（線上世界用）
async function rtdbAllow(uid, name) {
  const D = await import(`${CDN}/firebase-database.js`);
  const r = D.ref(D.getDatabase(fb.app, DB_URL), `allow/${uid}`);
  if (name === null) await D.remove(r); else await D.set(r, { n: name || '', t: Date.now() });
}
async function putAllow(uid, data) {
  const { db, F } = need();
  await F.setDoc(F.doc(db, `allow/${uid}`), { ...data, createdAt: Date.now() }, { merge: true });
  await rtdbAllow(uid, data.name);
}
// 建立帳號密碼帳號（已經存在就用密碼驗證），加入允許名單
export async function createAccount(name, password) {
  name = name.trim();
  const uid = await withTempAuth(async (auth2, A) => {
    let cred;
    try {
      cred = await A.createUserWithEmailAndPassword(auth2, accountEmail(name), password);
      await A.updateProfile(cred.user, { displayName: name });
    } catch (e) {
      if (e.code !== 'auth/email-already-in-use') throw e;
      cred = await A.signInWithEmailAndPassword(auth2, accountEmail(name), password);
    }
    return cred.user.uid;
  });
  await putAllow(uid, { name, account: name, type: 'password' });
  return uid;
}
export async function changeAccountPassword(name, oldPw, newPw) {
  await withTempAuth(async (auth2, A) => {
    const cred = await A.signInWithEmailAndPassword(auth2, accountEmail(name), oldPw);
    await A.updatePassword(cred.user, newPw);
  });
}
export async function removeAccount(uid) {
  const { db, F } = need();
  await F.deleteDoc(F.doc(db, `allow/${uid}`));
  await rtdbAllow(uid, null);
}
// 家長自己的 Google 帳號也加進名單（家長也能進遊戲、上線）
export async function allowSelf() {
  await putAllow(cloud.user.uid, { name: cloud.user.name || '家長', email: cloud.user.email, type: 'google' });
  return cloud.user.uid;
}

export async function signIn() {
  // 已經載入就不要 await，避免失去「使用者點擊」而被擋彈出視窗
  const { auth, A } = fb || await load();
  const provider = new A.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    await A.signInWithPopup(auth, provider);
    return cloud.user;
  } catch (e) {
    if (e.code === 'auth/popup-closed-by-user' || e.code === 'auth/cancelled-popup-request') return null;
    if (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment') {
      // GitHub Pages 不是 Firebase 網域，整頁轉址登入在新版瀏覽器會失敗，所以不用轉址
      const err = new Error('瀏覽器擋住了 Google 登入視窗。請允許這個網站開啟彈出視窗再試一次，或改用「帳號密碼登入」。');
      err.code = 'popup-blocked';
      throw err;
    }
    throw e;
  }
}

export async function signOut() {
  try { localStorage.removeItem(HINT_KEY); } catch (e) { /* 忽略 */ }
  if (!fb) { cloud.user = null; emit(); return; }
  await fb.A.signOut(fb.auth);
}

// ---------- 壓縮：JSON → gzip → base64（瀏覽器不支援時直接存 JSON） ----------
function toB64(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
function fromB64(b64) {
  const s = atob(b64);
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}
async function pack(obj) {
  const json = JSON.stringify(obj);
  if (typeof CompressionStream === 'undefined') return { enc: 'json', text: json };
  const stream = new Blob([json]).stream().pipeThrough(new CompressionStream('gzip'));
  return { enc: 'gz64', text: toB64(new Uint8Array(await new Response(stream).arrayBuffer())) };
}
async function unpack(enc, text) {
  if (enc === 'json') return JSON.parse(text);
  const stream = new Blob([fromB64(text)]).stream().pipeThrough(new DecompressionStream('gzip'));
  return JSON.parse(await new Response(stream).text());
}

// ---------- 大資料分段存放：主文件只放摘要，內容放在 parts 子集合 ----------
function need() {
  if (!fb || !cloud.user) throw new Error('尚未登入');
  return fb;
}
async function putBlob(path, obj, meta) {
  const { db, F } = need();
  const { enc, text } = await pack(obj);
  const n = Math.max(1, Math.ceil(text.length / PART_SIZE));
  const ref = F.doc(db, path);
  const old = await F.getDoc(ref);
  const oldN = old.exists() ? (old.data().parts || 0) : 0;
  const batch = F.writeBatch(db);
  for (let i = 0; i < n; i++) batch.set(F.doc(db, `${path}/parts/${i}`), { text: text.slice(i * PART_SIZE, (i + 1) * PART_SIZE) });
  for (let i = n; i < oldN; i++) batch.delete(F.doc(db, `${path}/parts/${i}`));
  batch.set(ref, { ...meta, enc, parts: n, size: text.length, updatedAt: Date.now() });
  await batch.commit();
}
async function getBlob(path) {
  const { db, F } = need();
  const snap = await F.getDoc(F.doc(db, path));
  if (!snap.exists()) return null;
  const meta = snap.data();
  const parts = await Promise.all(Array.from({ length: meta.parts || 0 }, (_, i) => F.getDoc(F.doc(db, `${path}/parts/${i}`))));
  const text = parts.map((p) => (p.exists() ? p.data().text : '')).join('');
  return { meta, data: await unpack(meta.enc, text) };
}
async function deleteBlob(path) {
  const { db, F } = need();
  const ref = F.doc(db, path);
  const snap = await F.getDoc(ref);
  if (!snap.exists()) return;
  const batch = F.writeBatch(db);
  for (let i = 0; i < (snap.data().parts || 0); i++) batch.delete(F.doc(db, `${path}/parts/${i}`));
  batch.delete(ref);
  await batch.commit();
}

// ---------- 存檔 ----------
const savePath = (slot) => `users/${cloud.user.uid}/saves/${slot}`;

export async function listCloudSaves() {
  const { db, F } = need();
  const snap = await F.getDocs(F.collection(db, `users/${cloud.user.uid}/saves`));
  const out = {};
  snap.forEach((d) => { out[d.id] = d.data(); });
  return out;
}
export async function uploadSave(slot, data) {
  await putBlob(savePath(slot), data, { savedAt: data.savedAt || Date.now(), day: data.day || 1, seed: data.seed, name: (data.options && data.options.name) || '' });
}
export async function downloadSave(slot) {
  const r = await getBlob(savePath(slot));
  return r ? r.data : null;
}
export async function deleteCloudSave(slot) { await deleteBlob(savePath(slot)); }

// ---------- 答題紀錄 ----------
export async function uploadRecord(rec) {
  await putBlob(`users/${cloud.user.uid}/data/record`, rec, { answered: rec.answered || 0, recUpdatedAt: rec.updatedAt || 0 });
}
export async function downloadRecord(uid = null) {
  const r = await getBlob(`users/${uid || cloud.user.uid}/data/record`);
  return r ? r.data : null;
}

// ---------- 個人資料與家長連結 ----------
export async function getProfile(uid = null) {
  const { db, F } = need();
  const snap = await F.getDoc(F.doc(db, `users/${uid || cloud.user.uid}`));
  return snap.exists() ? snap.data() : null;
}
// 第一次登入時建立個人資料（guardianEmails 一定要有，家長查詢才會成功）
export async function ensureProfile(extra = {}) {
  const { db, F } = need();
  const ref = F.doc(db, `users/${cloud.user.uid}`);
  const snap = await F.getDoc(ref);
  const base = snap.exists() ? snap.data() : { guardianEmails: [] };
  const next = { guardianEmails: base.guardianEmails || [], googleName: cloud.user.name, email: cloud.user.email, updatedAt: Date.now(), ...extra };
  await F.setDoc(ref, next, { merge: true });
  return { ...base, ...next };
}
export async function setGuardians(emails) {
  const { db, F } = need();
  const clean = [...new Set(emails.map((e) => String(e).trim().toLowerCase()).filter((e) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)))].slice(0, 4);
  await F.setDoc(F.doc(db, `users/${cloud.user.uid}`), { guardianEmails: clean, updatedAt: Date.now() }, { merge: true });
  return clean;
}
// 家長：找出把自己設為家長的孩子帳號
export async function listChildren() {
  const { db, F } = need();
  const q = F.query(F.collection(db, 'users'), F.where('guardianEmails', 'array-contains', cloud.user.email));
  const snap = await F.getDocs(q);
  const out = [];
  snap.forEach((d) => out.push({ uid: d.id, ...d.data() }));
  return out;
}

export async function ensureLoaded() { await load(); return cloud.user; }
