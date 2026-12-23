// 遺跡解謎：機關門連答 3 題打開，內室的遺跡寶箱答對 1 題打開，拿到稀有獎勵
import { B } from '../engine/blocks.js';
import { planRuins, RUIN_GATE_CELLS, RUIN_CHEST_CELL } from '../engine/ruins.js';
import { ITEMS } from './items.js';

// 寶箱獎勵（依地形）：[物品, 最少, 最多, 機率]
const LOOT = {
  common: [['gold_coin', 8, 15, 1], ['diamond', 1, 2, 0.6], ['wisdom_gem', 1, 1, 0.35], ['mana_potion', 1, 2, 0.5], ['gold_ingot', 2, 4, 0.6]],
  0: [['wood_staff', 1, 1, 0.12], ['charm_heal', 1, 1, 0.12], ['charm_wind', 1, 1, 0.1]],
  1: [['ice_crystal', 2, 4, 0.8], ['ice_staff', 1, 1, 0.12], ['charm_mine', 1, 1, 0.1]],
  2: [['fire_crystal', 2, 4, 0.8], ['fire_staff', 1, 1, 0.12], ['charm_wise', 1, 1, 0.1]],
};
const RARE = ['wood_staff', 'ice_staff', 'fire_staff', 'thunder_staff', 'charm_heal', 'charm_wind', 'charm_mine', 'charm_wise'];

