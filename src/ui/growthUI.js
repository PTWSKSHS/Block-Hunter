// 成長系統的畫面與串接：營火堆、角色（配點、護符、負重）、技能樹、武器強化、物品說明
import { itemElement, strongVs, ELEMENTS, elTag } from '../game/elements.js';
import { openPanel, confirmBox, esc, panelOpen } from './panel.js';
import { iconURL } from './icons.js';
import { renderSlot } from './inventoryUI.js';
import { ITEMS } from '../game/items.js';
import { B } from '../engine/blocks.js';
import { RECIPES } from '../game/crafting.js';
import { Growth } from '../game/growth.js';
import { STATS, TREES, NODES, CHARMS, CHARM_SLOTS, ENH_MAX, enhanceCost, xpNeed } from '../game/growthData.js';
import { rarityOf, findNearBlock } from '../game/shop.js';
import { isBroken, gearLeft, gearMult, fineMul, fineName } from '../game/repair.js';

const BIOME_NAME = ['草原', '雪原', '熔岩', '洞窟', '森林', '沙漠', '海岸', '沼澤'];

export function setupGrowth(game) {
  const gr = game.growth = new Growth(game);
  game.saveHandlers.push((d) => { d.growth = gr.d; });
  game.loadHandlers.push((d) => gr.load(d.growth, true));
  game.newGameHandlers.push(() => gr.reset());

  let wasRolling = false;
  game.addUpdater((dt, st) => {
    if (!game.player) return;
    gr.update(dt);
    // 翻滾反擊：翻滾一開始就計時
    const rolling = game.player.rollTime > 0;
    if (rolling && !wasRolling) gr.rollAfter = 1.5 + game.player.rollDur;
    wasRolling = rolling;
    if (st && st.pressed && !panelOpen()) {
      if (st.pressed.has('char')) openCharacter(game);
      else if (st.pressed.has('skill')) openSkills(game);
    }
    placeStarterCamp(game);
  });

  game.openCamp = (pos) => openCamp(game, pos);
  game.openCharacter = () => openCharacter(game);
  game.openSkills = () => openSkills(game);
  game.itemInfoHTML = (id, stack) => itemInfoHTML(game, id, stack);
  game.onCampPlaced = (x, y, z) => registerCamp(game, { x, y, z });

  // 拆掉營火堆：從傳送清單移除；如果是重生點就改回出生地
  const prevBroken = game.onBlockBroken;
  game.onBlockBroken = (hit, def) => {
    prevBroken && prevBroken(hit, def);
    if (def.special !== 'camp') return;
    const k = `${hit.x},${hit.y},${hit.z}`;
    gr.d.camps = gr.d.camps.filter((c) => `${c.x},${c.y},${c.z}` !== k);
    if (game.bedSpawn && game.bedSpawn.key === k) { game.bedSpawn = null; game.hud.toast('營火堆被拆掉了，重生點回到出生地'); }
  };

  // 第一次撿到素材時，提示它可以拿來做什麼
  const prevAdd = game.inv.onAdd;
  game.inv.onAdd = (id) => {
    const first = game.stats && !game.stats.d.items[id];
    prevAdd && prevAdd(id);
    const it = ITEMS[id];
    if (!first || !it || !['material', 'charm'].includes(it.type)) return;
    const use = usesOf(id)[0];
    setTimeout(() => game.hud.toast(`第一次拿到「${it.name}」！${use ? `可以用來${use.text}` : ''}（在背包把滑鼠移到物品上可以看說明）`, 'good'), 300);
  };
}

// ---------- 營火堆 ----------
function campName(game, pos) {
  const b = game.world.gen.biomeAt ? game.world.gen.biomeAt(pos.x, pos.z) : 0;
  return `${BIOME_NAME[b] || '野外'}營地`;
}
function registerCamp(game, pos) {
  const camps = game.growth.d.camps;
  const k = `${pos.x},${pos.y},${pos.z}`;
  let c = camps.find((x) => `${x.x},${x.y},${x.z}` === k);
  if (!c) {
    const base = campName(game, pos);
    const n = camps.filter((x) => x.name.startsWith(base)).length + 1;
    c = { x: pos.x, y: pos.y, z: pos.z, name: `${base} ${n}` };
    camps.push(c);
  }
  return c;
}

