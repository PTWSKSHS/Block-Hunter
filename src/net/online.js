// 線上世界（M5.6）：登入後進入同一個共用世界，看得到彼此、挖掘放置同步、快捷訊息
// 使用 Firebase Realtime Database（免費方案）。資料結構：
//   allow/{uid}          允許上線的帳號（家長在管理介面登入時自動寫入）
//   online/{uid}         上線玩家的位置與名字（斷線自動刪除）
//   world/d/{cx,cz}/b{i} 線上世界與種子不同的方塊
//   chat/{id}            快捷訊息
import * as THREE from 'three';
import { firebaseConfig, FIREBASE_SDK_VERSION } from './firebaseConfig.js';
import { cloud, ensureLoaded, downloadSave } from './cloud.js';
import { readSave, writeSave } from '../game/save.js';
import { CHUNK_W } from '../engine/blocks.js';

const CDN = `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}`;
import { DB_URL } from './cloud.js';
import { PLAN_KEY, encodePlan, decodePlan, makePlan } from './sharedPlan.js';
import { dressAvatar, unpackLook, titleName, decoratePet } from '../game/lookParts.js';
import { upgradePlan } from '../game/worldPlan.js';
export const ONLINE_SEED = 20261219;
const DAY_LENGTH = 600;                       // 和 main.js 一樣：一天 10 分鐘
const EPOCH = Date.UTC(2026, 11, 19);         // 線上世界的第 1 天
export const QUICK_MSGS = ['來這裡！', '幫幫我！', '好的！', '謝謝！', '一起去打魔物！', '我要下線了，掰掰！'];

let R = null;      // database 模組
let db = null;
let offset = 0;    // 伺服器時間差

async function loadDb() {
  if (db) return db;
  await ensureLoaded();
  const [appM, D] = await Promise.all([import(`${CDN}/firebase-app.js`), import(`${CDN}/firebase-database.js`)]);
  const app = appM.getApp ? appM.getApp() : appM.initializeApp(firebaseConfig);
  R = D;
  db = D.getDatabase(app, DB_URL);
  D.onValue(D.ref(db, '.info/serverTimeOffset'), (s) => { offset = s.val() || 0; });
  return db;
}
const ref = (p) => R.ref(db, p);
export const serverNow = () => Date.now() + offset;

// 線上世界大家共用時間（依伺服器時鐘），回傳 { time: 0~1, day }
export function onlineClock() {
  const t = (serverNow() - EPOCH) / 1000 / DAY_LENGTH;
  return { time: t - Math.floor(t), day: Math.max(1, Math.floor(t) + 1) };
}

// RTDB 可能把數字鍵的物件變成陣列，統一轉回物件
function toDiffs(raw) {
  const out = {};
  for (const [ck, blocks] of Object.entries(raw || {})) {
    if (ck === PLAN_KEY) continue;   // 共用規劃，不是方塊
    const o = {};
    for (const [k, v] of Object.entries(blocks || {})) { if (v !== null && v !== undefined) o[k.replace(/^b/, '')] = v; }
    out[ck] = o;
  }
  return out;
}
function idxToXYZ(ck, i) {
  const [cx, cz] = ck.split(',').map(Number);
  const lx = i % CHUNK_W, lz = Math.floor(i / CHUNK_W) % CHUNK_W, y = Math.floor(i / (CHUNK_W * CHUNK_W));
  return { x: cx * CHUNK_W + lx, y, z: cz * CHUNK_W + lz };
}

// 從自己的冒險帶角色進線上世界：保留名字、背包、等級技能、成就；拿掉只屬於原本世界的東西
function characterFrom(d) {
  const c = JSON.parse(JSON.stringify(d || {}));
  for (const k of ['diffs', 'spawn', 'deathBag', 'furnaces', 'chests', 'bedSpawn', 'shopPos', 'bossState', 'savedAt', 'towns', 'ruins', 'explored', 'terrain', 'layout', 'layoutSig', 'wonders']) delete c[k];
  if (c.temple) delete c.temple.site;
  if (c.player) delete c.player.pos;
  if (c.growth) { c.growth.camps = []; c.growth.campInit = false; }
  return c;
}

