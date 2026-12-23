// 建築藍圖資料：每張藍圖是一份 [x, y, z, 方塊] 清單
//   x 由左到右、y 由下到上、z 由後到前（z 最大的那一面是正門，朝著玩家）
//   門用 B.DOOR_X（下半）與 B.DOOR_X_TOP（上半），放進世界時再依方向換成對的編號
import { B } from '../engine/blocks.js';

function plan(w, d, fn) {
  const m = new Map();
  const set = (x, y, z, id) => { const k = `${x},${y},${z}`; if (id) m.set(k, [x, y, z, id]); else m.delete(k); };
  const fill = (x0, x1, y0, y1, z0, z1, id) => { for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) set(x, y, z, id); };
  const ring = (x0, x1, y0, y1, z0, z1, id) => { for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) if (x === x0 || x === x1 || z === z0 || z === z1) set(x, y, z, id); };
  const corners = (y0, y1, id) => { for (const x of [0, w - 1]) for (const z of [0, d - 1]) fill(x, x, y0, y1, z, z, id); };
  const door = (x, y, z) => { set(x, y, z, B.DOOR_X); set(x, y + 1, z, B.DOOR_X_TOP); };
  fn({ set, fill, ring, corners, door });
  const cells = [...m.values()].sort((a, b) => a[1] - b[1] || a[2] - b[2] || a[0] - b[0]);
  return { w, d, h: Math.max(...cells.map((c) => c[1])) + 1, cells };
}