// 出生地旁邊（雜貨攤附近）放一座營火堆
function placeStarterCamp(game) {
  const gr = game.growth;
  if (gr.d.campInit || !game.world || !game.spawn || !game.shopPos || game.dead) return;
  const sx = Math.floor(game.spawn.x), sz = Math.floor(game.spawn.z);
  if (!game.world.isReady(sx - 6, sz - 6) || !game.world.isReady(sx + 6, sz + 6)) return;
  const had = findNearBlock(game.world, sx, sz, B.CAMP);
  if (had) { registerCamp(game, had); gr.d.campInit = true; return; }
  for (const [dx, dz] of [[-3, 0], [0, -3], [-3, 3], [3, -3], [2, 2], [-2, -2]]) {
    const x = sx + dx, z = sz + dz;
    const y = game.world.surfaceY(x, z);
    const below = game.world.getBlock(x, y - 1, z);
    if (y <= 0 || y >= 62 || below === B.WATER || below === B.LAVA || below < 0) continue;
    if (game.world.getBlock(x, y, z) !== B.AIR) continue;
    game.world.setBlock(x, y, z, B.CAMP);
    registerCamp(game, { x, y, z });
    gr.d.campInit = true;
    setTimeout(() => game.hud.toast('出生地旁邊有一座「營火堆」：經驗值夠了就去那裡休息升級、學技能 🔥', 'good'), 9000);
    return;
  }
  gr.d.campInit = true;
}

function xpBarHTML(gr) {
  const need = gr.need;
  return `<div class="xp-line"><b>Lv ${gr.d.level}</b><div class="xp-bar"><i style="width:${Math.min(100, gr.d.xp / need * 100)}%"></i></div><span>${gr.d.xp} / ${need}</span></div>`;
}

