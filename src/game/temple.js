// 終章：晶核神殿與最終頭目「晶核守衛」
// 五塊晶核碎片都淨化後，神殿大門才能用答題打開；走進競技場，晶核守衛就會出現
import * as THREE from 'three';
import { B } from '../engine/blocks.js';
import { planTemple, TEMPLE_GATE_CELLS, TEMPLE_R } from '../engine/ruins.js';
import { BigMonster } from './bigmonster.js';
import { openPanel } from '../ui/panel.js';

const KEY = 'crystalguardian';

// 還沒有 Gemini 的正式資料時，用黑曜魔像的身體改成水晶顏色
function fallbackDef(large) {
  const base = large.obsidiangolem || Object.values(large).find((d) => d.model) || large.mossbeast;
  const pal = ['#7ad8ff', '#b07ae0', '#e8f6ff', '#5a8adf'];
  const model = base.model ? { ...base.model, parts: base.model.parts.map((p, i) => ({ ...p, color: pal[i % pal.length], glow: p.glow || i % 5 === 0 })) } : undefined;
  return { ...base, id: KEY, name: '晶核守衛', hp: 3200, scale: (base.scale || 2) * 1.15, rageColor: '#ff5ce1', enrageAt: 0.5, fleeAt: 0, element: 'thunder',
    model, carve: [['wisdom_gem', 3], ['diamond', 3], ['gold_coin', 30]], drops: [], respawnDays: 1, special: 'temple' };
}

