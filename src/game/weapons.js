// 武器系統：武器類別（攻擊手感、特效）、外型資料（手持 3D 模型與圖示）
// 規格見 HANDOFF_ANTIGRAVITY.md 規格十一。類別由 Claude Code 維護；各把武器的數值與外型由 Antigravity 填資料。
import * as THREE from 'three';
import { ITEMS } from './items.js';
import { iconCanvas } from '../ui/icons.js';
import { BLOCKS, ATLAS_COLS } from '../engine/blocks.js';
import { buildAtlasCanvas } from '../engine/textures.js';
const ITEMS_REF = { items: ITEMS };

// 類別名稱一律三個字。family 決定大絕招與技能樹（sword／hammer／bow）
// style：slash 橫斬、thrust 直刺、smash 劈砸、punch 出拳、shoot 射擊
// reach 攻擊距離；sweep 扇形範圍（度）；pierce 直線穿透；hits 一次打幾下；charge 蓄力秒數；stun 暈眩機率
export const WEAPON_CLASSES = {
  sword:      { name: '單手劍', family: 'sword',  style: 'slash',  hold: 'blade', reach: 3.6, speed: 0.40, fx: 'arc',    desc: '出手快、可以連段，最好上手' },
  dual:       { name: '雙刃刀', family: 'sword',  style: 'slash',  hold: 'dual',  reach: 3.0, speed: 0.30, hits: 2, hitMul: 0.6, fx: 'twin', desc: '左右兩把刀快速連砍，每下傷害比較低' },
  rapier:     { name: '突刺劍', family: 'sword',  style: 'thrust', hold: 'blade', reach: 4.4, speed: 0.34, crit: 0.2, fx: 'thrust', desc: '細長的劍往前刺，距離長、容易爆擊' },
  katana:     { name: '長刃刀', family: 'sword',  style: 'slash',  hold: 'blade', reach: 4.0, speed: 0.45, sweep: 80, fx: 'wide', desc: '長長的彎刀，一刀砍中前方扇形範圍' },
  greatsword: { name: '雙手劍', family: 'hammer', style: 'slash',  hold: 'blade', reach: 4.2, speed: 0.80, sweep: 100, charge: 1.2, chargeMul: 2.2, fx: 'heavy', desc: '又大又重，按住蓄力、放開大範圍重砍' },
  waraxe:     { name: '重戰斧', family: 'hammer', style: 'smash',  hold: 'pole',  reach: 3.6, speed: 0.65, sweep: 40, stun: 0.25, fx: 'chop', desc: '往下劈的力量很大，容易把魔物砍暈' },
  hammer:     { name: '重戰錘', family: 'hammer', style: 'smash',  hold: 'pole',  reach: 3.4, speed: 0.80, charge: 1.4, chargeMul: 2.5, stun: 0.4, fx: 'quake', desc: '出手慢、可以蓄力，最容易打暈魔物' },
  spear:      { name: '騎士槍', family: 'sword',  style: 'thrust', hold: 'long',  reach: 5.4, speed: 0.55, pierce: true, fx: 'lance', desc: '長槍往前刺，一直線上的魔物都打得到' },
  halberd:    { name: '長柄戟', family: 'hammer', style: 'slash',  hold: 'long',  reach: 5.0, speed: 0.70, sweep: 110, stun: 0.15, fx: 'wide', desc: '長柄大範圍橫掃，站遠一點也打得到' },
  flail:      { name: '流星錘', family: 'hammer', style: 'smash',  hold: 'blade', reach: 4.6, speed: 0.70, sweep: 60, stun: 0.3, fx: 'orbit', desc: '甩出帶刺鐵球，距離中等、會打暈' },
  fist:       { name: '鐵拳套', family: 'sword',  style: 'punch',  hold: 'fist',  reach: 2.6, speed: 0.22, stun: 0.12, fx: 'burst', desc: '拳頭超快連打，距離很短' },
  bow:        { name: '獵人弓', family: 'bow',    style: 'shoot',  hold: 'bow',   reach: 0, speed: 0.35, charge: 1.0, chargeMul: 2.2, ammo: ['arrow'], ranged: { speed: 40, gravity: 9 }, fx: 'arrow', desc: '按住拉弓、放開射箭，拉滿最強，適合射弱點（要用箭矢）' },
  crossbow:   { name: '十字弩', family: 'bow',    style: 'shoot',  hold: 'crossbow', reach: 0, speed: 0.90, ammo: ['arrow'], ranged: { speed: 60, gravity: 3, pierce: true }, fx: 'bolt', desc: '不用蓄力，箭又快又直、會穿透，但裝填慢（要用箭矢）' },
  staff:      { name: '魔法杖', family: 'magic',  style: 'shoot',  hold: 'staff', reach: 0, speed: 0.45, mana: 3, ranged: { speed: 30, gravity: 0 }, fx: 'magic', desc: '發射魔力彈（每發用 3 點魔力），智慧越高越痛；可以施放魔法技能' },
  sling:      { name: '大彈弓', family: 'bow',    style: 'shoot',  hold: 'sling', reach: 0, speed: 0.28, charge: 0.6, chargeMul: 1.6, ammo: ['iron_shot', 'stone_shot'], ranged: { speed: 32, gravity: 14 }, stun: 0.1, fx: 'pellet', desc: '射得快、子彈便宜，鐵彈丸比石彈丸更痛（要用彈丸）' },
};

