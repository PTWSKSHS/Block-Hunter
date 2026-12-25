// 魔法系統：魔力值、魔法杖的元素效果、魔法技能（放進技能快捷欄施放）
// 魔力恢復：自然恢復（離開戰鬥更快）、智慧素質、答對題目、魔力藥水、睡覺或在營火堆休息回滿
import * as THREE from 'three';
import { NODES } from './growthData.js';

const ELEMENT = {
  fire: { name: '火', color: 0xff6a20 },
  ice: { name: '冰', color: 0x8fe8ff },
  thunder: { name: '雷', color: 0xffe14a },
  none: { name: '', color: 0x9ad8ff },
};
export function elementOf(it) { return (it && it.weapon && it.weapon.element) || 'none'; }
export function elementColor(el) { return (ELEMENT[el] || ELEMENT.none).color; }

// 魔法技能：mana 魔力、cd 冷卻秒數、any：拿什麼武器都能用
export const SPELLS = {
  ma_e1: { mana: 18, cd: 3 },
  ma_e2: { mana: 25, cd: 10 },
  ma_e3: { mana: 30, cd: 8 },
  ma_g2: { mana: 25, cd: 12, any: true },
  ma_g3: { mana: 30, cd: 20 },
};

export function setupMagic(game) {
  const M = game.magic = { cds: {}, shieldT: 0 };
  const gr = () => game.growth;
  const has = (id) => !!(gr() && gr().has(id));
  const over = (s) => (gr() ? gr().over(s) : 0);
  const V = () => new THREE.Vector3();

  M.maxMana = () => 50 + 6 * over('int') + (has('ma_g1') ? 30 : 0);
  M.full = () => { const p = game.player; p.maxMana = M.maxMana(); p.mana = p.maxMana; };
  M.gain = (n, why) => {
    const p = game.player;
    const before = p.mana;
    p.mana = Math.min(p.maxMana, p.mana + n);
    if (why && p.mana - before >= 1) game.hud.toast(`💧 ${why}，魔力 +${Math.round(p.mana - before)}`);
  };
  M.spend = (n) => {
    const p = game.player;
    if (p.mana < n) { game.hud.toast(`魔力不夠（需要 ${n}，現在 ${Math.floor(p.mana)}）。休息一下、答對題目或喝魔力藥水都能恢復`, 'warn'); return false; }
    p.mana -= n;
    return true;
  };

  // 魔法威力：手上魔法杖的攻擊力＋智慧
  M.power = () => {
    const w = game.combat.weaponInfo();
    let d = 6 + (w.family === 'magic' ? w.damage : 2) * 1.4;
    d *= 1 + 0.04 * over('int');
    if (has('ma_a1')) d *= 1.15;
    if (has('ma_e4')) d *= 1.2;
    return d;
  };

  const hurt = (m, dmg, color) => {
    const pt = m.pos.clone(); pt.y += m.height * 0.6;
    dmg = Math.round(dmg);
    m.damage(dmg, 'body', game);
    game.combat.damageNumber(pt, dmg, 'crit');
    game.effects && game.effects.hitSpark(pt, color, true);
    game.combat.addUlt(dmg * 0.5);
    return pt;
  };
  const targets = (center, r) => game.mobs.list.filter((m) => m.alive && !m.owned && m.pos.distanceTo(center) < r + m.radius);
  const freeze = (m, t) => {
    if (m.isBoss) { game.combat.stun(m, m.pos.clone().setY(m.pos.y + m.height * 0.6)); return; }
    m.stunT = Math.max(m.stunT || 0, t);
  };

  const RUN = {
    // 火球術：往前飛的火球，撞到魔物或方塊就爆炸
    ma_e1() {
      const c = game.combat, cam = game.camera;
      const dir = cam.getWorldDirection(V());
      const pos = cam.position.clone().addScaledVector(dir, 0.6);
      const mesh = game.effects ? game.effects.projectile('magic', 0xff6a20) : null;
      if (mesh) { mesh.position.copy(pos); mesh.scale.setScalar(2.2); }
      const w = c.weaponInfo();
      (c.shots = c.shots || []).push({ pos, vel: dir.multiplyScalar(24), mesh, life: 3, w, mul: 1, bonus: 0, C: { ranged: { speed: 24, gravity: 1.5 } }, hitSet: new Set(), explode: { r: has('ma_e4') ? 4.5 : 3.5, dmg: M.power() * 1.3, color: 0xff6a20 } });
    },
    // 冰霜新星：周圍的魔物被凍住
    ma_e2() {
      const p = game.player.pos, dmg = M.power() * 0.8, t = has('ma_e4') ? 4 : 3;
      let n = 0;
      for (const m of targets(p, 5.5)) { hurt(m, dmg, 0x8fe8ff); if (m.alive) freeze(m, t); n++; }
      for (let a = 0; a < 24; a++) { const r = 2 + (a % 3) * 1.6, ang = a / 24 * Math.PI * 2; game.particles.colorBurst(p.x + Math.cos(ang) * r, p.y + 0.4, p.z + Math.sin(ang) * r, 0xbff4ff, 3, 1.5, 0.6); }
      game.react && game.react.at('ice', p, { r: 5.5, free: true });
      if (!n) game.hud.toast('附近沒有魔物被凍住……');
    },
    // 雷霆落擊：天上的雷打中附近最多 4 隻魔物
    ma_e3() {
      const p = game.player.pos, dmg = M.power() * 1.1;
      const list = targets(p, 16).sort((a, b) => a.pos.distanceTo(p) - b.pos.distanceTo(p)).slice(0, has('ma_e4') ? 6 : 4);
      list.forEach((m, i) => {
        const go = () => {
          if (!m.alive) return;
          game.effects && game.effects.pillar && game.effects.pillar(m.pos.clone(), 0xfff3a0, 12, 0.25, 0.25);
          const pt = hurt(m, dmg, 0xffe14a);
          game.react && game.react.at('thunder', m.pos, { mob: m, power: dmg * 0.4, free: true });
          if (m.alive && Math.random() < 0.35) game.combat.stun(m, pt);
          game.shake = Math.max(game.shake, 0.1);
          game.audio.bigHit();
        };
        if (game.effects) game.effects.after(0.12 * i, go); else go();
      });
      if (!list.length) game.hud.toast('附近沒有魔物可以打……');
    },
    // 治癒術
    ma_g2() {
      const p = game.player;
      const n = 6 + 0.5 * over('int');
      p.hp = Math.min(p.maxHp, p.hp + n);
      game.particles.colorBurst(p.pos.x, p.pos.y + 1, p.pos.z, 0x8aff9a, 24, 3, 1);
      game.hud.toast(`💚 生命 +${Math.round(n)}`, 'good');
    },
    // 魔法護盾：8 秒內受到的傷害減半
    ma_g3() {
      M.shieldT = 8;
      const p = game.player.pos;
      game.particles.colorBurst(p.x, p.y + 1, p.z, 0x9a8aff, 30, 4, 1);
      game.hud.toast('🔮 魔法護盾：8 秒內受到的傷害減半', 'good');
    },
  };

  M.cast = (id) => {
    const S = SPELLS[id], n = NODES[id];
    if (!S || !RUN[id]) return false;
    const left = M.cds[id] || 0;
    if (left > 0) { game.hud.toast(`「${n.name}」還要 ${Math.ceil(left)} 秒才能再用`); return false; }
    if (!M.spend(S.mana)) return false;
    M.cds[id] = S.cd * (has('ma_a2') ? 0.75 : 1);
    game.audio.ult && game.audio.ult();
    game.heldView && game.heldView.swing();
    RUN[id]();
    game.stats && game.stats.spellCast && game.stats.spellCast(id);
    return true;
  };

  // 火球爆炸（combat.updateShots 撞到東西時呼叫）
  M.explode = (pos, ex) => {
    game.react && game.react.at('fire', pos, { r: 3, free: true });
    for (const m of targets(pos, ex.r)) hurt(m, ex.dmg, ex.color);
    game.particles.colorBurst(pos.x, pos.y, pos.z, ex.color, 40, 6, 1.2);
    game.particles.colorBurst(pos.x, pos.y, pos.z, 0xffe080, 20, 3, 0.8);
    game.shake = Math.max(game.shake, 0.15);
    game.audio.bigHit();
  };

  // 魔法杖打中魔物時的元素效果
  M.onStaffHit = (m, el, pt) => {
    if (!m.alive) return;
    if (el === 'fire') { m.burnT = 3; m.burnDmg = Math.max(1, Math.round(M.power() * 0.15)); }
    else if (el === 'ice') { if (!m.isBoss) m.stunT = Math.max(m.stunT || 0, 0.5); game.particles.colorBurst(pt.x, pt.y, pt.z, 0xbff4ff, 6, 1.5, 0.6); }
    else if (el === 'thunder' && Math.random() < 0.2) game.combat.stun(m, pt);
  };

  // 睡覺、在營火堆休息：魔力回滿
  const origUse = game.onUseBlock;
  game.onUseBlock = (special, pos) => { if (special === 'bed' || special === 'camp') M.full(); return origUse && origUse(special, pos); };

  let burnTick = 0;
  game.addUpdater((dt) => {
    const p = game.player;
    if (!p) return;
    p.maxMana = M.maxMana();
    if (p.mana === undefined) p.mana = p.maxMana;
    // 自然恢復：智慧越高越快，離開戰鬥兩倍，學了冥想站著不動再快一半
    let regen = (1.5 + 0.25 * over('int')) * (has('ma_g1') ? 1.3 : 1);
    if (!game.mobs.hostileNear(p.pos, 12)) regen *= 2;
    if (has('ma_g4') && Math.hypot(p.vel.x, p.vel.z) < 0.3) regen *= 1.5;
    p.mana = Math.min(p.maxMana, p.mana + regen * dt);
    for (const k in M.cds) if (M.cds[k] > 0) M.cds[k] -= dt;
    if (M.shieldT > 0) { M.shieldT -= dt; if (M.shieldT <= 0) game.hud.toast('魔法護盾消失了'); }
    // 燃燒：每秒扣血
    if ((burnTick += dt) >= 1) {
      burnTick = 0;
      for (const m of game.mobs.list) {
        if (!m.alive || !(m.burnT > 0)) continue;
        m.burnT -= 1;
        const pt = m.pos.clone(); pt.y += m.height * 0.6;
        m.damage(m.burnDmg || 1, 'body', game);
        game.combat.damageNumber(pt, m.burnDmg || 1, 'weak');
        game.particles.colorBurst(pt.x, pt.y, pt.z, 0xff6a20, 5, 1.5, 0.5);
      }
    }
  });

  game.saveHandlers.push((d) => { d.mana = Math.round(game.player.mana || 0); });
  game.loadHandlers.push((d) => { game.player.mana = d.mana ?? M.maxMana(); M.cds = {}; M.shieldT = 0; });
  game.newGameHandlers.push(() => { M.cds = {}; M.shieldT = 0; game.player.mana = undefined; });
  return M;
}
