// 戰鬥：近戰攻擊、打擊回饋（停頓、震動、傷害數字）、大絕量表與大絕招答題
import * as THREE from 'three';
import { ITEMS } from './items.js';
import { NODES } from './growthData.js';

const REACH = 3.6;
const COMBO_MULT = [1.0, 1.5, 2.0, 2.5];   // 第 4 段要學會「連擊專注」

export class Combat {
  constructor(game) {
    this.game = game;
    this.cd = 0;
    this.ult = 0;
    this.combo = 0;   // 大絕連續答對次數
    this.casting = false;
  }

  weaponInfo() {
    const it = this.game.inv.heldItem;
    const gr = this.game.growth;
    if (it && it.weapon) {
      const stack = this.game.inv.slots[this.game.inv.selected];
      const wd = gr ? gr.weaponDamage(stack, it) : { damage: it.weapon.damage, short: '' };
      return { damage: wd.damage, speed: it.weapon.speed, kind: it.weapon.kind, weapon: true, short: wd.short };
    }
    if (it && it.tool) return { damage: it.tool.damage, speed: 0.55, kind: 'none' };
    return { damage: 1, speed: 0.45, kind: 'none' };
  }

  // 每幀按住攻擊時呼叫；瞄準到魔物回傳 true（就不會挖方塊）
  tryAttack(origin, dir, blockDist) {
    const g = this.game;
    if (!g.mobs) return false;
    const hit = g.mobs.raycast(origin, dir, Math.min(REACH, blockDist + 0.01));
    if (!hit) return false;
    if (this.cd > 0) return true;
    const w = this.weaponInfo();
    this.cd = w.speed;
    const gr = g.growth;
    const bonus = gr ? gr.onHit() : { mult: 1, crit: false };
    let dmg = w.damage * bonus.mult * (1 + ((g.buff && g.buff.attack) || 0));   // 料理加成
    let cls = '';
    if (hit.part === 'head') { dmg *= gr ? gr.weakMult() : 1.5; cls = 'weak'; }
    if (bonus.crit || Math.random() < 0.1) { dmg *= 1.5; cls = 'crit'; }
    if (w.short && !this.shortWarned) { this.shortWarned = true; g.hud.toast(`素質不夠（${w.short}），傷害打七折`, 'warn'); }
    if (hit.mob.isBoss && hit.mob.state === 'sleep') dmg *= 2;
    if (hit.mob.isBoss && hit.mob.state === 'recover') dmg *= 1.2;
    dmg = Math.round(dmg);
    const pt = origin.clone().addScaledVector(dir, hit.dist);
    hit.mob.damage(dmg, hit.part, g);
    this.feedback(pt, dmg, cls, hit.mob.isBoss);
    if (g.effects) {
      g.effects.slash(w.kind);
      g.effects.hitSpark(pt, cls === 'crit' ? 0xffd040 : cls === 'weak' ? 0xff7060 : 0xffffff, hit.mob.isBoss || !!cls);
    }
    this.addUlt(dmg * (hit.mob.isBoss ? 1.3 : 0.8) * (gr ? gr.ultGainMult() : 1));
    if (w.weapon) { const it = g.inv.heldItem; if (g.inv.wearHeld(1)) g.hud.toast(it.name + ' 壞掉了！', 'warn'); }
    g.hud.swing();
    return true;
  }

  // 沒打到東西時揮空：一樣有刀光
  swingAir() {
    if (this.cd > 0) return;
    const w = this.weaponInfo();
    this.cd = w.speed;
    this.game.hud.swing();
    this.game.audio.swing && this.game.audio.swing();
    this.game.effects && this.game.effects.slash(w.kind);
  }

  feedback(pt, dmg, cls, big) {
    const g = this.game;
    g.hitStop = big ? 0.07 : 0.04;
    g.shake = Math.max(g.shake, big ? 0.12 : 0.06);
    g.audio.hit();
    this.damageNumber(pt, dmg, cls);
    g.particles.colorBurst(pt.x, pt.y, pt.z, 0xffffff, 4, 3, 0.6);
  }

