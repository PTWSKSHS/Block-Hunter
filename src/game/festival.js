// 節日活動：村莊布置、節日任務（帶材料、問答、祝福）、限定護符與武防、晚上的飛行隊伍／煙火／天燈與掉落的禮物
// 單機：表演出現在玩家眼前；線上：依伺服器時鐘走固定路線，每個人都能撿到自己的一份（不寫進共用世界）
import * as THREE from 'three';
import { openPanel, esc } from '../ui/panel.js';
import { iconURL } from '../ui/icons.js';
import { BLOCKS, BLOCK_BY_KEY, B, SEA_LEVEL } from '../engine/blocks.js';
import { hash2 } from '../engine/noise.js';
import { ITEMS, registerItems } from './items.js';
import { CHARMS } from './growthData.js';
import { askQuestion } from '../quiz/quizUI.js';
import { serverNow } from '../net/online.js';
import { FESTIVALS, activeAt, calendar, festOf } from './festivalData.js';
import { santaTeam, bigTree } from './festivalModels.js';
import { buildModel } from './creatures.js';
import { itemElement } from './elements.js';

const NEED_QUIZ = 3, NEED_GREET = 5;
const NIGHT0 = 0.735, NIGHT1 = 0.935;       // 線上表演的時段（一天的比例）
const SOLO_TIME = 26;                       // 單機：飛過眼前的時間（秒）
const PICK_R = 1.9;
const rnd = (a) => a[Math.floor(Math.random() * a.length)];