export function weaponClass(it) {
  return (it && it.weapon && WEAPON_CLASSES[it.weapon.kind]) || WEAPON_CLASSES.sword;
}

// 外型顏色：weapon.look 沒寫的用圖示顏色推算
export function weaponLook(it) {
  const L = (it.weapon && it.weapon.look) || {};
  return {
    a: L.blade || (it.icon && it.icon.color) || '#d0d4dc',
    h: L.handle || '#6b4423',
    d: L.guard || '#9a8a60',
    g: L.gem || null,
    variant: L.variant || 0,
  };
}

function shade(hex, f) {
  const c = new THREE.Color(hex);
  c.r = Math.min(1, c.r * f); c.g = Math.min(1, c.g * f); c.b = Math.min(1, c.b * f);
  return c;
}

// ---------- 3D 模型模板：[形狀, 寬, 高, 深, x, y, z, 顏色鍵, 旋轉x, 旋轉y, 旋轉z]
// 握把在原點、武器往 +Y 方向延伸；顏色鍵 a 刃、b 刃暗、c 刃亮、h 柄、d 護手、g 寶石（發光）
const R = Math.PI;
function tpl(kind, v) {
  switch (kind) {
    case 'dual': return [
      ['cyl', .05, .22, .05, 0, 0, 0, 'h'], ['box', .22, .05, .07, 0, .13, 0, 'd'],
      ['box', .08, .46, .025, 0, .4, 0, 'a'], ['box', .025, .46, .03, .02, .4, 0, 'c'],
      ['box', .06, .06, .025, 0, .63, 0, 'a', 0, 0, R / 4],
    ];
    case 'rapier': return [
      ['cyl', .05, .26, .05, 0, 0, 0, 'h'], ['sphere', .07, .07, .07, 0, -.15, 0, 'd'],
      ['sphere', .22, .1, .22, 0, .15, 0, 'd'], ['box', .32, .03, .03, 0, .17, 0, 'd'],
      ['box', .035, 1.0, .035, 0, .7, 0, 'c'], ['cone', .035, .1, .035, 0, 1.25, 0, 'c'],
    ];
    case 'katana': {
      const p = [['cyl', .055, .38, .055, 0, 0, 0, 'h'], ['cyl', .2, .03, .2, 0, .21, 0, 'd']];
      for (let i = 0; i < 4; i++) {
        p.push(['box', .07, .29, .025, -.012 - i * i * .012, .36 + i * .27, 0, 'a', 0, 0, .03 + i * .05]);
        p.push(['box', .022, .29, .03, .022 - i * i * .012, .36 + i * .27, 0, 'c', 0, 0, .03 + i * .05]);
      }
      return p;
    }
    case 'greatsword': return [
      ['cyl', .06, .42, .06, 0, -.05, 0, 'h'], ['sphere', .1, .1, .1, 0, -.29, 0, 'd'],
      ['box', .58, .09, .11, 0, .2, 0, 'd'], ['box', .22, 1.15, .05, 0, .82, 0, 'a'],
      ['box', .05, 1.1, .06, 0, .8, 0, 'c'], ['box', .16, .16, .05, 0, 1.4, 0, 'a', 0, 0, R / 4],
    ];
    case 'waraxe': return [
      ['cyl', .055, 1.1, .055, 0, .35, 0, 'h'], ['box', .1, .14, .1, 0, .8, 0, 'd'],
      ['box', .3, .36, .05, .17, .8, 0, 'a'], ['box', .05, .46, .06, .33, .8, 0, 'c'],
      ['cone', .08, .18, .05, -.13, .8, 0, 'd', 0, 0, R / 2],
    ];
    case 'hammer': return [
      ['cyl', .06, 1.0, .06, 0, .3, 0, 'h'], ['box', .08, .2, .08, 0, -.1, 0, 'd'],
      ['box', .5, .28, .28, 0, .86, 0, 'a'], ['box', .06, .33, .33, .27, .86, 0, 'c'], ['box', .06, .33, .33, -.27, .86, 0, 'c'],
      ['box', .52, .06, .3, 0, .86, 0, 'b'],
    ];
    case 'spear': return [
      ['cyl', .05, 1.8, .05, 0, .4, 0, 'h'], ['box', .09, .09, .09, 0, 1.3, 0, 'd'], ['box', .12, .12, .12, 0, 1.2, 0, 'g'],
      ['box', .1, .3, .03, 0, 1.48, 0, 'a'], ['cone', .1, .2, .03, 0, 1.72, 0, 'c'],
    ];
    case 'halberd': return [
      ['cyl', .05, 1.8, .05, 0, .4, 0, 'h'], ['box', .09, .12, .09, 0, 1.3, 0, 'd'],
      ['box', .3, .32, .04, .17, 1.3, 0, 'a'], ['box', .045, .4, .05, .33, 1.3, 0, 'c'],
      ['cone', .07, .2, .04, -.14, 1.3, 0, 'd', 0, 0, R / 2], ['cone', .07, .32, .05, 0, 1.6, 0, 'c'],
    ];
    case 'flail': {
      const p = [['cyl', .06, .42, .06, 0, 0, 0, 'h'], ['box', .09, .06, .09, 0, .22, 0, 'd']];
      for (let i = 0; i < 4; i++) p.push(['sphere', .05, .05, .05, .03 * i, .29 + .08 * i, 0, 'd']);
      p.push(['sphere', .26, .26, .26, .2, .66, 0, 'a']);
      for (const [x, y, z, rx, rz] of [[.35, .66, 0, 0, -R / 2], [.05, .66, 0, 0, R / 2], [.2, .81, 0, 0, 0], [.2, .51, 0, R, 0], [.2, .66, .15, R / 2, 0], [.2, .66, -.15, -R / 2, 0]])
        p.push(['cone', .06, .12, .06, x, y, z, 'c', rx, 0, rz]);
      return p;
    }
    case 'fist': return [
      ['box', .26, .22, .3, 0, 0, 0, 'a'], ['box', .28, .07, .09, 0, .1, -.13, 'c'],
      ['cone', .05, .09, .05, -.08, .17, -.13, 'c'], ['cone', .05, .09, .05, 0, .17, -.13, 'c'], ['cone', .05, .09, .05, .08, .17, -.13, 'c'],
      ['box', .24, .2, .14, 0, -.01, .2, 'd'], ['box', .08, .08, .03, 0, .02, -.0, 'g'],
    ];
    case 'bow': return [
      ['box', .07, .2, .07, 0, 0, 0, 'h'],
      ['box', .05, .32, .05, 0, .24, -.03, 'a', .25, 0, 0], ['box', .045, .3, .045, 0, .52, .06, 'a', .65, 0, 0],
      ['box', .05, .32, .05, 0, -.24, -.03, 'a', -.25, 0, 0], ['box', .045, .3, .045, 0, -.52, .06, 'a', -.65, 0, 0],
      ['box', .012, 1.16, .012, 0, 0, .13, 'c', 0, 0, 0, 'string'],
    ];
    case 'crossbow': return [
      ['box', .09, .09, .75, 0, 0, .05, 'h'], ['box', .07, .22, .09, 0, -.13, .27, 'h'],
      ['box', .82, .05, .06, 0, .02, -.28, 'a'], ['box', .06, .1, .06, .42, .02, -.24, 'd'], ['box', .06, .1, .06, -.42, .02, -.24, 'd'],
      ['box', .8, .012, .012, 0, .05, -.18, 'c', 0, 0, 0, 'string'], ['box', .025, .025, .5, 0, .07, -.1, 'c', 0, 0, 0, 'ammo'],
    ];
    case 'staff': return [
      ['cyl', .05, 1.15, .05, 0, .2, 0, 'h'], ['cyl', .085, .06, .085, 0, .78, 0, 'd'], ['cyl', .07, .05, .07, 0, -.36, 0, 'd'],
      ['cone', .03, .16, .03, .07, .87, 0, 'd', 0, 0, -.45], ['cone', .03, .16, .03, -.07, .87, 0, 'd', 0, 0, .45],
      ['cone', .03, .16, .03, 0, .87, .07, 'd', .45, 0, 0], ['cone', .03, .16, .03, 0, .87, -.07, 'd', -.45, 0, 0],
      ['sphere', .14, .14, .14, 0, .92, 0, 'a'], ['sphere', .07, .07, .07, 0, .92, 0, 'c'],
    ];
    case 'sling': return [
      ['cyl', .06, .36, .06, 0, 0, 0, 'h'], ['box', .06, .3, .06, -.1, .28, 0, 'h', 0, 0, .4], ['box', .06, .3, .06, .1, .28, 0, 'h', 0, 0, -.4],
      ['box', .012, .2, .012, -.16, .45, .06, 'a', -.6, 0, 0, 'string'], ['box', .012, .2, .012, .16, .45, .06, 'a', -.6, 0, 0, 'string'],
      ['box', .1, .05, .03, 0, .4, .14, 'd', 0, 0, 0, 'string'], ['sphere', .06, .06, .06, 0, .4, .16, 'c', 0, 0, 0, 'ammo'],
    ];
    default: { // sword
      const wide = v === 1 ? .14 : .1;
      const p = [
        ['cyl', .06, .3, .06, 0, 0, 0, 'h'], ['sphere', .09, .09, .09, 0, -.17, 0, 'd'],
        ['box', .34, .06, .08, 0, .17, 0, 'd'], ['box', wide, .72, .03, 0, .56, 0, 'a'],
        ['box', .03, .7, .035, 0, .55, 0, 'c'], ['box', wide * .7, wide * .7, .03, 0, .93, 0, 'a', 0, 0, R / 4],
      ];
      if (v === 2) p.push(['cone', .06, .14, .05, .2, .22, 0, 'd', 0, 0, -.6], ['cone', .06, .14, .05, -.2, .22, 0, 'd', 0, 0, .6]);
      return p;
    }
  }
}