export function setupTemple(game) {
  const TP = game.temple = { site: null, done: false, cool: 0 };
  let def = null, nest = null;

  function plan() {
    const avoid = [...(game.nests || []).map((n) => ({ x: n.x, z: n.z, r: 40 })), ...(game.towns || []).map((t) => ({ x: t.x, z: t.z, r: t.r + 10 })),
      ...(game.ruins || []).map((r) => ({ x: r.x, z: r.z, r: 12 }))];
    const sp = game.spawn || { x: 8, z: 8 };
    return planTemple(game.world.gen.base, game.seed, game.world.diffs, avoid, sp);
  }
  function apply(site) {
    TP.site = site;
    game.world.setRuins([...(game.ruins || []), ...(site ? [site] : []), ...((game.layout && game.layout.wonders) || []), ...(game.tower && game.tower.site ? [game.tower.site] : [])]);
    const large = (game.monsterDefs && game.monsterDefs.large) || {};
    def = large[KEY] || fallbackDef(large);
    nest = site ? { key: KEY, name: def.name, x: site.x + 0.5, z: site.z + 0.5, respawnDays: 1, def } : null;
  }
  TP.refresh = () => apply(TP.site);      // 地點清單有變（例如試煉之塔）時重新送給地形
  const prevCreated = game.onWorldCreated;
  game.onWorldCreated = () => { prevCreated && prevCreated(); const s = game.shared(); apply(s ? s.temple : plan()); };
  game.saveHandlers.push((d) => { d.temple = { site: TP.site, done: TP.done }; });
  game.loadHandlers.push((d) => {
    const t = d.temple || {};
    if (!game.shared() && t.site && (!TP.site || t.site.x !== TP.site.x || t.site.z !== TP.site.z)) apply(t.site);
    else if (game.ruins) apply(TP.site);      // 遺跡清單可能被存檔換掉，神殿要一起送給地形
    TP.done = !!t.done;
  });
  game.newGameHandlers.push(() => { TP.done = false; });

  const coresDone = () => Object.keys((game.cores && game.cores.done) || {}).length;
  const gateOpen = () => TP.site && game.world.getBlock(TP.site.x, TP.site.y + 1, TP.site.z + TEMPLE_R) !== B.RUIN_GATE;

  async function openGate() {
    const n = coresDone();
    if (n < 5) { game.hud.toast(`🔒 晶核神殿的大門需要五塊淨化過的晶核碎片才會回應（目前 ${n}／5）`, 'warn'); return; }
    if (Date.now() < TP.cool) { game.hud.toast('大門的光還沒恢復，等一下再試'); return; }
    game.hud.toast('💎 五塊晶核一起發光了！連續答對 3 題打開神殿大門', 'big');
    for (let i = 1; i <= 3; i++) {
      const r = await game.ask('ruin', { title: `💎 晶核神殿大門（第 ${i}／3 題）`, reward: i === 3 ? '打開神殿大門' : `再答對 ${3 - i} 題` });
      if (!r) return;
      if (!r.correct) { TP.cool = Date.now() + 20000; game.hud.toast('大門又暗了下來……20 秒後再試一次', 'warn'); return; }
    }
    const s = TP.site;
    for (const [x, y, z] of TEMPLE_GATE_CELLS) if (game.world.getBlock(s.x + x, s.y + y, s.z + z) === B.RUIN_GATE) game.world.setBlock(s.x + x, s.y + y, s.z + z, B.AIR);
    if (game.audio.gate) game.audio.gate();
    game.shake = 0.4;
    game.hud.toast('💎 晶核神殿的大門打開了！裡面好像有什麼在等著你……', 'big');
    game.emit && game.emit('ruin', { id: 'temple', what: 'gate' });
    game.autoSave && game.autoSave();
  }

  const prevSpecial = game.onUseSpecial;
  game.onUseSpecial = (special, hit) => {
    const s = TP.site;
    if (special === 'ruin_gate' && s && hit && Math.abs(hit.x - s.x) <= 3 && hit.z === s.z + TEMPLE_R) { openGate(); return; }
    return prevSpecial && prevSpecial(special, hit);
  };

  // 走進競技場：叫出晶核守衛
  let hinted = false;
  game.addUpdater(() => {
    const s = TP.site, p = game.player;
    if (!s || !p || !nest) return;
    const dx = p.pos.x - s.x, dz = p.pos.z - s.z, d = Math.max(Math.abs(dx), Math.abs(dz));
    if (d < 40 && !hinted) { hinted = true; game.hud.toast(coresDone() >= 5 ? '💎 前方就是晶核神殿！' : `💎 這裡是晶核神殿。淨化五塊晶核碎片後再來（目前 ${coresDone()}／5）`, 'good'); }
    if (d > 60) hinted = false;
    if (d >= TEMPLE_R - 1 || p.pos.y < s.y - 1 || p.pos.y > s.y + 10 || !gateOpen()) return;
    const st = game.bossState[KEY] || (game.bossState[KEY] = { defeatedDay: null });
    if (st.defeatedDay !== null && game.day - st.defeatedDay < 1) return;
    if (game.boss && game.boss.key === KEY) return;
    if (game.boss && game.boss.alive) game.boss.remove();
    const b = new BigMonster(game, def, KEY, nest);
    game.boss = game.mobs.add(b);
    b.pos.set(s.x + 0.5, s.y + 1, s.z - 8.5);
    b.setState('roar', 1.5);
    game.stats && game.stats.seen && game.stats.seen(KEY);
    game.hud.toast(`💎 「${def.name}」甦醒了！這是守護晶核的最後試煉！`, 'big');
    game.shake = 0.5;
  });

  // 打倒守衛：結局
  const prevDefeated = game.onBossDefeated;
  game.onBossDefeated = (boss) => {
    prevDefeated && prevDefeated(boss);
    if (boss && boss.key === KEY) onGuardianDown();
  };
  function onGuardianDown() {
    if (TP.done) return;
    TP.done = true;
    game.emit && game.emit('finale', { what: 'clear' });
    game.stats && game.stats.unlock && game.stats.unlock('final');
    setTimeout(showEnding, 2500);
    game.autoSave && game.autoSave();
  }

  function showEnding() {
    const name = (game.options && game.options.name) || '獵人';
    const panel = openPanel(`<h2 style="text-align:center">🌟 晶核大陸恢復了光芒 🌟</h2>
      <p style="text-align:center;font-size:18px;line-height:1.8">${name}打倒了晶核守衛，<br>五塊知識晶核重新合而為一。<br>國語、數學、自然、社會、英語的智慧，<br>又回到每一個生物身上了！</p>
      <p style="text-align:center" class="muted">冒險還沒結束：魔物會再出現、遺跡還有寶箱、夥伴還能變強。<br>晶核守衛每天都可以再挑戰一次。</p>
      <p style="text-align:center;font-size:20px">謝謝你的努力，真正的獵人！</p>
      <div class="row" style="justify-content:center"><button class="btn green" id="endOk">繼續冒險</button></div>`, { closable: false });
    panel.querySelector('#endOk').onclick = () => panel.close();
    if (game.audio.levelup) game.audio.levelup();
    const p = game.player.pos;
    for (let i = 0; i < 5; i++) setTimeout(() => game.particles.colorBurst(p.x, p.y + 2, p.z, [0xe05a5a, 0x5a9ae0, 0x5ad07a, 0xe0b040, 0xb07ae0][i], 40, 5, 1.5), i * 300);
  }

  // 小地圖：神殿位置（五塊都淨化後一定看得到）
  TP.mapMark = () => (TP.site && (coresDone() >= 5 || TP.seen) ? TP.site : null);
  game.addUpdater(() => { if (TP.site && !TP.seen && game.player && Math.hypot(game.player.pos.x - TP.site.x, game.player.pos.z - TP.site.z) < 80) TP.seen = true; });
  return TP;
}
