// 夥伴系統（M8）：巢穴蛋堆拿蛋 → 孵化所答對 3 題孵化 → 取名字 → 夥伴跟隨作戰、騎乘、探索能力、羈絆
import * as THREE from 'three';
import { BigMonster } from './bigmonster.js';
import { MossBeast } from './mossbeast.js';
import { ITEMS, registerItems } from './items.js';
import { groundY } from './mobs.js';
import { openPanel, esc } from '../ui/panel.js';
import { townLayout } from '../engine/towns.js';

const BAD_WORDS = ['幹', '屎', '白痴', '白癡', '智障', '靠北', '王八', '去死', 'fuck', 'shit'];
// 探索能力（騎乘時）：speed 移動倍率
export const ABILITY = {
  dash: { name: '衝刺', speed: 2.1, desc: '跑得飛快' },
  snow: { name: '踏雪', speed: 1.8, desc: '在雪地上奔跑，不怕冷' },
  light: { name: '照明', speed: 1.6, desc: '身上發光，夜晚和洞窟也看得清楚' },
  heat: { name: '耐熱', speed: 1.8, desc: '在熔岩地帶奔跑，不怕熱' },
  glide: { name: '滑翔', speed: 1.7, desc: '在空中按住跳躍可以慢慢滑翔' },
};
const QUALITY = ['', '普通', '閃亮', '耀眼'];

// 夥伴名稱四個字：頭目名的前兩個字＋幼獸／幼狼／幼龍
export function speciesName(def) {
  const n = [...(def.name || '魔物')];
  const tail = n[n.length - 1];
  return n.slice(0, 2).join('') + (tail === '狼' ? '幼狼' : tail === '龍' ? '幼龍' : '幼獸');
}
function abilityOf(def) {
  if (def.flying) return 'glide';
  return { grass: 'dash', snow: 'snow', cave: 'light', lava: 'heat' }[def.biomeKey || 'grass'] || 'dash';
}