const GEO = {};
function unitGeo(s) {
  if (!GEO[s]) GEO[s] = s === 'cyl' ? new THREE.CylinderGeometry(.5, .5, 1, 8) : s === 'cone' ? new THREE.ConeGeometry(.5, 1, 8)
    : s === 'sphere' ? new THREE.SphereGeometry(.5, 10, 8) : new THREE.BoxGeometry(1, 1, 1);
  return GEO[s];
}

// 依武器資料做出 3D 模型；weapon.model 有寫就用自訂部位（格式同模板，顏色可以直接寫 #hex）
export function buildWeaponModel(it) {
  const kind = (it.weapon && it.weapon.kind) || 'sword';
  const L = weaponLook(it);
  const pal = { a: new THREE.Color(L.a), b: shade(L.a, .65), c: shade(L.a, 1.35), h: new THREE.Color(L.h), d: new THREE.Color(L.d), g: new THREE.Color(L.g || L.a) };
  const parts = (it.weapon && it.weapon.model) || tpl(kind, L.variant);
  const grp = new THREE.Group();
  grp.userData.tags = {};
  for (const p of parts) {
    const [shape, w, h, d, x, y, z, ck, rx = 0, ry = 0, rz = 0, tag] = p;
    if (ck === 'g' && !L.g && !(it.weapon && it.weapon.model)) continue;
    const col = pal[ck] || new THREE.Color(ck);
    const glow = ck === 'g';
    const mat = glow ? new THREE.MeshBasicMaterial({ color: col }) : new THREE.MeshLambertMaterial({ color: col, flatShading: true });
    const m = new THREE.Mesh(unitGeo(shape), mat);
    m.scale.set(w, h, d); m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
    if (tag) (grp.userData.tags[tag] = grp.userData.tags[tag] || []).push(m);
    grp.add(m);
  }
  return grp;
}