function openCamp(game, pos) {
  const gr = game.growth;
  const camp = registerCamp(game, pos);
  // 在營火堆休息：設為重生點、回滿生命
  game.bedSpawn = { x: pos.x + 0.5, y: pos.y + 1, z: pos.z + 0.5, key: `${pos.x},${pos.y},${pos.z}`, camp: camp.name };
  game.player.hp = game.player.maxHp;
  const p = openPanel(`<h2>🔥 ${esc(camp.name)}</h2><div id="cpBody"></div>
    <div class="row" style="justify-content:flex-end"><button class="btn gray" id="cpClose">離開</button></div>`);
  const body = p.querySelector('#cpBody');
  const render = () => {
    const others = gr.d.camps.filter((c) => c !== camp);
    body.innerHTML = `${xpBarHTML(gr)}
      <p class="muted">在營火堆休息會回滿生命，並把這裡設為重生點。</p>
      <div class="menu-col" style="min-width:min(420px,80vw)">
        ${gr.canLevel ? '<button class="btn green" id="cpLv">⬆ 升級（經驗值已經夠了）</button>' : `<div class="muted" style="text-align:center">再 ${gr.need - gr.d.xp} 點經驗值就能升級（打倒魔物、答對題目都有經驗）</div>`}
        <button class="btn ${gr.d.statPoints ? 'green' : 'gray'}" id="cpChar">角色與素質${gr.d.statPoints ? `（有 ${gr.d.statPoints} 點可以分配）` : ''}</button>
        <button class="btn ${gr.d.skillPoints ? 'green' : 'gray'}" id="cpSkill">技能樹${gr.d.skillPoints ? `（有 ${gr.d.skillPoints} 點技能點數）` : ''}</button>
        <button class="btn gray" id="cpReset">重置技能點數（免費）</button>
        ${game.isNight() ? '<button class="btn gray" id="cpSleep">💤 休息到早上</button>' : ''}
        ${game.openCooking ? '<button class="btn gray" id="cpCook">🍳 料理</button>' : ''}
        ${game.openStory ? '<button class="btn gray" id="cpStory">📜 劇情與任務</button>' : ''}
        ${others.length ? `<div style="margin-top:6px"><b>傳送到其他營火堆</b></div>${others.map((c, i) => `<button class="btn small gray" data-tp="${i}">${esc(c.name)}</button>`).join('')}` : '<div class="muted">在別的地方放營火堆（工作台：原木×3＋煤炭×1），就能在營火堆之間傳送。</div>'}
      </div>`;
    const lv = body.querySelector('#cpLv');
    if (lv) lv.onclick = () => doLevelUp(game, render);
    body.querySelector('#cpChar').onclick = () => openCharacter(game, true, render);
    body.querySelector('#cpSkill').onclick = () => openSkills(game, true, render);
    body.querySelector('#cpReset').onclick = async () => {
      if (!Object.keys(gr.d.skills).length) { game.hud.toast('還沒有學任何技能'); return; }
      if (!(await confirmBox('要把學過的技能全部忘掉，退回技能點數嗎？可以重新選擇要學哪些（免費）。', '重置'))) return;
      const back = gr.resetSkills();
      game.hud.toast(`退回了 ${back} 點技能點數`, 'good');
      render();
    };
    const ck = body.querySelector('#cpCook');
    if (ck) ck.onclick = () => { p.close(); game.openCooking(); };
    const sb = body.querySelector('#cpStory');
    if (sb) sb.onclick = () => { p.close(); game.openStory(); };
    const sl = body.querySelector('#cpSleep');
    if (sl) sl.onclick = () => {
      if (game.online) { game.hud.toast('線上世界大家共用同一個時間，不能睡覺跳過夜晚喔！', 'warn'); return; }
      if (game.mobs && game.mobs.hostileNear(game.player.pos, 10)) { game.hud.toast('附近有魔物，現在不能睡覺！', 'warn'); return; }
      p.close();
      game.time = 0; game.day++;
      game.hud.toast(`在營火旁睡了一覺，第 ${game.day} 天的早晨！`, 'good');
      game.autoSave();
    };
    body.querySelectorAll('[data-tp]').forEach((b) => b.onclick = () => {
      if (game.mobs && game.mobs.hostileNear(game.player.pos, 8)) { game.hud.toast('附近有魔物，現在不能傳送！', 'warn'); return; }
      const c = others[+b.dataset.tp];
      p.close();
      game.player.pos.set(c.x + 0.5, c.y + 1.2, c.z + 1.5);
      game.player.vel.set(0, 0, 0);
      game.player.fallStart = null;
      game.hud.toast(`傳送到 ${c.name}`, 'good');
    });
  };
  p.querySelector('#cpClose').onclick = () => p.close();
  render();
}

async function doLevelUp(game, after) {
  const gr = game.growth;
  if (!gr.levelUp()) return;
  game.hud.toast(`升到 Lv ${gr.d.level}！得到 1 點素質點數、1 點技能點數`, 'big');
  game.stats && game.stats.leveled && game.stats.leveled(gr.d.level);
  // 挑戰試煉（可以不答）：答對多 1 點素質點數
  if (await confirmBox('要挑戰「升級試煉」嗎？答對 1 題可以多得 1 點素質點數（不答也沒關係）。', '挑戰', '不用了')) {
    const r = await game.ask('levelup', { title: '升級試煉', reward: '多 1 點素質點數' });
    if (r && r.correct) { gr.d.statPoints++; game.hud.toast('試煉成功！多得 1 點素質點數', 'good'); }
  }
  after && after();
  openCharacter(game, true, after);
}

