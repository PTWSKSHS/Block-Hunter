// 把各功能模組接到 Game 上（背包、合成、熔煉、睡覺、死亡……）
import { InventoryUI, tickFurnaces } from '../ui/inventoryUI.js';
import { loadRecipes } from './crafting.js';
import * as THREE from 'three';
import { openPanel } from '../ui/panel.js';
import { ITEMS } from './items.js';
import { QuizEngine } from '../quiz/quizEngine.js';
import { askQuestion, showWrongBook } from '../quiz/quizUI.js';
import { MobManager } from './mobs.js';
import { MossBeast, Carcass, findNest } from './mossbeast.js';
import { BigMonster, findBossNest, BIOME_NUM } from './bigmonster.js';
import { nestsOf } from './worldPlan.js';
import { SEA_LEVEL } from '../engine/blocks.js';
import { setupWonders } from './wonders.js';
import { BIOME_KEYS } from '../engine/worldgen.js';
import { setupTerrains } from './terrains.js';
import { Combat } from './combat.js';
import { HeldView } from './weapons.js';
import { openForge } from '../ui/forgeUI.js';
import { mastered } from './research.js';
import { setupRaid } from './raid.js';
import { variantOf, setVariant, variantDefeated } from './variants.js';
import { setupReact } from './react.js';
import { setupCards } from './cards.js';
import { setupLooks } from '../ui/looksUI.js';
import { setupRecords } from './records.js';
import { setupTower } from './tower.js';
import { setupCircuit } from './circuit.js';
import { setupCart } from './cart.js';
import { setupGlide } from './glide.js';
import { gearMult, fineMul } from './repair.js';
import { Stats, openDex } from './stats.js';
import { setupDeathBag } from './deathbag.js';
import { setupShop } from './shop.js';
import { setupGrowth } from '../ui/growthUI.js';
import { setupBgm } from './bgm.js';
import { setupOnline } from '../net/online.js';
import { loadCreatures, Creature, findCaveSpot } from './creatures.js';
import { setupMinimap } from '../ui/minimap.js';
import { setupTeleport } from './teleport.js';
import { setupSkillBar } from './skillbar.js';
import { setupHusbandry } from './husbandry.js';
import { setupCampfire } from './campfire.js';
import { setupMagic } from './magic.js';
import { setupVillage } from './village.js';
import { setupFriendship } from './friendship.js';
import { setupWrongChest } from './wrongChest.js';
import { setupFestival } from './festival.js';
import { setupPets } from './pets.js';
import { setupRuins } from './ruins.js';
import { setupWeather } from './weather.js';
import { setupCores } from './cores.js';
import { setupCoopBoss } from './coopBoss.js';
import { setupVillageBuild } from './villageBuild.js';
import { setupTemple } from './temple.js';
import { setupFishing } from './fishing.js';
import { setupTreasure } from './treasure.js';
import { setupTablets } from './tablets.js';
import { setupBlueprint } from './blueprint.js';
import { setupFarming } from './farming.js';
import { buildMaterialElements, ELEMENTS } from './elements.js';

