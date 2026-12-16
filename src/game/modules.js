// 把各功能模組接到 Game 上（背包、合成、熔煉、睡覺、死亡……）
import { InventoryUI, tickFurnaces } from '../ui/inventoryUI.js';
import { loadRecipes } from './crafting.js';
import { openPanel } from '../ui/panel.js';
import { ITEMS } from './items.js';
import { QuizEngine } from '../quiz/quizEngine.js';
import { askQuestion, showWrongBook } from '../quiz/quizUI.js';

export async function setupModules(game) {
  const updaters = [];
  game.updateModules = (dt, st) => { for (const u of updaters) u(dt, st); };
  game.addUpdater = (fn) => updaters.push(fn);

  await loadRecipes();

  // 題庫與答題
  game.quiz = new QuizEngine();
  await game.quiz.load();
  game.openWrongBook = () => showWrongBook(game);
  // 共用的出題函式：entry = 'ore' | 'chest' | 'ruin' | 'villager' | 'ult'
  game.ask = async (entry, opts = {}) => {
    const q = game.quiz.pick(opts);
    if (!q) { game.hud.toast('目前沒有可以出的題目（請家長到管理介面勾選範圍）', 'warn'); return null; }
    game.currentQuizEntry = entry;
    game.input.mouseLeft = false; game.input.touch.attack = false;
    return askQuestion(game, q, opts);
  };
  game.onPuzzleOre = async (hit) => {
    const now = performance.now();
    if (!game.quiz.canAsk(now)) {
      const sec = Math.ceil(game.quiz.cooldownLeft(now) / 1000);
      game.inv.add('coal', 1);
      game.hud.toast(`謎題礦的能量還在恢復中（約 ${sec} 秒），只掉出了煤炭`);
      return;
    }
    const r = await game.ask('ore', { title: '礦石謎題', reward: '智慧晶石' });
    if (r && r.correct) {
      game.inv.add('wisdom_gem', 1);
      game.hud.pickup('wisdom_gem', 1);
      const bonus = ['ice_crystal', 'fire_crystal', 'thunder_crystal'][Math.floor(Math.random() * 3)];
      if (r.streak >= 3) { game.inv.add(bonus, 1); game.hud.toast(`連對獎勵：${ITEMS[bonus].name}×1`, 'good'); }
    }
  };
  game.invUI = new InventoryUI(game);
  game.openInventory = () => game.invUI.open('bag');
  game.addUpdater((dt) => tickFurnaces(game, dt));

  // 使用家具
  game.onUseBlock = (special, hit) => {
    const pos = { x: hit.x, y: hit.y, z: hit.z };
    if (special === 'table') game.invUI.open('table', pos);
    else if (special === 'furnace') game.invUI.open('furnace', pos);
    else if (special === 'chest') game.invUI.open('chest', pos);
    else if (special === 'bed') useBed(game, pos);
    else if (game.onUseSpecial) game.onUseSpecial(special, hit);
  };

  // 打掉箱子／熔煉爐時，裡面的東西回到背包
  game.onBlockBroken = (hit, def) => {
    const k = `${hit.x},${hit.y},${hit.z}`;
    const give = (s) => { if (s) game.invUI.returnStack(s); };
    if (def.special === 'chest' && game.chests[k]) { game.chests[k].forEach(give); delete game.chests[k]; }
    if (def.special === 'furnace' && game.furnaces[k]) { const f = game.furnaces[k]; give(f.in); give(f.fuel); give(f.out); delete game.furnaces[k]; }
    if (def.special === 'bed' && game.bedSpawn && game.bedSpawn.key === k) { game.bedSpawn = null; game.hud.toast('床被拆掉了，重生點回到出生地'); }
    game.inv.changed();
  };

  game.saveHandlers.push((d) => { d.furnaces = game.furnaces; d.chests = game.chests; d.bedSpawn = game.bedSpawn || null; });
  game.loadHandlers.push((d) => { game.furnaces = d.furnaces || {}; game.chests = d.chests || {}; game.bedSpawn = d.bedSpawn || null; });

  game.showDeath = () => {
    game.audio.hurt();
    const p = openPanel(`<div class="menu-col" style="text-align:center"><h2 style="font-size:34px">你倒下了！</h2>
      <p style="font-size:18px">別擔心，背包裡的東西都還在。<br>${game.bedSpawn ? '會在你的床邊醒來。' : '會回到出生地重新出發。'}</p>
      <button class="btn green" id="dRes">重新出發</button></div>`, { closable: false });
    p.querySelector('#dRes').onclick = () => { p.close(); game.respawn(); game.input.requestLock(); };
  };
}

function useBed(game, pos) {
  game.bedSpawn = { x: pos.x + 0.5, y: pos.y + 1, z: pos.z + 0.5, key: `${pos.x},${pos.y},${pos.z}` };
  if (!game.isNight()) { game.hud.toast('已經把這張床設為重生點（晚上才能睡覺）', 'good'); return; }
  if (game.mobs && game.mobs.hostileNear(game.player.pos, 10)) { game.hud.toast('附近有魔物，現在不能睡覺！', 'warn'); return; }
  const p = openPanel(`<div style="text-align:center;font-size:26px;padding:30px">💤 呼……呼……</div>`, { closable: false });
  setTimeout(() => {
    game.time = 0.0; game.day++;
    p.close();
    game.hud.toast(`睡了一覺，第 ${game.day} 天的早晨！`, 'good');
    game.player.hp = Math.min(game.player.maxHp, game.player.hp + 6);
    game.autoSave();
  }, 1500);
}

export { ITEMS };