// ---------- 角色：素質、負重、護符 ----------
function openCharacter(game, atCamp = false, after = null) {
  const gr = game.growth;
  const p = openPanel(`<h2>角色：${game.looks && game.looks.title() ? `<span style="color:#ffd84a">《${game.looks.title()}》</span>` : ''}${esc((game.options && game.options.name) || '冒險者')}</h2><div id="chBody" style="min-width:min(560px,86vw)"></div>
    <div class="row" style="justify-content:flex-end"><button class="btn gray" id="chLook">🎽 稱號與外觀</button><button class="btn gray" id="chSkill">技能樹</button><button class="btn green" id="chClose">關閉</button></div>`, { onClose: () => after && after() });
  const body = p.querySelector('#chBody');
  const render = () => {
    const pl = game.player, ld = gr.load_();
    const held = game.inv.heldItem;
    let weaponLine = '手上沒有武器';
    if (held && held.weapon) {
      const st = game.inv.slots[game.inv.selected];
      const wd = gr.weaponDamage(st, held);
      // 素質名稱（等級或不認得的代號也不會讓畫面壞掉）
      const nm = (k) => (k === 'level' ? '等級' : (STATS.find((s) => s.id === k) || { name: k }).name);
      const sc = Object.entries(held.weapon.scale || {}).map(([k, v]) => `${nm(k)} ${v}`).join('、');
      const rq = Object.entries(held.weapon.req || {}).map(([k, v]) => `${nm(k)} ${v}`).join('、');
      weaponLine = `${esc(game.cards ? game.cards.gearName(st) : held.name)}${st && st.enh ? ` +${st.enh}` : ''}${isBroken(st) ? '<span style="color:#f99">（用壞了，要修理）</span>' : ''}：攻擊 ${Math.round(wd.damage * 10) / 10}${sc ? `．加成 ${sc}` : ''}${rq ? `．需求 ${rq}` : ''}${wd.short ? ` <span style="color:#f99">（${wd.short}，傷害打七折）</span>` : ''}`;
    }
    const canAdd = atCamp && gr.d.statPoints > 0;
    body.innerHTML = `${xpBarHTML(gr)}
      ${gr.d.statPoints ? `<p style="color:#ffe27a">還有 ${gr.d.statPoints} 點素質點數${atCamp ? '，按「＋」分配' : '，到營火堆才能分配'}</p>` : ''}
      <div class="stat-grid">${STATS.map((s) => `<div class="stat-row"><b>${s.name}</b><span class="stat-v">${gr.stat(s.id)}</span>
        <span class="muted">${s.desc}</span>${canAdd ? `<button class="btn small green" data-add="${s.id}">＋</button>` : '<span></span>'}</div>`).join('')}</div>
      <div class="ch-info">
        <div>❤ 最大生命 ${pl.maxHp}　⚡ 最大體力 ${pl.maxStamina}</div>
        <div>🗡 ${weaponLine}</div>
        <div>🎒 負重 ${gr.weight()} / ${gr.capacity()}（<b style="color:${ld.id === 'light' ? '#8f8' : ld.id === 'mid' ? '#fd4' : '#f88'}">${ld.name}</b>）${ld.id === 'light' ? '' : ld.id === 'mid' ? '：翻滾比較慢、比較累' : '：翻滾很慢、很累，提高力量或換輕一點的防具'}</div>
      </div>
      <h3>護符（最多 ${CHARM_SLOTS} 個）</h3>
      <div class="row">${gr.d.charms.map((c, i) => c
        ? `<div class="charm-box"><img src="${iconURL(c)}"><div><b>${esc((CHARMS[c] || { name: c }).name)}</b><div class="muted">${esc((CHARMS[c] || { desc: '' }).desc)}</div></div><button class="btn small gray" data-off="${i}">卸下</button></div>`
        : '<div class="charm-box empty">空的護符欄</div>').join('')}</div>
      ${charmInBag(game).length ? `<div class="muted" style="margin-top:6px">背包裡的護符：</div><div class="row">${charmInBag(game).map((id) => `<button class="btn small" data-on="${id}">裝上 ${esc(CHARMS[id].name)}</button>`).join('')}</div>`
        : '<p class="muted">護符可以在鍛造台打造（需要魔物素材）。</p>'}`;
    body.querySelectorAll('[data-add]').forEach((b) => b.onclick = () => { gr.addStat(b.dataset.add); game.audio.click(); render(); });
    body.querySelectorAll('[data-off]').forEach((b) => b.onclick = () => {
      const i = +b.dataset.off, id = gr.d.charms[i];
      if (game.inv.add(id, 1) > 0) { game.hud.toast('背包滿了', 'warn'); return; }
      gr.d.charms[i] = null; gr.apply(); render();
    });
    body.querySelectorAll('[data-on]').forEach((b) => b.onclick = () => {
      const i = gr.d.charms.indexOf(null);
      if (i < 0) { game.hud.toast(`護符最多裝 ${CHARM_SLOTS} 個，先卸下一個`, 'warn'); return; }
      if (!game.inv.remove(b.dataset.on, 1)) return;
      gr.d.charms[i] = b.dataset.on; gr.apply(); game.audio.craft(); render();
    });
  };
  p.querySelector('#chClose').onclick = () => p.close();
  p.querySelector('#chLook').onclick = () => { p.close(); game.looks.open(); };
  p.querySelector('#chSkill').onclick = () => { p.close(); openSkills(game, atCamp, after); };
  render();
}
const charmInBag = (game) => [...new Set(game.inv.slots.filter((s) => s && CHARMS[s.id]).map((s) => s.id))];