export async function setupModules(game) {
  // 事件：給劇情任務、料理等模組訂閱（kill／collect／craft／answer／level／biome）
  const listeners = {};
  game.on = (type, fn) => { (listeners[type] ||= []).push(fn); return () => { listeners[type] = listeners[type].filter((f) => f !== fn); }; };
  game.emit = (type, data) => { for (const fn of listeners[type] || []) { try { fn(data); } catch (e) { console.warn('事件處理失敗', type, e); } } };
  const updaters = [];
  game.updateModules = (dt, st) => { for (const u of updaters) u(dt, st); };
  game.addUpdater = (fn) => updaters.push(fn);

  await loadRecipes();
  game.stats = new Stats(game);
  game.openDex = (tab) => openDex(game, typeof tab === 'string' ? tab : undefined);
  game.inv.onAdd = (id) => game.stats.gotItem(id);
  game.saveHandlers.push((d) => { d.stats = game.stats.d; });
  game.loadHandlers.push((d) => game.stats.load(d.stats));
  game.newGameHandlers.push(() => game.stats.reset());
  let lastDay = 0;
  game.addUpdater(() => { if (game.day !== lastDay) { lastDay = game.day; game.stats.day(game.day); } });

  // 題庫與答題
  game.quiz = new QuizEngine();
  await game.quiz.load();
  game.openWrongBook = () => showWrongBook(game);
  game.quiz.onRecord = (q, correct, entry, info) => {
    game.stats.quiz(q, correct, entry, info);
    if (info.removed) game.stats.unlock('review');
  };
  // 共用的出題函式：entry = 'ore' | 'chest' | 'ruin' | 'villager' | 'ult'
  game.ask = async (entry, opts = {}) => {
    const q = game.quiz.pick(opts);
    if (!q) { game.hud.toast('目前沒有可以出的題目（請家長到管理介面勾選範圍）', 'warn'); return null; }
    game.currentQuizEntry = entry;
    game.input.mouseLeft = false; game.input.touch.attack = false;
    const r = await askQuestion(game, q, opts);
    if (r && game.growth) game.growth.onAnswer(r.correct, r.isReview);
    if (r && r.correct && game.magic) game.magic.gain(20 + (game.growth && game.growth.has('ma_g4') ? 15 : 0), '答對題目');
    return r;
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
    else if (special === 'shop') game.openShop();
    else if (special === 'camp') game.openCamp(pos);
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

  // ---------- 魔物與戰鬥 ----------
  const monsters = await (await fetch('data/monsters.json')).json();
  game.monsterDefs = monsters;
  // 規格十：Antigravity 設計的大型／超大型魔物（data/bosses.json，沒有就略過）
  try {
    const bj = await (await fetch('data/bosses.json')).json();
    for (const b of bj.bosses || []) {
      if (!b.id || monsters.large[b.id]) continue;
      monsters.large[b.id] = { ...b, biomeKey: b.biome, biome: BIOME_NUM[b.biome] ?? 0, parts: b.breakable || {} };
      if (!(b.carve || []).length) monsters.large[b.id].carve = [['beast_bone', 1]];
    }
  } catch (e) { /* 還沒有 bosses.json */ }
  buildMaterialElements(monsters);   // 魔物素材帶屬性（屬性相剋用）
  game.bossState = { mossbeast: { defeatedDay: null } };
  game.monsterDefs = monsters;
  game.carcasses = [];
  game.planNests = (gen, seed) => {
    const out = [];
    for (const [key, def] of Object.entries(monsters.large)) {
      if (def.special) continue;   // 晶核守衛這類特殊頭目不放巢穴（在晶核神殿出現）
      const n = key === 'mossbeast' ? findNest(gen, seed) : findBossNest(gen, seed, { ...def, biome: def.biomeKey || 'grass', id: key });
      if (n) out.push({ key, name: def.name, x: n.x, z: n.z, respawnDays: def.respawnDays || 2, def });
    }
    return out;
  };
  // 這個世界所有地點的位置（自己的冒險存在存檔、線上世界大家共用）
  game.shared = () => game.layout || null;
  game.onWorldCreated = () => {
    if (game.mobs) game.mobs.clear();
    game.mobs = new MobManager(game, monsters);
    game.combat = new Combat(game);
    if (!game.heldView) game.heldView = new HeldView(game);
    const big = game.layout && game.layout.nests;
    game.nests = big ? nestsOf(game, game.layout, game.world.gen, game.seed) : game.planNests(game.world.gen.base, game.seed);
    game.nest = game.nests.find((n) => n.key === 'mossbeast') || findNest(game.world.gen.base, game.seed);
    game.world.setCaves((game.layout && game.layout.caves) || []);
    const sp = game.findSpawn();
    game.world.setSites([{ x: sp.x, z: sp.z, r: 90 }, ...game.nests.map((n) => ({ x: n.x, z: n.z, r: 40 }))]);
    game.boss = null;
    game.bossHinted = false;
  };
  game.addUpdater((dt, st) => {
    if (!game.mobs) return;
    game.mobs.update(dt);
    game.combat.update(dt, st);
    updateBoss(game, monsters, dt);
    for (const c of game.carcasses) c.update(dt);
    game.carcasses = game.carcasses.filter((c) => c.left > 0);
    // 苔岩套裝回血
    if (game.armorSet === 'moss') {
      game.mossRegen = (game.mossRegen || 0) + dt;
      if (game.mossRegen > 5) { game.mossRegen = 0; if (game.player.hp > 0) game.player.hp = Math.min(game.player.maxHp, game.player.hp + 1); }
    }
  });
  game.tryUseEntity = () => {
    const cam = game.camera;
    const dir = new THREE.Vector3(); cam.getWorldDirection(dir);
    for (const c of game.carcasses) {
      if (c.hitTest(cam.position, dir, 4.5) !== null) { c.carve(); return true; }
    }
    return false;
  };
  game.onBossDefeated = (boss) => {
    game.bossState[boss.key].defeatedDay = game.day;
    game.carcasses.push(new Carcass(game, boss.def, boss.pos.clone()));
    game.hud.toast(`打倒了${boss.name}！靠近發光的素材堆按「使用」來剝取素材`, 'big');
    game.stats && game.stats.bossDefeated && game.stats.bossDefeated(boss.key);
    if (boss.variant) variantDefeated(game, boss);
    if (game.growth) { game.growth.onBoss(); const c = game.carcasses[game.carcasses.length - 1]; c.left += game.growth.extraCarves() + (mastered(game, boss.key) ? 1 : 0); }
    game.boss = null;
    game.autoSave();
  };
  // 指南針：提示巢穴方向
  game.extraInfo = () => {
    if (!game.nests || !game.player) return '';
    const pp = game.player.pos;
    let best = null;
    for (const n of game.nests) {
      const st = game.bossState[n.key];
      if (st && st.defeatedDay !== null && st.defeatedDay !== undefined && game.day - st.defeatedDay < n.respawnDays) continue;
      const d = Math.hypot(n.x - pp.x, n.z - pp.z);
      if (d < 900 && (!best || d < best.d)) best = { n, d };
    }
    if (!best) return '';
    const { n, d } = best;
    if (d < 25) return `\n🧭 ${n.name}就在附近！`;
    const dx = n.x - pp.x, dz = n.z - pp.z, y = game.player.yaw;
    const fw = dx * -Math.sin(y) + dz * -Math.cos(y), rt = dx * Math.cos(y) + dz * -Math.sin(y);
    const ang = (Math.atan2(rt, fw) + Math.PI * 2) % (Math.PI * 2);
    const dirs = ['前方', '右前方', '右方', '右後方', '後方', '左後方', '左方', '左前方'];
    return `\n🧭 ${n.name}巢穴：${dirs[Math.round(ang / (Math.PI / 4)) % 8]} ${Math.round(d)} 格`;
  };

  game.onUseSpecial = (special) => { if (special === 'forge') openForge(game); if (special === 'repair') openForge(game, 3); };
  game.player && (game.player.onGuard = null);
  game.onGuardHit = () => {
    const p = game.player.pos;
    game.particles.colorBurst(p.x, p.y + 1.2, p.z, 0xcfe8ff, 8, 3, 0.5);
    game.audio.hit && game.audio.hit();
    game.shake = Math.max(game.shake || 0, 0.04);
  };
  game.updateArmor = () => {
    if (game.player && !game.player.onGuard) game.player.onGuard = game.onGuardHit;
    const a = game.inv.armor;
    let sum = 0; const sets = {};
    const eq = {};   // 飾品、盾牌加成：attack 攻擊、defense 防禦、hp 生命上限（比例或點數）
    for (const k of Object.keys(a)) {
      const s = a[k], it = s && ITEMS[s.id];
      if (!it) continue;
      sum += (it.armor || 0) * fineMul(s) * gearMult(s);   // 精良品防禦 +10%；用壞了剩一半
      if (it.set) sets[it.set] = (sets[it.set] || 0) + 1;
      for (const [bk, bv] of Object.entries(it.bonus || {})) eq[bk] = (eq[bk] || 0) + bv;
    }
    for (const c of (game.growth && game.growth.d.charms) || []) for (const [bk, bv] of Object.entries((c && ITEMS[c] && ITEMS[c].bonus) || {})) eq[bk] = (eq[bk] || 0) + bv;   // 節日護符的加成
    if (game.cards) game.cards.apply(eq);   // 魔物卡片
    // 套裝：同一套穿滿 3 件（頭、胸、褲、腿任選）就發動
    game.armorSet = Object.keys(sets).find((k) => sets[k] >= 3) || null;
    game.equipBonus = eq;
    sum += eq.defense || 0;
    const p = game.player;
    if (p.maxHpBase === undefined) p.maxHpBase = p.maxHp;
    p.maxHp = p.maxHpBase + (eq.hp || 0);
    if (p.hp > p.maxHp) p.hp = p.maxHp;
    if (game.armorSet === 'iron') sum += 0.05;
    sum += game.extraArmor || 0;   // 堅毅之心
    sum += (game.buff && game.buff.defense) || 0;   // 料理加成
    game.player.armorReduce = Math.min(0.7, sum);
  };
  game.saveHandlers.push((d) => { d.bossState = game.bossState; d.ult = game.combat ? game.combat.ult : 0; });
  game.loadHandlers.push((d) => {
    game.bossState = d.bossState || { mossbeast: { defeatedDay: null } };
    if (game.combat) game.combat.ult = d.ult || 0;
    game.updateArmor();
  });
  game.newGameHandlers.push(() => { game.bossState = { mossbeast: { defeatedDay: null } }; game.furnaces = {}; game.chests = {}; game.bedSpawn = null; });

  setupDeathBag(game);
  await setupShop(game);
  // 原創生物（data/creatures.json）：併進小型魔物清單，依區域與時間出現
  Object.assign(monsters.small, await loadCreatures(game));
  game.CreatureClass = Creature;
  // 料理加成（由料理模組設定；數值是比例，0.2 = 提升 20%）。改了 defense 要呼叫 game.updateArmor()
  game.buff = { attack: 0, defense: 0, stamina: 0, dig: 0, xp: 0, cold: false, heat: false };
  game.findCaveSpot = findCaveSpot;
  // 荊棘護符：被打到時反彈傷害
  game.onPlayerHitBy = (mob) => {
    if (game.growth && game.growth.charm('charm_thorn') && mob.alive) mob.damage(2, 'body', game);
  };
  // 抗寒護符：在雪原冰峰體力回復加快；換區域時發出 biome 事件
  let lastBiome = -1, caveT = 0, underground = false;
  game.addUpdater((dt) => {
    const p = game.player;
    if (game.world && game.running) {
      // 在地底 8 格以下算「幽暗洞窟」（每 0.5 秒檢查一次）
      caveT -= dt;
      if (caveT <= 0) { caveT = 0.5; const sy = game.world.surfaceY(Math.floor(p.pos.x), Math.floor(p.pos.z)); underground = sy > 0 && p.pos.y < sy - 8 && !(game.tower && game.tower.inside(p.pos)); }
      const b = underground ? 3 : game.world.gen.biomeAt(Math.floor(p.pos.x), Math.floor(p.pos.z));
      if (b !== lastBiome) { lastBiome = b; game.emit('biome', { biome: BIOME_KEYS[b] }); }
    }
    if (!p.staminaRegenBase || !game.world) return;
    const B = game.buff || {};
    const cold = ((game.growth && game.growth.charm('charm_cold')) || B.cold || (game.cards && game.cards.sum('cold'))) && game.world.gen.biomeAt(Math.floor(p.pos.x), Math.floor(p.pos.z)) === 1;
    p.staminaRegen = p.staminaRegenBase * (cold ? 1.3 : 1) * (1 + (B.stamina || 0) + (game.cards ? game.cards.sum('breath') : 0));
    p.lavaDamage = (game.growth && game.growth.charm('charm_heat')) || B.heat || (game.cards && game.cards.sum('heat')) ? 1 : 3;
  });
  setupGrowth(game);
  setupBgm(game);
  setupMinimap(game);
  setupTerrains(game);
  setupTeleport(game);
  setupSkillBar(game);
  setupHusbandry(game);
  setupCampfire(game);
  setupMagic(game);
  setupFriendship(game);
  setupVillage(game);
  setupPets(game);
  setupRuins(game);
  setupWeather(game);
  setupCores(game);
  setupCoopBoss(game);
  setupVillageBuild(game);
  setupTemple(game);
  setupWonders(game);
  setupFarming(game);
  setupFishing(game);
  setupTreasure(game);
  setupWrongChest(game);
  setupBlueprint(game);
  setupGlide(game);
  setupTower(game);
  setupRaid(game);
  setupRecords(game);
  setupLooks(game);
  await setupCards(game);
  await setupTablets(game);
  setupReact(game);
  setupCircuit(game);
  setupCart(game);
  await setupFestival(game);
  // Antigravity 負責的模組（規格九）：檔案存在才載入，壞掉也不影響遊戲
  for (const [path, fn] of [['./cooking.js', 'setupCooking'], ['./story.js', 'setupStory']]) {
    try { const m = await import(path); if (m[fn]) await m[fn](game); }
    catch (e) { if (!String(e && e.message).includes('Failed to fetch')) console.warn(`${path} 載入失敗`, e); }
  }
  if (!game.testMode) setupOnline(game);
  game.showDeath = () => {
    game.fishing.stop();
    game.audio.hurt();
    const msg = game.dropOnDeath();
    const p = openPanel(`<div class="menu-col" style="text-align:center"><h2 style="font-size:34px">你倒下了！</h2>
      <p style="font-size:18px">${msg}<br>${game.bedSpawn ? (game.bedSpawn.camp ? `會在「${game.bedSpawn.camp}」的營火堆旁醒來。` : '會在你的床邊醒來。') : '會回到出生地重新出發。'}</p>
      <button class="btn green" id="dRes">重新出發</button></div>`, { closable: false });
    p.querySelector('#dRes').onclick = () => {
      p.close(); game.respawn(); game.input.requestLock();
      const hint = game.deathBagHint();
      if (hint) setTimeout(() => game.hud.toast(`遺落包${hint}，跟著光柱走！`, 'good'), 800);
    };
  };
}

function updateBoss(game, monsters, dt) {
  const p = game.player.pos;
  if (!game.nests) return;
  if (!game.boss) {
    for (const n of game.nests) {
      const st = game.bossState[n.key] || (game.bossState[n.key] = { defeatedDay: null });
      const ready = st.defeatedDay === null || game.day - st.defeatedDay >= n.respawnDays;
      if (!ready || (n.def.time === 'night' && !game.isNight())) continue;
      if (Math.hypot(p.x - n.x, p.z - n.z) > 70 + (n.def.scale || 1) * 4 || !game.world.isReady(n.x, n.z)) continue;
      const y = n.water ? SEA_LEVEL : game.world.surfaceY(Math.floor(n.x), Math.floor(n.z));
      if (y <= 0) continue;
      const b = n.key === 'mossbeast' ? new MossBeast(game, n.def, n) : new BigMonster(game, n.def, n.key, n);
      setVariant(b, variantOf(game, n.key, n.def));
      game.boss = game.mobs.add(b);
      b.pos.set(n.x, y, n.z);
      game.bossHinted = false;
      game.stats && game.stats.seen && game.stats.seen(n.key);
      break;
    }
  }
  const boss = game.boss;
  if (boss && (!boss.alive || Math.hypot(p.x - boss.nest.x, p.z - boss.nest.z) > 120 + boss.S * 4)) {
    if (boss.alive) boss.remove();
    game.boss = null;
  }
  if (game.boss && !game.bossHinted && game.boss.pos.distanceTo(p) < 50) {
    game.bossHinted = true;
    game.hud.toast(`地面在震動……附近有${game.boss.variant ? '強化個體' : '大型魔物'}「${game.boss.name}」！${game.boss.variantEl ? `屬性變成${ELEMENTS[game.boss.variantEl].icon}${ELEMENTS[game.boss.variantEl].name}` : ''}`, 'warn');
  }
  // 魔物血條
  const bar = document.getElementById('bossBar');
  if (bar) {
    let b = game.boss;
    let show = b && b.alive && b.pos.distanceTo(p) < 40 + (b.radius || 0) && b.state !== 'idle';
    // 中型魔物：被打後 6 秒內顯示牠的血條
    const lh = game.lastBigHit;
    if (!show && lh && lh.mob.alive && performance.now() - lh.t < 6000) { b = lh.mob; show = true; }
    bar.style.display = show ? 'block' : 'none';
    if (show) {
      bar.querySelector('.name').textContent = `${b.name}${b.enraged ? '（憤怒）' : ''}${b.state === 'sleep' ? '（睡覺中）' : ''}`;
      bar.querySelector('i').style.width = (b.hp / b.maxHp * 100) + '%';
    }
  }
}

function useBed(game, pos) {
  game.bedSpawn = { x: pos.x + 0.5, y: pos.y + 1, z: pos.z + 0.5, key: `${pos.x},${pos.y},${pos.z}` };
  if (game.online) { game.hud.toast('已經把這張床設為重生點（線上世界大家共用時間，不能睡覺跳過夜晚）', 'good'); return; }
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