// 盾牌模型：shield.model 可自訂（格式同武器），省略就用圓盾／方盾模板（look.variant 0 圓、1 方）
export function buildShieldModel(it) {
  const L = weaponLook({ weapon: { look: it.shield && it.shield.look }, icon: it.icon });
  const round = !(L.variant === 1);
  const parts = (it.shield && it.shield.model) || (round
    ? [['cyl', .7, .06, .7, 0, 0, 0, 'a', R / 2, 0, 0], ['cyl', .76, .05, .76, 0, 0, .01, 'd', R / 2, 0, 0], ['sphere', .18, .18, .1, 0, 0, -.05, L.g ? 'g' : 'c'], ['box', .06, .3, .06, 0, 0, .08, 'h']]
    : [['box', .6, .78, .06, 0, 0, 0, 'a'], ['box', .66, .06, .08, 0, .39, 0, 'd'], ['box', .66, .06, .08, 0, -.39, 0, 'd'], ['box', .06, .8, .08, .32, 0, 0, 'd'], ['box', .06, .8, .08, -.32, 0, 0, 'd'], ['box', .16, .16, .05, 0, .05, -.05, L.g ? 'g' : 'c'], ['box', .06, .3, .06, 0, 0, .08, 'h']]);
  return buildWeaponModel({ weapon: { kind: 'shield', look: it.shield && it.shield.look, model: parts }, icon: it.icon });
}

