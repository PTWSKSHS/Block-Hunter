// 成長系統：經驗值、等級、六項素質、武器加成與強化、負重、護符、技能
import { ITEMS } from './items.js';
import { weaponClass } from './weapons.js';
import { STATS, BASE_STAT, xpNeed, XP, GRADE, ENH_BONUS, CHARMS, CHARM_SLOTS, NODES } from './growthData.js';
import { isBroken, BROKEN_MULT, fineMul } from './repair.js';

export function newGrowth() {
  return {
    level: 1, xp: 0,
    stats: Object.fromEntries(STATS.map((s) => [s.id, BASE_STAT])),
    statPoints: 0, skillPoints: 0,
    skills: {},                  // 已學會的技能 id → true
    ult: 'sw_a3',                // 裝備中的大絕招（單手劍類；舊存檔用）
    ultBy: { sword: 'sw_a3', hammer: 'ha_a3', bow: 'bo_a3', magic: 'ma_a3' },   // 每類武器各自裝備的大絕招
    skillBar: ['sw_a3', null, null, null, null],   // 技能快捷欄（最多 5 格）
    trials: {},                  // 技能試煉沒通過的日子：節點 id → 第幾天
    hintDay: 0, hintUsed: 0,     // 提示之光每天次數
    charms: [null, null],        // 裝備中的護符
    camps: [],                   // 放過的營火堆
    leveledNotice: false,
  };
}

export class Growth {
  constructor(game) {
    this.game = game;
    this.d = newGrowth();
    this.rollAfter = 0;     // 翻滾後的計時（翻滾反擊）
    this.hitChain = 0; this.hitTimer = 0;   // 連段計數（連段終結）
  }

  load(d, keepHp = false) {
    const base = newGrowth();
    this.d = { ...base, ...(d || {}) };
    this.d.stats = { ...base.stats, ...((d && d.stats) || {}) };
    this.d.charms = (d && d.charms) || [null, null];
    this.apply(keepHp);
  }
  reset() { this.d = newGrowth(); this.apply(); }

  // 現在手上武器類別要用的大絕招（空手或拿工具時算單手劍類）
  ultFor(fam) {
    const f = ['sword', 'hammer', 'bow', 'magic'].includes(fam) ? fam : 'sword';
    const by = this.d.ultBy || (this.d.ultBy = {});
    if (f === 'sword' && !by.sword && this.d.ult) by.sword = this.d.ult;
    const id = by[f];
    return id && NODES[id] && NODES[id].tree === f && this.has(id) ? id : { sword: 'sw_a3', hammer: 'ha_a3', bow: 'bo_a3', magic: 'ma_a3' }[f];
  }
  equipUlt(id) {
    const n = NODES[id];
    if (!n) return;
    (this.d.ultBy || (this.d.ultBy = {}))[n.tree] = id;
    if (n.tree === 'sword') this.d.ult = id;
  }
  isEquippedUlt(id) { const n = NODES[id]; return !!n && this.ultFor(n.tree) === id; }
  has(id) { return !!(this.d.skills[id] || (NODES[id] && NODES[id].free)); }
  stat(id) { return this.d.stats[id] || BASE_STAT; }
  over(id) { return this.stat(id) - BASE_STAT; }
  charm(id) { return this.d.charms.some((c) => c && (c === id || (ITEMS[c] && ITEMS[c].as && ITEMS[c].as.includes(id)))); }   // 節日護符的 as：同時有哪幾種護符的效果
  get need() { return xpNeed(this.d.level); }
  get canLevel() { return this.d.xp >= this.need; }

  // ---------- 經驗值 ----------
  addXp(n, why = '') {
    n = Math.round(n);
    if (n <= 0) return;
    const could = this.canLevel;
    this.d.xp += n;
    const g = this.game;
    g.hud && g.hud.xpGain && g.hud.xpGain(n, why);
    if (!could && this.canLevel) {
      g.hud.toast('經驗值夠了！到「營火堆」休息就可以升級 🔥', 'big');
    }
  }
  // 在營火堆升級：回傳是否成功
  levelUp() {
    if (!this.canLevel) return false;
    this.d.xp -= this.need;
    this.d.level++;
    this.game.emit && this.game.emit('level', { level: this.d.level });
    this.d.statPoints++;
    this.d.skillPoints++;
    this.game.audio.correct();
    return true;
  }
  addStat(id) {
    if (this.d.statPoints <= 0) return false;
    this.d.statPoints--;
    this.d.stats[id] = this.stat(id) + 1;
    this.apply();
    return true;
  }

