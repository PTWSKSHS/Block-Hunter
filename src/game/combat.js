// 戰鬥：近戰攻擊、打擊回饋（停頓、震動、傷害數字）、大絕量表與大絕招答題
import * as THREE from 'three';
import { elementOf, elementColor } from './magic.js';
import { studyMul } from './research.js';
import { itemElement, mobElement, matchup, ELEMENTS } from './elements.js';
import { ITEMS } from './items.js';
import { B } from '../engine/blocks.js';
import { wearHeld, gearMult, fineMul } from './repair.js';
import { NODES } from './growthData.js';
import { weaponClass, weaponLook } from './weapons.js';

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
      const cls = weaponClass(it);
      return { damage: wd.damage, speed: it.weapon.speed ?? cls.speed, kind: it.weapon.kind || 'sword', family: cls.family, cls, weapon: true, short: wd.short, color: weaponLook(it).g || weaponLook(it).a, it };
    }
    if (it && it.tool) return { damage: it.tool.damage, speed: 0.55, kind: 'none', family: 'none' };
    return { damage: 1, speed: 0.45, kind: 'none', family: 'none' };
  }

  // 彈藥：遠程武器依序找背包裡的彈藥
  ammoSlot(cls) {
    const inv = this.game.inv;
    for (const id of (cls && cls.ammo) || []) {
      const i = inv.slots.findIndex((s) => s && s.id === id && s.count > 0);
      if (i >= 0) return i;
    }
    return -1;
  }
  ammoLeft() {
    const w = this.weaponInfo();
    if (!w.cls || !w.cls.ammo) return 1;
    let n = 0;
    for (const s of this.game.inv.slots) if (s && w.cls.ammo.includes(s.id)) n += s.count;
    return n;
  }

  // 每幀按住攻擊時呼叫；瞄準到魔物（或正在蓄力、射擊）回傳 true（就不會挖方塊）
  tryAttack(origin, dir, blockDist) {
    const g = this.game;
    if (!g.mobs) return false;
    const w = this.weaponInfo();
    const C = w.cls;
    this.aimO = origin.clone(); this.aimD = dir.clone();
    if (C && C.ranged) {
      // 遠程：瞄著近距離方塊時照常挖；其他情況拉弓／射擊
      if (blockDist < 3.6 && !this.chargeT0) return false;
      if (this.cd > 0) return true;
      if (C.mana) {
        // 魔法杖：用魔力發射魔力彈
        if (this.cd > 0) return true;
        if ((g.player.mana || 0) < C.mana) { if (!this.manaWarned) { this.manaWarned = true; g.hud.toast('魔力不夠了！休息一下、答對題目或喝魔力藥水都能恢復', 'warn'); setTimeout(() => { this.manaWarned = false; }, 3000); } return true; }
        this.fire(w, 1);
        return true;
      }
      if (this.ammoSlot(C) < 0) {
        if (!this.ammoWarned) { this.ammoWarned = true; g.hud.toast(`沒有${C.ammo.includes('arrow') ? '箭矢' : '彈丸'}了！到工作台做（1 個材料就能做 100 個）`, 'warn'); }
        return true;
      }
      if (!C.charge) { this.fire(w, 1); return true; }
      if (!this.chargeT0) { this.chargeT0 = performance.now(); this.chargeItem = w.it && w.it.id; }
      return true;
    }
    const reach = C ? C.reach : REACH;
    const hit = g.mobs.raycast(origin, dir, Math.min(reach, blockDist + 0.01));
    if (!hit && !this.chargeT0 && !(C && (C.sweep || C.pierce) && blockDist > reach && this.areaTargets(C, origin, dir, reach).length)) return false;
    if (this.cd > 0) return true;
    if (C && C.charge) { if (!this.chargeT0) { this.chargeT0 = performance.now(); this.chargeItem = w.it && w.it.id; } return true; }
    this.strike(w, origin, dir, 1);
    return true;
  }

  chargeRatio() {
    const C = this.weaponInfo().cls;
    if (!this.chargeT0 || !C || !C.charge) return 0;
    const fm = this.game.growth ? this.game.growth.chargeMul(C.family) : 1;
    return Math.min(1, (performance.now() - this.chargeT0) / 1000 / (C.charge * fm));
  }

  // 放開攻擊鍵：蓄力武器在這時出手
  release() {
    const w = this.weaponInfo();
    const r = this.chargeRatio();
    this.chargeT0 = 0;
    if (!w.cls || !this.aimO) return;
    const mul = 1 + ((w.cls.chargeMul || 1) - 1) * r;
    if (w.cls.ranged) this.fire(w, r);
    else this.strike(w, this.aimO, this.aimD, mul, r >= 1);
  }

  // 扇形或直線範圍內的魔物
  areaTargets(C, origin, dir, reach) {
    const out = [];
    const fl = Math.hypot(dir.x, dir.z) || 1;
    for (const m of this.game.mobs.list) {
      if (!m.alive) continue;
      const tx = m.pos.x - origin.x, ty = m.pos.y + m.height * 0.5 - origin.y, tz = m.pos.z - origin.z;
      if (C.pierce) {
        const along = tx * dir.x + ty * dir.y + tz * dir.z;
        if (along < 0 || along > reach + m.radius) continue;
        const px = tx - dir.x * along, py = ty - dir.y * along, pz = tz - dir.z * along;
        if (Math.hypot(px, py, pz) > m.radius + 0.5) continue;
      } else {
        const fd = Math.hypot(tx, tz);
        if (fd > reach + m.radius || Math.abs(ty) > m.height * 0.5 + 1.6) continue;
        const cos = (tx * dir.x + tz * dir.z) / ((fd || 1) * fl);
        if (fd > m.radius + 0.5 && cos < Math.cos((C.sweep / 2) * Math.PI / 180)) continue;
      }
      out.push(m);
    }
    return out;
  }

  // 近戰出手：依類別決定打幾隻、打幾下
  strike(w, origin, dir, mul = 1, full = false) {
    const g = this.game, C = w.cls;
    this.cd = w.speed;
    const reach = C ? C.reach : REACH;
    const main = g.mobs.raycast(origin, dir, reach);
    const targets = new Map();
    if (main) targets.set(main.mob, main);
    if (C && (C.sweep || C.pierce)) for (const m of this.areaTargets(C, origin, dir, reach)) if (!targets.has(m)) targets.set(m, { mob: m, part: 'body', dist: m.pos.distanceTo(origin) });
    const fx = g.effects;
    if (fx) fx.weaponFx(C ? C.fx : 'none', w.color, mul > 1.3);
    g.hud.swing();
    g.heldView && g.heldView.swing();
    if (!targets.size) { g.audio.swing && g.audio.swing(); return false; }
    const hits = (C && C.hits) || 1;
    for (let i = 0; i < hits; i++) {
      const go = () => {
        for (const h of targets.values()) if (h.mob.alive) this.applyHit(w, h.mob, h.part, origin.clone().addScaledVector(dir, Math.min(h.dist, reach)), mul * ((C && C.hitMul) || 1), full);
        if (i > 0) { g.heldView && g.heldView.swing(); fx && fx.weaponFx(C.fx, w.color, false); }
      };
      if (i && fx) fx.after(0.1 * i, go); else go();
    }
    if (w.weapon) wearHeld(g);
    return true;
  }

  // 一次命中：傷害、爆擊、暈眩、回饋、大絕量表
  applyHit(w, mob, part, pt, mul = 1, big = false) {
    const g = this.game, C = w.cls;
    const gr = g.growth;
    const bonus = gr ? gr.onHit(w.family, mob) : { mult: 1, crit: false };
    let dmg = w.damage * mul * bonus.mult * (1 + ((g.buff && g.buff.attack) || 0) + ((g.equipBonus && g.equipBonus.attack) || 0));   // 料理加成
    let cls = '';
    if (part === 'head') { dmg *= gr ? gr.weakMult(w.family) : 1.5; cls = 'weak'; }
    if (bonus.crit || Math.random() < 0.1 + ((C && C.crit) || 0) + (g.cards ? g.cards.sum('crit') : 0)) { dmg *= 1.5; cls = 'crit'; }
    if (w.short && !this.shortWarned) { this.shortWarned = true; g.hud.toast(`素質不夠（${w.short}），傷害打七折`, 'warn'); }
    if (mob.isBoss && mob.state === 'sleep') dmg *= 2;
    if (mob.isBoss && mob.state === 'recover') dmg *= 1.2;
    // 屬性相剋：弱點 ×1.5、同屬性 ×0.5
    const mu = matchup(w.weapon ? itemElement(w.it) : null, mobElement(mob));
    dmg *= mu.mult * studyMul(g, mob) * (g.cards && w.weapon ? g.cards.hitMul(mob) : 1);   // 研究完成 +10%
    dmg = Math.round(dmg);
    mob.damage(dmg, part, g);
    this.feedback(pt, dmg, cls, mob.isBoss || big);
    if (g.cards && w.weapon) g.cards.onHit(mob, pt);
    if (mu.kind) this.elemFeedback(mu, w, mob, pt);
    if (g.react && w.weapon) { const el = itemElement(w.it); if (el) g.react.at(el, mob.pos, { mob, power: w.damage * 0.5 }); }   // 元素互動
    if (g.effects) g.effects.hitSpark(pt, cls === 'crit' ? 0xffd040 : cls === 'weak' ? 0xff7060 : (w.color ? new THREE.Color(w.color).getHex() : 0xffffff), mob.isBoss || !!cls || big);
    if (C && C.stun && mob.alive && Math.random() < C.stun * mul * (gr && gr.has('ha_t2') ? 1.5 : 1)) this.stun(mob, pt);
    this.addUlt(dmg * (mob.isBoss ? 1.3 : 0.8) * (gr ? gr.ultGainMult() : 1));
  }

  // 暈眩：小魔物停住 1.2 秒；大型魔物累積 3 次才會暈倒
  stun(mob, pt) {
    const g = this.game;
    if (mob.isBoss) {
      mob.stunBuild = (mob.stunBuild || 0) + 1;
      if (mob.stunBuild < 3 || ['sleep', 'recover', 'limp'].includes(mob.state)) return;
      mob.stunBuild = 0;
      mob.setState && mob.setState('recover', 2.8);
      mob.knocked = true;   // 飛龍被打暈會摔下來
      g.hud.toast(`${mob.def.name}被打暈了！快攻擊！`, 'big');
    } else mob.stunT = 1.2;
    this.damageNumber(pt.clone().setY(pt.y + 0.6), '暈', 'weak');
    g.particles.colorBurst(pt.x, pt.y + 0.5, pt.z, 0xffe14a, 8, 2, 0.8);
  }

  // 遠程：射出箭或彈丸
  fire(w, r) {
    const g = this.game, C = w.cls;
    let ammoId = null;
    if (C.mana) g.player.mana -= C.mana;   // 魔法杖用魔力
    else {
      const slot = this.ammoSlot(C);
      if (slot < 0) return;
      const s = g.inv.slots[slot];
      ammoId = s.id;
      // 節省彈藥：30% 不消耗
      if (!(g.growth && g.growth.has('bo_t2') && Math.random() < 0.3)) { s.count--; if (s.count <= 0) g.inv.slots[slot] = null; }
    }
    g.inv.changed && g.inv.changed();
    this.cd = w.speed;
    const mul = C.charge ? 0.6 + ((C.chargeMul || 1) - 0.6) * r : 1;
    const bonus = (ITEMS[ammoId] && ITEMS[ammoId].ammo && ITEMS[ammoId].ammo.damage) || 0;
    const speed = C.ranged.speed * (C.charge ? 0.55 + 0.45 * r : 1);
    const pos = this.aimO.clone().addScaledVector(this.aimD, 0.5);
    const vel = this.aimD.clone().multiplyScalar(speed);
    const element = C.mana ? elementOf(w.it) : null;
    const mesh = g.effects ? g.effects.projectile(C.fx, element ? elementColor(element) : w.color, ITEMS[ammoId] && ITEMS[ammoId].icon && ITEMS[ammoId].icon.color) : null;
    if (mesh) mesh.position.copy(pos);
    (this.shots = this.shots || []).push({ pos, vel, mesh, life: 3, w, mul, bonus, C, hitSet: new Set(), full: r >= 1, element });
    g.audio.swing && g.audio.swing();
    g.heldView && g.heldView.swing();
    if (w.weapon) wearHeld(g);
  }

  updateShots(dt) {
    const g = this.game;
    if (!this.shots || !this.shots.length) return;
    const d = new THREE.Vector3();
    for (let i = this.shots.length - 1; i >= 0; i--) {
      const s = this.shots[i];
      s.life -= dt;
      let dead = s.life <= 0;
      if (!s.stuck && !dead) {
        s.vel.y -= s.C.ranged.gravity * dt;
        const len = s.vel.length() * dt;
        d.copy(s.vel).normalize();
        let hit = g.mobs.raycast(s.pos, d, len);
        // 火球從魔物旁邊擦過也會爆炸（孩子比較容易打中）
        if (!hit && s.explode) { const near = g.mobs.list.find((m) => m.alive && !m.owned && m.pos.clone().setY(m.pos.y + m.height * 0.5).distanceTo(s.pos) < 1.2 + m.radius); if (near) hit = { mob: near, dist: 0, part: 'body' }; }
        if (hit && !s.hitSet.has(hit.mob)) {
          s.hitSet.add(hit.mob);
          const pt = s.pos.clone().addScaledVector(d, hit.dist);
          const ww = { ...s.w, damage: s.w.damage + s.bonus };
          if (s.explode) { g.magic && g.magic.explode(pt, s.explode); dead = true; }
          else {
            this.applyHit(ww, hit.mob, hit.part, pt, s.mul, s.full);
            if (s.element && g.magic) g.magic.onStaffHit(hit.mob, s.element, pt);
            if (!s.C.ranged.pierce) dead = true;
          }
        }
        const wb = !dead && g.world.raycast(s.pos, d, len);
        // 元素互動：碰到水面、岩漿或方塊
        const sel = s.explode ? 'fire' : itemElement(s.w.it);
        if (g.react && sel && !s.touched && !dead) {
          const lq = g.world.getBlock(Math.floor(s.pos.x), Math.floor(s.pos.y), Math.floor(s.pos.z));
          if (wb || lq === B.WATER || lq === B.LAVA) { s.touched = true; g.react.at(sel, wb ? s.pos.clone().addScaledVector(d, Math.max(0, wb.dist - 0.1)) : s.pos, { r: s.explode ? 3 : 2.9, power: s.w.damage * 0.5, free: true }); }
        }
        if (wb && (s.explode || s.element)) {
          // 火球撞牆爆炸、魔力彈撞牆消失
          s.pos.addScaledVector(d, Math.max(0, wb.dist - 0.1));
          if (s.explode && g.magic) g.magic.explode(s.pos.clone(), s.explode);
          else g.particles.colorBurst(s.pos.x, s.pos.y, s.pos.z, elementColor(s.element), 6, 1.5, 0.5);
          dead = true;
        } else if (wb) { s.pos.addScaledVector(d, Math.max(0, wb.dist - 0.1)); s.stuck = true; s.life = Math.min(s.life, 1.5); }
        else if (!dead) s.pos.addScaledVector(s.vel, dt);
        if (s.mesh) { s.mesh.position.copy(s.pos); s.mesh.lookAt(s.pos.clone().add(d)); }
      }
      if (dead) { if (s.mesh) g.effects.removeProjectile(s.mesh); this.shots.splice(i, 1); }
    }
  }

  // 沒打到東西時揮空：一樣有刀光（蓄力型武器改成開始蓄力）
  swingAir(origin, dir) {
    if (this.cd > 0) return;
    const w = this.weaponInfo();
    if (origin) { this.aimO = origin.clone(); this.aimD = dir.clone(); }
    if (this.game.react && this.aimD) this.game.react.swing(w, this.aimD);
    if (w.cls && (w.cls.charge || w.cls.ranged)) { if (this.aimO) this.tryAttack(this.aimO, this.aimD, Infinity); return; }
    this.cd = w.speed;
    this.game.hud.swing();
    this.game.heldView && this.game.heldView.swing();
    this.game.audio.swing && this.game.audio.swing();
    this.game.effects && this.game.effects.weaponFx(w.cls ? w.cls.fx : 'none', w.color, false);
  }

  feedback(pt, dmg, cls, big) {
    const g = this.game;
    g.hitStop = big ? 0.07 : 0.04;
    g.shake = Math.max(g.shake, big ? 0.12 : 0.06);
    g.audio.hit();
    this.damageNumber(pt, dmg, cls);
    g.particles.colorBurst(pt.x, pt.y, pt.z, 0xffffff, 4, 3, 0.6);
  }

  // 屬性提示：飄字＋第一次遇到這組相剋時說明原因
  elemFeedback(mu, w, mob, pt) {
    const g = this.game, atk = itemElement(w.it), def = mobElement(mob);
    this.damageNumber(pt.clone().setY(pt.y + 0.9), mu.kind === 'weak' ? `${ELEMENTS[atk].icon}弱點！` : '抗性', mu.kind === 'weak' ? 'weak' : '');
    const seen = (g.stats && g.stats.d && (g.stats.d.elemSeen = g.stats.d.elemSeen || {})) || (this.elemSeen = this.elemSeen || {});
    const k = atk + '>' + def;
    if (seen[k]) return;
    seen[k] = 1;
    if (mu.kind === 'weak') g.hud.toast(`${ELEMENTS[atk].icon}${ELEMENTS[atk].name}剋${ELEMENTS[def].icon}${ELEMENTS[def].name}：${mu.reason}！打${mob.name}傷害 ×1.5`, 'big');
    else g.hud.toast(`${mob.name}也是${ELEMENTS[def].icon}${ELEMENTS[def].name}屬性，同屬性的武器傷害只有一半，換別的屬性試試`, 'warn');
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
    // 左手盾牌：按住右鍵（平板按住「放置」）舉盾
    const sh = g.inv.armor.offhand && ITEMS[g.inv.armor.offhand.id];
    const held = g.inv.heldItem;
    const handFree = !held || held.weapon || held.tool;
    g.player.guarding = !!(sh && sh.shield && st.guard && handFree && g.player.stamina > 0 && !this.chargeT0);
    if (sh && sh.shield) { g.player.guardBlock = Math.min(0.92, (sh.shield.block ?? 0.6) * fineMul(g.inv.armor.offhand) * gearMult(g.inv.armor.offhand)); g.player.guardCost = sh.shield.stamina ?? 15; }
    if (g.heldView) g.heldView.guard = g.player.guarding;
    // 蓄力：放開按鍵時出手；換武器就取消
    const heldId = g.inv.heldItem && g.inv.heldItem.id;
    if (this.chargeT0 && heldId !== this.chargeItem) this.chargeT0 = 0;
    this.chargeItem = heldId;
    if (this.chargeT0 && !st.attack) this.release();
    if (!st.attack) this.ammoWarned = false;
    if (g.heldView) g.heldView.charge = this.chargeRatio();
    this.updateShots(dt);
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

  async castUlt(useId) {
    const g = this.game;
    this.casting = true;
    const w = this.weaponInfo();
    const ultId = useId || (g.growth ? g.growth.ultFor(w.family) : 'sw_a3');
    const name = NODES[ultId] ? NODES[ultId].name : '旋風迴斬';
    const nextMult = COMBO_MULT[Math.min(this.combo + 1, this.cap()) - 1];
    const r = await g.ask('ult', { title: `大絕招：${name}`, reward: `${name}（傷害 ×${nextMult.toFixed(1)}）`, hint: true });
    this.casting = false;
    if (!r) return;
    if (r.correct) {
      this.combo = Math.min(this.combo + 1, this.cap());
      const mult = COMBO_MULT[this.combo - 1];
      this.ult = 0;
      this.unleash(w.family === 'none' ? 'sword' : w.family, Math.round((40 + w.damage * 3) * mult), name, mult, ultId);
      g.emit && g.emit('ult', { mult });   // 夥伴合體大絕會接這個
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
    if (this.warcryT > 0) { this.warcryT -= dt; if (this.warcryT <= 0) g.hud.toast('震天戰吼的效果結束了'); }
    if (!(this.shield > 0)) { if (g.player) g.player.damageMul = g.magic && g.magic.shieldT > 0 ? 0.5 : 1; return; }
    this.shield -= dt;
    g.player.damageMul = (this.shield > 0 ? 0.2 : 1) * (g.magic && g.magic.shieldT > 0 ? 0.5 : 1);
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
    const done = () => { g.stats && g.stats.ultCast && g.stats.ultCast(this.combo); };
    if (ultId === 'ma_a3') {
      // 隕石天降：巨大隕石落在前方（自動瞄準最近的魔物）
      const strong = gr && gr.has('ma_a4');
      if (strong) dmg = Math.round(dmg * 1.25);
      let center = p.clone().addScaledVector(flat, 8), best = 22;
      for (const m of g.mobs.list) {
        if (!m.alive || m.owned) continue;
        const d = m.pos.distanceTo(p), toMob = new THREE.Vector3().subVectors(m.pos, p).setY(0).normalize();
        if (d < best && toMob.dot(flat) > 0.3) { best = d; center = m.pos.clone(); }
      }
      fx && fx.pillar && fx.pillar(center, 0xff7a30, 18, 0.9, 0.6);
      const hit = () => {
        deal(center, strong ? 7 : 5.5, false);
        g.particles.colorBurst(center.x, center.y + 0.5, center.z, 0xff7a30, 60, 9, 1.5);
        g.particles.colorBurst(center.x, center.y + 0.5, center.z, 0x5a3a2a, 30, 6, 1.2);
        g.shake = 0.35;
      };
      if (fx) fx.after(0.7, hit); else hit();
      return done();
    }
    if (ultId === 'ha_t3') {
      // 旋風重錘：原地轉好幾圈
      const turns = gr && gr.has('ha_t4') ? 5 : 3;
      dmg = Math.round(dmg * 0.45);
      for (let i = 0; i < turns; i++) {
        const go = () => { const c = g.player.pos.clone(); fx && fx.whirlwind(c, 0xffb347); g.shake = Math.max(g.shake, 0.12); deal(c, 5, false); };
        if (fx) fx.after(0.15 + i * 0.4, go); else go();
      }
      return done();
    }
    if (ultId === 'ha_g3') {
      // 震天戰吼：攻擊力提高、震退小型魔物
      const strong = gr && gr.has('ha_g4');
      this.warcryT = strong ? 15 : 10;
      if (strong) g.player.hp = Math.min(g.player.maxHp, g.player.hp + 6);
      for (const m of g.mobs.list) {
        if (!m.alive || m.isBoss || m.owned || m.pos.distanceTo(p) > 6) continue;
        m.knockback(new THREE.Vector3().subVectors(m.pos, p).setY(0).normalize(), 12);
        m.stunT = 1.5;
      }
      g.particles.colorBurst(p.x, p.y + 1.2, p.z, 0xff7a30, 36, 7, 1.2);
      fx && fx.groundSlam && fx.groundSlam(p, () => {});
      return done();
    }
    if (ultId === 'bo_t3') {
      // 貫穿光箭：前方直線上的魔物全部受傷
      const strong = gr && gr.has('bo_t4');
      const d2 = Math.round(dmg * 1.2 * (strong ? 1.3 : 1));
      const o = g.player.pos.clone(); o.y += 1.5;
      let hitAny = false;
      for (const m of g.mobs.list) {
        if (!m.alive || m.owned) continue;
        const rel = new THREE.Vector3().subVectors(m.pos, p).setY(0);
        const along = rel.dot(flat);
        if (along < 0 || along > 22) continue;
        const side = rel.clone().addScaledVector(flat, -along).length();
        if (side > 1.5 + m.radius) continue;
        const pt = m.pos.clone(); pt.y += m.height * 0.6;
        m.damage(d2, 'body', g); this.damageNumber(pt, d2, 'crit');
        fx && fx.hitSpark(pt, 0xbfe8ff, true);
        if (strong && m.alive) this.stun(m, pt);
        hitAny = true;
      }
      for (let i = 1; i <= 22; i += 1.5) { const q = o.clone().addScaledVector(dir, i); g.particles.colorBurst(q.x, q.y, q.z, 0xbfe8ff, 3, 0.6, 0.4); }
      g.audio.bigHit();
      if (!hitAny) g.hud.toast('可惜，前方沒有魔物……下次對準魔物再放！');
      return done();
    }
    if (ultId === 'bo_g3') {
      // 束縛陷阱：周圍魔物被綁住
      const strong = gr && gr.has('bo_g4');
      const t = strong ? 6 : 4;
      if (strong) g.player.hp = Math.min(g.player.maxHp, g.player.hp + 6);
      let n = 0;
      for (const m of g.mobs.list) {
        if (!m.alive || m.owned || m.pos.distanceTo(p) > 6 + m.radius) continue;
        if (m.isBoss) { if (m.setState && !['sleep', 'limp'].includes(m.state)) m.setState('recover', Math.min(t, 3.5)); }
        else m.stunT = t;
        const pt = m.pos.clone(); pt.y += 0.3;
        this.damageNumber(pt.clone().setY(pt.y + 1), '綁住', 'weak');
        g.particles.colorBurst(pt.x, pt.y, pt.z, 0x5ac85a, 14, 2, 0.8);
        n++;
      }
      g.particles.colorBurst(p.x, p.y + 0.2, p.z, 0x5ac85a, 40, 6, 0.6);
      if (!n) g.hud.toast('附近沒有魔物被綁住……');
      return done();
    }
    // 旋風迴斬（強化後範圍與傷害提高）
    // 預設招式依招式本身決定（不是依手上武器）
    if (ultId === 'ha_a3') kind = 'hammer'; else if (ultId === 'bo_a3') kind = 'bow'; else kind = 'sword';
    const enh = kind === 'hammer' ? 'ha_a4' : kind === 'bow' ? 'bo_a4' : 'sw_a4';
    const strongU = gr && gr.has(enh);
    if (strongU) dmg = Math.round(dmg * 1.2);
    const wideR = strongU ? 9 : 7;
    if (!fx) { deal(p, kind === 'bow' ? 20 : kind === 'hammer' ? (strongU ? 9.5 : 7.5) : wideR, kind === 'bow'); }
    else if (kind === 'hammer') {
      fx.groundSlam(p, () => deal(g.player.pos.clone(), strongU ? 9.5 : 7.5, false));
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
      fx.arrowRain(center, strongU ? 7 : 5, color, () => deal(center, strongU ? 8 : 6, false));
    } else {
      fx.whirlwind(p, color);
      g.audio.bigHit();
      fx.after(0.35, () => deal(g.player.pos.clone(), wideR, false));
    }
    g.stats && g.stats.ultCast && g.stats.ultCast(this.combo);
  }
}

export { ITEMS };