// ---------- 技能樹 ----------
function openSkills(game, atCamp = false, after = null) {
  const gr = game.growth;
  let tree = 'sword', sel = null;
  const p = openPanel(`<h2>技能樹</h2><div class="tabs" id="skTabs"></div><div id="skBody" style="min-width:min(640px,88vw)"></div><div id="skInfo" class="sk-info"></div>
    <div class="row" style="justify-content:flex-end"><button class="btn green" id="skClose">關閉</button></div>`, { onClose: () => after && after() });
  const render = () => {
    const TI = { sword: '⚔️', hammer: '🔨', bow: '🏹', magic: '🪄', common: '🌟', wisdom: '📘' };
    p.querySelector('#skTabs').innerHTML = Object.entries(TREES).map(([k, t]) => {
      const all = t.branches.flatMap((b) => b.nodes), got = all.filter((n) => gr.has(n.id)).length;
      return `<button class="btn small sk-tab ${tree === k ? 'on' : 'gray'}" data-t="${k}">${TI[k] || '✨'} ${t.name}<small>${got}/${all.length}</small></button>`;
    }).join('')
      + `<span class="sk-pts">技能點數：<b>${gr.d.skillPoints}</b></span>`;
    p.querySelectorAll('[data-t]').forEach((b) => b.onclick = () => { tree = b.dataset.t; sel = null; render(); });
    const t = TREES[tree];
    const bodyEl = p.querySelector('#skBody');
    if (t.locked) { bodyEl.innerHTML = `<p class="muted" style="padding:30px;text-align:center">🔒 ${esc(t.locked)}</p>`; p.querySelector('#skInfo').innerHTML = ''; return; }
    const NI = { ult: '💥', enh: '⬆️', skill: '✨', passive: '◆' };
    bodyEl.innerHTML = `${t.weapons ? `<div class="sk-for">適用武器：${esc(t.weapons)}${['sword', 'hammer', 'bow'].includes(tree) ? `　｜　目前大絕招：<b>${esc(NODES[gr.ultFor(tree)].name)}</b>` : ''}</div>` : ''}
      <div class="sk-tree">${t.branches.map((br) => `<div class="sk-col"><div class="sk-br">${br.name}</div>
      ${[...br.nodes].reverse().map((n) => {
        const learned = gr.has(n.id), c = gr.canLearn(n.id);
        const st = learned ? 'learned' : c.ok ? 'ready' : 'locked';
        const eq = gr.isEquippedUlt(n.id) ? '<span class="sk-eq">裝備中</span>' : '';
        const icon = learned ? NI[n.type] || '◆' : c.ok ? NI[n.type] || '◆' : '🔒';
        const link = n.prev ? `<div class="sk-link ${learned ? 'on' : gr.has(n.prev) ? 'half' : ''}"></div>` : '';
        return `<button class="sk-node ${st} ${n.type} ${sel === n.id ? 'sel' : ''}" data-n="${n.id}"><i>${icon}</i><b>${n.name}</b><span>${n.type === 'ult' ? '大絕招' : n.type === 'enh' ? '強化' : n.type === 'skill' ? '主動' : '被動'}${n.free ? '．初始' : `．${n.cost} 點`}</span>${eq}</button>${link}`;
      }).join('')}</div>`).join('')}</div>
      <p class="muted">◆ 被動　💥 大絕招　⬆️ 大絕招強化　🔒 還不能學。每條分支由下往上學，要先學會下面那一招。學大絕招要通過「技能試煉」（3 題答對 2 題）。${atCamp ? '' : '到營火堆可以免費重置技能點數。'}</p>`;
    bodyEl.querySelectorAll('[data-n]').forEach((b) => b.onclick = () => { sel = b.dataset.n; render(); });
    renderInfo();
  };
  const renderInfo = () => {
    const box = p.querySelector('#skInfo');
    if (!sel) { box.innerHTML = '<span class="muted">點一下技能看說明。</span>'; return; }
    const n = NODES[sel], learned = gr.has(sel), c = gr.canLearn(sel);
    box.innerHTML = `<b style="font-size:19px">${n.name}</b> <span class="muted">${n.type === 'ult' ? '大絕招' : n.type === 'enh' ? '大絕招強化' : n.type === 'skill' ? '主動技能' : '被動技能'}</span>
      <div style="margin:6px 0">${esc(n.desc)}</div>
      ${n.prev ? `<div class="muted">前置技能：${gr.has(n.prev) ? '✔' : '✘'} ${esc(NODES[n.prev].name)}</div>` : ''}
      ${n.tree && TREES[n.tree] && TREES[n.tree].weapons && n.type !== 'passive' ? `<div class="muted">使用時手上要拿：${esc(TREES[n.tree].weapons)}</div>` : ''}
      <div class="row">
        ${learned ? '<span style="color:#8f8">✔ 已經學會</span>' : `<button class="btn small ${c.ok ? 'green' : 'gray'}" id="skLearn" ${c.ok ? '' : 'disabled'}>${n.type === 'ult' ? '挑戰技能試煉並學習' : '學習'}（${n.cost} 點）</button>${c.ok ? '' : `<span class="muted">${esc(c.why)}</span>`}`}
        ${learned && n.type === 'ult' ? (gr.isEquippedUlt(sel) ? '<span class="sk-eq">裝備中</span>' : '<button class="btn small" id="skEquip">裝備這招大絕招</button>') : ''}
      </div>
      ${learned && (n.type === 'ult' || n.type === 'skill') && game.skillBar ? `<div class="row" style="margin-top:6px"><span class="muted">放進技能快捷欄：</span>${game.skillBar.slotsHTML(sel)}</div>` : ''}`;
    box.querySelectorAll('[data-bar]').forEach((b) => b.onclick = () => { game.skillBar.assign(+b.dataset.bar, sel); renderInfo(); });
    const lb = box.querySelector('#skLearn');
    if (lb) lb.onclick = () => learn(n);
    const eb = box.querySelector('#skEquip');
    if (eb) eb.onclick = () => { gr.equipUlt(sel); game.hud.toast(`大絕招換成「${n.name}」`, 'good'); render(); };
  };
  const learn = async (n) => {
    if (n.type === 'ult') {
      if (!(await confirmBox(`學「${n.name}」要通過技能試煉：連續答 3 題，答對 2 題就成功。沒通過的話明天可以再來。要開始嗎？`, '開始試煉'))) return;
      let ok = 0;
      for (let i = 1; i <= 3; i++) {
        const r = await game.ask('trial', { title: `技能試煉 ${i}/3`, reward: n.name });
        if (!r) break;
        if (r.correct) ok++;
        if (ok >= 2 || ok + (3 - i) < 2) break;
      }
      if (ok < 2) { gr.d.trials[n.id] = game.day; game.hud.toast('試煉沒通過……明天再來挑戰！技能點數沒有扣', 'warn'); render(); return; }
      game.hud.toast('技能試煉通過！', 'good');
    }
    if (gr.learn(n.id)) {
      game.audio.correct();
      game.hud.toast(`學會了「${n.name}」！`, 'big');
      if (n.type === 'ult') { gr.equipUlt(n.id); game.hud.toast(`已經把大絕招換成「${n.name}」（可以在技能樹換回來）`, 'good'); }
      game.stats && game.stats.learned && game.stats.learned(n.id);
    }
    render();
  };
  p.querySelector('#skClose').onclick = () => p.close();
  render();
}