  // ---------- 負重 ----------
  weight() {
    let w = 0;
    const a = this.game.inv.armor;
    for (const k of Object.keys(a)) { const s = a[k]; if (s && ITEMS[s.id]) w += ITEMS[s.id].weight || 0; }
    return w;
  }
  capacity() { return 10 + 2 * this.over('str'); }
  load_() {
    const r = this.weight() / this.capacity();
    return r <= 0.5 ? { id: 'light', name: '輕', r } : r <= 1 ? { id: 'mid', name: '中', r } : { id: 'heavy', name: '重', r };
  }

  // 把素質、負重、護符、被動技能套用到玩家身上
  apply(keepHp = false) {
    const g = this.game, p = g.player;
    if (!p) return;
    const ratio = p.maxHp ? p.hp / p.maxHp : 1;
    p.maxHp = p.maxHpBase = 20 + 2 * this.over('vit');
    // 讀檔時保留存檔裡的生命值；配點時依比例調整
    if (keepHp) p.hp = Math.min(p.maxHp, p.hp);
    else p.hp = Math.min(p.maxHp, Math.max(p.hp > 0 ? 1 : 0, Math.round(ratio * p.maxHp * 10) / 10));
    p.maxStamina = 100 + 8 * this.over('end');
    const ld = this.load_();
    p.rollDur = (0.35 + 0.015 * this.over('dex')) * (ld.id === 'heavy' ? 0.8 : 1);
    p.rollCost = (ld.id === 'light' ? 25 : ld.id === 'mid' ? 30 : 36) * (this.has('bo_g1') ? 0.75 : 1);
    p.rollSpeed = ld.id === 'light' ? 10 : ld.id === 'mid' ? 8.5 : 7;
    let regen = 22;
    if (this.has('sw_g2')) regen *= 1.25;
    if (this.charm('charm_wind')) regen *= 1.3;
    p.staminaRegen = p.staminaRegenBase = regen;
    p.lavaDamage = this.charm('charm_heat') ? 1 : 3;
    g.digSpeedMul = this.charm('charm_mine') ? 1.25 : 1;
    g.extraArmor = (this.has('sw_g1') ? 0.05 : 0) + (this.has('ha_g1') ? 0.05 : 0) + (this.charm('charm_guard') ? 0.08 : 0);
    g.updateArmor && g.updateArmor();
  }

  // ---------- 裝備需求 ----------
  // 物品的 req（或武器的 weapon.req）：{ level: 等級, str: 力量… }；回傳還差哪些，例如 ['等級需要 8']
  reqShort(it) {
    const req = { ...(it.req || {}), ...((it.weapon && it.weapon.req) || {}) };
    const out = [];
    for (const [k, v] of Object.entries(req)) {
      if (k === 'level') { if (this.d.level < v) out.push(`等級需要 ${v}`); continue; }
      const s = STATS.find((x) => x.id === k);
      if (s && this.stat(k) < v) out.push(`${s.name}需要 ${v}`);
    }
    return out;
  }
  reqText(it) {
    const req = { ...(it.req || {}), ...((it.weapon && it.weapon.req) || {}) };
    return Object.entries(req).map(([k, v]) => (k === 'level' ? `等級 ${v}` : `${(STATS.find((x) => x.id === k) || { name: k }).name} ${v}`)).join('、');
  }

  // ---------- 武器傷害 ----------
  // 回傳 { damage, short: 素質不足的提示 }
  weaponDamage(stack, it) {
    const w = it.weapon;
    let dmg = w.damage;
    let short = '';
    // 素質加成
    for (const [st, grade] of Object.entries(w.scale || {})) dmg += w.damage * (GRADE[grade] || 0) * this.over(st) * 0.06;
    // 素質需求
    const miss = this.reqShort(it);
    if (miss.length) { dmg *= 0.7; short = miss.join('、'); }
    // 強化
    if (stack && stack.enh) dmg *= 1 + ENH_BONUS * stack.enh;
    dmg *= fineMul(stack);   // 精良、傳說品
    if (isBroken(stack)) dmg *= BROKEN_MULT;   // 用壞了，還沒修理
    const fam = weaponClass(it).family;
    if ((fam === 'sword' && this.has('sw_a1')) || (fam === 'hammer' && this.has('ha_a1')) || (fam === 'bow' && this.has('bo_a1'))) dmg *= 1.1;
    return { damage: dmg, short };
  }

