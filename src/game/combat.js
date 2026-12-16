// 戰鬥：近戰攻擊、打擊回饋（停頓、震動、傷害數字）、大絕量表與大絕招答題
import * as THREE from 'three';
import { ITEMS } from './items.js';

const REACH = 3.6;
const COMBO_MULT = [1.0, 1.5, 2.0];
const ULT_NAMES = { sword: '旋風斬', hammer: '震地衝擊', bow: '流星箭雨', none: '旋風斬' };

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
    if (it && it.weapon) return { damage: it.weapon.damage, speed: it.weapon.speed, kind: it.weapon.kind, weapon: true };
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
    let dmg = w.damage;
    let cls = '';
    if (hit.part === 'head') { dmg *= 1.5; cls = 'weak'; }
    if (Math.random() < 0.1) { dmg *= 1.5; cls = 'crit'; }
    if (hit.mob.isBoss && hit.mob.state === 'sleep') dmg *= 2;
    if (hit.mob.isBoss && hit.mob.state === 'recover') dmg *= 1.2;
    dmg = Math.round(dmg);
    const pt = origin.clone().addScaledVector(dir, hit.dist);
    hit.mob.damage(dmg, hit.part, g);
    this.feedback(pt, dmg, cls, hit.mob.isBoss);
    this.addUlt(dmg * (hit.mob.isBoss ? 1.3 : 0.8));
    if (w.weapon) { const it = g.inv.heldItem; if (g.inv.wearHeld(1)) g.hud.toast(it.name + ' 壞掉了！', 'warn'); }
    g.hud.swing();
    return true;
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
      document.getElementById('combo').textContent = this.combo > 0 ? `大絕連擊 ×${COMBO_MULT[Math.min(this.combo, 3) - 1].toFixed(1)}` : '';
    }
    g.touch && g.touch.setUltReady(this.ult >= 100);
  }

  async castUlt() {
    const g = this.game;
    this.casting = true;
    const w = this.weaponInfo();
    const name = ULT_NAMES[w.kind] || '旋風斬';
    const nextMult = COMBO_MULT[Math.min(this.combo + 1, 3) - 1];
    const r = await g.ask('ult', { title: `大絕招：${name}`, reward: `${name}（傷害 ×${nextMult.toFixed(1)}）` });
    this.casting = false;
    if (!r) return;
    if (r.correct) {
      this.combo = Math.min(this.combo + 1, 3);
      const mult = COMBO_MULT[this.combo - 1];
      this.ult = 0;
      this.unleash(w.kind, Math.round((40 + w.damage * 3) * mult), name, mult);
    } else {
      this.combo = 0;
      this.ult = 50;
      g.hud.toast('大絕招失敗了……量表退回一半，再接再厲！', 'warn');
    }
  }

  // 施放大絕招：對前方／周圍的魔物造成大量傷害
  unleash(kind, dmg, name, mult) {
    const g = this.game, p = g.player.pos;
    g.hud.toast(`${name}！${mult > 1 ? `連擊加成 ×${mult.toFixed(1)}` : ''}`, 'big');
    g.audio.ult(); g.audio.bigHit();
    g.shake = 0.4; g.hitStop = 0.15;
    const dir = g.player.lookDir(new THREE.Vector3());
    // 特效：旋風（周圍一圈碎片）
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * Math.PI * 2;
      g.particles.colorBurst(p.x + Math.cos(a) * 3, p.y + 1, p.z + Math.sin(a) * 3, kind === 'hammer' ? 0xffb040 : kind === 'bow' ? 0x80d0ff : 0xff5ce1, 3, 4, 0.8);
    }
    let hitAny = false;
    for (const m of g.mobs.list) {
      if (!m.alive) continue;
      const d = m.pos.distanceTo(p);
      const toMob = new THREE.Vector3().subVectors(m.pos, p).setY(0).normalize();
      const inFront = toMob.dot(new THREE.Vector3(dir.x, 0, dir.z).normalize()) > 0.3;
      const range = kind === 'bow' ? 20 : 7;
      if (d < range + m.radius && (kind !== 'bow' || inFront)) {
        const pt = m.pos.clone(); pt.y += m.height * 0.6;
        m.damage(dmg, 'body', g);
        this.damageNumber(pt, dmg, 'crit');
        hitAny = true;
      }
    }
    if (!hitAny) g.hud.toast('可惜，附近沒有魔物……下次靠近一點再放！');
    g.stats && g.stats.ultCast && g.stats.ultCast(this.combo);
  }
}

export { ITEMS };