// ---------- 武器強化（鍛造台） ----------
export function enhanceHTML(game) {
  const list = [];
  game.inv.slots.forEach((s, i) => { if (s && ITEMS[s.id] && ITEMS[s.id].weapon) list.push(i); });
  if (!list.length) return '<p class="muted">背包裡沒有武器。</p>';
  return list.map((i) => {
    const s = game.inv.slots[i], it = ITEMS[s.id], lv = s.enh || 0;
    if (lv >= ENH_MAX) return `<div class="row enh-row"><div class="slot" data-icon="${s.id}"></div><div style="flex:1"><b>${esc(it.name)} +${lv}</b><div class="muted">已經強化到最高了！</div></div></div>`;
    const need = enhanceCost(s.id, lv + 1);
    const ok = Object.entries(need).every(([id, n]) => game.inv.count(id) >= n);
    const needs = Object.entries(need).map(([id, n]) => `<span style="color:${game.inv.count(id) >= n ? '#8f8' : '#f99'}">${esc(ITEMS[id].name)} ${game.inv.count(id)}/${n}</span>`).join('、');
    return `<div class="row enh-row"><div class="slot" data-icon="${s.id}"></div>
      <div style="flex:1"><b>${esc(it.name)} +${lv} → +${lv + 1}</b><span class="muted">（傷害 +8%）</span><div style="font-size:15px">${needs}</div></div>
      <button class="btn small ${ok ? 'green' : 'gray'}" data-enh="${i}" ${ok ? '' : 'disabled'}>強化</button></div>`;
  }).join('');
}
export function doEnhance(game, slot) {
  const s = game.inv.slots[slot];
  if (!s || !ITEMS[s.id].weapon || (s.enh || 0) >= ENH_MAX) return false;
  const need = enhanceCost(s.id, (s.enh || 0) + 1);
  if (!Object.entries(need).every(([id, n]) => game.inv.count(id) >= n)) return false;
  for (const [id, n] of Object.entries(need)) game.inv.remove(id, n);
  s.enh = (s.enh || 0) + 1;
  game.inv.changed();
  game.audio.craft(); game.audio.bigHit();
  game.hud.toast(`${ITEMS[s.id].name} 強化到 +${s.enh}！`, 'big');
  return true;
}

