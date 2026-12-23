// 錯題寶箱：該複習的錯題會變成附近的發光寶箱，光柱顏色代表科目；打開後再挑戰一次那一題
// 只有自己看得到（每個人的錯題不同），不寫進世界也不寫進存檔
import * as THREE from 'three';
import { B, SEA_LEVEL } from '../engine/blocks.js';
import { ITEMS } from './items.js';
import { SUBJECT_NAMES } from '../quiz/quizEngine.js';

const COLOR = { chinese: 0xff7a6a, math: 0x5aa8ff, science: 0x5ad878, social: 0xffb84a, english: 0xc88aff };
const EVERY = { low: 600, mid: 360, high: 180 };      // 家長設定的出題頻率 → 多久出現一個（秒）
const LIFE = 600, FIRST = 60;                          // 寶箱留 10 分鐘；進遊戲 1 分鐘後才會出現第一個
const DIRS = ['北', '東北', '東', '東南', '南', '西南', '西', '西北'];
const dirName = (dx, dz) => DIRS[Math.round(Math.atan2(dx, -dz) / (Math.PI / 4) + 8) % 8];
const pick = (a) => a[Math.floor(Math.random() * a.length)];

export function setupWrongChest(game) {
  const W = game.wrongChest = { list: [], next: FIRST, opened: 0, busy: false };
  let world = null;
  const held = () => { game.quiz.held = new Set(W.list.map((c) => c.id)); };   // 寶箱裡的題目先保留，其他入口不出
  const drop = (c) => {
    game.scene.remove(c.g);
    c.g.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { o.material.map && o.material.map.dispose(); o.material.dispose(); } });
    W.list = W.list.filter((x) => x !== c); held();
  };
  W.clear = () => { [...W.list].forEach(drop); W.next = FIRST; };
  game.newGameHandlers.push(W.clear); game.loadHandlers.push(W.clear);

  // ---------- 外觀 ----------
  function model(subject) {
    const g = new THREE.Group(), col = COLOR[subject] || 0xffe070;
    const box = (w, h, d, c, x, y, z, glow, to = g) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color: c, emissive: glow ? c : 0, emissiveIntensity: glow ? 0.7 : 0 }));
      m.position.set(x, y, z); to.add(m); return m;
    };
    box(0.86, 0.42, 0.6, 0x7a4a28, 0, 0.21, 0);
    for (const x of [-0.36, 0.36]) box(0.12, 0.44, 0.63, col, x, 0.22, 0, true);
    const lid = new THREE.Group(); lid.position.set(0, 0.42, -0.3); g.add(lid);
    box(0.88, 0.2, 0.62, 0x9a6236, 0, 0.1, 0.3, false, lid);
    for (const x of [-0.36, 0.36]) box(0.12, 0.23, 0.65, col, x, 0.1, 0.3, true, lid);
    box(0.16, 0.2, 0.06, 0xffe070, 0, 0.02, 0.63, true, lid);
    // 光柱：遠遠就看得到
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 24, 8, 1, true), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.4, depthWrite: false, fog: false }));
    beam.position.y = 14;   // 從科目標記上方開始，走近時不會擋住寶箱
     g.add(beam);
    const cv = document.createElement('canvas'); cv.width = cv.height = 64;
    const x = cv.getContext('2d'); x.fillStyle = '#' + col.toString(16).padStart(6, '0'); x.beginPath(); x.arc(32, 32, 30, 0, 7); x.fill();
    x.fillStyle = '#fff'; x.font = 'bold 40px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText((SUBJECT_NAMES[subject] || '？')[0], 32, 34);
    const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), depthWrite: false }));
    tag.scale.set(0.6, 0.6, 1); tag.position.y = 1.35; g.add(tag);
    g.userData = { lid, beam, tag };
    return g;
  }

  // ---------- 出現 ----------
  function spot() {
    const p = game.player.pos, gen = game.world.gen;
    for (let i = 0; i < 80; i++) {
      const a = Math.random() * Math.PI * 2, r = 16 + Math.random() * 24;
      const x = Math.floor(p.x + Math.cos(a) * r), z = Math.floor(p.z + Math.sin(a) * r);
      if (!game.world.isReady(x, z)) continue;
      const h = gen.heightAt(x, z), y = h + 1;
      if (h <= SEA_LEVEL || (gen.biomeAt(x, z) === 2 && h <= 26) || Math.abs(y - p.y) > 14) continue;
      const below = game.world.getBlock(x, y - 1, z);
      if (below <= 0 || below === B.WATER || below === B.LAVA || game.world.getBlock(x, y, z) !== B.AIR || game.world.getBlock(x, y + 1, z) !== B.AIR) continue;
      if ((game.nests || []).some((n) => Math.hypot(n.x - x, n.z - z) < 40)) continue;
      return { x, y, z };
    }
    return null;
  }
  W.spawn = () => {
    const w = pick(game.quiz.dueWrong().filter((d) => !W.list.some((c) => c.id === d.id)).slice(0, 5));
    const at = w && spot();
    if (!at) return null;
    const g = model(w.q.subject);
    g.position.set(at.x + 0.5, at.y, at.z + 0.5); g.rotation.y = Math.atan2(game.player.pos.x - at.x - 0.5, game.player.pos.z - at.z - 0.5);   // 鎖頭朝向玩家
    game.scene.add(g);
    const c = { ...at, id: w.id, subject: w.q.subject, count: w.w.count, g, age: 0, open: 0 };
    W.list.push(c); held();
    const p = game.player.pos, dx = at.x + 0.5 - p.x, dz = at.z + 0.5 - p.z;
    game.hud.toast(`📕 ${dirName(dx, dz)}方大約 ${Math.round(Math.hypot(dx, dz))} 格的地方，出現了${SUBJECT_NAMES[c.subject]}錯題寶箱！`, 'good');
    return c;
  };

  let t = 0;
  game.addUpdater((dt) => {
    if (!game.world || !game.player) return;
    if (world !== game.world) { world = game.world; W.clear(); }
    t += dt;
    const p = game.player.pos;
    for (const c of [...W.list]) {
      c.age += dt;
      const u = c.g.userData;
      if (c.open) {      // 打開的動畫，播完就消失
        c.open += dt; u.lid.rotation.x = -Math.min(1.9, c.open * 4); u.beam.material.opacity = Math.max(0, 0.6 - c.open * 0.5); u.tag.visible = false;
        if (c.open > 1.4) drop(c);
        continue;
      }
      u.tag.position.y = 1.35 + Math.sin(t * 2.4) * 0.08; u.beam.material.opacity = 0.4 + Math.sin(t * 2) * 0.1;
      if (c === W.cur) continue;
      if (c.age > LIFE || Math.hypot(c.x - p.x, c.z - p.z) > 150 || !game.quiz.record.wrong[c.id]) drop(c);
    }
    if ((W.next -= dt) > 0) return;
    const max = Object.keys(game.quiz.record.wrong).length >= 10 ? 3 : 2;
    if (W.list.length >= max || game.dead || game.boss) { W.next = 20; return; }
    W.next = W.spawn() ? EVERY[game.quiz.settings.frequency] || EVERY.mid : 20;
  });
  W.marks = () => W.list.filter((c) => !c.open).map((c) => ({ x: c.x, z: c.z, name: `${SUBJECT_NAMES[c.subject]}錯題寶箱` }));

  // ---------- 打開 ----------
  function give(list) {
    const out = [];
    for (const [id, n] of list) {
      if (!ITEMS[id]) continue;
      const left = game.inv.add(id, n) || 0;
      if (n > left) { game.hud.pickup && game.hud.pickup(id, n - left); out.push(`${ITEMS[id].name}×${n - left}`); }
      if (left) game.hud.toast(`背包滿了，${ITEMS[id].name}放不下`, 'warn');
    }
    return out.join('、');
  }
  async function openChest(c) {
    if (W.busy) return;
    W.busy = true; W.cur = c;
    try {
      const last = game.quiz.record.wrong[c.id] && game.quiz.record.wrong[c.id].streak >= 1;   // 再答對一次就畢業
      const r = await game.ask('review', { wrongId: c.id, title: '錯題寶箱', reward: last ? '畢業大獎（這題會從錯題本移除）' : '8 金幣＋智慧晶石' });
      if (!r) return;
      c.open = 0.001; W.opened++;
      if (!r.correct) { give([['gold_coin', 2]]); game.hud.toast('沒關係，看懂解說最重要！這一題之後還會再變成寶箱', 'warn'); return; }
      const done = !game.quiz.record.wrong[c.id];
      const got = give(done ? [['gold_coin', 15], ['wisdom_gem', 1], pick([['diamond', 1], ['map_piece', 1], ['mana_potion', 3]])] : [['gold_coin', 8], ['wisdom_gem', 1]]);
      game.hud.toast(done ? `🎓 這題畢業了！得到 ${got}` : `📕 打開錯題寶箱，得到 ${got}。再答對一次就畢業！`, 'big');
      const S = game.stats.d; S.wrongChest = (S.wrongChest || 0) + 1;
      game.stats.unlock('wchest1'); if (S.wrongChest >= 10) game.stats.unlock('wchest10');
    } finally { W.busy = false; W.cur = null; }
  }
  const prevUse = game.tryUseEntity;
  game.tryUseEntity = () => {
    const cam = game.camera, dir = new THREE.Vector3(); cam.getWorldDirection(dir);
    for (const c of W.list) {
      if (c.open) continue;
      const to = new THREE.Vector3(c.x + 0.5, c.y + 0.4, c.z + 0.5).sub(cam.position);
      if (to.length() > 4.8 || to.normalize().dot(dir) < 0.71) continue;   // 大致面向寶箱就能打開（平板不用精準對準）
      openChest(c);
      return true;
    }
    return prevUse ? prevUse() : false;
  };
}
