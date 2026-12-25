// 稱號與外觀的資料與模型（人物披風、頭飾、夥伴裝飾）。純外觀，不加任何能力值
// 每一項：[代號, 名稱, 解鎖說明, 判斷]；判斷拿到的 c：{ ach 成就, lv 等級, right 答對題數, sub 各科答對數, best 各科最高連對, bond 夥伴最高羈絆 }
import * as THREE from 'three';

const A = (id) => (c) => !!c.ach[id], N = (n) => (c) => c.right >= n, L = (n) => (c) => c.lv >= n, S = (s, n) => (c) => (c.sub[s] || 0) >= n;
const FREE = () => true;

export const TITLES = [
  ['', '不顯示稱號', '', FREE],
  ['rookie', '新手獵人', '一開始就有', FREE],
  ['q20', '好奇寶寶', '答對 20 題', N(20)],
  ['q100', '努力學習家', '答對 100 題', N(100)],
  ['q300', '智慧冒險家', '答對 300 題', N(300)],
  ['q800', '百科小博士', '答對 800 題', N(800)],
  ['chi', '文字小達人', '國語答對 50 題', S('chinese', 50)],
  ['mat', '數學小達人', '數學答對 50 題', S('math', 50)],
  ['sci', '自然小達人', '自然答對 50 題', S('science', 50)],
  ['soc', '社會小達人', '社會答對 50 題', S('social', 50)],
  ['eng', '英語小達人', '英語答對 50 題', S('english', 50)],
  ['review', '錯題剋星', '把一題錯題從錯題本移除', A('review')],
  ['wrong', '越挫越勇', '打開 10 個錯題寶箱並答對', A('wchest10')],
  ['boss', '巨獸獵人', '第一次打倒大型魔物', A('boss')],
  ['variant', '強者挑戰者', '打倒一隻強化個體', A('variant1')],
  ['scholar', '魔物學者', '把 10 種魔物的研究度練滿', A('study10')],
  ['builder', '建築大師', '六張藍圖都蓋好過', A('buildall')],
  ['farmer', '快樂小農夫', '五種作物都收成過', A('farm5')],
  ['fisher', '釣魚大師', '釣到全部種類的魚', A('fishall')],
  ['treasure', '尋寶獵人', '挖到 5 個寶藏', A('treasure5')],
  ['explorer', '四方探險家', '森林、沙漠、海岸、沼澤都去過', A('terrain4')],
  ['friend', '人緣超級好', '和 5 位村民成為要好朋友', A('friend5')],
  ['guard', '村莊守護者', '守住一次魔物夜襲', A('raid1')],
  ['runner', '風之跑者', '拿到一面賽道金牌', A('raceg')],
  ['element', '元素大師', '發現全部的元素互動', A('react9')],
  ['smith', '傳說鐵匠', '打出一件傳說品', A('legend')],
  ['tower', '塔頂的傳說', '通過試煉之塔第 30 層', A('tower30')],
  ['history', '古史學者', '解開八個地區的石板', A('tablets')],
  ['hero', '大陸英雄', '打倒晶核守衛', A('final')],
];
// 披風：[…, 主色, 邊色, 圖案, 是否發光]
export const CAPES = [
  ['', '不穿披風', '', FREE],
  ['green', '草原披風', '一開始就有', FREE, '#3f8f4a', '#2a6032', ''],
  ['red', '獵人披風', '打倒一隻小型魔物', A('first_kill'), '#b03a34', '#6e1f1c', ''],
  ['blue', '學徒披風', '答對 50 題', N(50), '#3a66c0', '#e8e8f0', 'book'],
  ['purple', '智慧披風', '答對 200 題', N(200), '#6a3ab0', '#ffd84a', 'star'],
  ['moss', '巨獸披風', '第一次打倒大型魔物', A('boss'), '#5a6a3a', '#c8c090', 'claw'],
  ['snow', '霜雪披風', '升到 Lv 10', L(10), '#cfe8f8', '#6ab0e0', 'flake'],
  ['race', '格紋披風', '跑完一次競速賽道', A('race1'), '#f4f4f4', '#1a1a1a', 'check'],
  ['gold', '金牌披風', '拿到一面賽道金牌', A('raceg'), '#e0a820', '#fff4c0', 'star'],
  ['shield', '守護披風', '守住一次魔物夜襲', A('raid1'), '#2f4a6a', '#e0b050', 'shield'],
  ['fest', '慶典披風', '完成一個節日的全部任務', A('fest1'), '#d04870', '#ffe08a', 'dots'],
  ['tower', '高塔披風', '通過試煉之塔第 15 層', A('tower15'), '#3a2a5a', '#b07ae0', 'tower'],
  ['core', '晶核披風', '打倒晶核守衛', A('final'), '#1a3a5a', '#6affea', 'gem', true],
];
export const HATS = [
  ['', '不戴頭飾', '', FREE],
  ['band', '紅色頭帶', '一開始就有', FREE],
  ['straw', '農夫草帽', '收成自己種的作物', A('farm1')],
  ['flower', '花朵髮飾', '和一位村民漸漸熟悉', A('friend1')],
  ['feather', '羽毛獵帽', '打倒一隻小型魔物', A('first_kill')],
  ['goggles', '探險護目鏡', '第一次走進森林、沙漠、海岸或沼澤', A('terrain1')],
  ['grad', '學士方帽', '答對 100 題', N(100)],
  ['horns', '巨獸角盔', '打倒一隻強化個體', A('variant1')],
  ['laurel', '勝利葉冠', '打破自己的討伐或賽道紀錄', A('record1')],
  ['wizard', '星星尖帽', '發現全部的元素互動', A('react9')],
  ['crown', '黃金王冠', '通過試煉之塔第 30 層', A('tower30')],
];
export const PETDECO = [
  ['', '不裝飾', '', FREE],
  ['bow', '紅色蝴蝶結', '一開始就有', FREE],
  ['bell', '金色鈴鐺', '夥伴羈絆達到 20', (c) => c.bond >= 20],
  ['wreath', '花朵頭冠', '夥伴羈絆達到 50', (c) => c.bond >= 50],
  ['saddle', '騎士鞍墊', '跑完一次競速賽道', A('race1')],
  ['pcrown', '小小王冠', '夥伴羈絆達到 100', (c) => c.bond >= 100],
];
export const SHIRTS = [['', '原本的顏色'], ['#c8443c', '紅色'], ['#e08a2a', '橘色'], ['#e0c23a', '黃色'], ['#4a9a4a', '綠色'], ['#3a78c8', '藍色'], ['#7a4ab8', '紫色'], ['#e07aa8', '粉紅色'], ['#e8e8e8', '白色'], ['#33363e', '黑色']];
export const HAIRS = [['', '深棕色'], ['#141414', '黑色'], ['#8a5a2a', '棕色'], ['#d8b050', '金色'], ['#a83a2a', '紅色'], ['#4a7ac0', '藍色'], ['#d8d8e0', '銀色']];
export const GROUPS = { t: TITLES, c: CAPES, h: HATS, p: PETDECO, s: SHIRTS, r: HAIRS };
const find = (g, id) => GROUPS[g].find((x) => x[0] === id) || GROUPS[g][0];
export const titleName = (id) => (id ? find('t', id) : TITLES[0])[0] ? find('t', id)[1] : '';