  // 一般攻擊命中時的額外倍率（連段終結、翻滾反擊）；回傳 { mult, crit }
  onHit(fam, mob) {
    let mult = 1, crit = false;
    const g = this.game, p = g.player;
    if (fam === 'hammer' && this.has('ha_t1') && mob && mob.isBoss) mult *= 1.15;
    if (fam === 'hammer' && this.has('ha_g2') && p && p.hp < p.maxHp * 0.3) mult *= 1.25;
    if (fam === 'bow' && this.has('bo_g2') && mob && p && mob.pos.distanceTo(p.pos) >= 8) mult *= 1.15;
    if (g.combat && g.combat.warcryT > 0) mult *= 1.5;
    this.hitChain = this.hitTimer > 0 ? this.hitChain + 1 : 1;
    this.hitTimer = 1.2;
    if (this.has('sw_a2') && this.hitChain % 3 === 0) mult *= 1.4;
    if (this.has('sw_t2') && this.rollAfter > 0) { crit = true; this.rollAfter = 0; }
    return { mult, crit };
  }
  weakMult(fam) { return (fam === 'bow' ? this.has('bo_t1') : this.has('sw_t1')) ? 1.8 : 1.5; }
  chargeMul(fam) { return (fam === 'hammer' && this.has('ha_a2')) || (fam === 'bow' && this.has('bo_a2')) ? 0.75 : 1; }
  ultGainMult() { return (1 + 0.05 * this.over('int')) * (this.has('wi_2') ? 1.25 : 1) * (1 + (this.game.cards ? this.game.cards.sum('ult') : 0)); }
  comboCap() { return this.has('wi_3') ? 4 : 3; }

  // 答題後：經驗值與護符效果
  onAnswer(correct, isReview) {
    const g = this.game;
    if (!correct) { this.addXp(XP.wrong, '答題'); return; }
    let xp = XP.correct * (1 + 0.05 * this.over('int'));
    if (this.charm('charm_wise')) xp *= 1.5;
    if (g.cards) xp *= 1 + g.cards.sum('xp');
    if (g.buff && g.buff.xp) xp *= 1 + g.buff.xp;   // 料理加成
    if (isReview && this.has('wi_4')) xp *= 2;
    this.addXp(xp, isReview ? '複習錯題' : '答對');
    if (g.cards && g.cards.sum('heal') && g.player.hp > 0) g.player.hp = Math.min(g.player.maxHp, g.player.hp + g.cards.sum('heal'));
    if (this.charm('charm_heal') && g.player.hp > 0) g.player.hp = Math.min(g.player.maxHp, g.player.hp + 3);
  }

  onKill(mob) { this.addXp(XP.small[mob.key] || mob.def.xp || 3, '打倒魔物'); }
  onBoss() {
    this.addXp(XP.boss, '打倒大型魔物');
    this.d.skillPoints++;
    this.game.hud.toast('打倒大型魔物，得到 1 點技能點數！', 'good');
  }

  // 提示之光：今天還能用幾次
  hintsLeft() {
    if (!this.has('wi_1')) return 0;
    if (this.d.hintDay !== this.game.day) { this.d.hintDay = this.game.day; this.d.hintUsed = 0; }
    return Math.max(0, 3 - this.d.hintUsed);
  }
  useHint() { if (this.hintsLeft() > 0) { this.d.hintUsed++; return true; } return false; }

  // 幸運：小型魔物多掉一份素材的機率、剝取次數加成
  extraDropChance() { return Math.min(0.6, 0.03 * this.over('luk') + (this.game.cards ? this.game.cards.sum('drop') : 0)); }
  extraCarves() { return this.stat('luk') >= 15 ? 2 : this.stat('luk') >= 10 ? 1 : 0; }

  // ---------- 技能 ----------
  // 這個技能現在能不能學：回傳 { ok, why }
  canLearn(id) {
    const n = NODES[id];
    if (!n) return { ok: false, why: '沒有這個技能' };
    if (this.has(id)) return { ok: false, why: '已經學會了' };
    if (n.prev && !this.has(n.prev)) return { ok: false, why: `要先學會「${NODES[n.prev].name}」` };
    if (this.d.skillPoints < n.cost) return { ok: false, why: `需要 ${n.cost} 點技能點數（現在有 ${this.d.skillPoints} 點）` };
    if (n.type === 'ult' && this.d.trials[id] === this.game.day) return { ok: false, why: '今天的技能試煉沒通過，明天再來挑戰' };
    return { ok: true, why: '' };
  }
  learn(id) {
    const c = this.canLearn(id);
    if (!c.ok) return false;
    this.d.skillPoints -= NODES[id].cost;
    this.d.skills[id] = true;
    this.apply();
    return true;
  }
  // 重置：退回所有技能點數（只能在營火堆）
  resetSkills() {
    let back = 0;
    for (const id of Object.keys(this.d.skills)) back += (NODES[id] && NODES[id].cost) || 0;
    this.d.skills = {};
    this.d.skillPoints += back;
    this.d.ult = 'sw_a3';
    this.d.ultBy = { sword: 'sw_a3', hammer: 'ha_a3', bow: 'bo_a3', magic: 'ma_a3' };
    this.apply();
    return back;
  }

  update(dt) {
    if (this.rollAfter > 0) this.rollAfter -= dt;
    if (this.hitTimer > 0) this.hitTimer -= dt;
  }
}

export { CHARMS, CHARM_SLOTS };
