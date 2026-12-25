// 村莊建設（M9）：找青苔村村長，用素材＋答題幫村子蓋設施；蓋好後村子裡會出現建築，也會有新功能
import { B, BLOCK_BY_KEY } from '../engine/blocks.js';
import { ITEMS } from './items.js';
import { openPanel, esc } from '../ui/panel.js';
import { townLayout } from '../engine/towns.js';

// cost：[物品 id, 數量]；ask：要答對幾題（村民一起幫忙）
export const PROJECTS = [
  { id: 'wall', name: '村莊圍籬', icon: '🪵', cost: [['planks', 40], ['log', 10]], ask: 2, desc: '把青苔村用木柵欄圍起來。完成後：村子裡不會再生出魔物，晚上也很安全' },
  { id: 'fountain', name: '廣場噴泉', icon: '⛲', cost: [['cobble', 30], ['glass', 6]], ask: 2, desc: '在廣場蓋一座噴泉。完成後：站在噴泉旁邊會慢慢回血' },
  { id: 'garden', name: '青苔菜園', icon: '🥕', cost: [['planks', 20], ['apple', 5], ['bread', 3]], ask: 2, desc: '在村子角落開一塊菜園。完成後：每天可以找農夫拿一份收成' },
  { id: 'inn', name: '旅館擴建', icon: '🛏', cost: [['planks', 30], ['glass', 8], ['gold_coin', 20]], ask: 3, desc: '把旅館整修得更舒服。完成後：在旅館休息不用錢，還會吃飽' },
  { id: 'tower', name: '瞭望高塔', icon: '🗼', cost: [['cobble', 50], ['iron_ingot', 6], ['lantern', 2]], ask: 3, desc: '蓋一座高塔。完成後：地圖上會標出附近 600 格內所有的遺跡' },
];