// ---------- 圖示（16×16 像素字元圖） ----------
export const WEAPON_ICONS = {
  staff: ['......d.d.......', '.......aa.......', '......acca......', '......aaaa......', '.......aa.......', '......dddd......', '.......hh.......', '.......hh.......', '.......hh.......', '.......hh.......', '.......hh.......', '.......hh.......', '.......dd.......'],
  sword: ['............ca..', '...........cab..', '..........cab...', '.........cab....', '........cab.....', '.......cab......', '..d..cab........', '...dcab.........', '....dd..........', '...h.dd.........', '..h.............', '.h..............'],
  dual: ['.c............c.', '..ca........ac..', '...ca......ac...', '....ca....ac....', '.....ca..ac.....', '......caac......', '.......dd.......', '......d..d......', '.....h....h.....', '....h......h....', '...h........h...'],
  rapier: ['..............c.', '.............c..', '............c...', '...........c....', '..........c.....', '.........c......', '........c.......', '.......c........', '..d...c.........', '...dddd.........', '...ddd..........', '..dh.d..........', '.h..............', 'h...............'],
  katana: ['...............c', '..............ca', '.............ca.', '............ca..', '...........ca...', '..........ca....', '.........ca.....', '........ca......', '.......ca.......', '......ca........', '....dddd........', '....hd..........', '...h............', '..h.............', '.h..............'],
  greatsword: ['.............cc.', '............caab', '...........caab.', '..........caab..', '.........caab...', '........caab....', '.......caab.....', '......caab......', '..d..caab.......', '...dcaab........', '....ddd.........', '...hdd.d........', '..h.............', '.h..............'],
  waraxe: ['.........cc.....', '........caaa....', '.......caaaab...', '........aaahb...', '........aah.b...', '.........h......', '........h.......', '.......h........', '......h.........', '.....h..........', '....h...........', '...h............', '..h.............'],
  hammer: ['.....cccccc.....', '....caaaaaab....', '....caaaaaab....', '....caaaaaab....', '....aabbbbbb....', '.......hh.......', '.......hh.......', '.......hh.......', '.......hh.......', '.......hh.......', '.......dd.......', '.......hh.......'],
  spear: ['..............c.', '.............cab', '............caa.', '...........cab..', '..........gg....', '.........h......', '........h.......', '.......h........', '......h.........', '.....h..........', '....h...........', '...h............', '..h.............', '.h..............'],
  halberd: ['..............c.', '.........ca..ca.', '........caaaca..', '........caaab...', '.........aah....', '..........hb....', '.........h......', '........h.......', '.......h........', '......h.........', '.....h..........', '....h...........', '...h............', '..h.............'],
  flail: ['..........c.c...', '.........caaac..', '........caaaaab.', '.........aaaab..', '..........c.b...', '........d.......', '.......d........', '......d.........', '.....hh.........', '....hh..........', '...hh...........', '..hh............'],
  fist: ['....c.c.c.c.....', '...caaaaaaaab...', '...caaaaaaaab...', '...aaaaaaaaab...', '...aagaaaaabb...', '....aaaaaabb....', '....dddddddd....', '....hhhhhhhh....', '....hhhhhhhh....'],
  bow: ['.......aab......', '.....aa...c.....', '....a......c....', '...a........c...', '..a.........c...', '..hh........c...', '..hh........c...', '..a.........c...', '...a........c...', '....a......c....', '.....aa...c.....', '.......aab......'],
  crossbow: ['.aa..........aa.', '..aa........aa..', '...aaaaccaaaa...', '.......hh.......', '.......hh.......', '.......hh.......', '......dhhd......', '.......hh.......', '.......hh.......', '......hhhh......'],
  sling: ['..h........h....', '..hh......hh....', '...a......a.....', '...a.cdd..a.....', '....a.dd.a......', '.....hhhh.......', '......hh........', '......hh........', '......hh........', '......hh........', '.....hhhh.......'],
};