// ---------- 其他玩家的角色 ----------
function hashColor(s) {
  let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return new THREE.Color().setHSL((h % 360) / 360, 0.6, 0.5);
}
function nameSprite(text, title = '') {
  const c = document.createElement('canvas'); c.width = 256; c.height = title ? 104 : 64;
  const g = c.getContext('2d');
  if (title) {   // 稱號寫在名字上面
    g.font = 'bold 26px "Microsoft JhengHei", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const tw = Math.min(250, g.measureText(`《${title}》`).width + 12);
    g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect((256 - tw) / 2, 2, tw, 38);
    g.fillStyle = '#ffd84a'; g.fillText(`《${title}》`, 128, 22, 250);
    g.textAlign = 'start'; g.translate(0, 40);
  }
  g.font = 'bold 34px "Microsoft JhengHei", sans-serif';
  const w = Math.min(250, g.measureText(text).width + 24);
  g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect((256 - w) / 2, 8, w, 48);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 128, 33);
  const tex = new THREE.CanvasTexture(c);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  s.scale.set(1.6, c.height / 160, 1); s.center.set(0.5, 0.32 * 64 / c.height); s.renderOrder = 10;
  return s;
}
export class Avatar {
  constructor(scene, uid, name) {
    this.scene = scene;
    const col = this.col = hashColor(uid);
    const mat = (c) => new THREE.MeshLambertMaterial({ color: c });
    const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    this.g = new THREE.Group();
    const body = this.body = box(0.5, 0.7, 0.28, mat(col)); body.position.y = 1.05;
    this.head = box(0.44, 0.44, 0.44, mat(0xf1c9a0)); this.head.position.y = 1.65;
    const hair = this.hair = box(0.46, 0.14, 0.46, mat(0x3a2a1a)); hair.position.y = 0.2; this.head.add(hair);
    const eyeM = mat(0x222222);
    for (const ex of [-0.1, 0.1]) { const e = box(0.07, 0.07, 0.02, eyeM); e.position.set(ex, 0.02, -0.225); this.head.add(e); }
    const limb = (x, y, c) => { const p = new THREE.Group(); p.position.set(x, y, 0); const m = box(0.2, 0.62, 0.22, mat(c)); m.position.y = -0.31; p.add(m); this.g.add(p); return p; };
    this.armL = limb(-0.36, 1.38, col.clone().multiplyScalar(0.8)); this.armR = limb(0.36, 1.38, col.clone().multiplyScalar(0.8));
    this.legL = limb(-0.13, 0.7, 0x2d3e6e); this.legR = limb(0.13, 0.7, 0x2d3e6e);
    this.label = nameSprite(name); this.label.position.y = 2.25;
    this.g.add(body, this.head, this.label);
    scene.add(this.g);
    this.name = name; this.target = new THREE.Vector3(); this.yaw = 0; this.walk = 0; this.seen = 0; this.first = true;
  }
  setTitle(t) { if (t === (this.title || '')) return; this.title = t; const n = this.name; this.name = null; this.setName(n); }
  setName(n) { if (n === this.name) return; this.name = n; this.g.remove(this.label); this.label.material.map.dispose(); this.label.material.dispose(); this.label = nameSprite(n, this.title); this.label.position.y = this.labelY || 2.25; this.g.add(this.label); }
  update(dt) {
    const before = this.g.position.clone();
    if (this.first) { this.g.position.copy(this.target); this.first = false; }
    else this.g.position.lerp(this.target, Math.min(1, dt * 10));
    let dy = this.yaw - this.g.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    this.g.rotation.y += dy * Math.min(1, dt * 10);
    const sp = before.distanceTo(this.g.position) / Math.max(dt, 1e-3);
    this.walk += dt * Math.min(sp, 6) * 2.2;
    const sw = sp > 0.3 ? Math.sin(this.walk) * 0.7 : 0;
    this.armL.rotation.x = sw; this.armR.rotation.x = -sw; this.legL.rotation.x = -sw; this.legR.rotation.x = sw;
    if (this.capeG) this.capeG.rotation.x += (-0.12 - Math.min(sp, 8) * 0.11 - this.capeG.rotation.x) * Math.min(1, dt * 6);   // 跑起來披風會飄
  }
  dispose() { this.scene.remove(this.g); this.g.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); }
}

