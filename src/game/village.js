// 村莊與城市：規劃位置（存進存檔，之後不會再變）、村民 NPC、對話、村民委託（答題）、旅館休息
import * as THREE from 'three';
import { planTowns, townLayout } from '../engine/towns.js';
import { openPanel, esc } from '../ui/panel.js';
import { ITEMS } from './items.js';
import { buildVillager, disposeVillager } from './villagerLook.js';
import { buildHunter } from './hunterLook.js';
import { foldName } from './friendship.js';

// 各種建築裡住的人（外貌在 villagerLook.js）
const ROLE = {
  hall: { role: '村長' },
  smith: { role: '鐵匠' },
  kitchen: { role: '廚師' },
  library: { role: '學者' },
  hatchery: { role: '飼育員' },
  shop: { role: '商人' },
  inn: { role: '旅館老闆' },
  house: { role: '村民' },
  farm: { role: '農夫' },
  pen: { role: '牧場主人' },
};
// 青苔村住的是劇情角色（data/story 裡的 NPC）
const STORY_NPC = { hall: 'elder', smith: 'smith', kitchen: 'chef', library: 'scholar', hatchery: 'keeper' };
// 其他村鎮的劇情角色（第二章起）：雪松鎮的商人＝雪松商隊隊長
const TOWN_STORY_NPC = { snowpine: { shop: 'merchant' } };
const NAMES = ['小松', '阿福', '小芳', '大山', '小琪', '阿杰', '小禾', '阿珠', '小凱', '阿婷', '小樹', '阿德', '小雨', '阿明', '小葉', '阿香'];
const CHAT = {
  村民: ['今天天氣真好，適合去冒險！', '晚上魔物比較多，記得帶火把喔。', '聽說遺跡裡有會出題的機關門。', '多吃料理，力氣會變大！'],
  農夫: ['田裡的作物要好好照顧。', '野外的花草打掉可以採到食材。', '冰莓長在雪原，辣椒長在熔岩區。'],
  村長: ['歡迎來到我們的村子！', '有困難就來找我。', '村子的傳送石可以通往其他城鎮。'],
  牧場主人: ['用栓繩牽兩隻動物回來，牠們會自己生小寶寶。', '餵飼料，動物會長得比較快。'],
  學者: ['知識就是力量！', '錯題本要常常翻，答對兩次就會畢業。'],
  廚師: ['好吃的料理能讓你更強壯。'],
  鐵匠: ['想打造好武器，就要有好素材。'],
  飼育員: ['魔物蛋要細心照顧。'],
  商人: ['走過路過不要錯過！'],
  旅館老闆: ['累了嗎？在這裡休息一下吧。'],
  獵戶: ['衝啊！今天也要追到最厲害的獵物！', '我是大俠福克斯！狐狸的鼻子很靈，魔物躲在哪裡我都聞得到。', '這些都是我親手帶回來的戰利品，看看有沒有你缺的！', '絨角兔很膽小，白天在草原上慢慢走才找得到。', '我跑得很快，每個村莊都找得到我，賣的東西也都不一樣喔！', '魔物出招前會先有動作，看準了再閃開！', '想買洞窟裡的戰利品，要到城市來找我。'],
};
// 城市裡的外國商人（說簡單英語，附中文翻譯）
const ENGLISH = [
  ['Hello! Nice to meet you.', '你好！很高興認識你。'],
  ['How are you today?', '你今天好嗎？'],
  ['This apple is very sweet.', '這顆蘋果很甜。'],
  ['Be careful. Monsters come out at night.', '小心，晚上會有魔物出現。'],
  ['Thank you! See you next time.', '謝謝你！下次見。'],
];