export function setupRuins(game) {
  const RU = game.ruinSys = { list: [], cool: {}, opened: 0 };

  function plan() {
    const avoid = [...(game.nests || []).map((n) => ({ x: n.x, z: n.z, r: 45 })), ...(game.towns || []).map((t) => ({ x: t.x, z: t.z, r: t.r + 12 }))];
    const sp = game.findSpawn ? game.findSpawn() : { x: 8, z: 8 };
    return planRuins(game.world.gen.base, game.seed, game.world.diffs, avoid, sp);
  }
  function apply(list) { RU.list = list; game.ruins = list; game.world.setRuins(list); }
  const prevCreated = game.onWorldCreated;
  game.onWorldCreated = () => { prevCreated && prevCreated(); const s = game.shared(); apply(s ? s.ruins : plan()); };
  game.saveHandlers.push((d) => { d.ruins = RU.list; d.ruinOpened = RU.opened; });
  game.loadHandlers.push((d) => {
    if (!game.shared() && d.ruins && d.ruins.length && JSON.stringify(d.ruins.map((r) => r.id)) !== JSON.stringify(RU.list.map((r) => r.id))) apply(d.ruins);
    RU.opened = d.ruinOpened || 0;
  });
  game.newGameHandlers.push(() => { RU.opened = 0; RU.cool = {}; });

  // 方塊屬於哪一座遺跡
  const ruinAt = (x, z) => RU.list.find((r) => Math.abs(x - r.x) <= 8 && Math.abs(z - r.z) <= 8);
  function cooling(key) {
    const left = Math.ceil(((RU.cool[key] || 0) - Date.now()) / 1000);
    if (left > 0) { game.hud.toast(`機關還在重新啟動，${left} 秒後再試一次`); return true; }
    return false;
  }

  async function openGate(r) {
    if (cooling(r.id + 'g')) return;
    game.hud.toast(`🏛 ${r.name}的機關門：要連續答對 3 題才會打開！`, 'big');
    for (let i = 1; i <= 3; i++) {
      const res = await game.ask('ruin', { title: `🏛 機關門（第 ${i}／3 題）`, reward: i === 3 ? '打開機關門' : `再答對 ${3 - i} 題` });
      if (!res) return;
      if (!res.correct) {
        RU.cool[r.id + 'g'] = Date.now() + 20000;
        game.hud.toast('機關門又關緊了……看完解說，20 秒後再試一次！', 'warn');
        return;
      }
      if (i < 3) game.hud.toast(`機關喀啦一聲動了！（${i}／3）`, 'good');
    }
    for (const [x, y, z] of RUIN_GATE_CELLS) {
      if (game.world.getBlock(r.x + x, r.y + y, r.z + z) === B.RUIN_GATE) game.world.setBlock(r.x + x, r.y + y, r.z + z, B.AIR);
    }
    game.particles.colorBurst(r.x + 0.5, r.y + 2, r.z - 0.5, 0xffd060, 40, 4, 1.2);
    game.shake = 0.25;
    if (game.audio && game.audio.gate) game.audio.gate(); else game.audio.correct && game.audio.correct();
    game.hud.toast(`🏛 機關門打開了！${r.name}的寶箱就在裡面`, 'big');
    game.stats && game.stats.unlock && game.stats.unlock('ruin');
    game.emit && game.emit('ruin', { id: r.id, what: 'gate' });
    game.autoSave && game.autoSave();
  }

  async function openChest(r, hit) {
    if (cooling(r.id + 'c')) return;
    const res = await game.ask('chest', { title: '🎁 遺跡寶箱', reward: '稀有寶物' });
    if (!res) return;
    if (!res.correct) {
      RU.cool[r.id + 'c'] = Date.now() + 15000;
      game.hud.toast('寶箱的鎖沒打開……15 秒後再試一次！', 'warn');
      return;
    }
    // 獎勵
    const got = [];
    const roll = (list) => {
      for (const [id, a, b, p] of list) {
        if (!ITEMS[id] || Math.random() > p) continue;
        const n = a + Math.floor(Math.random() * (b - a + 1));
        game.inv.add(id, n); got.push(`${ITEMS[id].name}×${n}`);
      }
    };
    roll(LOOT.common); roll(LOOT[r.biome] || LOOT[0]);
    // 至少一件稀有寶物
    if (!got.some((s) => RARE.some((id) => ITEMS[id] && s.startsWith(ITEMS[id].name)))) {
      const pool = RARE.filter((id) => ITEMS[id]);
      if (pool.length && Math.random() < 0.5) { const id = pool[Math.floor(Math.random() * pool.length)]; game.inv.add(id, 1); got.push(`${ITEMS[id].name}×1`); }
      else if (ITEMS.diamond) { game.inv.add('diamond', 2); got.push('鑽石×2'); }
    }
    game.world.setBlock(hit.x, hit.y, hit.z, B.CHEST);     // 變成普通的空箱子，可以拿來放東西
    game.particles.colorBurst(hit.x + 0.5, hit.y + 1, hit.z + 0.5, 0x6af0d0, 36, 3, 1);
    game.audio.correct && game.audio.correct();
    game.hud.toast(`🎁 打開遺跡寶箱：${got.join('、')}`, 'big');
    game.growth && game.growth.addXp && game.growth.addXp(30, '遺跡寶箱');
    RU.opened++;
    if (RU.opened >= 5) game.stats && game.stats.unlock && game.stats.unlock('ruin5');
    game.emit && game.emit('ruin', { id: r.id, what: 'chest' });
    game.autoSave && game.autoSave();
  }

  const prevSpecial = game.onUseSpecial;
  game.onUseSpecial = (special, hit) => {
    if (special === 'ruin_gate' || special === 'ruin_chest') {
      const r = hit && ruinAt(hit.x, hit.z);
      if (!r) return;
      if (special === 'ruin_gate') openGate(r); else openChest(r, hit);
      return;
    }
    return prevSpecial && prevSpecial(special, hit);
  };

  // 走進遺跡時提示一次
  let inside = null;
  game.addUpdater(() => {
    const p = game.player; if (!p) return;
    const r = ruinAt(Math.floor(p.pos.x), Math.floor(p.pos.z));
    if (r && r !== inside) {
      const gateOpen = game.world.getBlock(r.x, r.y + 1, r.z - 1) !== B.RUIN_GATE;
      game.hud.toast(gateOpen ? `🏛 ${r.name}` : `🏛 來到「${r.name}」！對著機關門按右鍵（平板按「放置」）開始解謎`, 'good');
      game.emit && game.emit('ruin', { id: r.id, what: 'enter' });
    }
    inside = r || null;
  });
  return RU;
}