export function drawWeaponIcon(ctx, it) {
  const kind = (it.weapon && it.weapon.kind) || 'sword';
  const rows = WEAPON_ICONS[kind] || WEAPON_ICONS.sword;
  const L = weaponLook(it);
  const css = (c) => '#' + c.getHexString();
  const pal = { a: L.a, b: css(shade(L.a, .65)), c: css(shade(L.a, 1.35)), h: L.h, d: L.d, g: L.g || L.a };
  const off = Math.floor((16 - rows.length) / 2);
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (!pal[ch]) continue;
      ctx.fillStyle = pal[ch];
      ctx.fillRect(x, y + off, 1, 1);
    }
  });
}

// ---------- 手持武器畫面（另一個小場景，畫在世界上面，不會穿進牆） ----------
const HOLD = {
  blade:    { pos: [.46, -.5, -.95], rot: [-.55, 0, .3], s: .62 },
  dual:     { pos: [.5, -.45, -.9], rot: [-.5, 0, .35], s: .7 },
  pole:     { pos: [.48, -.62, -.95], rot: [-.75, 0, .38], s: .62 },
  long:     { pos: [.46, -.72, -1.0], rot: [-.65, 0, .38], s: .55 },
  fist:     { pos: [.42, -.4, -.85], rot: [.25, .6, -.15], s: .7 },
  bow:      { pos: [.14, -.22, -.85], rot: [0, -.2, .18], s: .75 },
  crossbow: { pos: [.28, -.32, -.62], rot: [.05, 0, 0], s: .8 },
  sling:    { pos: [.34, -.46, -.9], rot: [.1, 0, -.12], s: .55 },
  staff:    { pos: [.42, -.62, -.95], rot: [-.2, 0, .15], s: .58 },
  tool:     { pos: [.56, -.5, -.95], rot: [-.35, -.35, .1], s: .42 },
  block:    { pos: [.5, -.4, -.9], rot: [.15, .7, 0], s: .34 },
  item:     { pos: [.46, -.3, -.85], rot: [-.15, -.5, .1], s: .36 },
};

// 不是武器的東西：把 16×16 圖示做成有厚度的像素模型（工具、食物、素材…）
function buildIconModel(it, isTool) {
  const c = iconCanvas(it.id);
  const px = c.getContext('2d').getImageData(0, 0, 16, 16).data;
  const cells = [];
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (px[(y * 16 + x) * 4 + 3] > 40) cells.push([x, y]);
  const g = new THREE.Group();
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1 / 16, 1 / 16, 1 / 14), new THREE.MeshLambertMaterial(), Math.max(1, cells.length));
  const m4 = new THREE.Matrix4(), col = new THREE.Color();
  cells.forEach(([x, y], i) => {
    m4.makeTranslation((x - 7.5) / 16, (7.5 - y) / 16, 0);
    mesh.setMatrixAt(i, m4);
    const k = (y * 16 + x) * 4;
    col.setRGB(px[k] / 255, px[k + 1] / 255, px[k + 2] / 255, THREE.SRGBColorSpace);
    mesh.setColorAt(i, col);
  });
  mesh.count = cells.length;
  // 工具的圖是斜的（握把在左下），轉正讓握把朝下、握在手上
  if (isTool) { mesh.rotation.z = Math.PI / 4; mesh.position.y = .32; }
  g.add(mesh);
  g.userData.tags = {};
  return g;
}