// 傳給其他玩家用的短字串；收到時只認得清單裡有的項目
export const packLook = (d) => ['t', 'c', 'h', 's', 'r', 'p'].map((k) => d[k] || '').join('|');
export function unpackLook(s) {
  const a = String(s || '').split('|'), o = {};
  ['t', 'c', 'h', 's', 'r', 'p'].forEach((k, i) => { o[k] = find(k, a[i] || '')[0]; });
  return o;
}

// ---------- 模型 ----------
const mat = (c, glow = 0) => new THREE.MeshLambertMaterial({ color: c, emissive: glow ? c : 0, emissiveIntensity: glow });
function box(g, w, h, d, c, x, y, z, glow) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c, glow)); m.position.set(x, y, z); g.add(m); return m; }
const PIX = {   // 8×8 圖案
  book: ['........', '.##..##.', '#..##..#', '#..##..#', '#..##..#', '#..##..#', '.##..##.', '........'],
  star: ['...##...', '...##...', '########', '.######.', '..####..', '.######.', '.##..##.', '........'],
  claw: ['#..#..#.', '#..#..#.', '.#..#..#', '.#..#..#', '.#..#..#', '..#..#..', '..#..#..', '........'],
  flake: ['...##...', '#..##..#', '.#.##.#.', '..####..', '..####..', '.#.##.#.', '#..##..#', '...##...'],
  shield: ['########', '#..##..#', '#..##..#', '########', '#..##..#', '.#.##.#.', '..####..', '...##...'],
  tower: ['#.#..#.#', '########', '.######.', '.##..##.', '.######.', '.##..##.', '.######.', '########'],
  gem: ['..####..', '.#....#.', '#..##..#', '#.####.#', '#..##..#', '.#....#.', '..#..#..', '...##...'],
  dots: ['#...#...', '..#...#.', '#...#...', '..#...#.', '#...#...', '..#...#.', '#...#...', '..#...#.'],
};
export function capeCanvas(id) {
  const [, , , , c1, c2, pat] = find('c', id), cv = document.createElement('canvas'); cv.width = 16; cv.height = 24;
  const g = cv.getContext('2d');
  g.fillStyle = c1; g.fillRect(0, 0, 16, 24);
  if (pat === 'check') { g.fillStyle = c2; for (let y = 0; y < 6; y++) for (let x = 0; x < 4; x++) if ((x + y) % 2) g.fillRect(x * 4, y * 4, 4, 4); return cv; }
  g.fillStyle = 'rgba(0,0,0,.13)'; for (const x of [3, 8, 12]) g.fillRect(x, 0, 1, 24);
  g.fillStyle = c2; g.fillRect(0, 22, 16, 2); g.fillRect(0, 0, 16, 1); g.fillRect(0, 0, 1, 24); g.fillRect(15, 0, 1, 24);
  if (PIX[pat]) PIX[pat].forEach((r, y) => [...r].forEach((ch, x) => ch === '#' && g.fillRect(4 + x, 7 + y, 1, 1)));
  return cv;
}
// 披風：軸心在肩膀，人物面向 -z，披風在 +z 那一側
function makeCape(id) {
  const g = new THREE.Group(), tex = new THREE.CanvasTexture(capeCanvas(id)); tex.magFilter = THREE.NearestFilter; tex.colorSpace = THREE.SRGBColorSpace;
  const glow = find('c', id)[7], m = new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide, emissive: glow ? 0x2a6a70 : 0 });
  const c = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.95, 0.04), m); c.position.y = -0.475; g.add(c);
  g.position.set(0, 1.41, 0.17); g.rotation.x = -0.12;
  return g;
}
// 頭飾：加在頭上（頭是 0.44 的方塊，頭頂 y=0.27，臉在 -z）
function makeHat(id) {
  const g = new THREE.Group(), T = 0.27;
  if (id === 'band') { box(g, 0.48, 0.08, 0.48, 0xc83a34, 0, 0.12, 0); box(g, 0.05, 0.2, 0.04, 0xc83a34, 0.06, 0.02, 0.26).rotation.z = 0.3; box(g, 0.05, 0.16, 0.04, 0xa02a26, -0.02, 0.03, 0.26).rotation.z = -0.2; }
  if (id === 'straw') { box(g, 0.86, 0.05, 0.86, 0xe0bc5a, 0, T, 0); box(g, 0.46, 0.2, 0.46, 0xe8c86a, 0, T + 0.12, 0); box(g, 0.48, 0.06, 0.48, 0xb03a30, 0, T + 0.06, 0); }
  if (id === 'flower') { for (const [x, y] of [[0, 0.08], [0.08, 0], [0, -0.08], [-0.08, 0]]) box(g, 0.09, 0.09, 0.05, 0xff8ac0, 0.17 + x, 0.2 + y, -0.24); box(g, 0.08, 0.08, 0.07, 0xffe04a, 0.17, 0.2, -0.245); box(g, 0.1, 0.05, 0.04, 0x4aa04a, 0.03, 0.14, -0.235); }
  if (id === 'feather') { box(g, 0.56, 0.05, 0.62, 0x3f6a3a, 0, T, -0.03); box(g, 0.46, 0.18, 0.46, 0x4a7a44, 0, T + 0.11, 0); box(g, 0.48, 0.05, 0.48, 0x6a4a2a, 0, T + 0.05, 0); const f = box(g, 0.05, 0.42, 0.12, 0xe84a3a, 0.24, T + 0.26, 0.08); f.rotation.x = 0.4; }
  if (id === 'goggles') { box(g, 0.49, 0.07, 0.49, 0x5a3a22, 0, 0.17, 0); for (const x of [-0.11, 0.11]) { box(g, 0.19, 0.16, 0.06, 0xc8943a, x, 0.17, -0.25); box(g, 0.12, 0.1, 0.03, 0x8ae0ff, x, 0.17, -0.285, 0.4); } }
  if (id === 'grad') { box(g, 0.47, 0.14, 0.47, 0x1c1f2a, 0, T + 0.03, 0); const b = box(g, 0.64, 0.04, 0.64, 0x262a38, 0, T + 0.12, 0); b.rotation.y = Math.PI / 4; box(g, 0.03, 0.03, 0.3, 0xffd84a, 0.15, T + 0.15, -0.13); box(g, 0.05, 0.2, 0.05, 0xffd84a, 0.15, T + 0.04, -0.29); }
  if (id === 'horns') { box(g, 0.5, 0.17, 0.5, 0x6a7078, 0, T - 0.04, 0); box(g, 0.1, 0.12, 0.05, 0x9aa2ac, 0, T - 0.08, -0.26); for (const s of [-1, 1]) { box(g, 0.2, 0.12, 0.12, 0xe8dcc0, s * 0.33, T, 0); box(g, 0.1, 0.24, 0.1, 0xf4ecd8, s * 0.4, T + 0.15, 0); box(g, 0.06, 0.12, 0.06, 0xffffff, s * 0.37, T + 0.31, 0); } }
  if (id === 'laurel') { for (let i = 0; i < 12; i++) { if (i === 9) continue; const a = i / 12 * Math.PI * 2, l = box(g, 0.13, 0.12, 0.04, i % 2 ? 0x4a9a3a : 0x6ab84a, Math.cos(a) * 0.29, 0.18, Math.sin(a) * 0.29); l.rotation.set(0, -a + Math.PI / 2, 0.5); } box(g, 0.08, 0.08, 0.05, 0xffd84a, 0, 0.18, -0.29, 0.3); }
  if (id === 'wizard') { box(g, 0.78, 0.05, 0.78, 0x33408a, 0, T, 0); [[0.46, 0.16], [0.34, 0.16], [0.22, 0.16], [0.11, 0.16]].forEach(([w, h], i) => box(g, w, h, w, i % 2 ? 0x3c4a9c : 0x4454ae, 0, T + 0.1 + i * 0.16, i * 0.03)); box(g, 0.13, 0.13, 0.03, 0xffe04a, 0, T + 0.12, -0.24, 0.5).rotation.z = Math.PI / 4; }
  if (id === 'crown' || id === 'pcrown') { box(g, 0.48, 0.1, 0.48, 0xf0b820, 0, T + 0.02, 0, 0.25); for (const x of [-0.2, 0, 0.2]) for (const z of [-0.2, 0, 0.2]) if (x || z) box(g, 0.08, 0.14, 0.08, 0xffd040, x, T + 0.13, z, 0.25); box(g, 0.09, 0.08, 0.03, 0xe03a5a, 0, T + 0.02, -0.25, 0.4); }
  return g;
}
const drop = (o) => { o.removeFromParent(); o.traverse((m) => { m.geometry && m.geometry.dispose(); if (m.material) { m.material.map && m.material.map.dispose(); m.material.dispose(); } }); };
// 幫人物換裝；av：online.js 的 Avatar
export function dressAvatar(av, look) {
  if (av.capeG) { drop(av.capeG); av.capeG = null; }
  if (av.hatG) { drop(av.hatG); av.hatG = null; }
  if (look.c) { av.capeG = makeCape(look.c); av.g.add(av.capeG); }
  if (look.h) { av.hatG = makeHat(look.h); av.head.add(av.hatG); }
  av.labelY = 2.25 + ({ wizard: 0.5, feather: 0.32, horns: 0.2, crown: 0.12, straw: 0.12, grad: 0.1 }[look.h] || 0);   // 名牌要高過帽子
  if (av.label) av.label.position.y = av.labelY;
  const col = look.s ? new THREE.Color(look.s) : av.col;
  av.body.material.color.copy(col);
  for (const a of [av.armL, av.armR]) a.children[0].material.color.copy(col).multiplyScalar(0.8);
  av.hair.material.color.set(look.r || '#3a2a1a');
}
// 夥伴裝飾：找出模型的頭頂或背部放上去。大小用「公尺」計算，不受魔物模型縮放影響；魔物面向 +z
export function decoratePet(body, id) {
  if (body.decoG) { drop(body.decoG); body.decoG = null; }
  if (!id) return;
  const G = body.group, inv = new THREE.Matrix4(), full = new THREE.Box3(), list = [], sc = G.scale.x;
  G.updateMatrixWorld(true); inv.copy(G.matrixWorld).invert();
  for (const m of body.hittables) {
    if (!m.visible || !m.geometry) continue;
    m.geometry.boundingBox || m.geometry.computeBoundingBox();
    const b = m.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld)), s = b.getSize(new THREE.Vector3());
    list.push({ m, b, v: s.x * s.y * s.z, c: b.getCenter(new THREE.Vector3()) }); full.union(b);
  }
  if (!list.length) return;
  const len = full.max.z - full.min.z, back = id === 'saddle';
  // 頭：名稱含 head 的部位，否則取前面三分之一裡最大塊的；背：最大塊的身體
  const named = list.filter((o) => /head/i.test(o.m.userData.id || o.m.userData.part || '')), front = list.filter((o) => o.c.z > full.max.z - len * 0.35), high = front.filter((o) => o.c.y > full.min.y + (full.max.y - full.min.y) * 0.45);
  const pool = back ? list : named.length ? named : high.length ? high : front.length ? front : list, t = pool.reduce((a, o) => (o.v > a.v ? o : a));
  const g = makeDeco(id), w = back ? (t.b.max.x - t.b.min.x) * sc : 0;
  g.scale.setScalar(1 / sc);
  if (back) g.scale.x *= Math.max(0.4, w + 0.06) / 0.6;
  g.position.set(t.c.x, t.b.max.y, id === 'bell' ? t.b.max.z : t.c.z);
  if (id === 'bell') g.position.set(t.c.x, t.b.min.y - 0.06 / sc, t.b.max.z - 0.02 / sc);   // 掛在下巴底下
  G.add(g); g.updateMatrixWorld(true);
  (t.m.parent || G).attach(g);          // 跟著頭或身體一起動
  body.decoG = g;
}
function makeDeco(id) {
  const g = new THREE.Group();
  if (id === 'bow') { for (const s of [-1, 1]) { box(g, 0.2, 0.18, 0.08, 0xe03a4a, s * 0.14, 0.09, 0).rotation.z = s * 0.25; } box(g, 0.1, 0.1, 0.11, 0xff7a86, 0, 0.09, 0); }
  if (id === 'bell') { box(g, 0.2, 0.05, 0.06, 0xb03030, 0, 0.1, 0.03); box(g, 0.16, 0.14, 0.14, 0xf0b820, 0, 0, 0.07, 0.25); box(g, 0.2, 0.04, 0.18, 0xffd850, 0, -0.08, 0.07, 0.25); box(g, 0.05, 0.05, 0.05, 0x5a3a10, 0, -0.12, 0.07); }
  if (id === 'wreath') { const C = [0xff8ac0, 0xffe04a, 0x8ad0ff, 0xffffff]; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; box(g, 0.1, 0.09, 0.1, i % 2 ? 0x5aa84a : C[(i / 2) % 4 | 0], Math.cos(a) * 0.23, 0.05, Math.sin(a) * 0.23); } }
  if (id === 'saddle') { box(g, 0.6, 0.05, 0.5, 0xa83434, 0, 0.02, 0); box(g, 0.62, 0.06, 0.06, 0xffd84a, 0, 0.02, 0.25); box(g, 0.62, 0.06, 0.06, 0xffd84a, 0, 0.02, -0.25); box(g, 0.3, 0.1, 0.34, 0x6a3f22, 0, 0.09, 0); box(g, 0.3, 0.12, 0.06, 0x54301a, 0, 0.17, -0.16); }
  if (id === 'pcrown') { const h = makeHat('pcrown'); h.position.y = -0.17; h.scale.setScalar(0.75); g.add(h); }
  return g;
}