export const BLUEPRINTS = [
  { id: 'pavilion', name: '花園涼亭', icon: '⛱', gold: 15, desc: '四根柱子撐起屋頂，坐下來休息的好地方。',
    ...plan(5, 5, ({ set, fill, ring, corners }) => {
      ring(0, 4, 0, 0, 0, 4, B.FENCE); set(2, 0, 4, 0); set(2, 0, 0, 0);
      corners(0, 2, B.LOG);
      set(2, 0, 2, B.DINING); set(1, 0, 2, B.STOOL); set(3, 0, 2, B.STOOL); set(2, 1, 2, B.LANTERN);
      fill(0, 4, 3, 3, 0, 4, B.PLANKS); fill(1, 3, 4, 4, 1, 3, B.PLANKS);
    }) },
  { id: 'cottage', name: '溫馨小屋', icon: '🏠', gold: 25, desc: '有床、有箱子，還有四扇窗戶的小木屋。',
    ...plan(7, 6, ({ set, fill, ring, corners, door }) => {
      ring(0, 6, 0, 2, 0, 5, B.PLANKS); corners(0, 2, B.LOG);
      for (const [x, z] of [[1, 5], [5, 5], [0, 2], [6, 2]]) set(x, 1, z, B.WINDOW);
      door(3, 0, 5);
      set(1, 0, 1, B.BED); set(5, 0, 1, B.CHEST); set(5, 0, 3, B.LANTERN); fill(3, 3, 0, 0, 2, 3, B.CARPET);
      fill(0, 6, 3, 3, 0, 5, B.PLANKS); fill(1, 5, 4, 4, 1, 4, B.PLANKS); fill(2, 4, 5, 5, 2, 3, B.PLANKS);
    }) },
  { id: 'bridge', name: '木造小橋', icon: '🌉', gold: 25, desc: '站在岸邊對著地面放，橋會往前跨過 9 格。', lock: (g, done) => Object.keys(done).length >= 1, lockText: '蓋好任何一張藍圖',
    ...plan(3, 9, ({ set, fill }) => {
      fill(0, 2, 0, 0, 0, 0, B.PLANKS); fill(0, 2, 0, 0, 8, 8, B.PLANKS); fill(0, 2, 0, 0, 1, 1, B.COBBLE); fill(0, 2, 0, 0, 7, 7, B.COBBLE);
      fill(0, 2, 1, 1, 1, 7, B.PLANKS);
      for (const x of [0, 2]) { fill(x, x, 2, 2, 1, 7, B.FENCE); set(x, 3, 1, B.LANTERN); set(x, 3, 7, B.LANTERN); }
    }) },
  { id: 'greenhouse', name: '玻璃溫室', icon: '🌱', gold: 35, desc: '玻璃讓陽光照進來，裡面可以種花種菜。', lock: (g) => Object.keys(g.stats.d.crops || {}).length >= 2, lockText: '收成過 2 種作物',
    ...plan(5, 7, ({ set, fill, ring, corners, door }) => {
      ring(0, 4, 0, 0, 0, 6, B.COBBLE); ring(0, 4, 1, 2, 0, 6, B.GLASS); corners(0, 2, B.LOG);
      door(2, 0, 6);
      for (const z of [1, 3, 5]) { set(1, 0, z, B.FLOWER_POT); set(3, 0, z, B.FLOWER_POT); }
      fill(0, 4, 3, 3, 0, 6, B.GLASS); fill(2, 2, 3, 3, 0, 6, B.PLANKS);
    }) },
  { id: 'tower', name: '石造高塔', icon: '🗼', gold: 50, desc: '沿著裡面的階梯爬上塔頂，可以看得很遠。', lock: (g) => (g.ruinSys && g.ruinSys.opened > 0) || (g.treasure && g.treasure.found > 0), lockText: '打開遺跡寶箱，或挖到一個寶藏',
    ...plan(5, 5, ({ set, fill, ring, door }) => {
      ring(0, 4, 0, 8, 0, 4, B.COBBLE);
      door(2, 0, 4);
      for (const y of [3, 6]) for (const [x, z] of [[0, 2], [4, 2], [2, 0]]) set(x, y, z, B.WINDOW);
      const steps = [[1, 3], [1, 2], [1, 1], [2, 1], [3, 1], [3, 2], [3, 3], [2, 3]];
      steps.forEach(([x, z], i) => set(x, i, z, B.PLANKS));
      fill(1, 3, 8, 8, 1, 3, B.PLANKS); for (const [x, z] of steps.slice(5)) set(x, 8, z, 0);
      ring(0, 4, 9, 9, 0, 4, B.FENCE);
      for (const x of [0, 4]) for (const z of [0, 4]) { set(x, 9, z, B.COBBLE); set(x, 10, z, B.LANTERN); }
    }) },
  { id: 'mansion', name: '雙層大宅', icon: '🏰', gold: 80, desc: '兩層樓的大房子，一樓是客廳，二樓是臥室和書房。', lock: (g, done) => Object.keys(done).length >= 4, lockText: '蓋好 4 種不同的藍圖',
    ...plan(9, 8, ({ set, fill, ring, corners, door }) => {
      ring(0, 8, 0, 2, 0, 7, B.COBBLE); fill(0, 8, 3, 3, 0, 7, B.PLANKS); ring(0, 8, 4, 6, 0, 7, B.PLANKS); corners(0, 6, B.LOG);
      for (const y of [1, 5]) for (const [x, z] of [[2, 7], [6, 7], [0, 3], [8, 3], [6, 0]]) set(x, y, z, B.WINDOW);
      door(4, 0, 7);
      set(1, 0, 1, B.PLANKS); set(2, 1, 1, B.PLANKS); set(3, 2, 1, B.PLANKS); for (const x of [1, 2, 3]) set(x, 3, 1, 0);   // 樓梯與樓梯口
      set(6, 0, 3, B.DINING); set(5, 0, 3, B.STOOL); set(7, 0, 3, B.STOOL); set(6, 1, 3, B.LANTERN); set(7, 0, 1, B.CHEST);
      fill(3, 4, 0, 0, 4, 5, B.CARPET);
      set(7, 4, 1, B.BED); set(1, 4, 6, B.BOOKSHELF); set(1, 4, 5, B.BOOKSHELF); set(7, 4, 6, B.LANTERN); fill(4, 5, 4, 4, 4, 5, B.CARPET);
      fill(0, 8, 7, 7, 0, 7, B.PLANKS); fill(1, 7, 8, 8, 1, 6, B.PLANKS); fill(2, 6, 9, 9, 2, 5, B.PLANKS);
    }) },
];