export async function setupFestival(game) {
  let content = {};
  try { content = (await (await fetch('data/festivals.json')).json()).festivals || {}; } catch (e) { console.warn('讀不到節日內容', e); }
  for (const c of Object.values(content)) {
    registerItems(c.items || []);
    // 節日防具沒有屬性：修理時跟同一個節日的武器用一樣的屬性
    const el = (c.items || []).map((it) => it.weapon && itemElement(ITEMS[it.id])).find(Boolean);
    for (const it of c.items || []) if (el && (it.type === 'armor' || it.type === 'shield')) ITEMS[it.id].repairEl = el;
    for (const it of c.items || []) if (it.type === 'charm') CHARMS[it.id] = { name: it.name, desc: it.desc || '' };
  }
  const C = (f) => content[f.id] || {};
  const F = game.festival = { d: {}, owed: [], act: [], gifts: [], now: null };
  const q = new URLSearchParams(location.search).get('fest');       // 測試用：網址加 ?test&fest=spring 直接看某個節日
  if (game.testMode && q && festOf(q)) { const f = festOf(q), v = f.date(2027); F.now = Date.UTC(2027, Math.floor(v / 100) - 1, v % 100, 2); }
  const clock = () => F.now || (game.online ? serverNow() : Date.now());

  // ---------- 進度 ----------
  const rec = (o) => (F.d[o.key] ||= { q: 0, g: [], got: 0 });
  game.saveHandlers.push((d) => { d.fest = { d: F.d, owed: F.owed, ever: F.ever }; });
  const reset = (s) => { F.d = (s && s.d) || {}; F.owed = (s && s.owed) || []; F.ever = (s && s.ever) || {}; F.greeted = false; stopShow(); clearGifts(); clearDecor(); };
  game.loadHandlers.push((d) => reset(d.fest));
  game.newGameHandlers.push(() => reset());
  F.ever = {};

  const itemName = (id) => (ITEMS[id] ? ITEMS[id].name : id);
  function give(list) {
    const out = [];
    for (const [id, n] of list) {
      if (!ITEMS[id]) continue;
      const left = game.inv.add(id, n) || 0;
      if (n > left && game.hud.pickup) game.hud.pickup(id, n - left);
      if (left) F.owed.push([id, left]);
      out.push(n > 1 ? `${itemName(id)}×${n}` : itemName(id));
    }
    if (F.owed.length) game.hud.toast('背包滿了，節日禮物先幫你保管，空出位置就會放進背包', 'warn');
    return out.join('、');
  }
  // 限定裝備：依序送還沒拿過的；都拿過就換成智慧晶石
  function special(f, charm) {
    const c = C(f), list = charm ? [c.charm] : c.specials || [];
    const id = list.find((x) => x && ITEMS[x] && !F.ever[x]);
    if (!id) return ['wisdom_gem', 3];
    F.ever[id] = 1;
    return [id, 1];
  }

  // ---------- 村莊布置 ----------
  let decor = null, decorKey = '';
  function clearDecor() { if (decor) { game.scene.remove(decor); dispose(decor); decor = null; } decorKey = ''; }
  function buildDecor(t, f) {
    const g = new THREE.Group(); g.position.set(t.x + 0.5, t.y + 1, t.z + 0.5);
    const poles = [], bulbs = [];
    // 橫跨道路的彩燈串，加上廣場四周一圈
    const string = (a, b, sag = 0.9) => {
      const n = Math.max(4, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.75));
      for (let i = 1; i < n; i++) { const k = i / n; bulbs.push([a[0] + (b[0] - a[0]) * k, 4 - sag * 4 * k * (1 - k), a[1] + (b[1] - a[1]) * k]); }
    };
    for (let d = 8; d <= t.r - 3; d += 6) for (const s of [-1, 1]) {
      poles.push([d * s, -2.4], [d * s, 2.4], [-2.4, d * s], [2.4, d * s]);
      string([d * s, -2.4], [d * s, 2.4]); string([-2.4, d * s], [2.4, d * s]);
    }
    const c = [[-4.6, -4.6], [4.6, -4.6], [4.6, 4.6], [-4.6, 4.6]];
    c.forEach((p, i) => { poles.push(p); string(p, c[(i + 1) % 4], 0.6); });
    const M = new THREE.Matrix4(), col = new THREE.Color();
    const pm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 4.1, 0.14), new THREE.MeshLambertMaterial({ color: 0x6b4a2c }), poles.length);
    poles.forEach(([x, z], i) => pm.setMatrixAt(i, M.makeTranslation(x, 2.05, z)));
    const [w, h, d] = f.hang;
    const bm = new THREE.InstancedMesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial(), bulbs.length);
    bulbs.forEach(([x, y, z], i) => { bm.setMatrixAt(i, M.makeTranslation(x, y - h / 2, z)); bm.setColorAt(i, col.setHex(f.colors[i % f.colors.length])); });
    pm.frustumCulled = bm.frustumCulled = false;
    g.add(pm, bm);
    // 廣場的大擺飾，旁邊放幾個小的
    const big = f.id === 'xmas' ? bigTree() : decoMesh(f.center, 4); big.position.set(-3.3, 0, 3.3); g.add(big);
    for (const [x, z, r] of [[-1.7, 3.6, 0.3], [-3.6, 1.6, 1.2], [-4.6, 3.8, 2.2]]) { const m = decoMesh(f.id === 'xmas' ? 'deco_gift' : f.center, 1); m.position.set(x, 0, z); m.rotation.y = r; g.add(m); }
    return g;
  }
  // 村民戴上節日帽子（village.js 做好村民後呼叫）
  F.dress = (g) => {
    const f = F.act.map((o) => o.f).find((x) => x.hat);
    if (!f || g.userData.ownHat) return;   // 獵戶一直戴著自己的彼得潘帽
    const [main, brim, tip] = f.hat, y = Math.max(1.8, g.userData.top - 0.12), hat = new THREE.Group();
    const box = (w, h, d, c, x, yy, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color: c })); m.position.set(x, yy, z); hat.add(m); };
    box(0.54, 0.1, 0.54, brim, 0, 0, 0); box(0.44, 0.16, 0.44, main, 0, 0.12, 0); box(0.3, 0.14, 0.3, main, 0.03, 0.26, 0); box(0.16, 0.12, 0.16, main, 0.08, 0.38, 0); box(0.12, 0.12, 0.12, tip, 0.14, 0.47, 0);
    hat.position.y = y; g.add(hat); g.userData.top = y + 0.5;
  };

  // ---------- 掉落的禮物 ----------
  function clearGifts() { [...F.gifts].forEach(dropGift); }
  function dropGift(g) { game.scene.remove(g.m); dispose(g.m); F.gifts = F.gifts.filter((x) => x !== g); }
  function addGift(o) {      // o：{ f, id, big, from, to, fall（已經落下幾秒） }
    const m = new THREE.Group(), s = o.big ? 1.7 : 1.05;
    const box = decoMesh(o.f.drop, s, o.f.id === 'xmas' && !o.big ? [0xd8343a, 0x2f8a3c, 0x4a7ae0, 0x9a62d8][o.n % 4] : null);
    const chute = new THREE.Mesh(new THREE.ConeGeometry(1.1 * s, 0.6 * s, 8, 1, true), new THREE.MeshBasicMaterial({ color: o.f.colors[o.n % o.f.colors.length], side: THREE.DoubleSide }));
    chute.position.y = 2.1 * s;
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.12 * s, 0.12 * s, o.big ? 30 : 16, 6, 1, true), new THREE.MeshBasicMaterial({ color: o.big ? 0xffd84a : o.f.colors[o.n % o.f.colors.length], transparent: true, opacity: 0.4, depthWrite: false }));
    beam.position.y = (o.big ? 15 : 8) + 1.6 * s; beam.visible = false;
    m.add(box, chute, beam); m.position.copy(o.from); game.scene.add(m);
    const g = { ...o, m, box, chute, beam, t: o.fall || 0, dur: Math.max(2, (o.from.y - o.to.y) / 5), life: 0 };
    F.gifts.push(g);
    return g;
  }
  function updateGifts(dt) {
    const p = game.player.pos;
    for (const g of [...F.gifts]) {
      g.t += dt;
      const k = Math.min(1, g.t / g.dur);
      if (k < 1) { g.m.position.lerpVectors(g.from, g.to, k); g.m.rotation.y += dt; g.chute.rotation.z = Math.sin(g.t * 3) * 0.15; continue; }
      if (!g.down) { g.down = true; g.m.position.copy(g.to); g.chute.visible = false; g.beam.visible = true; }
      g.life += dt; g.box.position.y = 0.12 + Math.sin(g.life * 2.4) * 0.08; g.box.rotation.y = g.life * 0.6;
      if (g.life > 300 && !g.net) { dropGift(g); continue; }
      if (Math.hypot(p.x - g.to.x, p.z - g.to.z) < PICK_R && Math.abs(p.y - g.to.y) < 2.6) open(g);
    }
  }
  function open(g) {
    const o = F.act.find((x) => x.f === g.f);
    if (!o) return dropGift(g);
    const S = rec(o), c = C(g.f), D = nightNo();
    if (g.net) { if (S.cd !== g.D) { S.cd = g.D; S.cl = []; } S.cl.push(g.id); }
    dropGift(g); S.got++;
    game.particles.colorBurst(g.to.x, g.to.y + 0.6, g.to.z, g.f.colors[g.n % g.f.colors.length], g.big ? 30 : 12, 5, 0.7);
    let list;
    if (g.big && S.sp !== D) { S.sp = D; list = [special(g.f), ['gold_coin', 5]]; }
    else if (g.big) list = [['wisdom_gem', 2], ['gold_coin', 5]];
    else if (S.got > 60) list = [[c.food || 'apple', 1]];             // 同一個節日撿太多之後只剩點心，避免一直刷
    else list = [[c.food || 'apple', 1], rnd([['gold_coin', 2], ['gold_coin', 3], ['mana_potion', 1], ['wisdom_gem', 1], [g.f.center, 1], ...(g.f.id === 'xmas' ? [['deco_gift', 1]] : [])])];
    const txt = give(list);
    game.audio.correct(); game.hud.toast(`${g.f.icon} 打開${g.big ? '大禮物' : '禮物'}：${txt}`, g.big ? 'big' : 'good');
  }
  F.marks = () => F.gifts.filter((g) => g.down).map((g) => ({ x: g.to.x, z: g.to.z, icon: '🎁', name: g.big ? '大禮物' : '' }))
    .concat(net ? net.stops.map((t, i) => ({ x: t.x, z: t.z, icon: net.f.icon, name: `${t.name}（${i ? '後半夜' : '前半夜'}）` })) : []);

  // ---------- 表演：共用零件 ----------
  let team = null, solo = null, net = null, bellT = 0, burstT = 0, sparkT = 0;
  const bursts = [], lamps = [];
  const nightNo = () => (game.time < 0.4 ? game.day - 1 : game.day);
  const teamName = (f) => C(f).team || (f.id === 'xmas' ? '聖誕老公公' : f.show === 'flyer' ? '節日飛行隊' : f.show === 'fireworks' ? '節日煙火' : '祈福天燈');

  function makeTeam(f) {
    if (team && team.f === f) return team;
    removeTeam();
    const g = new THREE.Group(); let anims = [], tick = null;
    if (f.id === 'xmas') { const s = santaTeam(); g.add(s.group); tick = s.update; }
    else if (C(f).flyer && C(f).flyer.parts) { anims = buildModel({ hittables: [] }, { model: C(f).flyer }, g) || []; tick = (t) => { for (const a of anims) { const s = Math.sin(t * 5 + a.phase); if (a.anim === 'wingFlap') a.pivot.rotation.z = s * 0.5 * a.side; else if (a.anim === 'tailWag') a.pivot.rotation.y = s * 0.3; else a.pivot.rotation.x = s * 0.4; } }; }
    else g.add(decoMesh(f.center, 5));
    if (C(f).flyer) g.scale.setScalar(1.5);   // 資料裡的飛行隊約 6 格長，放大才看得清楚
    // 夜晚也看得清楚：讓顏色自己微微發光（複製材質，不影響別人共用的）
    g.traverse((o) => { if (o.isMesh) { o.frustumCulled = false; if (o.material.emissive) { o.material = o.material.clone(); o.material.emissive.copy(o.material.color).multiplyScalar(0.4); } } });
    game.scene.add(g);
    return (team = { f, g, tick, t: 0, last: new THREE.Vector3(), dir: new THREE.Vector3(0, 0, 1), fresh: true });
  }
  function removeTeam() { if (team) { game.scene.remove(team.g); dispose(team.g); team = null; } }
  function moveTeam(pos, dt) {
    team.t += dt;
    if (!team.fresh) {
      const v = pos.clone().sub(team.last);
      if (v.lengthSq() > 1e-6) team.dir.lerp(v.normalize(), Math.min(1, dt * 5)).normalize();
    } else team.fresh = false;
    team.last.copy(pos); team.g.position.copy(pos);
    team.g.lookAt(pos.clone().add(team.dir));
    team.g.position.y += Math.sin(team.t * 2) * 0.35;
    team.tick && team.tick(team.t, game.camera.position);
    if ((sparkT -= dt) <= 0) { sparkT = 0.09; const b = pos.clone().addScaledVector(team.dir, -4); if (b.distanceTo(game.player.pos) < 160) game.particles.colorBurst(b.x, b.y, b.z, rnd([0xffe28a, 0xffffff, ...team.f.colors]), 1, 1.5, 1.4); }
    if ((bellT -= dt) <= 0) { bellT = 0.42; const d = pos.distanceTo(game.player.pos); if (d < 110) bell(1 - d / 110); }
  }
  // 雪橇鈴鐺：兩個很短的高音（程式合成）
  function bell(v) {
    const a = game.audio, ctx = a.ensure && a.ensure();
    if (!ctx || a.volume <= 0) return;
    for (const [f, dt] of [[2093, 0], [2637, 0.07], [3136, 0.14]]) {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + dt;
      o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.06 * v * a.volume + 0.0002, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.32);
    }
  }
  function firework(at, f) {
    const n = game.input.isTouch ? 60 : 110, pos = new Float32Array(n * 3), vel = [], sp = 7 + Math.random() * 5;
    for (let i = 0; i < n; i++) { const v = new THREE.Vector3(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1).normalize().multiplyScalar(sp * (0.75 + Math.random() * 0.3)); vel.push(v); pos.set([at.x, at.y, at.z], i * 3); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const m = new THREE.Points(geo, new THREE.PointsMaterial({ color: rnd(f.colors), size: 0.9, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    m.frustumCulled = false; game.scene.add(m); bursts.push({ m, vel, t: 0 });
    const a = game.audio; if (a.sfx && at.distanceTo(game.player.pos) < 140) a.play('bigHit', { pitch: 0.5 + Math.random() * 0.2 });
  }
  function updateFx(dt) {
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i], p = b.m.geometry.attributes.position; b.t += dt;
      b.vel.forEach((v, k) => { v.multiplyScalar(1 - dt * 0.9); v.y -= dt * 3.2; p.setXYZ(k, p.getX(k) + v.x * dt, p.getY(k) + v.y * dt, p.getZ(k) + v.z * dt); });
      p.needsUpdate = true; b.m.material.opacity = Math.max(0, 1 - b.t / 2);
      if (b.t > 2) { game.scene.remove(b.m); dispose(b.m); bursts.splice(i, 1); }
    }
    for (let i = lamps.length - 1; i >= 0; i--) {
      const l = lamps[i]; l.t += dt; l.m.position.y += dt * 1.5; l.m.position.x += Math.sin(l.t * 0.6 + l.ph) * dt * 0.5;
      if (l.t > 34) { game.scene.remove(l.m); dispose(l.m); lamps.splice(i, 1); }
    }
  }
  // 在 at 附近放煙火或天燈
  function skyShow(f, at, dt) {
    if ((burstT -= dt) > 0) return;
    if (f.show === 'fireworks') { burstT = 0.5 + Math.random() * 0.9; if (bursts.length < 5) firework(at.clone().add(new THREE.Vector3((Math.random() - 0.5) * 34, Math.random() * 12, (Math.random() - 0.5) * 34)), f); }
    else if (f.show === 'lanterns') {
      burstT = 0.7; if (lamps.length > 36) return;
      const m = new THREE.Group(), c = rnd(f.colors);
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.4, 1.1, 8), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.9 })), k = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 0.3), new THREE.MeshBasicMaterial({ color: 0xfff4b0 })); k.position.y = -0.55;
      m.add(b, k); const a = Math.random() * Math.PI * 2, r = 6 + Math.random() * 20;
      m.position.set(at.x + Math.cos(a) * r, at.y - 16, at.z + Math.sin(a) * r); game.scene.add(m); lamps.push({ m, t: 0, ph: a });
    }
  }
  function stopShow() {
    removeTeam(); solo = net = null;
    for (const l of [...bursts, ...lamps]) { game.scene.remove(l.m); dispose(l.m); }
    bursts.length = lamps.length = 0;
  }

  // ---------- 單機：飛過玩家眼前 ----------
  // 角度慢慢跟著玩家的視線轉，所以一定看得到；六到七份禮物掉在玩家前方
  const fwd = (yaw) => [-Math.sin(yaw), -Math.cos(yaw)];
  function landing(yaw, r) {
    const p = game.player.pos;
    for (let i = 0; i < 40; i++) {
      const a = yaw + (Math.random() - 0.5) * 1.9, d = i < 25 ? r + Math.random() * 4 : 3 + Math.random() * 12, [fx, fz] = fwd(a);
      const x = Math.floor(p.x + fx * d), z = Math.floor(p.z + fz * d), y = game.world.surfaceY(x, z);
      if (y <= 0 || Math.abs(y - p.y) > 7) continue;
      const below = game.world.getBlock(x, y - 1, z), at = game.world.getBlock(x, y, z);
      if (/leaves/.test(BLOCKS[below].key) || at === B.WATER || at === B.LAVA || (y <= SEA_LEVEL && at !== B.AIR)) continue;
      return new THREE.Vector3(x + 0.5, y, z + 0.5);
    }
    return null;
  }
  function soloStep(o, dt) {
    const p = game.player, f = o.f, S = rec(o), D = nightNo(), night = game.time > NIGHT0 && game.time < 0.95;
    if (!solo) {
      if (!night || S.night === D || game.dead) return;
      const sky = game.world.surfaceY(Math.floor(p.pos.x), Math.floor(p.pos.z)) <= p.pos.y + 2.2;
      const fighting = game.boss && game.boss.alive && game.boss.pos.distanceTo(p.pos) < 40;
      if (!sky || p.headInWater || fighting) {
        if (!sky && !fighting && game.time > 0.8 && S.hint !== D) { S.hint = D; game.hud.toast(`${f.icon} 外面傳來${f.show === 'flyer' ? '叮叮噹的鈴鐺聲' : '熱鬧的聲音'}……快到看得見天空的地方！`, 'big'); }
        return;
      }
      S.night = D;
      solo = { o, t: 0, yaw: p.yaw, side: Math.random() < 0.5 ? 1 : -1, drops: [0.3, 0.38, 0.46, 0.52, 0.58, 0.66, 0.74], n: 0 };
      game.hud.toast(f.show === 'flyer' ? `${f.icon} 叮叮噹……${teamName(f)}來了，快抬頭看天空！` : `${f.icon} ${teamName(f)}開始了，快抬頭看天空！`, 'big');
    }
    if (solo.o.key !== o.key) return;
    solo.t += dt;
    const k = solo.t / (SOLO_TIME * 0.77);      // 0～1 橫越眼前，之後飛走
    let dy = p.yaw - solo.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    solo.yaw += Math.max(-0.7 * dt, Math.min(0.7 * dt, dy));
    const m = 2 * k - 1, az = solo.yaw + solo.side * -m * 0.85, r = 27 + 55 * m * m * m * m, [fx, fz] = fwd(az);
    const pos = new THREE.Vector3(p.pos.x + fx * r, p.pos.y + 15 + 14 * m * m, p.pos.z + fz * r);
    const gy = game.world.surfaceY(Math.floor(pos.x), Math.floor(pos.z)); if (gy > 0) pos.y = Math.max(pos.y, gy + 6);
    if (f.show === 'flyer') { makeTeam(f); moveTeam(pos, dt); }
    else { const [cx, cz] = fwd(solo.yaw); if (k < 1.2) skyShow(f, new THREE.Vector3(p.pos.x + cx * 34, p.pos.y + 20, p.pos.z + cz * 34), dt); }
    while (solo.drops.length && k >= solo.drops[0]) {
      solo.drops.shift(); const n = solo.n++, to = landing(solo.yaw, 6 + n * 1.2);
      if (to) addGift({ f, id: 's' + n, n, big: n === 3, from: pos.clone().add(new THREE.Vector3(0, -1.5, 0)), to });
    }
    if (solo.t > SOLO_TIME) { solo = null; removeTeam(); }
  }

  // ---------- 線上：固定路線 ----------
  // 每晚先到青苔村繞圈，再飛到另一座村鎮（每晚輪流），位置只由時鐘決定，所以大家看到一樣的
  function route(D) {
    const T = [...(game.towns || [])], a = T.find((t) => t.id === 'spawn') || T[0], rest = T.filter((t) => t !== a).sort((x, y) => (x.id < y.id ? -1 : 1));
    return a ? [a, rest.length ? rest[((D % rest.length) + rest.length) % rest.length] : a] : null;
  }
  function netPos(st, u) {
    const ring = (t, a) => new THREE.Vector3(t.x + Math.cos(a) * 26, t.y + 17, t.z + Math.sin(a) * 26);
    const h = Math.atan2(st[1].z - st[0].z, st[1].x - st[0].x);
    if (u < 0.38) return ring(st[0], h - (0.38 - u) / 0.38 * Math.PI * 3.6);
    if (u < 0.55) { const k = (u - 0.38) / 0.17, s = k * k * (3 - 2 * k), v = ring(st[0], h).lerp(ring(st[1], h + Math.PI), s); v.y = Math.max(v.y, 40) + Math.sin(k * Math.PI) * 30; if (k < 0.1 || k > 0.9) { const e = k < 0.1 ? k * 10 : (1 - k) * 10, base = (k < 0.1 ? st[0] : st[1]).y + 17; v.y = base + (v.y - base) * e; } return v; }
    return ring(st[1], h + Math.PI + (u - 0.55) / 0.45 * Math.PI * 4);
  }
  function netDrops(f, st, D) {
    // 落點都在道路上，一定走得到
    const out = [], seed = (game.seed | 0) + D * 31;
    st.forEach((t, s) => {
      for (let i = 0; i < 9; i++) {
        const d = (3 + Math.floor(hash2(seed, i, s * 7 + 1) * (t.r - 5))) * (hash2(seed, i, s * 7 + 2) < 0.5 ? -1 : 1), w = Math.floor(hash2(seed, i, s * 7 + 3) * 3) - 1, x = hash2(seed, i, s * 7 + 4) < 0.5;
        out.push({ f, D, net: true, id: `${s}-${i}`, n: i, big: i === 4, u: (s ? 0.58 : 0.04) + i * (s ? 0.042 : 0.034), to: new THREE.Vector3(t.x + (x ? d : w) + 0.5, t.y + 1, t.z + (x ? w : d) + 0.5) });
      }
    });
    return out;
  }
  let netT = 0;
  function netStep(o, dt) {
    const D = nightNo(), f = o.f, late = game.time < 0.25, on = game.time >= NIGHT0 || late, S = rec(o);
    if (game.time > 0.66 && game.time < NIGHT0 && F.told !== D) {
      const st = route(game.day); F.told = D;
      if (st) game.hud.toast(`${f.icon} 今晚${teamName(f)}會先到「${st[0].name}」，再到「${st[1].name}」`, 'big');
    }
    if (!on) { if (net) { net = null; removeTeam(); [...F.gifts].filter((g) => g.net).forEach(dropGift); } return; }
    if (!net || net.D !== D || net.f !== f) { const st = route(D); if (!st) return; removeTeam(); net = { D, f, stops: st, drops: netDrops(f, st, D) }; }
    const u = late ? 1 : (game.time - NIGHT0) / (NIGHT1 - NIGHT0), pos = netPos(net.stops, Math.min(1, u)), pp = game.player.pos;
    if (u < 1) {
      if (f.show === 'flyer') { if (pos.distanceTo(pp) < 380) { makeTeam(f); moveTeam(pos, dt); } else removeTeam(); }
      else { const t = net.stops[u < 0.5 ? 0 : 1]; if (Math.hypot(t.x - pp.x, t.z - pp.z) < 120) skyShow(f, new THREE.Vector3(t.x, t.y + 26, t.z), dt); }
    } else removeTeam();
    if ((netT -= dt) > 0) return;
    netT = 0.25;
    const cl = S.cd === D ? S.cl : [];
    for (const d of net.drops) {
      if (u < d.u || cl.includes(d.id) || F.gifts.some((g) => g.net && g.id === d.id) || Math.hypot(d.to.x - pp.x, d.to.z - pp.z) > 90) continue;
      const to = d.to.clone(), y = game.world.isReady(Math.floor(to.x), Math.floor(to.z)) ? game.world.surfaceY(Math.floor(to.x), Math.floor(to.z)) : -1;
      if (y > 0 && Math.abs(y - to.y) < 4) to.y = y;
      const from = netPos(net.stops, d.u), fall = (u - d.u) * (NIGHT1 - NIGHT0) * 600;
      from.y = f.show === 'flyer' ? from.y - 1.5 : to.y + 22; if (f.show !== 'flyer') { from.x = to.x; from.z = to.z; }
      addGift({ ...d, from, to, fall: late ? 999 : fall });
    }
  }

  // ---------- 每格更新 ----------
  let check = 0, world = null;
  game.addUpdater((dt) => {
    if (!game.world || !game.player) return;
    if (world !== game.world) { world = game.world; stopShow(); clearGifts(); clearDecor(); }
    if ((check -= dt) <= 0) {
      check = 1;
      const was = F.act.map((o) => o.key).join();
      F.act = activeAt(clock());
      const now = F.act.map((o) => o.key).join();
      if (was !== now) { F.greeted = false; stopShow(); clearGifts(); if (game.village) game.village.spawnedFor = '（重新打扮）'; }
      // 太久以前的節日紀錄不用留
      if (was !== now) { const y = new Date(clock()).getUTCFullYear(); for (const k of Object.keys(F.d)) if (+k.slice(-4) < y - 1) delete F.d[k]; }
      if (!F.greeted && F.act.length && game.running) {
        F.greeted = true;
        const o = F.act[0];
        setTimeout(() => game.hud.toast(`${o.f.icon} ${o.f.name}活動進行中！${o.left ? `還有 ${o.left} 天結束` : '今天是最後一天'}。到村鎮看看，晚上記得抬頭看天空`, 'big'), 6500);
      }
      // 村莊布置：靠近才做
      const t = F.act.length && (game.towns || []).find((v) => Math.hypot(v.x - game.player.pos.x, v.z - game.player.pos.z) < v.r + 50), key = t ? t.id + now : '';
      if (key !== decorKey) { clearDecor(); if (t) { decor = buildDecor(t, F.act[0].f); game.scene.add(decor); } decorKey = key; }
      if (F.owed.length && game.inv.slots.some((s) => !s)) { const l = F.owed; F.owed = []; give(l); }
    }
    updateGifts(dt); updateFx(dt);
    const o = F.act[0];
    if (!o) return;
    if (game.online) netStep(o, dt); else soloStep(o, dt);
  });

  // ---------- 村民對話 ----------
  F.line = () => { const o = F.act[0], l = o && C(o.f).lines; return l && l.length && Math.random() < 0.45 ? rnd(l) : o && Math.random() < 0.25 ? `${o.f.greet}！` : ''; };
  F.buttons = (n) => F.act.flatMap((o) => {
    const S = rec(o), out = [];
    if (!S.g.includes(n.fid) && S.g.length < NEED_GREET) out.push([`fest:greet:${o.key}`, `${o.f.icon} 說「${o.f.greet}」`]);
    out.push([`fest:open:${o.key}`, `${o.f.icon} ${o.f.name}任務`]);
    return out;
  });
  F.act_ = (a, n, back) => {
    const [, what, key] = a.split(':'), o = F.act.find((x) => x.key === key);
    if (!o) return;
    if (what === 'open') return F.open(o);
    const S = rec(o);
    if (!S.g.includes(n.fid)) { S.g.push(n.fid); give([['gold_coin', 1]]); }
    back(`${o.f.greet}！${S.g.length < NEED_GREET ? '這枚金幣給你，也去祝福其他人吧！' : '你把祝福送給大家了，謝謝你！'}（祝福 ${Math.min(S.g.length, NEED_GREET)}／${NEED_GREET}）`);
  };

  // ---------- 節日面板 ----------
  const bringOf = (f) => C(f).bring || { text: '布置村莊', items: [['planks', 8], ['torch', 4]] };
  F.open = (o0) => {
    const list = F.act, o = o0 || list[0], cal = calendar(clock());
    const calHTML = `<h3 style="margin:12px 0 6px">📅 節日曆</h3><div class="fe-cal">${cal.map((c) => `<div class="${c.on ? 'on' : ''}"><b>${c.f.icon} ${c.f.name}</b><span>${c.from}～${c.to}</span><i>${c.on ? '進行中' : `${c.wait} 天後`}</i></div>`).join('')}</div>`;
    let body = '<p>現在沒有節日活動。節日前兩天到後一天，村鎮會掛上布置，晚上還有特別的表演！</p>';
    if (o) {
      const f = o.f, S = rec(o), c = C(f), br = bringOf(f), have = br.items.every(([id, n]) => game.inv.count(id) >= n);
      const s1 = !!S.b, s2 = S.q >= NEED_QUIZ, s3 = S.g.length >= NEED_GREET, all = s1 && s2 && s3;
      const row = (ok, t, sub, btn) => `<div class="fe-row ${ok ? 'ok' : ''}"><i>${ok ? '✔' : '○'}</i><div><b>${t}</b><div class="muted">${sub}</div></div>${ok ? '' : btn || ''}</div>`;
      const gifts = [c.charm, ...(c.specials || [])].filter((id) => ITEMS[id]);
      body = `<p style="font-size:17px;margin:4px 0">${esc(c.story || `${f.name}到了，一起幫忙布置村子吧！`)}</p>
        ${list.length > 1 ? `<div class="row">${list.map((x) => `<button class="btn small ${x === o ? '' : 'gray'}" data-f="${x.key}">${x.f.icon} ${x.f.name}</button>`).join('')}</div>` : ''}
        ${row(s1, `帶材料：${esc(br.text)}`, br.items.map(([id, n]) => `<span style="color:${game.inv.count(id) >= n ? '#7fe08a' : '#ff9a8a'}">${esc(itemName(id))} ${game.inv.count(id)}／${n}</span>`).join('　'), `<button class="btn small green" data-a="bring" ${have ? '' : 'disabled'}>交出材料</button>`)}
        ${row(s2, `節日小博士：答對 ${NEED_QUIZ} 題`, `已經答對 ${Math.min(S.q, NEED_QUIZ)} 題，答錯也沒關係`, '<button class="btn small green" data-a="quiz">答一題</button>')}
        ${row(s3, `送出祝福：對 ${NEED_GREET} 位村民說「${f.greet}」`, `已經祝福 ${Math.min(S.g.length, NEED_GREET)} 位（和村民說話就能送出祝福）`)}
        <div class="fe-prize">${gifts.map((id, i) => `<div><span class="slot"><img src="${iconURL(id)}"></span><div><b>${esc(itemName(id))}</b>${F.ever[id] ? ' ✔' : ''}<div class="muted">${esc(ITEMS[id].desc || '')}<br>${i ? '晚上的大禮物裡找得到' : '三個任務都完成就送'}</div></div></div>`).join('')}</div>
        ${S.done ? '<p style="color:#7fe08a">✔ 節日禮物已經領取。晚上還可以繼續撿禮物！</p>' : `<div class="row" style="justify-content:center"><button class="btn green" data-a="prize" ${all ? '' : 'disabled'}>🎁 領取節日禮物</button></div>`}`;
    }
    const p = openPanel(`<h2>${o ? `${o.f.icon} ${o.f.name}活動 <span class="muted" style="font-size:15px">${o.left ? `還有 ${o.left} 天` : '最後一天'}</span>` : '🎉 節日活動'}</h2><div class="fe-box">${body}${calHTML}</div>
      <div class="row" style="justify-content:flex-end"><button class="btn gray" data-a="close">關閉</button></div>`);
    const again = () => { p.close(); F.open(o); };
    p.querySelectorAll('[data-f]').forEach((b) => b.onclick = () => { p.close(); F.open(list.find((x) => x.key === b.dataset.f)); });
    p.querySelectorAll('[data-a]').forEach((b) => b.onclick = async () => {
      const a = b.dataset.a, S = o && rec(o);
      if (a === 'close') return p.close();
      if (a === 'bring') { const br = bringOf(o.f); if (!br.items.every(([id, n]) => game.inv.count(id) >= n)) return; br.items.forEach(([id, n]) => game.inv.remove(id, n)); S.b = 1; give([['gold_coin', 8]]); game.audio.craft(); return again(); }
      if (a === 'quiz') {
        p.close();
        const r = await quiz(o);
        if (r && r.correct) { S.q++; give([['gold_coin', 3]]); }
        return F.open(o);
      }
      if (a === 'prize') {
        if (S.done) return;
        S.done = 1; p.close();
        const txt = give([special(o.f, true), [o.f.center, 2], [C(o.f).food || 'bread', 3], ['gold_coin', 20]]);
        game.hud.toast(`${o.f.icon} ${o.f.name}任務完成！得到 ${txt}`, 'big'); game.stats.unlock('fest1');
        if (Object.values(F.d).filter((x) => x.done).length >= 3) game.stats.unlock('fest3');
        game.autoSave();
      }
    });
  };
  // 節日問答：不算進學科紀錄與錯題本；沒有準備題目的節日就出一般題目
  function quiz(o) {
    const qs = C(o.f).questions || [], S = rec(o);
    if (!qs.length) return game.ask('villager', { title: `${o.f.name}小博士`, reward: '3 金幣' });
    S.seen = (S.seen || []).length >= qs.length ? [] : S.seen || [];
    const i = rnd(qs.map((_, k) => k).filter((k) => !S.seen.includes(k))); S.seen.push(i);
    const src = qs[i], ord = src.options.map((_, k) => k).sort(() => Math.random() - 0.5);
    return askQuestion(game, { type: 'choice', subject: 'social', unit: `${o.f.name}小知識`, question: src.question, options: ord.map((k) => src.options[k]), answer: ord.indexOf(src.answer), explain: src.explain }, { title: `${o.f.name}小博士`, reward: '3 金幣', record: false });
  }
  return F;
}

// 節日擺飾的模型（和方塊同一份資料）；tint 換掉第一個主色
const envelope = [[4, 0, 6.5, 12, 11, 9.5, 0, 0xe0302c], [4, 8, 6.3, 12, 9, 9.7, 0, 0xffc83a], [7, 4, 6.2, 9, 7, 9.8, 0, 0xffc83a]].map((b) => b.map((v, i) => (i < 6 ? v / 16 : v)));
export function decoMesh(key, scale = 1, tint = null) {
  const boxes = key === 'envelope' ? envelope : BLOCK_BY_KEY[key].boxes, g = new THREE.Group(), main = boxes[0][7];
  for (const [x0, y0, z0, x1, y1, z1, , col] of boxes) {
    const c = tint && col === main ? tint : col;
    const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.35 }));
    m.position.set((x0 + x1) / 2 - 0.5, (y0 + y1) / 2, (z0 + z1) / 2 - 0.5); g.add(m);
  }
  g.scale.setScalar(scale);
  return g;
}
function dispose(o) { o.traverse((m) => { if (m.geometry && !m.geometry.userData.shared) m.geometry.dispose(); if (m.material) m.material.dispose(); if (m.isInstancedMesh) m.dispose(); }); }
export { FESTIVALS };