export function setupVillage(game) {
  const V = game.village = { npcs: [], doneDay: {} };
  let storyNpcs = {};
  // 村民對話內容（data/villagers.json，由 Antigravity 擴充；沒有這個檔就用內建的）
  fetch('data/villagers.json').then((r) => (r.ok ? r.json() : null)).then((d) => {
    if (!d) return;
    if (d.names && d.names.length) NAMES.splice(0, NAMES.length, ...d.names);
    if (d.chat) Object.assign(CHAT, d.chat);
    if (d.english && d.english.length) ENGLISH.splice(0, ENGLISH.length, ...d.english.map((e) => [e.en, e.zh]));
  }).catch(() => {});
  for (const f of ['prologue', 'chapter2', 'chapter3', 'chapter4', 'finale']) {
    fetch(`data/story/${f}.json`).then((r) => r.json()).then((d) => { for (const n of d.npcs || []) if (!storyNpcs[n.id] || f === 'prologue') storyNpcs[n.id] = n; }).catch(() => {});
  }

  // 規劃村鎮：先用種子算好位置，避開巢穴與玩家蓋過東西的地方；存檔裡有就用存檔的（村鎮不會移動）
  function plan() {
    const avoid = (game.nests || []).map((n) => ({ x: n.x, z: n.z, r: 60 }));
    const sp = game.findSpawn ? game.findSpawn() : { x: 8, z: 8 };
    return planTowns(game.world.gen.base, game.seed, game.world.diffs, avoid, sp);
  }
  function apply(towns) {
    game.towns = towns;
    game.world.setTowns(towns);
    clearNpcs();
  }
  const prevCreated = game.onWorldCreated;
  game.onWorldCreated = () => { prevCreated && prevCreated(); const s = game.shared(); apply(s ? s.towns : plan()); };
  game.saveHandlers.push((d) => { d.towns = game.towns || []; });
  game.loadHandlers.push((d) => {
    if (d.towns && d.towns.length && !game.shared()) {
      const same = JSON.stringify(d.towns.map((t) => [t.id, t.x, t.z])) === JSON.stringify((game.towns || []).map((t) => [t.id, t.x, t.z]));
      if (!same) apply(d.towns);
    }
    V.doneDay = d.villageDone || {};
  });
  game.saveHandlers.push((d) => { d.villageDone = V.doneDay; });
  game.newGameHandlers.push(() => { V.doneDay = {}; });

  // ---------- NPC ----------
  function clearNpcs() { for (const n of V.npcs) { game.scene.remove(n.model); disposeVillager(n.model); } V.npcs = []; V.spawnedFor = null; }

  function spawnTown(t) {
    let i = 0;
    const layout = townLayout(t);
    const list = [];
    for (const b of layout) {
      if (b.type === 'well') continue;
      const r = ROLE[b.type] || ROLE.house;
      const sid = t.id === 'spawn' ? STORY_NPC[b.type] : (TOWN_STORY_NPC[t.id] || {})[b.type] || null;
      const sn = sid && storyNpcs[sid];
      const name = sn ? sn.name : (r.role === '村民' || r.role === '農夫' ? '' : '') + NAMES[(hashStr(t.id) + i++) % NAMES.length];
      list.push({ t, type: b.type, role: sn ? sn.role : r.role, name, story: sid || null, home: [t.x + b.door[0] + 0.5, t.z + b.door[1] + 0.5] });
    }
    if (t.id === 'spawn') list.push({ t, type: 'plaza', role: '謎樣人物', name: (storyNpcs.traveler && storyNpcs.traveler.name) || '神秘旅人', story: 'traveler', home: [t.x - 2.5, t.z - 2.5] });
    if (t.kind === 'city') list.push({ t, type: 'foreign', role: '外國商人', name: 'Tom', home: [t.x + 2.5, t.z - 2.5] });
    list.push({ t, type: 'hunter', role: '獵戶', name: '大俠 福克斯', home: [t.x + 0.9, t.z + 4.6], roam: 0.9 });   // 狐狸獵戶：同一位大俠跑遍每個村鎮，賣當地小型魔物的戰利品
    const nth = {};
    for (const n of list) {
      // 好感度用的代號：不含名字，名單以後增加也不會認錯人
      nth[n.type] = (nth[n.type] || 0) + 1;
      n.fid = n.type === 'hunter' ? 'all:hunter:1' : `${t.id}:${n.type}:${nth[n.type]}`;   // 福克斯在每個村鎮都是同一位，好感共用
      n.job = n.type === 'plaza' ? '旅人' : n.type === 'foreign' ? '商人' : n.type === 'hunter' ? '獵戶' : (ROLE[n.type] || ROLE.house).role;
      n.model = makeModel(n);
      n.pos = new THREE.Vector3(n.home[0], t.y + 1, n.home[1]);
      n.target = null; n.wait = Math.random() * 3; n.walkT = 0;
      n.id = t.id + ':' + n.type + ':' + n.name;
      game.scene.add(n.model);
      V.npcs.push(n);
    }
  }

  function makeModel(n) {
    const g = n.type === 'hunter' ? buildHunter() : buildVillager(n, n.t.biome), u = g.userData;
    if (game.festival) game.festival.dress(g);   // 節日帽子
    // 名牌
    const c = document.createElement('canvas'); c.width = 256; c.height = 64;
    const x = c.getContext('2d');
    x.fillStyle = 'rgba(0,0,0,0.55)'; x.fillRect(0, 0, 256, 64);
    x.fillStyle = n.story ? '#ffe28a' : '#ffffff'; x.font = 'bold 26px sans-serif'; x.textAlign = 'center';
    x.fillText(n.name, 128, 28);
    x.fillStyle = '#9cd4ff'; x.font = '20px sans-serif'; x.fillText(n.role, 128, 54);
    const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthWrite: false }));
    tag.scale.set(1.4 / u.scale, 0.35 / u.scale, 1); tag.position.y = u.top + 0.28 / u.scale;
    g.add(tag);
    return g;
  }

  // 每秒檢查：靠近村鎮就讓村民出來，離開就收起來（省效能）
  let check = 0;
  game.addUpdater((dt) => {
    if (!game.towns || !game.player) return;
    const pp = game.player.pos;
    if ((check -= dt) <= 0) {
      check = 1;
      const near = game.towns.find((t) => Math.hypot(t.x - pp.x, t.z - pp.z) < t.r + 50);
      const key = near ? near.id : null;
      if (key !== V.spawnedFor) { clearNpcs(); if (near) spawnTown(near); V.spawnedFor = key; }
      // 第一次走進村鎮：顯示名字
      const inside = game.towns.find((t) => Math.max(Math.abs(t.x - pp.x), Math.abs(t.z - pp.z)) < t.r);
      if (inside && V.inside !== inside.id) { game.hud.toast(`🏘️ 來到「${inside.name}」`, 'big'); game.emit && game.emit('town', { id: inside.id, name: inside.name }); }
      V.inside = inside ? inside.id : null;
    }
    for (const n of V.npcs) {
      // 在家門口附近慢慢走來走去
      if (!n.target) {
        n.wait -= dt;
        if (n.wait <= 0) { const a = Math.random() * Math.PI * 2, r = Math.random() * (n.roam || 2); n.target = [n.home[0] + Math.cos(a) * r, n.home[1] + Math.sin(a) * r]; }
      } else {
        const dx = n.target[0] - n.pos.x, dz = n.target[1] - n.pos.z, d = Math.hypot(dx, dz);
        if (d < 0.1) { n.target = null; n.wait = 2 + Math.random() * 4; }
        else { const s = Math.min(d, (n.type === 'hunter' ? 1.9 : 0.9) * dt); n.pos.x += dx / d * s; n.pos.z += dz / d * s; n.model.rotation.y = Math.atan2(dx, dz); n.walkT += dt * (n.type === 'hunter' ? 13 : 8); }
      }
      // 玩家靠近時轉頭看玩家
      const pd = Math.hypot(pp.x - n.pos.x, pp.z - n.pos.z);
      if (pd < 4 && !n.target) n.model.rotation.y = Math.atan2(pp.x - n.pos.x, pp.z - n.pos.z);
      const s = n.target ? Math.sin(n.walkT) * 0.5 : 0, u = n.model.userData;
      u.legL.rotation.x = s * u.legK; u.legR.rotation.x = -s * u.legK; u.armL.rotation.x = -s * u.armK; u.armR.rotation.x = s * u.armK;
      if (u.tail) { n.tailT = (n.tailT || 0) + dt * (pd < 5 ? 11 : 5); u.tail.rotation.y = Math.sin(n.tailT) * 0.35; }   // 搖尾巴，看到玩家搖得更快
      const gy = game.world.surfaceY ? game.world.surfaceY(Math.floor(n.pos.x), Math.floor(n.pos.z)) : n.t.y + 1;
      if (gy > 0 && Math.abs(gy - n.pos.y) < 3) n.pos.y = gy;
      n.model.position.copy(n.pos);
    }
  });

  // 對著村民按「使用」就能說話（接在剝取素材之後）
  const prevUse = game.tryUseEntity;
  game.tryUseEntity = () => {
    if (prevUse && prevUse()) return true;
    const cam = game.camera, dir = new THREE.Vector3(); cam.getWorldDirection(dir);
    let best = null, bd = 4.5;
    for (const n of V.npcs) {
      const c = n.pos.clone(); c.y += 1;
      const to = c.sub(cam.position), t = to.dot(dir);
      if (t < 0 || t > bd) continue;
      if (to.addScaledVector(dir, -t).length() < 0.7) { best = n; bd = t; }
    }
    if (!best) return false;
    talk(best);
    return true;
  };

  // ---------- 對話 ----------
  function talk(n, say) {
    const F = game.friends;
    F.greet(n);
    game.emit && game.emit('talk', { npc: n.story || n.role, town: n.t.id });
    const tt = game.looks && game.looks.title(), name = (tt && Math.random() < 0.6 ? tt : '') + (game.options && game.options.name || '冒險者');   // 有時會用稱號叫你
    let line, extra = '';
    const btns = [];
    if (n.type === 'foreign') {
      const [en, zh] = ENGLISH[Math.floor(Math.random() * ENGLISH.length)];
      line = `<span style="font-size:20px">${esc(en)}</span>`;
      extra = `<p class="muted">（${esc(zh)}）</p>`;
      btns.push(['shop', '🛒 Shop（逛商店）']);
    } else if (n.story) {
      const sn = storyNpcs[n.story];
      line = `${esc(name)}，${esc(F.line(n) || (sn ? sn.desc : '你好！'))}`;
      btns.push(['story', '📜 劇情與任務']);
    } else {
      const lines = CHAT[n.role] || CHAT.村民;
      const dice = Math.random();
      const far = dice < 0.3 && game.wonders ? game.wonders.hint(n.pos) : dice < 0.55 && game.terrains ? game.terrains.hint() : '';
      line = esc((game.festival && game.festival.line()) || far || F.line(n) || lines[Math.floor(Math.random() * lines.length)]);
    }
    if (say) { line = esc(say); extra = ''; }
    const off = F.shopOff(n), offText = off ? `（${foldName(off)}）` : '';
    if (n.type === 'shop') btns.push(['shop', '🛒 買賣東西' + offText]);
    if (n.type === 'hunter') btns.push(['loot', '🏹 買戰利品' + offText]);
    if (n.type === 'smith') btns.push(['forge', '⚒ 鍛造裝備'], ['repair', '🔧 修理裝備']);
    if (n.type === 'kitchen' && game.openCooking) btns.push(['cook', '🍳 料理']);
    if (n.type === 'hall' && n.t.id === 'spawn') btns.push(['build', '🏗 村莊建設']);
    if (n.type === 'farm' && n.t.id === 'spawn' && game.villageBuild && game.villageBuild.done.garden) btns.push(['harvest', '🥕 拿今天的收成']);
    if (n.type === 'library') { btns.push(['wrong', '📕 錯題本']); btns.push(['core', '💎 淨化晶核']); }
    if (n.type === 'hatchery' || n.type === 'pen') { btns.push(['hatch', '🥚 孵蛋']); btns.push(['pets', '🐾 夥伴']); }
    if (n.type === 'inn') btns.push(['rest', game.villageBuild && game.villageBuild.freeInn() || F.freeInn(n) ? '🛏 休息（免費）' : '🛏 休息（2 金幣）']);
    if (['house', 'farm', 'pen', 'hall', 'library'].includes(n.type)) {
      const done = V.doneDay[n.id] === game.day;
      btns.push(done ? ['', '✔ 今天的委託完成了'] : ['quest', '❓ 村民委託（答題）']);
    }
    if (n.type === 'foreign' && offText) btns[0][1] += offText;
    btns.push(...F.buttons(n));
    if (game.festival) btns.push(...game.festival.buttons(n));
    const html = `<h2>${esc(n.name)} <span class="muted" style="font-size:15px">${esc(n.role)}</span></h2>${F.bar(n)}
      <p style="font-size:17px">${line}</p>${extra}
      <div class="vl-btns">${btns.map(([k, l]) => `<button class="btn ${k ? '' : 'gray'}" ${k ? `data-act="${k}"` : 'disabled'}>${l}</button>`).join('')}</div>
      <div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn green" data-act="close">再見</button></div>`;
    const panel = openPanel(html, {});
    panel.querySelectorAll('[data-act]').forEach((b) => b.onclick = () => {
      const a = b.dataset.act;
      panel.close();
      if (a === 'shop') game.openShop && game.openShop(off, n.name);
      else if (a === 'loot') game.openHunter(off, n.name, n.t);
      else if (a === 'story') game.openStory && game.openStory();
      else if (a === 'repair') game.onUseSpecial && game.onUseSpecial('repair');
      else if (a === 'forge') game.onUseSpecial && game.onUseSpecial('forge');
      else if (a === 'cook') game.openCooking();
      else if (a === 'wrong') game.openWrongBook && game.openWrongBook();
      else if (a === 'rest') rest(n);
      else if (a === 'gift') F.openGift(n, (s) => talk(n, s));
      else if (a === 'special') F.openSpecial(n, (s) => talk(n, s));
      else if (a === 'back') talk(n, F.takeBack(n));
      else if (a === 'build') game.villageBuild && game.villageBuild.open();
      else if (a === 'harvest') game.villageBuild && game.villageBuild.harvest();
      else if (a === 'core') game.cores && game.cores.open();
      else if (a === 'hatch') game.pets && game.pets.openHatch();
      else if (a === 'pets') game.pets && game.pets.openPanel();
      else if (a === 'quest') quest(n);
      else if (a.startsWith('fest:')) game.festival.act_(a, n, (s) => talk(n, s));
    });
  }

  function rest(n) {
    const inv = game.inv;
    const free = (game.villageBuild && game.villageBuild.freeInn()) || game.friends.freeInn(n);
    if (!free && inv.count('gold_coin') < 2) { game.hud.toast('金幣不夠（需要 2 枚）'); return; }
    if (!free) inv.remove('gold_coin', 2);
    const p = game.player;
    p.hp = p.maxHp; p.food = free ? p.maxFood || 20 : Math.max(p.food, 16);
    game.magic && game.magic.full();
    game.hud.toast('🛏 好好休息了一下，生命和魔力都回滿了！', 'good');
    game.audio.correct && game.audio.correct();
  }

  // 村民委託：答對拿金幣和食物，每位村民一天一次
  async function quest(n) {
    const rewards = ['bread', 'apple', 'cooked_meat'].filter((k) => ITEMS[k]);
    const food = rewards[Math.floor(Math.random() * rewards.length)];
    const gold = 3 + Math.floor(Math.random() * 4);
    const r = await game.ask('villager', { title: `${n.name}的委託`, reward: `${gold} 金幣＋${ITEMS[food] ? ITEMS[food].name : '食物'}` });
    if (!r) return;
    V.doneDay[n.id] = game.day;
    game.friends.quest(n, r.correct);
    if (r.correct) {
      game.inv.add('gold_coin', gold); game.hud.pickup && game.hud.pickup('gold_coin', gold);
      if (food) { game.inv.add(food, 1); game.hud.pickup && game.hud.pickup(food, 1); }
      game.hud.toast(`${n.name}：謝謝你，幫了大忙！`, 'good');
    } else game.hud.toast(`${n.name}：沒關係，明天再來挑戰吧！`);
  }
  return V;
}

function hashStr(s) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); }