// 方塊：真的小方塊，六面用方塊貼圖
let atlasCv = null;
function tileTexture(tile) {
  if (!atlasCv) atlasCv = buildAtlasCanvas();
  const c = document.createElement('canvas'); c.width = c.height = 16;
  c.getContext('2d').drawImage(atlasCv, (tile % ATLAS_COLS) * 16, Math.floor(tile / ATLAS_COLS) * 16, 16, 16, 0, 0, 16, 16);
  const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function buildBlockModel(b) {
  const mat = (tile) => new THREE.MeshLambertMaterial({ map: tileTexture(tile), transparent: b.alpha, alphaTest: b.alpha ? .3 : 0 });
  const side = mat(b.tex.side), top = mat(b.tex.top), bottom = mat(b.tex.bottom), front = b.tex.front !== b.tex.side ? mat(b.tex.front) : side;
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), [side, side, top, bottom, front, side]));
  g.userData.tags = {};
  return g;
}

export class HeldView {
  constructor(game) {
    this.game = game;
    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(65, 1, 0.01, 10);
    this.amb = new THREE.AmbientLight(0xffffff, 1.6);
    this.sun = new THREE.DirectionalLight(0xffffff, 1.6);
    this.sun.position.set(-.5, 1, .8);
    this.scene.add(this.amb, this.sun);
    this.holder = new THREE.Group();
    this.scene.add(this.holder);
    this.itemId = null; this.model = null; this.left = null;
    this.t = 0; this.swingT = -1; this.side = 1; this.charge = 0;
  }

  setItem(it) {
    const id = it ? it.id : null;
    if (id === this.itemId) return;
    this.itemId = id;
    for (const m of [this.model, this.left]) if (m) {
      this.holder.remove(m);
      m.traverse((o) => { if (o.geometry) o.geometry.dispose(); for (const mt of [].concat(o.material || [])) { if (mt.map) mt.map.dispose(); mt.dispose(); } });
    }
    this.model = this.left = null;
    if (!id) return;
    if (!it.weapon) {
      // 工具、方塊、食物、素材也拿在手上看得到
      const b = it.icon && it.icon.block !== undefined ? BLOCKS[it.icon.block] : null;
      if (b && b.shape === 'cube' && !b.alpha) { this.model = buildBlockModel(b); this.hold = HOLD.block; this.style = 'punch'; }
      else { const tool = !!(it.tool || it.rod); this.model = buildIconModel(it, tool); this.hold = tool ? HOLD.tool : HOLD.item; this.style = tool ? 'smash' : 'punch'; }
      this.holder.add(this.model);
      this.strings = []; this.ammoParts = []; this.strings0 = [];
      return;
    }
    const C = weaponClass(it);
    this.hold = HOLD[C.hold] || HOLD.blade;
    this.style = C.style;
    this.model = buildWeaponModel(it);
    this.holder.add(this.model);
    if (C.hold === 'dual') { this.left = buildWeaponModel(it); this.holder.add(this.left); }
    const tags = this.model.userData.tags;
    this.strings = tags.string || []; this.ammoParts = tags.ammo || [];
    this.strings0 = this.strings.map((m) => m.position.z);
  }

  swing() { this.swingT = 0; this.side = -this.side; }

  // 左手盾牌
  setShield(it) {
    const id = it && it.shield ? it.id : null;
    if (id === this.shieldId) return;
    this.shieldId = id;
    if (this.shield) { this.scene.remove(this.shield); this.shield.traverse((o) => o.material && o.material.dispose()); }
    this.shield = id ? buildShieldModel(it) : null;
    if (this.shield) this.scene.add(this.shield);
  }