export function setupPets(game) {
  const P = game.pets = { list: [], active: null, taken: {}, riding: false, ent: null };
  let piles = new Map();

  // 每個頭目一種蛋（世界建立、巢穴算好之後才登錄）
  function registerEggs() {
    const defs = [];
    for (const n of game.nests || []) {
      const id = 'egg_' + n.key;
      if (ITEMS[id]) continue;
      defs.push({ id, name: n.def.name + '蛋', type: 'material', stack: 1, egg: n.key,
        icon: { shape: 'egg', color: '#' + new THREE.Color(n.def.rageColor || '#c8b890').getHexString() },
        desc: `從${n.def.name}巢穴拿到的蛋。帶回青苔村孵化所交給飼育員，答對 3 題就能孵出「${speciesName(n.def)}」` });
    }
    if (defs.length) registerItems(defs);
  }

  // ---------- 巢穴蛋堆 ----------
  function makePile(n) {
    const g = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.28, 6, 12), new THREE.MeshLambertMaterial({ color: 0x8a6a3a }));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.2; g.add(ring);
    const c = new THREE.Color(n.def.rageColor || '#d8c8a0').lerp(new THREE.Color(0xffffff), 0.4);
    const eggs = [];
    for (const [x, z, s] of [[0, 0, 1], [0.45, 0.2, 0.85], [-0.35, 0.3, 0.8]]) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.3 * s, 10, 8), new THREE.MeshLambertMaterial({ color: c, emissive: c.clone().multiplyScalar(0.25) }));
      e.scale.y = 1.3; e.position.set(x, 0.4 * s, z); g.add(e); eggs.push(e);
    }
    g.userData.eggs = eggs;
    game.scene.add(g);
    return g;
  }
  function pileReady(n) { const t = P.taken[n.key]; return t === undefined || game.day >= t + (n.respawnDays || 2); }
  function pilePos(n) { return n.shore || { x: n.x + 4.5, z: n.z + 4.5 }; }   // 住水裡的，蛋堆在岸邊

  // ---------- 夥伴實體 ----------
  class PetEntity {
    constructor(data) {
      this.data = data;
      const nest = (game.nests || []).find((n) => n.key === data.key);
      this.def = nest ? nest.def : null;
      this.body = data.key === 'mossbeast' ? new MossBeast(game, this.def, null) : new BigMonster(game, this.def, data.key, null);
      const h = (this.def.model && this.def.model.height) || 3.2;
      this.scale = 1.5 / h;
      this.body.group.scale.setScalar(this.scale);
      this.body.radius = 0.6; this.body.height = 1.5;
      this.pos = this.body.group.position;
      const pp = game.player.pos;
      this.pos.set(pp.x + 2, pp.y, pp.z + 2);
      this.atkCd = 0; this.speed = 0; this.target = null;
      this.hp = data.hpNow ?? petMaxHp(data);
      this.faint = 0;
      this.tag = makeTag();
      paintTag(this.tag, data.name, this.hp / petMaxHp(data), false);
      this.body.group.add(this.tag);
      this.tag.position.y = 1.9 / this.scale;
      this.tag.scale.multiplyScalar(1 / this.scale);
    }
    remove() { this.body.remove(); }
    // 夥伴受傷：血量歸零就累倒（不會死），休息一陣子恢復一半
    hurt(n) {
      const d = this.data;
      if (this.faint) return;
      this.hp = Math.max(0, this.hp - n);
      this.body.flash = 0.15;
      if (this.hp <= 0) {
        this.faint = 40;
        if (P.riding) setRiding(false);
        this.target = null;
        game.hud.toast(`😵 ${d.name}累倒了！休息 40 秒就會恢復（帶牠遠離魔物比較安全）`, 'warn');
      }
      this.drawTag();
    }
    drawTag() {
      const pct = this.hp / petMaxHp(this.data);
      if (Math.abs(pct - (this.tagPct ?? -1)) < 0.02 && !!this.faint === this.tagFaint) return;
      this.tagPct = pct; this.tagFaint = !!this.faint;
      paintTag(this.tag, this.data.name, pct, !!this.faint);
    }
    update(dt) {
      const p = game.player, b = this.body, d = this.data;
      b.t += dt;
      // 累倒：躺著不動，時間到恢復一半血量
      if (this.faint) {
        this.faint -= dt;
        if (b.root) b.root.rotation.z = Math.PI / 2;
        const gy = groundY(game.world, this.pos.x, this.pos.z, this.pos.y + 1.2);
        this.pos.y += (gy - this.pos.y) * Math.min(1, 12 * dt);
        if (this.faint <= 0) { this.faint = 0; this.hp = petMaxHp(d) / 2; if (b.root) b.root.rotation.z = 0; game.hud.toast(`🐾 ${d.name}恢復精神了！`, 'good'); }
        this.drawTag();
        return;
      }
      // 沒在打架時慢慢回血
      if (!this.target && this.hp < petMaxHp(d)) { this.hp = Math.min(petMaxHp(d), this.hp + dt * 0.5); this.drawTag(); }
      if (P.riding) {
        this.pos.set(p.pos.x, p.pos.y - 0.9, p.pos.z);
        b.group.rotation.y = p.yaw + Math.PI;
        const v = Math.hypot(p.vel.x, p.vel.z);
        b.walkT += dt * v * 1.5;
        b.animate(dt, v);
        return;
      }
      // 找要打的魔物：生氣的、會主動攻擊的、醒著的頭目（在玩家 12 格內）
      if (!this.target || !this.target.alive || this.target.pos.distanceTo(p.pos) > 16) {
        this.target = null;
        let best = 12;
        for (const m of game.mobs ? game.mobs.list : []) {
          if (!m.alive || m.owned) continue;
          const angry = m.def.hostile || m.angryT > 0 || (m.isBoss && !['idle', 'sleep'].includes(m.state));
          if (!angry) continue;
          const dd = m.pos.distanceTo(p.pos);
          if (dd < best) { best = dd; this.target = m; }
        }
      }
      let tx, tz, stop;
      if (this.target) { tx = this.target.pos.x; tz = this.target.pos.z; stop = this.target.radius + 0.9; }
      else { const a = p.yaw; tx = p.pos.x + Math.sin(a) * 2.2; tz = p.pos.z + Math.cos(a) * 2.2; stop = 1.2; }
      const dx = tx - this.pos.x, dz = tz - this.pos.z, dist = Math.hypot(dx, dz);
      if (Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z) > 30) { this.pos.set(p.pos.x + 1.5, p.pos.y + 1, p.pos.z + 1.5); return; }
      let sp = 0;
      if (dist > stop) {
        sp = Math.min(7.5, (dist > 6 ? 6.5 : 3.5) * (d.spd || 1));
        const s = Math.min(dist - stop, sp * dt);
        this.pos.x += dx / dist * s; this.pos.z += dz / dist * s;
        b.group.rotation.y = Math.atan2(dx, dz);
      } else if (this.target) b.group.rotation.y = Math.atan2(dx, dz);
      // 貼地（可以跨上一格高）
      const gy = groundY(game.world, this.pos.x, this.pos.z, this.pos.y + 1.2);
      this.pos.y += (gy - this.pos.y) * Math.min(1, 12 * dt);
      b.walkT += dt * sp * 1.5;
      b.animate(dt, sp);
      // 貼著魔物打時會被反擊（頭目打得比較痛）
      if (this.target && dist <= stop + 0.6) {
        this.hurtT = (this.hurtT || 0) - dt;
        if (this.hurtT <= 0) {
          this.hurtT = this.target.isBoss ? 1.6 : 2.2;
          const md = this.target.def.damage || (this.target.isBoss ? 5 : 2);
          if (Math.random() < 0.6) this.hurt(Math.max(1, md * (this.target.isBoss ? 0.8 : 0.6)));
        }
      }
      // 攻擊
      this.atkCd -= dt;
      if (this.target && dist <= stop + 0.4 && this.atkCd <= 0) {
        this.atkCd = 1.2;
        const m = this.target;
        const dmg = Math.round(petAtk(d) * 10) / 10;
        const pt = m.pos.clone(); pt.y += m.height * 0.6;
        m.damage(dmg, 'body', game);
        game.combat && game.combat.damageNumber(pt, dmg, 'weak');
        game.particles.colorBurst(pt.x, pt.y, pt.z, 0xffffff, 6, 2, 0.5);
        b.root && (b.root.rotation.x = -0.3);
        setTimeout(() => { if (b.root) b.root.rotation.x = 0; }, 150);
        if (!m.alive) { gainBond(d, 2); gainXp(d, m.isBoss ? 40 : 4); }
      }
    }
  }
  function makeTag() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthWrite: false }));
    s.scale.set(1.3, 0.33, 1);
    s.userData.canvas = c;
    return s;
  }
  // 名牌：名字＋血條（累倒時顯示 💤）
  function paintTag(s, text, pct, faint) {
    const c = s.userData.canvas, x = c.getContext('2d');
    x.clearRect(0, 0, 256, 64);
    x.fillStyle = 'rgba(0,0,0,0.5)'; x.fillRect(0, 0, 256, 64);
    x.fillStyle = faint ? '#aab4c4' : '#9effa8'; x.font = 'bold 26px sans-serif'; x.textAlign = 'center';
    x.fillText((faint ? '💤 ' : '🐾 ') + text, 128, 30);
    x.fillStyle = '#333'; x.fillRect(28, 42, 200, 12);
    x.fillStyle = pct > 0.5 ? '#5bd46a' : pct > 0.25 ? '#e8c040' : '#e05050'; x.fillRect(28, 42, 200 * Math.max(0, pct), 12);
    s.material.map.needsUpdate = true;
  }
  const petMaxHp = (d) => Math.round(d.hp * (1 + 0.1 * (d.lv - 1)));
  const petAtk = (d) => d.atk * (1 + 0.08 * (d.lv - 1)) * (1 + d.bond / 200);
  function gainBond(d, n) { const was = d.bond; d.bond = Math.min(100, d.bond + n); if (was < 100 && d.bond >= 100) game.hud.toast(`💞 和${d.name}的羈絆滿了！`, 'big'); }
  function gainXp(d, n) {
    d.xp += n;
    const need = () => 20 + d.lv * 15;
    while (d.xp >= need() && d.lv < 30) { d.xp -= need(); d.lv++; game.hud.toast(`🐾 ${d.name}升到 Lv ${d.lv}！`, 'good'); }
  }

  // ---------- 青苔村牧場：沒帶出門的夥伴在畜欄裡散步 ----------
  let ranch = [], ranchKey = '';
  function penCenter() {
    const t = (game.towns || []).find((x) => x.id === 'spawn');
    if (!t) return null;
    const b = townLayout(t).find((x) => x.type === 'pen');
    return b ? { x: t.x + b.x + 0.5, z: t.z + b.z + 0.5, y: t.y + 1 } : null;
  }
  function clearRanch() { for (const r of ranch) r.body.remove(); ranch = []; ranchKey = ''; }
  function updateRanch(dt) {
    const c = penCenter(), p = game.player;
    const near = c && Math.hypot(c.x - p.pos.x, c.z - p.pos.z) < 70;
    const rest = near ? P.list.filter((d) => d.uid !== P.active && (game.nests || []).some((n) => n.key === d.key)).slice(0, 6) : [];
    const key = rest.map((d) => d.uid + d.name).join(',');
    if (key !== ranchKey) {
      clearRanch(); ranchKey = key;
      for (const d of rest) {
        const def = game.nests.find((n) => n.key === d.key).def;
        const body = d.key === 'mossbeast' ? new MossBeast(game, def, null) : new BigMonster(game, def, d.key, null);
        const s = 1.1 / ((def.model && def.model.height) || 3.2);
        body.group.scale.setScalar(s);
        body.group.position.set(c.x + (Math.random() - 0.5) * 3, c.y, c.z + (Math.random() - 0.5) * 3);
        const tag = makeTag(); paintTag(tag, d.name, 1, false);
        tag.position.y = 1.5 / s; tag.scale.multiplyScalar(1 / s); body.group.add(tag);
        ranch.push({ d, body, c, tx: null, wait: Math.random() * 3 });
      }
    }
    for (const r of ranch) {
      const b = r.body, g = b.group.position;
      b.t += dt;
      let sp = 0;
      if (r.wait > 0) r.wait -= dt;
      else {
        if (!r.tx) r.tx = [r.c.x + (Math.random() - 0.5) * 3.6, r.c.z + (Math.random() - 0.5) * 3.6];
        const dx = r.tx[0] - g.x, dz = r.tx[1] - g.z, dd = Math.hypot(dx, dz);
        if (dd < 0.1) { r.tx = null; r.wait = 2 + Math.random() * 4; }
        else { sp = 1.2; const s = Math.min(dd, sp * dt); g.x += dx / dd * s; g.z += dz / dd * s; b.group.rotation.y = Math.atan2(dx, dz); }
      }
      if (game.world.isReady(g.x, g.z)) { const y = groundY(game.world, g.x, g.z, r.c.y + 2); g.y += (y - g.y) * Math.min(1, 10 * dt); }
      b.walkT += dt * sp * 2;
      b.animate(dt, sp);
    }
  }
  // 牧場裡的夥伴：按 F 換牠帶出門
  P.ranchNear = () => ranch.find((r) => r.body.group.position.distanceTo(game.player.pos) < 2.5);

  function activeData() { return P.list.find((x) => x.uid === P.active) || null; }
  function respawnEntity() {
    if (P.ent) { P.ent.remove(); P.ent = null; }
    const d = activeData();
    if (d && game.player && (game.nests || []).some((n) => n.key === d.key)) P.ent = new PetEntity(d);
    if (!P.ent) setRiding(false);
  }
  function setRiding(on) {
    const p = game.player;
    P.riding = on;
    if (p) { p.speedMul = 1; p.glide = false; }
    game.petLight = false;
    if (on) {
      const d = activeData(), ab = ABILITY[d.ability];
      game.emit && game.emit('pet', { what: 'ride', key: d.key, ability: d.ability });
      game.hud.toast(`🐾 騎上${d.name}！探索能力：${ab.name}（${ab.desc}）。再按一次騎乘鍵下來`, 'good');
    }
  }

  // ---------- 世界建立：登錄蛋、蛋堆模型、夥伴 ----------
  const prevCreated = game.onWorldCreated;
  game.onWorldCreated = () => {
    prevCreated && prevCreated();
    registerEggs();
    for (const m of piles.values()) game.scene.remove(m);
    piles = new Map();
    for (const n of game.nests || []) piles.set(n.key, makePile(n));
    // 抱著蛋不能攻擊
    const c = game.combat, orig = c.tryAttack.bind(c);
    c.tryAttack = (...a) => {
      const it = game.inv.heldItem;
      if (it && it.egg) { if (!P.eggWarn) { P.eggWarn = true; game.hud.toast('抱著蛋不能攻擊！先切換到別的快捷欄'); setTimeout(() => { P.eggWarn = false; }, 3000); } return true; }
      return orig(...a);
    };
    P.ent && P.ent.remove(); P.ent = null; P.riding = false;
    clearRanch();
  };

  let nearPile = null, rideT = 0;
  game.addUpdater((dt, st) => {
    const p = game.player;
    if (!p || !game.nests) return;
    // 蛋堆：靠近按 F 拿蛋
    nearPile = null;
    for (const n of game.nests) {
      const m = piles.get(n.key); if (!m) continue;
      const pp = pilePos(n), d = Math.hypot(pp.x - p.pos.x, pp.z - p.pos.z);
      m.visible = d < 90;
      if (!m.visible) continue;
      if (!m.userData.snapped && game.world.isReady(pp.x, pp.z)) { const y = game.world.surfaceY(Math.floor(pp.x), Math.floor(pp.z)); if (y > 0) { m.position.set(pp.x, y, pp.z); m.userData.snapped = true; } }
      const ready = pileReady(n);
      m.userData.eggs.forEach((e) => { e.visible = ready; });
      if (ready && d < 2.5) nearPile = n;
    }
    if (nearPile && P.lastHint !== nearPile.key) { P.lastHint = nearPile.key; game.hud.toast(`🥚 ${nearPile.def.name}的蛋堆：按 F（平板按「使用」）拿一顆蛋`); }
    if (!nearPile) P.lastHint = null;
    if (nearPile && st.pressed.has('use')) { st.pressed.delete('use'); takeEgg(nearPile); }
    // 騎乘鍵、夥伴鍵
    if (st.pressed.has('ride')) { st.pressed.delete('ride'); toggleRide(); }
    if (st.pressed.has('pet')) { st.pressed.delete('pet'); openPets(); }
    // 夥伴
    if (P.active && !P.ent) respawnEntity();
    if (P.ent) P.ent.update(dt);
    updateRanch(dt);
    // 騎乘效果
    const held = game.inv.heldItem;
    if (P.riding && P.ent) {
      const d = P.ent.data, ab = ABILITY[d.ability] || ABILITY.dash;
      p.speedMul = ab.speed * (1 + d.bond / 400);
      p.glide = d.ability === 'glide';
      game.petLight = d.ability === 'light';
      if (d.ability === 'snow' || d.ability === 'heat') game.buff && (game.buff[d.ability === 'snow' ? 'cold' : 'heat'] = true);
      if ((rideT += dt) > 30) { rideT = 0; gainBond(d, 1); }
      const sea = P.ent.def && P.ent.def.swim;      // 海龍、海獸：可以騎著在水面上游得很快
      if (p.inWater && sea) { p.speedMul = 2.6; if (p.vel.y < 1.6) p.vel.y = 1.6; }
      else if (p.inWater) { setRiding(false); game.hud.toast('下水了，先從夥伴身上下來'); }
    } else p.speedMul = held && held.egg ? 0.7 : 1;
  });

  function takeEgg(n) {
    if (game.inv.add('egg_' + n.key, 1) > 0) { game.hud.toast('背包滿了，裝不下蛋！'); return; }
    // 蛋的品質（越閃亮孵出來越強）
    const s = game.inv.slots.find((x) => x && x.id === 'egg_' + n.key && !x.q);
    if (s) { const r = Math.random(); s.q = r < 0.6 ? 1 : r < 0.9 ? 2 : 3; }
    P.taken[n.key] = game.day;
    game.hud.pickup && game.hud.pickup('egg_' + n.key, 1);
    game.emit && game.emit('pet', { what: 'egg', key: n.key });
    game.hud.toast(`🥚 拿到了${n.def.name}蛋（${QUALITY[s ? s.q : 1]}）！帶回青苔村的孵化所交給飼育員`, 'big');
    // 母魔物回巢！
    const boss = game.boss;
    if (boss && boss.alive && boss.key === n.key && boss.pos.distanceTo(game.player.pos) < 60 && boss.setState) {
      if (boss.state === 'sleep' || boss.state === 'idle') boss.setState('roar', 1.2);
      game.hud.toast(`${n.def.name}發現你拿走了蛋，快逃！（抱著蛋會走得比較慢）`, 'warn');
    }
  }

  function toggleRide() {
    if (P.riding) { setRiding(false); game.hud.toast('從夥伴身上下來了'); return; }
    if (!P.ent) { game.hud.toast(P.list.length ? '先按 P 選一隻夥伴帶在身邊' : '還沒有夥伴。去魔物巢穴拿蛋，帶回青苔村孵化所孵化吧！'); return; }
    if (P.ent.faint) { game.hud.toast(`${P.ent.data.name}累倒了，讓牠休息一下`); return; }
    if (P.ent.pos.distanceTo(game.player.pos) > 6) { game.hud.toast('夥伴離太遠了，等牠跑過來'); return; }
    if (game.player.inWater && !(P.ent.def && P.ent.def.swim)) { game.hud.toast('在水裡不能騎乘'); return; }
    setRiding(true);
  }

  // ---------- 孵化（飼育員） ----------
  P.openHatch = async () => {
    const eggs = game.inv.slots.map((s, i) => [s, i]).filter(([s]) => s && ITEMS[s.id] && ITEMS[s.id].egg);
    if (!eggs.length) { game.hud.toast('身上沒有魔物蛋。到各地的頭目巢穴旁找蛋堆吧！'); return; }
    const html = `<h2>🥚 孵蛋</h2><p>選一顆蛋。孵化要<b>答對 3 題</b>，答錯不會失敗，只是要多答幾題。</p>
      <div class="col">${eggs.map(([s, i]) => `<button class="btn" data-i="${i}">${esc(ITEMS[s.id].name)}（${QUALITY[s.q || 1]}）→ ${esc(speciesName(eggDef(s.id) || {}))}</button>`).join('')}</div>
      <div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn gray" id="hClose">取消</button></div>`;
    const panel = openPanel(html, {});
    panel.querySelector('#hClose').onclick = () => panel.close();
    panel.querySelectorAll('[data-i]').forEach((b) => b.onclick = async () => { panel.close(); await hatch(+b.dataset.i); });
  };
  function eggDef(id) { const n = (game.nests || []).find((x) => 'egg_' + x.key === id); return n ? n.def : null; }

  async function hatch(slot) {
    const s = game.inv.slots[slot];
    if (!s) return;
    const def = eggDef(s.id); if (!def) return;
    let right = 0, tries = 0;
    while (right < 3 && tries < 12) {
      tries++;
      const r = await game.ask('villager', { title: `🥚 孵化中（已答對 ${right}／3）`, reward: right === 2 ? '孵出夥伴！' : '蛋在發光……' });
      if (!r) return;
      if (r.correct) { right++; game.hud.toast(right < 3 ? `🥚 蛋動了一下！（${right}／3）` : '🥚 蛋裂開了！', 'good'); }
      else game.hud.toast('蛋還在睡……再試一題', '');
    }
    if (right < 3) { game.hud.toast('今天先休息，蛋還留在你身上，下次再來孵'); return; }
    const q = s.q || 1;
    game.inv.slots[slot] = null; game.inv.changed();
    const name = await askName(speciesName(def));
    const v = () => 0.85 + Math.random() * 0.3, qm = [1, 1, 1.15, 1.3][q];
    const d = { uid: Date.now().toString(36), key: s.id.slice(4), species: speciesName(def), name, q,
      hp: Math.round(30 * v() * qm), atk: Math.round(4 * v() * qm * 10) / 10, spd: Math.round(v() * qm * 100) / 100,
      lv: 1, xp: 0, bond: 0, ability: abilityOf(def) };
    P.list.push(d);
    if (!P.active) { P.active = d.uid; respawnEntity(); }
    game.audio.correct && game.audio.correct();
    game.hud.toast(`🐣 孵出了「${d.name}」（${d.species}）！按 P 看夥伴，按 H 騎乘`, 'big');
    game.emit && game.emit('pet', { what: 'hatch', key: d.key, ability: d.ability });
    game.autoSave && game.autoSave();
  }

  function askName(def) {
    return new Promise((res) => {
      const panel = openPanel(`<h2>🐣 幫夥伴取名字</h2><p>1～8 個字，不取就叫「${esc(def)}」</p>
        <input id="pName" maxlength="8" placeholder="${esc(def)}" style="font-size:20px;padding:6px;width:100%">
        <p class="muted" id="pMsg"></p>
        <div class="row" style="justify-content:flex-end"><button class="btn green" id="pOk">決定</button></div>`, { closable: false });
      const inp = panel.querySelector('#pName');
      setTimeout(() => inp.focus(), 50);
      panel.querySelector('#pOk').onclick = () => {
        const n = inp.value.trim() || def;
        if (BAD_WORDS.some((w) => n.toLowerCase().includes(w))) { panel.querySelector('#pMsg').textContent = '這個名字不太適合，換一個吧！'; return; }
        panel.close(); res(n);
      };
    });
  }

  // ---------- 夥伴清單 ----------
  function openPets() {
    const rows = P.list.map((d) => {
      const ab = ABILITY[d.ability] || ABILITY.dash, on = d.uid === P.active;
      return `<div style="border:1px solid ${on ? '#48b878' : '#39465c'};border-radius:10px;padding:10px;background:#1b2330">
        <b>${esc(d.name)}</b> <span class="muted">${esc(d.species)}・${QUALITY[d.q]}・Lv ${d.lv}</span>
        <div class="muted" style="font-size:13px">攻擊 ${petAtk(d).toFixed(1)}　速度 ${d.spd}　羈絆 ${d.bond}／100　探索能力：${ab.name}（${ab.desc}）</div>
        <div class="row" style="margin-top:6px">${on ? '<span style="color:#7fe08a">✔ 跟在身邊</span>' : `<button class="btn small green" data-on="${d.uid}">帶在身邊</button>`}
        <button class="btn small gray" data-rn="${d.uid}">改名字</button></div></div>`;
    }).join('');
    const html = `<h2>🐾 夥伴（${P.list.length}）</h2>
      ${P.list.length ? `<div class="col" style="gap:8px;max-height:55vh;overflow:auto">${rows}</div>
        <p class="muted">一次帶 1 隻夥伴，牠會幫你打魔物（其他夥伴在青苔村牧場，走到牠旁邊按 F 也能換）；按 <b>H</b>（平板按「騎乘」）騎上去。一起戰鬥、騎乘、餵食物（對牠按 F）會提升羈絆。</p>`
        : '<p>還沒有夥伴。到各地頭目巢穴旁的<b>蛋堆</b>拿蛋（小心母魔物！），帶回<b>青苔村孵化所</b>交給飼育員，答對 3 題就能孵化。</p>'}
      <div class="row" style="justify-content:flex-end"><button class="btn green" id="ptClose">關閉</button></div>`;
    const panel = openPanel(html, {});
    panel.querySelector('#ptClose').onclick = () => panel.close();
    panel.querySelectorAll('[data-on]').forEach((b) => b.onclick = () => { P.active = b.dataset.on; setRiding(false); respawnEntity(); panel.close(); openPets(); });
    panel.querySelectorAll('[data-rn]').forEach((b) => b.onclick = async () => {
      const d = P.list.find((x) => x.uid === b.dataset.rn); panel.close();
      d.name = await askName(d.name);
      if (d.uid === P.active) respawnEntity();
      openPets();
    });
  }
  P.openPanel = openPets;

  // ---------- 線上世界：別的玩家的夥伴（只顯示，跟在對方旁邊或被騎著） ----------
  // 給 online.js：目前帶著的夥伴 { pk 頭目 key, pn 名字, pr 是否騎乘 }
  P.netState = () => { const d = P.ent && activeData(); return d ? { pk: d.key, pn: d.name, pr: P.riding ? 1 : 0 } : { pk: '', pn: '', pr: 0 }; };
  P.makeRemote = (key, name) => {
    const nest = (game.nests || []).find((n) => n.key === key);
    if (!nest) return null;
    const body = key === 'mossbeast' ? new MossBeast(game, nest.def, null) : new BigMonster(game, nest.def, key, null);
    const s = 1.5 / ((nest.def.model && nest.def.model.height) || 3.2);
    body.group.scale.setScalar(s);
    const tag = makeTag(); paintTag(tag, name, 1, false);
    tag.position.y = 1.9 / s; tag.scale.multiplyScalar(1 / s); body.group.add(tag);
    let first = true;
    return {
      body,
      // av：對方的人物位置，yaw：面向，riding：是否騎著
      update(dt, av, yaw, riding) {
        const g = body.group.position;
        let tx, tz, ty = av.y;
        if (riding) { tx = av.x; tz = av.z; ty = av.y - 0.9; }
        else { tx = av.x + Math.sin(yaw) * 2; tz = av.z + Math.cos(yaw) * 2; }
        if (first) { g.set(tx, ty, tz); first = false; }
        const dx = tx - g.x, dz = tz - g.z, dd = Math.hypot(dx, dz);
        let sp = 0;
        if (riding || dd > 25) { g.set(tx, ty, tz); body.group.rotation.y = yaw + Math.PI; }
        else if (dd > 1.2) { sp = Math.min(8, dd * 2); const st = Math.min(dd - 1.2, sp * dt); g.x += dx / dd * st; g.z += dz / dd * st; body.group.rotation.y = Math.atan2(dx, dz); }
        if (!riding) {
          const y = game.world.isReady(g.x, g.z) ? groundY(game.world, g.x, g.z, av.y + 1.2) : av.y;
          g.y += (y - g.y) * Math.min(1, 10 * dt);
        }
        body.t += dt; body.walkT += dt * (riding ? 6 : sp) * 1.5; body.animate(dt, riding ? 4 : sp);
      },
      dispose() { body.remove(); },
    };
  };

  // 合體大絕：羈絆滿的夥伴在身邊時，大絕招答對後夥伴跟著放一招
  const COMBO = { dash: ['岩崩衝撞', 0x9ad86a], snow: ['冰霜咆哮', 0x9ad8ff], light: ['雷光爆發', 0xfff070], heat: ['熔岩噴發', 0xff7040], glide: ['烈焰俯衝', 0xff9a40] };
  game.on && game.on('ult', ({ mult }) => {
    const e = P.ent;
    if (!e || e.faint || e.data.bond < 100) return;
    if (e.pos.distanceTo(game.player.pos) > 12) return;
    const [name, color] = COMBO[e.data.ability] || COMBO.dash;
    setTimeout(() => {
      if (!P.ent || P.ent !== e) return;
      // 跳到最近的魔物身邊，範圍爆發
      let tgt = null, best = 15;
      for (const m of game.mobs.list) { if (!m.alive) continue; const dd = m.pos.distanceTo(game.player.pos); if (dd < best) { best = dd; tgt = m; } }
      const c = tgt ? tgt.pos.clone() : e.pos.clone();
      if (tgt && !P.riding) e.pos.set(c.x - 1, c.y, c.z - 1);
      const dmg = Math.round((30 + petAtk(e.data) * 6) * (mult || 1));
      for (const m of game.mobs.list) {
        if (!m.alive || m.pos.distanceTo(c) > 5 + m.radius) continue;
        const pt = m.pos.clone(); pt.y += m.height * 0.6;
        m.damage(dmg, 'body', game);
        game.combat.damageNumber(pt, dmg, 'crit');
      }
      game.particles.colorBurst(c.x, c.y + 1, c.z, color, 40, 6, 1.2);
      game.effects && game.effects.shockwave(c, 5, color); game.effects && game.effects.pillar(c, color, 6);
      game.shake = 0.35;
      game.hud.toast(`💞 合體大絕「${name}」！${e.data.name}一起出招！`, 'big');
    }, 700);
  });

  // 對夥伴按 F 餵食（手上拿食物）
  const prevUse = game.tryUseEntity;
  game.tryUseEntity = () => {
    if (prevUse && prevUse()) return true;
    const rn = P.ranchNear();
    if (rn) {
      P.active = rn.d.uid; setRiding(false); respawnEntity();
      game.hud.toast(`🐾 換成「${rn.d.name}」跟你出門！其他夥伴留在牧場休息`, 'good');
      return true;
    }
    if (!P.ent || P.riding) return false;
    const it = game.inv.heldItem;
    if (!it || it.type !== 'food') return false;
    if (P.ent.pos.distanceTo(game.player.pos) > 3.5) return false;
    game.inv.consumeHeld(1);
    gainBond(P.ent.data, 5);
    if (!P.ent.faint) { P.ent.hp = Math.min(petMaxHp(P.ent.data), P.ent.hp + 10); P.ent.drawTag(); }
    game.particles.colorBurst(P.ent.pos.x, P.ent.pos.y + 1.2, P.ent.pos.z, 0xff8ab0, 12, 2, 0.8);
    game.hud.toast(`💞 ${P.ent.data.name}很開心！羈絆 ${P.ent.data.bond}／100`, 'good');
    return true;
  };

  game.saveHandlers.push((d) => {
    if (P.ent) P.ent.data.hpNow = P.ent.faint ? petMaxHp(P.ent.data) / 2 : Math.round(P.ent.hp);
    d.pets = { list: P.list, active: P.active, taken: P.taken };
  });
  game.loadHandlers.push((d) => {
    const s = d.pets || {};
    P.list = s.list || []; P.active = s.active || null; P.taken = s.taken || {};
    setRiding(false); P.ent && P.ent.remove(); P.ent = null;
  });
  game.newGameHandlers.push(() => { P.list = []; P.active = null; P.taken = {}; setRiding(false); P.ent && P.ent.remove(); P.ent = null; });
  return P;
}