// ---------- 主程式 ----------
export function setupOnline(game) {
  const on = {
    active: false, uid: null, players: new Map(), unsubs: [], joinAt: 0, lastSend: 0, lastSent: null, markers: [],
  };
  game.onlineState = on;
  let entering = false;

  // 離開線上世界（改玩自己的冒險時）
  function leave() {
    if (!on.active) return;
    on.active = false;
    for (const u of on.unsubs) { try { u(); } catch (e) { /* 忽略 */ } }
    on.unsubs = [];
    R.remove(ref(`online/${on.uid}`)).catch(() => {});
    for (const id of [...on.players.keys()]) removePlayer(id, false);
    for (const mk of on.markers) game.scene.remove(mk.m);
    on.markers = [];
    if (game.world) game.world.onLocalSet = null;
    game.online = false; game.saveSlot = 'auto';
    document.body.classList.remove('online');
    const el = document.getElementById('onlineList'); if (el) el.remove();
  }
  game.leaveOnline = leave;
  // 從線上世界改開自己的冒險：先離線
  const origNew = game.startNew.bind(game), origLoad = game.startFromSave.bind(game);
  game.startNew = (...a) => { if (!entering) leave(); return origNew(...a); };
  game.startFromSave = (...a) => { if (!entering) leave(); return origLoad(...a); };

  // 檢查能不能上線：{ ok, reason }
  game.checkOnline = async () => {
    if (!cloud.user) return { ok: false, reason: 'login' };
    try {
      await loadDb();
      const s = await R.get(ref(`allow/${cloud.user.uid}`));
      return s.exists() ? { ok: true } : { ok: false, reason: 'allow' };
    } catch (e) {
      console.warn('線上世界檢查失敗', e);
      return { ok: false, reason: String(e && e.code || '').includes('PERMISSION') ? 'allow' : 'net' };
    }
  };

  // 讀大家共用的規劃；還沒有就由第一個進來的人存上去（存不上去就照舊，不影響遊玩）
  async function sharedPlan(raw, d, diffs) {
    const got = decodePlan(raw && raw[PLAN_KEY]);
    if (got && got.v >= 2) return got;
    if (raw && raw[PLAN_KEY] && !got) return null;
    try {
      // 還沒有放大過：保護大家蓋過東西的地方，其他地點重新排，存給所有人用
      const up = {}, cur = got || makePlan(game, ONLINE_SEED, d, diffs);
      const next = upgradePlan(game, ONLINE_SEED, cur, {}, diffs);
      for (const [k, v] of Object.entries(encodePlan(next, got ? Object.keys(raw[PLAN_KEY]).length : 0))) up[`${PLAN_KEY}/${k}`] = v;
      await R.update(ref('world/d'), up);
      const s = await R.get(ref(`world/d/${PLAN_KEY}`));   // 以雲端的為準
      return decodePlan(s.val());
    } catch (e) { console.warn('共用規劃存不上去', e); return got; }
  }

  // 進入線上世界
  game.enterOnline = async () => {
    await loadDb();
    const uid = cloud.user.uid;
    const snap = await R.get(ref('world/d'));
    const diffs = toDiffs(snap.val());
    // 角色：線上角色存檔（本機或雲端）→ 沒有就從自己的冒險帶進來 → 都沒有就是新角色
    let d = readSave('online');
    if (!d) { try { d = await downloadSave('online'); } catch (e) { /* 沒有雲端線上存檔 */ } }
    const fresh = !d;
    if (fresh) d = characterFrom(readSave('auto') || { options: { name: cloud.user.name || cloud.user.account || '冒險者' }, inv: null });
    d.seed = ONLINE_SEED; d.diffs = diffs;
    game.sharedPlan = await sharedPlan(snap.val(), d, diffs);
    if (!d.options) d.options = {};
    if (!d.options.name) d.options.name = cloud.user.name || cloud.user.account || '冒險者';
    on.active = true; on.uid = uid; on.joinAt = serverNow();
    game.online = true; game.saveSlot = 'online';
    const clk = onlineClock(); d.time = clk.time; d.day = clk.day;
    entering = true;
    try { if (!d.inv) game.startNew(ONLINE_SEED, { ...d.options, diffs }); else game.startFromSave(d); }
    finally { entering = false; }
    document.body.classList.add('online');
    if (fresh) game.hud.toast(`${d.options.name}，歡迎來到線上世界！你的等級和背包都帶進來了`, 'good');
    attach();
    game.autoSave();
  };

  function attach() {
    const uid = on.uid;
    const me = ref(`online/${uid}`);
    R.onDisconnect(me).remove();
    sendPos(true);
    refreshList();
    // 其他玩家
    on.unsubs.push(R.onChildAdded(ref('online'), (s) => upsert(s.key, s.val())));
    on.unsubs.push(R.onChildChanged(ref('online'), (s) => upsert(s.key, s.val())));
    on.unsubs.push(R.onChildRemoved(ref('online'), (s) => removePlayer(s.key, true)));
    // 方塊同步：別人改了哪個 chunk，就比對差異套用
    const applyChunk = (s) => {
      const ck = s.key, blocks = s.val() || {};
      if (ck === PLAN_KEY) return;
      for (const [k, id] of Object.entries(blocks)) {
        const i = Number(k.replace(/^b/, ''));
        const cur = (game.world.diffs[ck] || {})[i];
        if (cur === id) continue;
        const { x, y, z } = idxToXYZ(ck, i);
        game.world.applyRemote(x, y, z, id);
      }
    };
    on.unsubs.push(R.onChildAdded(ref('world/d'), applyChunk));
    on.unsubs.push(R.onChildChanged(ref('world/d'), applyChunk));
    // 自己改方塊 → 寫上去
    game.world.onLocalSet = (ck, i, id) => { R.set(ref(`world/d/${ck}/b${i}`), id).catch((e) => console.warn('方塊同步失敗', e)); };
    // 快捷訊息
    on.unsubs.push(R.onChildAdded(R.query(ref('chat'), R.orderByChild('t'), R.startAt(on.joinAt - 2000)), (s) => showMsg(s.val())));
  }

  function upsert(id, v) {
    if (!v || id === on.uid) return;
    let p = on.players.get(id);
    if (!p) {
      p = new Avatar(game.scene, id, v.n || '玩家');
      on.players.set(id, p);
      if (on.joinAt && serverNow() - on.joinAt > 3000) game.hud.toast(`${v.n || '有人'} 上線了！`, 'good');
    }
    p.setName(v.n || '玩家');
    p.target.set(v.x || 0, v.y || 0, v.z || 0);
    p.yaw = v.r || 0; p.seen = performance.now();
    // 對方的夥伴
    const pk = v.pk || '', pn = v.pn || '';
    if (p.petKey !== pk + '|' + pn) {
      p.petKey = pk + '|' + pn;
      if (p.pet) { p.pet.dispose(); p.pet = null; }
      if (pk && game.pets) p.pet = game.pets.makeRemote(pk, pn);
    }
    // 稱號與外觀
    const lk = typeof v.lk === 'string' ? v.lk : '';
    if (p.lookRaw !== lk) { p.lookRaw = lk; p.look = unpackLook(lk); p.setTitle(titleName(p.look.t)); dressAvatar(p, p.look); }
    if (p.pet && p.pet.body && p.pet.deco !== p.look.p) { p.pet.deco = p.look.p; decoratePet(p.pet.body, p.look.p); }
    p.riding = !!v.pr;
    p.raw = v;
    game.onNetPlayer && game.onNetPlayer(id, v);
    refreshList();
  }
  function removePlayer(id, announce) {
    const p = on.players.get(id);
    if (!p) return;
    if (announce) game.hud.toast(`${p.name} 下線了`);
    if (p.pet) p.pet.dispose();
    p.dispose(); on.players.delete(id);
    game.onNetPlayerLeft && game.onNetPlayerLeft(id);
    refreshList();
  }
  function refreshList() {
    let el = document.getElementById('onlineList');
    if (!el) {
      el = document.createElement('div'); el.id = 'onlineList';
      document.getElementById('hud').appendChild(el);
    }
    const names = [...on.players.values()].map((p) => p.name);
    el.innerHTML = `🌐 線上：<b>${esc(game.options.name)}</b>${names.map((n) => '、' + esc(n)).join('')}`;
  }
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function sendPos(force) {
    const p = game.player; if (!p || !on.active) return;
    const now = performance.now();
    const cur = { x: +p.pos.x.toFixed(2), y: +p.pos.y.toFixed(2), z: +p.pos.z.toFixed(2), r: +p.yaw.toFixed(2), ...(game.pets ? game.pets.netState() : {}), lk: game.looks ? game.looks.net() : '', ...(game.netExtra ? game.netExtra() : {}) };
    const l = on.lastSent;
    const petChanged = l && (l.pk !== cur.pk || l.pn !== cur.pn || l.lk !== cur.lk || l.pr !== cur.pr);
    if (petChanged) force = true;
    // 合作打頭目：頭目資料有變時，每 0.25 秒送一次
    if (game.netDirty && now - on.lastSend > 250) { force = true; game.netDirty = false; }
    const moved = !l || Math.abs(l.x - cur.x) + Math.abs(l.y - cur.y) + Math.abs(l.z - cur.z) > 0.05 || Math.abs(l.r - cur.r) > 0.05;
    if (!force && !(moved && now - on.lastSend > 200) && now - on.lastSend < 5000) return;
    on.lastSend = now; on.lastSent = cur;
    R.set(ref(`online/${on.uid}`), { ...cur, n: game.options.name, t: R.serverTimestamp() }).catch((e) => console.warn('位置同步失敗', e));
  }

  // 快捷訊息
  game.sendQuickMsg = (m) => {
    if (!on.active) return;
    const p = game.player.pos;
    const msg = { u: on.uid, n: game.options.name, m, t: R.serverTimestamp() };
    if (m === QUICK_MSGS[0]) Object.assign(msg, { x: Math.round(p.x), y: Math.round(p.y), z: Math.round(p.z) });
    R.push(ref('chat'), msg).catch((e) => { console.warn('訊息送出失敗', e); game.hud.toast('訊息送不出去，請檢查網路', 'warn'); });
  };
  function showMsg(v) {
    if (!v || !v.m) return;
    const mine = v.u === on.uid;
    game.hud.toast(`💬 ${mine ? '你' : v.n}：${v.m}`, mine ? '' : 'good');
    if (!mine) game.audio.pickup();
    if (v.x !== undefined && !mine) addMarker(v.x, v.y, v.z);
  }
  function addMarker(x, y, z) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 30, 8, 1, true), new THREE.MeshBasicMaterial({ color: 0x66ccff, transparent: true, opacity: 0.45, depthWrite: false }));
    m.position.set(x + 0.5, y + 15, z + 0.5);
    game.scene.add(m);
    on.markers.push({ m, life: 25 });
  }
  game.openQuickMsg = async () => {
    if (!on.active) return;
    const { openPanel } = await import('../ui/panel.js');
    const p = openPanel(`<h2>💬 快捷訊息</h2><div class="opts">${QUICK_MSGS.map((m, i) => `<button class="opt" data-m="${i}">${m}${i === 0 ? '（會在你的位置顯示光柱）' : ''}</button>`).join('')}</div>
      <div class="row" style="justify-content:flex-end"><button class="btn gray" id="qmClose">關閉</button></div>`);
    p.querySelectorAll('[data-m]').forEach((b) => b.onclick = () => { game.sendQuickMsg(QUICK_MSGS[+b.dataset.m]); p.close(); });
    p.querySelector('#qmClose').onclick = () => p.close();
  };

  game.addUpdater((dt, st) => {
    if (!on.active) return;
    // 共用時間
    const clk = onlineClock();
    if (clk.day !== game.day && game.day) game.hud.toast(`第 ${clk.day} 天的早晨`, 'good');
    game.time = clk.time; game.day = clk.day;
    sendPos(false);
    const now = performance.now();
    for (const [id, p] of on.players) {
      if (now - p.seen > 20000) { removePlayer(id, false); continue; }
      p.update(dt);
      if (p.pet) p.pet.update(dt, p.g.position, p.yaw, p.riding);
    }
    for (let i = on.markers.length - 1; i >= 0; i--) {
      const mk = on.markers[i]; mk.life -= dt;
      if (mk.life <= 0) { game.scene.remove(mk.m); mk.m.geometry.dispose(); mk.m.material.dispose(); on.markers.splice(i, 1); }
    }
    if (st.pressed.has('chat')) game.openQuickMsg();
  });
}