  damageNumber(pt, value, cls = '') {
    const v = pt.clone().project(this.game.camera);
    if (v.z > 1) return;
    const el = document.createElement('div');
    el.className = 'dmgnum ' + cls;
    el.textContent = value;
    el.style.left = ((v.x + 1) / 2 * innerWidth + (Math.random() - 0.5) * 30) + 'px';
    el.style.top = ((1 - v.y) / 2 * innerHeight - 20) + 'px';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 800);
  }

  addUlt(v) {
    const was = this.ult >= 100;
    this.ult = Math.min(100, this.ult + v);
    if (!was && this.ult >= 100) { this.game.hud.toast('大絕量表滿了！按 Q（平板按「大絕」）施放', 'big'); this.game.audio.ult(); }
  }

  update(dt, st) {
    const g = this.game;
    if (this.cd > 0) this.cd -= dt;
    this.updateShield(dt);
    if (st.pressed.has('ult') && !this.casting) {
      if (this.ult < 100) g.hud.toast(`大絕量表還沒滿（${Math.floor(this.ult)}%），先攻擊魔物累積！`);
      else this.castUlt();
    }
    // HUD
    const wrap = document.getElementById('ultWrap');
    if (wrap) {
      wrap.style.display = '';
      document.getElementById('ultFill').style.width = this.ult + '%';
      wrap.classList.toggle('ready', this.ult >= 100);
      document.getElementById('combo').textContent = (this.combo > 0 ? `大絕連擊 ×${COMBO_MULT[Math.min(this.combo, this.cap()) - 1].toFixed(1)}` : '') + (this.shield > 0 ? `　🛡 劍陣 ${Math.ceil(this.shield)} 秒` : '');
    }
    g.touch && g.touch.setUltReady(this.ult >= 100);
  }

  async castUlt() {
    const g = this.game;
    this.casting = true;
    const w = this.weaponInfo();
    const ultId = (g.growth && g.growth.d.ult) || 'sw_a3';
    const name = NODES[ultId] ? NODES[ultId].name : '旋風迴斬';
    const nextMult = COMBO_MULT[Math.min(this.combo + 1, this.cap()) - 1];
    const r = await g.ask('ult', { title: `大絕招：${name}`, reward: `${name}（傷害 ×${nextMult.toFixed(1)}）`, hint: true });
    this.casting = false;
    if (!r) return;
    if (r.correct) {
      this.combo = Math.min(this.combo + 1, this.cap());
      const mult = COMBO_MULT[this.combo - 1];
      this.ult = 0;
      this.unleash(w.kind, Math.round((40 + w.damage * 3) * mult), name, mult, ultId);
    } else {
      this.combo = 0;
      this.ult = 50;
      g.hud.toast('大絕招失敗了……量表退回一半，再接再厲！', 'warn');
    }
  }

  // 施放大絕招：依武器播放不同特效，傷害在特效「打到」的瞬間結算
  cap() { return this.game.growth ? this.game.growth.comboCap() : 3; }

  // 守護劍陣：持續時間內受傷減少，靠近的魔物每秒被反擊
  updateShield(dt) {
    const g = this.game;
    if (!(this.shield > 0)) { if (g.player) g.player.damageMul = 1; return; }
    this.shield -= dt;
    g.player.damageMul = this.shield > 0 ? 0.2 : 1;
    this.shieldTick = (this.shieldTick || 0) - dt;
    if (this.shieldTick <= 0 && this.shield > 0) {
      this.shieldTick = 1;
      const p = g.player.pos;
      for (const m of g.mobs.list) {
        if (!m.alive || m.pos.distanceTo(p) > 3.5 + m.radius) continue;
        const pt = m.pos.clone(); pt.y += m.height * 0.6;
        m.damage(this.shieldDmg, 'body', g);
        this.damageNumber(pt, this.shieldDmg, 'weak');
        g.effects && g.effects.hitSpark(pt, 0x9ad8ff, false);
      }
      g.particles.colorBurst(p.x, p.y + 1, p.z, 0x9ad8ff, 10, 3, 0.8);
    }
    if (this.shield <= 0) g.hud.toast('守護劍陣結束了');
  }

  unleash(kind, dmg, name, mult, ultId = 'sw_a3') {
    const g = this.game, p = g.player.pos.clone();
    if (mult > 1) g.hud.toast(`連擊加成 ×${mult.toFixed(1)}`, 'big');
    g.audio.ult();
    g.shake = 0.3; g.hitStop = 0.1;
    const dir = g.player.lookDir(new THREE.Vector3());
    const flat = new THREE.Vector3(dir.x, 0, dir.z).normalize();
    const fx = g.effects;
    const color = kind === 'hammer' ? 0xffb347 : kind === 'bow' ? 0x80d0ff : 0xff5ce1;
    const deal = (center, range, frontOnly) => {
      let hitAny = false;
      for (const m of g.mobs.list) {
        if (!m.alive) continue;
        const d = m.pos.distanceTo(center);
        const toMob = new THREE.Vector3().subVectors(m.pos, g.player.pos).setY(0).normalize();
        if (d < range + m.radius && (!frontOnly || toMob.dot(flat) > 0.3)) {
          const pt = m.pos.clone(); pt.y += m.height * 0.6;
          m.damage(dmg, 'body', g);
          this.damageNumber(pt, dmg, 'crit');
          fx && fx.hitSpark(pt, color, true);
          hitAny = true;
        }
      }
      g.audio.bigHit();
      if (!hitAny) g.hud.toast('可惜，附近沒有魔物……下次靠近一點再放！');
    };
    const gr = g.growth;
    g.hud.toast(`${name}！`, 'big');
    if (ultId === 'sw_t3') {
      // 疾風連刺：鎖定前方最近的魔物連續突刺
      const hits = gr && gr.has('sw_t4') ? 7 : 5;
      let target = null, best = 6.5;
      for (const m of g.mobs.list) {
        if (!m.alive) continue;
        const d = m.pos.distanceTo(p);
        const toMob = new THREE.Vector3().subVectors(m.pos, p).setY(0).normalize();
        if (d < best + m.radius && toMob.dot(flat) > 0.2) { best = d; target = m; }
      }
      if (!target) { g.hud.toast('可惜，前方沒有魔物……下次對準魔物再放！'); return; }
      const each = Math.round(dmg * 0.35);
      for (let i = 0; i < hits; i++) {
        const t = 0.08 + i * 0.11;
        const doHit = () => {
          if (!target.alive) return;
          const pt = target.pos.clone(); pt.y += target.height * 0.6;
          target.damage(each, 'body', g);
          this.damageNumber(pt, each, 'crit');
          fx && fx.hitSpark(pt, 0xff5ce1, true);
          fx && fx.slash('sword');
          g.audio.hit(); g.shake = Math.max(g.shake, 0.08);
        };
        if (fx) fx.after(t, doHit); else doHit();
      }
      g.stats && g.stats.ultCast && g.stats.ultCast(this.combo);
      return;
    }
    if (ultId === 'sw_g3') {
      // 守護劍陣
      const strong = gr && gr.has('sw_g4');
      this.shield = strong ? 12 : 8;
      this.shieldDmg = Math.max(3, Math.round(dmg * 0.15));
      this.shieldTick = 0;
      if (strong) g.player.hp = Math.min(g.player.maxHp, g.player.hp + 6);
      fx && fx.whirlwind(p, 0x9ad8ff);
      g.particles.colorBurst(p.x, p.y + 1, p.z, 0x9ad8ff, 30, 6, 1.2);
      g.stats && g.stats.ultCast && g.stats.ultCast(this.combo);
      return;
    }
    // 旋風迴斬（強化後範圍與傷害提高）
    const wideR = gr && gr.has('sw_a4') ? 9 : 7;
    if (gr && gr.has('sw_a4')) dmg = Math.round(dmg * 1.2);
    if (!fx) { deal(p, kind === 'bow' ? 20 : wideR, kind === 'bow'); }
    else if (kind === 'hammer') {
      fx.groundSlam(p, () => deal(g.player.pos.clone(), 7.5, false));
    } else if (kind === 'bow') {
      // 箭雨落在前方：有魔物就瞄準最近的魔物
      let center = p.clone().addScaledVector(flat, 9);
      let best = 21;
      for (const m of g.mobs.list) {
        if (!m.alive) continue;
        const d = m.pos.distanceTo(p);
        const toMob = new THREE.Vector3().subVectors(m.pos, p).setY(0).normalize();
        if (d < best && toMob.dot(flat) > 0.3) { best = d; center = m.pos.clone(); }
      }
      fx.arrowRain(center, 5, color, () => deal(center, 6, false));
    } else {
      fx.whirlwind(p, color);
      g.audio.bigHit();
      fx.after(0.35, () => deal(g.player.pos.clone(), wideR, false));
    }
    g.stats && g.stats.ultCast && g.stats.ultCast(this.combo);
  }
}

export { ITEMS };