  update(dt) {
    const g = this.game;
    this.setItem(g.inv && g.inv.heldItem);
    const off = g.inv && g.inv.armor && g.inv.armor.offhand;
    this.setShield(off && ITEMS_REF.items[off.id]);
    if (this.shield) {
      // 平常放在左下角，舉盾時移到畫面中間擋在前面
      const k = (this.guardK = (this.guardK || 0) + ((this.guard ? 1 : 0) - (this.guardK || 0)) * Math.min(1, dt * 14));
      // 舉盾時移到左前方、稍微側一點，畫面中間還看得到魔物
      this.shield.position.set(-.62 + .24 * k, -.52 + .2 * k, -1.05 + .05 * k);
      this.shield.rotation.set(-.1 * (1 - k), .55 - .2 * k, .08 * k);
      this.shield.scale.setScalar(.55 + .05 * k);
    }
    if (!this.model) return;
    this.t += dt;
    const H = this.hold, sc = H.s;
    const moving = g.player && Math.hypot(g.player.vel.x, g.player.vel.z) > 1 && g.player.onGround;
    const bob = moving ? Math.sin(this.t * 9) * .025 : Math.sin(this.t * 1.6) * .006;
    let [px, py, pz] = H.pos, [rx, ry, rz] = H.rot;
    py += bob; px += moving ? Math.cos(this.t * 4.5) * .015 : 0;
    const dur = 0.28;
    let k = -1;
    if (this.swingT >= 0) { this.swingT += dt; k = this.swingT / dur; if (k >= 1) { this.swingT = -1; k = -1; } }
    const s = k >= 0 ? Math.sin(Math.PI * k) : 0;
    const e = k >= 0 ? 1 - Math.pow(1 - k, 3) : 0;
    const ch = this.charge;
    if (k >= 0) {
      if (this.style === 'slash') { rz += this.side * (1.0 - 2.2 * e); rx -= .7 * s; px -= this.side * .25 * s; }
      else if (this.style === 'thrust') { pz -= .55 * s; rx -= .9 * s; py += .1 * s; }
      else if (this.style === 'smash') { rx += k < .3 ? 1.0 * (k / .3) : 1.0 - 2.6 * Math.min(1, (k - .3) / .4); py -= .1 * s; }
      else if (this.style === 'punch') { pz -= .4 * s; px -= this.side * .25 * s; }
      else if (this.style === 'shoot') { pz += .1 * s; rx += .15 * s; }
    }
    if (ch > 0 && this.style !== 'shoot') { rx += .9 * ch; py += .08 * ch; px += (Math.random() - .5) * .012 * ch; }
    this.holder.position.set(px, py, pz);
    this.holder.rotation.set(rx, ry, rz);
    this.holder.scale.setScalar(sc);
    if (this.left) {
      this.model.position.set(0, 0, 0);
      // 左手那把：鏡像放在畫面左側，動作和右手相反
      this.left.position.set(-1.35, 0, 0);
      this.left.rotation.set(0, 0, -2 * rz + (k >= 0 ? -this.side * .6 * s : 0));
    }
    // 拉弓：弦往後拉、箭出現
    this.strings.forEach((m, i) => { m.position.z = this.strings0[i] + .22 * ch; });
    const hasAmmo = g.combat ? g.combat.ammoLeft() > 0 : true;
    this.ammoParts.forEach((m) => { m.visible = hasAmmo && (this.style !== 'shoot' || k < 0); });
    const glow = ch >= 1 ? .5 + .5 * Math.sin(this.t * 20) : ch * .4;
    this.model.traverse((o) => { if (o.material && o.material.emissive) o.material.emissive.setRGB(glow * .8, glow * .6, glow * .2); });
    // 跟著世界亮度變暗（夜晚不要亮得刺眼）
    const day = g.sky && g.sky.daylight !== undefined ? g.sky.daylight : 1;
    this.amb.intensity = .6 + 1.0 * day;
  }

  render(renderer, mainCam) {
    if ((!this.model && !this.shield) || this.game.heldHidden) return;
    this.cam.aspect = mainCam.aspect; this.cam.updateProjectionMatrix();
    const auto = renderer.autoClear;
    renderer.autoClear = false;
    renderer.clearDepth();
    renderer.render(this.scene, this.cam);
    renderer.autoClear = auto;
  }
}