export function setupVillageBuild(game) {
  const VB = game.villageBuild = { done: {}, harvestDay: 0 };
  const spawnTown = () => (game.towns || []).find((t) => t.id === 'spawn');
  const has = (id) => !!VB.done[id];
  const bid = (key) => (BLOCK_BY_KEY[key] ? BLOCK_BY_KEY[key].id : B.PLANKS);

  // 把建築放進世界（存成方塊差異，存檔會記得）
  function build(id) {
    const t = spawnTown(); if (!t) return;
    const w = game.world, y = t.y;
    const set = (dx, dy, dz, b) => w.setBlock(t.x + dx, y + dy, t.z + dz, b);
    if (id === 'wall') {
      const r = t.r + 1;
      for (let d = -r; d <= r; d++) for (const [x, z] of [[d, -r], [d, r], [-r, d], [r, d]]) {
        if (Math.abs(d) <= 1) continue;          // 道路出口
        if (w.getBlock(t.x + x, y + 1, t.z + z) === B.AIR) set(x, 1, z, B.FENCE);
      }
      for (const [x, z] of [[-r, -r], [r, -r], [-r, r], [r, r]]) set(x, 2, z, B.LANTERN);
    } else if (id === 'fountain') {
      // 廣場左上角：石圈＋水＋燈
      for (let x = -3; x <= -2; x++) for (let z = -3; z <= -2; z++) { set(x, 0, z, B.WATER); set(x, -1, z, B.COBBLE); }
      set(-2, 1, -2, B.LANTERN);
    } else if (id === 'garden') {
      const cx = 16, cz = -16;
      for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) {
        const edge = Math.abs(x) === 3 || Math.abs(z) === 3;
        set(cx + x, 0, cz + z, edge ? B.GRASS : B.DIRT);
        set(cx + x, 1, cz + z, edge ? (x === 0 && z === 3 ? B.AIR : B.FENCE) : ((x + z) % 2 === 0 ? bid('plant_wildwheat') : B.AIR));
        for (let yy = 2; yy <= 4; yy++) set(cx + x, yy, cz + z, B.AIR);
      }
    } else if (id === 'inn') {
      // 旅館門口兩盞燈與花盆
      const lot = innDoor(t);
      if (lot) { set(lot[0] + 1, 1, lot[1] + 1, B.LANTERN); set(lot[0] - 1, 1, lot[1] + 1, B.FLOWER_POT); }
    } else if (id === 'tower') {
      const cx = -16, cz = -16;
      for (let yy = 0; yy <= 9; yy++) for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) {
        const edge = Math.abs(x) === 1 || Math.abs(z) === 1;
        if (yy === 0 || yy === 9 || edge) set(cx + x, yy + 1, cz + z, yy === 9 ? B.PLANKS : B.COBBLE);
        else set(cx + x, yy + 1, cz + z, B.AIR);
      }
      set(cx, 11, cz, B.LANTERN);
      for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) set(cx + x, 11, cz + z, B.FENCE);
    }
  }
  function innDoor(t) {
    const L = townLayout(t);
    const b = L && L.find((x) => x.type === 'inn');
    return b ? b.door : null;
  }

  async function doProject(p) {
    const lack = p.cost.filter(([id, n]) => game.inv.count(id) < n);
    if (lack.length) { game.hud.toast('素材不夠：' + lack.map(([id, n]) => `${ITEMS[id] ? ITEMS[id].name : id} ${game.inv.count(id)}／${n}`).join('、'), 'warn'); return; }
    let right = 0, tries = 0;
    while (right < p.ask && tries < p.ask * 3) {
      tries++;
      const r = await game.ask('villager', { title: `🏗 ${p.name}（村民幫忙中 ${right}／${p.ask}）`, reward: right === p.ask - 1 ? `${p.name}完工！` : '工程進行中' });
      if (!r) return;
      if (r.correct) right++;
      else game.hud.toast('工程卡住了一下……再答一題');
    }
    if (right < p.ask) { game.hud.toast('今天先收工，素材還在你身上'); return; }
    for (const [id, n] of p.cost) game.inv.remove(id, n);
    VB.done[p.id] = true;
    build(p.id);
    game.audio.correct && game.audio.correct();
    game.particles.colorBurst(game.player.pos.x, game.player.pos.y + 1.5, game.player.pos.z, 0xffd060, 40, 4, 1.2);
    const n = Object.keys(VB.done).length;
    game.hud.toast(`🏗 ${p.name}完工了！（村莊建設 ${n}／${PROJECTS.length}）`, 'big');
    game.growth && game.growth.addXp && game.growth.addXp(60, '村莊建設');
    game.emit && game.emit('village', { what: 'build', id: p.id, count: n });
    game.autoSave && game.autoSave();
  }

  VB.open = () => {
    const n = Object.keys(VB.done).length;
    const rows = PROJECTS.map((p) => {
      const cost = p.cost.map(([id, k]) => { const c = game.inv.count(id); return `<span style="color:${c >= k ? '#7fe08a' : '#ff9a8a'}">${esc(ITEMS[id] ? ITEMS[id].name : id)} ${c}／${k}</span>`; }).join('　');
      return `<div style="border:1px solid #39465c;border-radius:10px;padding:8px;background:#1b2330">
        <b>${p.icon} ${p.name}</b> ${has(p.id) ? '<span style="color:#7fe08a">✔ 完工</span>' : ''}
        <div class="muted" style="font-size:13px">${esc(p.desc)}</div>
        ${has(p.id) ? '' : `<div style="font-size:13px;margin-top:4px">${cost}　答對 ${p.ask} 題</div><button class="btn small green" style="margin-top:4px" data-b="${p.id}">開始建設</button>`}</div>`;
    }).join('');
    const panel = openPanel(`<h2>🏗 青苔村建設（${n}／${PROJECTS.length}）</h2><p class="muted">帶素材給村長，村民一起幫忙蓋（要答對幾題）。蓋好的設施會出現在村子裡。</p>
      ${game.raid ? `<p>🛡 ${esc(game.raid.status())}<br><span class="muted" style="font-size:13px">魔物會從四條路走向廣場。尖刺板會刺傷牠們，柵欄和活動門能拖住牠們，火把和燈的光會讓牠們走得比較慢。</span></p>` : ''}
      <div class="col" style="gap:8px;max-height:58vh;overflow:auto">${rows}</div>
      <div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn gray" id="vbClose">關閉</button></div>`, {});
    panel.querySelector('#vbClose').onclick = () => panel.close();
    panel.querySelectorAll('[data-b]').forEach((b) => b.onclick = () => { panel.close(); doProject(PROJECTS.find((p) => p.id === b.dataset.b)); });
  };

  // 設施效果
  game.safeZone = (x, z) => { if (!has('wall')) return false; const t = spawnTown(); return !!t && Math.max(Math.abs(x - t.x), Math.abs(z - t.z)) <= t.r + 2; };
  VB.freeInn = () => has('inn');
  VB.harvest = () => {
    if (!has('garden')) return false;
    if (VB.harvestDay === game.day) { game.hud.toast('今天的收成已經拿過了，明天再來！'); return true; }
    VB.harvestDay = game.day;
    const got = [['bread', 2], ['apple', 3]];
    for (const [id, n] of got) if (ITEMS[id]) game.inv.add(id, n);
    game.hud.toast('🥕 拿到今天的收成：麵包×2、蘋果×3', 'good');
    return true;
  };
  VB.towerRuins = () => has('tower');
  let healT = 0;
  game.addUpdater((dt) => {
    if (!has('fountain')) return;
    const t = spawnTown(), p = game.player; if (!t || !p) return;
    if (Math.hypot(p.pos.x - (t.x - 2), p.pos.z - (t.z - 2)) > 4) return;
    healT += dt;
    if (healT > 2) { healT = 0; if (p.hp < p.maxHp) { p.hp = Math.min(p.maxHp, p.hp + 1); game.particles.colorBurst(p.pos.x, p.pos.y + 1, p.pos.z, 0x7ad0ff, 6, 1.5, 0.5); } }
  });

  game.saveHandlers.push((d) => { d.villageBuild = { done: VB.done, harvestDay: VB.harvestDay }; });
  game.loadHandlers.push((d) => { const v = d.villageBuild || {}; VB.done = v.done || {}; VB.harvestDay = v.harvestDay || 0; });
  game.newGameHandlers.push(() => { VB.done = {}; VB.harvestDay = 0; });
  return VB;
}