// ---------- 物品說明（用途自動從配方反查） ----------
function usesOf(id) {
  const out = [];
  const name = (x) => ITEMS[x] ? ITEMS[x].name : x;
  const forge = RECIPES.forge.filter((r) => r.needs[id]).map((r) => name(r.result.id));
  if (forge.length) out.push({ icon: '🔨', text: `鍛造 ${forge.join('、')}` });
  const craft = new Set();
  for (const r of [...RECIPES.shaped, ...RECIPES.shapeless]) {
    const used = r.key ? Object.values(r.key).includes(id) : (r.ingredients || []).some((x) => (x.id || x) === id);
    if (used) craft.add(name(r.result.id));
  }
  if (craft.size) out.push({ icon: '🧰', text: `合成 ${[...craft].slice(0, 6).join('、')}${craft.size > 6 ? ' 等' : ''}` });
  const smelt = (RECIPES.smelting || []).filter((r) => r.input === id).map((r) => name(r.output));
  if (smelt.length) out.push({ icon: '🔥', text: `熔煉成 ${smelt.join('、')}` });
  if (['iron_ingot', 'gold_ingot', 'diamond', 'moss_shell'].includes(id)) out.push({ icon: '⬆', text: '在鍛造台強化武器' });
  if (ITEMS[id] && ITEMS[id].food) out.push({ icon: '🍖', text: `直接吃（飽食度 +${ITEMS[id].food}）` });
  if (ITEMS[id] && ITEMS[id].fuel) out.push({ icon: '🔥', text: '當熔煉爐的燃料' });
  return out;
}
function sourcesOf(game, id) {
  const out = [];
  const defs = game.monsterDefs || { small: {}, large: {} };
  for (const d of Object.values(defs.small || {})) if ((d.drops || []).some((x) => x[0] === id)) out.push(d.name);
  for (const d of Object.values(defs.large || {})) {
    if ((d.carve || []).some((x) => x[0] === id)) out.push(`${d.name}（剝取）`);
    for (const pt of Object.values(d.parts || {})) if (pt.drop === id) out.push(`${d.name}（破壞${pt.name}）`);
  }
  if (RECIPES.forge.some((r) => r.result.id === id)) out.push('鍛造台');
  if (game.shopData && game.shopData.buy.some((b) => b.id === id)) out.push('雜貨攤');
  return out;
}
function itemInfoHTML(game, id, stack) {
  const it = ITEMS[id];
  if (!it) return '';
  const typeName = { material: '素材', food: '食物', tool: '工具', weapon: '武器', armor: '防具', charm: '護符', block: '方塊', gadget: '道具' }[it.type] || '';
  const r = rarityOf(id);
  const lines = [];
  if (it.tool) lines.push(`挖掘力 ${it.tool.tier}、攻擊 ${it.tool.damage}`);
  if (it.weapon) {
    const wd = game.growth.weaponDamage(stack, it);
    lines.push(`攻擊 ${Math.round(wd.damage * 10) / 10}${stack && stack.enh ? `（已強化 +${stack.enh}）` : ''}`);
  }
  if (it.durability && !it.tool && stack && (it.weapon || it.armor || it.shield)) lines.push(isBroken(stack) ? `🔧 用壞了，${it.weapon ? '攻擊力' : it.shield ? '格擋效果' : '防禦'}只剩一半：到鍛造台或找鐵匠修理` : `耐久 ${gearLeft(stack)} / ${it.durability}`);
  if (it.armor) lines.push(`防禦 ${Math.round(it.armor * 100 * fineMul(stack) * gearMult(stack) * 10) / 10}%、重量 ${it.weight || 0}`);
  if (stack && stack.fine) lines.push(stack.fine === 2 ? '大師打造的傳說品：能力 +20%' : '精工打造的精良品：能力 +10%');
  const iel = itemElement(it);
  if (iel && it.weapon) lines.push(`屬性 ${elTag(iel)}：打${strongVs(iel).map(elTag).join('、')}屬性的魔物傷害 ×1.5，打${elTag(iel)}屬性只有一半`);
  else if (iel && it.type === 'armor') lines.push(`屬性 ${elTag(iel)}：被${elTag(iel)}屬性的招式打到少受 7.5% 傷害（整套四件 30%）`);
  if (CHARMS[id]) lines.push(CHARMS[id].desc + '（在角色畫面裝上）');
  if (it.desc && !CHARMS[id]) lines.push(it.desc);   // 護符的說明上面已經寫了
  const reqT = game.growth.reqText(it), miss = game.growth.reqShort(it);
  const reqLine = reqT ? `<div style="color:${miss.length ? '#ff8a7a' : '#8fe08a'}">需求：${esc(reqT)}${miss.length ? `（還差：${esc(miss.join('、'))}${it.weapon ? '，傷害打七折' : '，還不能裝備'}）` : ' ✔'}</div>` : '';
  const uses = usesOf(id), src = sourcesOf(game, id);
  const sell = game.shopData && game.shopData.sell[id];
  return `${stack && stack.fine ? `<b style="color:${stack.fine === 2 ? '#ff9ad8' : '#ffd84a'}">${stack.fine === 2 ? '★★' : '★'}${fineName(stack)} </b>` : ''}<b>${esc(it.name)}</b> <span class="muted">[${typeName}]</span> ${sell ? `<span style="color:${r.color}">${r.name}</span>` : ''}
    ${lines.length ? `<div>${lines.map(esc).join('．')}</div>` : ''}${reqLine}
    ${stack && game.cards ? game.cards.info(stack) : ''}
    ${uses.length ? `<div>用途：${uses.map((u) => `${u.icon} ${esc(u.text)}`).join('　')}</div>` : ''}
    ${src.length ? `<div class="muted">取得：${src.map(esc).join('、')}</div>` : ''}
    ${sell ? `<div class="muted">💰 雜貨攤收購：${sell >= 1 ? `${sell} 金幣` : `${Math.round(1 / sell)} 個換 1 金幣`}</div>` : ''}`;
}

export { xpNeed };
