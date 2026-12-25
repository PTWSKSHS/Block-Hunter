// 種田：鋤頭開墾 → 播種 → 保持濕潤 → 成熟收成
// 每塊田記在 F.plots（鍵是耕地座標）。長大只看遊戲時間，離開、睡覺、關掉再開都會接著算。
import { B, BLOCKS, OPAQUE } from '../engine/blocks.js';
import { CROPS, stageOf, MID_AT } from '../engine/crops.js';
import { ITEMS } from './items.js';

const WET_TIME = 300;      // 澆一次水維持多久（半天）
const WATER_R = 4;         // 幾格內有水就會自己保持濕潤
const MAX_CHANGE = 8;      // 每秒最多換幾個方塊（避免同時重畫太多）
const TILLABLE = new Set([B.GRASS, B.DIRT, B.SNOW, B.ASH]);
const isSoil = (id) => id === B.SOIL || id === B.SOIL_WET;
const cropOf = (id) => (id > 0 && BLOCKS[id] && BLOCKS[id].crop) || null;
const defOf = (key) => CROPS.find((c) => c.key === key);
const blockOf = (key, stage) => B.CROP0 + CROPS.findIndex((c) => c.key === key) * 3 + stage;
const SEEDS = Object.fromEntries(CROPS.map((c) => [c.seed, c]));
const SEED_FROM = Object.fromEntries(CROPS.map((c) => [c.give, c.seed]));

export function setupFarming(game) {
  const F = game.farming = { plots: {}, last: null, told: {} };
  const now = () => ((game.day || 1) + (game.time || 0)) * 600;
  const kOf = (x, y, z) => `${x},${y},${z}`;
  const W = () => game.world;
  const plot = (x, y, z) => (F.plots[kOf(x, y, z)] ||= { w: 0, t: 0, c: null });
  const splash = (x, y, z, color = 0x6ab8ff, n = 6) => game.particles && game.particles.colorBurst(x + 0.5, y + 1.1, z + 0.5, color, n, 1.6, 0.5);
  const give = (id, n) => {
    if (!ITEMS[id] || n <= 0) return;
    const left = game.inv.add(id, n);
    if (left < n) game.hud.pickup(id, n - left);
    if (left > 0) game.hud.toast('背包滿了！');
  };
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

  // 頭上曬不曬得到太陽（玻璃和樹葉透光，所以可以蓋溫室）
  function sunny(x, y, z) {
    for (let yy = y + 1; yy < 64; yy++) if (OPAQUE[W().getBlock(x, yy, z)]) return false;
    return true;
  }
  function nearWater(x, y, z) {
    for (let dx = -WATER_R; dx <= WATER_R; dx++) for (let dz = -WATER_R; dz <= WATER_R; dz++) for (const dy of [0, -1]) if (W().getBlock(x + dx, y + dy, z + dz) === B.WATER) return true;
    return false;
  }
  const rateOf = (c, p) => (p.ok === false ? 0 : p.home ? 1.5 : 1);

  function look(p, x, y, z) {        // 重新看環境（世界有載入時才看得到）
    const c = p.c && defOf(p.c);
    p.nw = nearWater(x, y, z);
    if (!c) return;
    const sun = sunny(x, y + 1, z);
    p.ok = c.light === 'sun' ? sun : !sun;
    p.home = W().gen.biomeAt(x, z) === c.home;
  }

  // 照地上作物的樣子接手（長度從那個階段的起點算）
  function take(p, cr) {
    const c = defOf(cr.key);
    p.c = c.key; p.shown = cr.stage;
    p.t = Math.max(p.t || 0, [0, c.grow * MID_AT, c.grow][cr.stage]);
  }
  // 照顧到還沒記錄的作物（別人種的）：開始幫它記錄，之後會一起長大
  function tend(x, y, z, cr) {
    const p = plot(x, y, z);
    if (!p.c) { p.t = 0; take(p, cr); look(p, x, y, z); }
    return p;
  }

  // 每秒更新一次
  function tick() {
    const t = now();
    let dt = F.last === null ? 0 : t - F.last;
    if (dt < 0) dt = 0;              // 換到時間比較早的世界
    const prev = t - dt;
    F.last = t;
    const raining = game.weather && game.weather.kind !== 'clear';
    let budget = MAX_CHANGE;
    for (const k of Object.keys(F.plots)) {
      const p = F.plots[k], [x, y, z] = k.split(',').map(Number);
      const soil = W().getBlock(x, y, z), ready = soil >= 0;
      if (ready) {
        if (!isSoil(soil)) { delete F.plots[k]; continue; }
        const up = cropOf(W().getBlock(x, y + 1, z));
        if (p.c && (!up || up.key !== p.c)) { p.c = null; p.t = 0; p.asked = 0; }   // 被挖掉或被別人收走
        // 線上世界：別人種的、別人那邊長得比較快、或別人收成後重新種
        if (!p.c && up) take(p, up);
        else if (p.c && up.stage > stageOf(defOf(p.c), p.t)) take(p, up);
        else if (p.c && up.stage === 0 && p.shown > 0) { p.t = 0; p.asked = 0; p.shown = 0; }
        if (soil === B.SOIL_WET && !p.wb) { p.w = Math.max(p.w, t + WET_TIME); p.wb = true; }
        if (p.nw === undefined || (p.lk = (p.lk || 0) + 1) > 8) { p.lk = 0; look(p, x, y, z); }
        if (raining && p.c !== 'shroom' && W().gen.biomeAt(x, z) !== 2 && sunny(x, y, z)) p.w = t + WET_TIME;
      }
      // 只有濕潤的時間才會長
      const wet = p.nw ? dt : Math.max(0, Math.min(dt, p.w - prev));
      if (p.c) { const c = defOf(p.c); p.t = Math.min(c.grow, p.t + wet * rateOf(c, p)); }
      if (!ready || budget <= 0) continue;
      const wb = !!p.nw || p.w > t;
      if (wb !== (soil === B.SOIL_WET)) { W().setBlock(x, y, z, wb ? B.SOIL_WET : B.SOIL); budget--; }
      p.wb = wb;
      if (p.c) {
        const s = stageOf(defOf(p.c), p.t), id = blockOf(p.c, s);
        if (W().getBlock(x, y + 1, z) !== id) {
          W().setBlock(x, y + 1, z, id); budget--;
          if (s === 2 && Math.hypot(x - game.player.pos.x, z - game.player.pos.z) < 24) splash(x, y + 0.5, z, 0xffe060, 10);
        }
        p.shown = s;
      }
    }
  }

  function water(x, y, z) {
    const p = plot(x, y, z);
    p.w = now() + WET_TIME; p.wb = true;
    if (W().getBlock(x, y, z) === B.SOIL) W().setBlock(x, y, z, B.SOIL_WET);
    splash(x, y, z);
  }

  F.wet = water;   // 元素互動：清水瓶、水屬性攻擊可以澆田

  function till(hit, tool) {
    let { x, y, z } = hit;
    if (BLOCKS[hit.id].plant) y--;
    const at = W().getBlock(x, y, z);
    if (isSoil(at)) { game.hud.toast('這裡已經是耕地了，拿種子來種吧'); return; }
    if (!TILLABLE.has(at)) { game.hud.toast('鋤頭要用在草地、泥土、雪地或灰土上'); return; }
    const r = tool.tier >= 3 ? 1 : 0;      // 鐵鋤一次開墾 3×3
    let n = 0;
    for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) {
      const a = x + dx, c = z + dz, up = W().getBlock(a, y + 1, c);
      if (!TILLABLE.has(W().getBlock(a, y, c)) || up < 0 || (up !== B.AIR && !BLOCKS[up].plant)) continue;
      if (up > 0) { W().setBlock(a, y + 1, c, B.AIR); game.interact.dropPlant(BLOCKS[up]); }
      W().setBlock(a, y, c, B.SOIL);
      plot(a, y, c); n++;
    }
    if (!n) { game.hud.toast('上面有東西擋住，沒辦法開墾'); return; }
    game.hud.swing(); game.audio && game.audio.dig && game.audio.dig(BLOCKS[B.DIRT]);
    if (game.inv.wearHeld(1)) game.hud.toast('鋤頭壞掉了！');
    hint('till', '開墾好了！拿種子對著耕地按「使用」就能播種。打野外的花草常常會找到種子');
  }

  function plant(x, y, z, c) {
    if (W().getBlock(x, y + 1, z) !== B.AIR) return false;
    if (!W().setBlock(x, y + 1, z, blockOf(c.key, 0))) return false;
    const p = plot(x, y, z);
    p.c = c.key; p.t = 0; p.asked = 0; p.shown = 0;
    look(p, x, y, z);
    return true;
  }

  function hint(id, msg) { if (F.told[id]) return; F.told[id] = 1; game.hud.toast(msg, 'good'); }

  function harvest(x, y, z, c, replant) {
    give(c.give, rnd(c.min, c.max));
    const seeds = rnd(1, 2);
    const p = F.plots[kOf(x, y - 1, z)];
    if (p) { p.c = null; p.t = 0; p.asked = 0; }
    W().setBlock(x, y, z, B.AIR);
    if (replant && isSoil(W().getBlock(x, y - 1, z)) && plant(x, y - 1, z, c)) give(c.seed, seeds - 1);
    else give(c.seed, seeds);
    splash(x, y - 0.5, z, 0xffe060, 14);
    game.audio && game.audio.pickup && game.audio.pickup();
    game.stats && game.stats.harvested && game.stats.harvested(c.key);
    game.emit && game.emit('harvest', { id: c.give, crop: c.key });
    hint('f_' + c.key, `🌱 ${c.fact}`);
  }

  // 作物現在的狀況，少什麼直接說出來
  function status(x, y, z, cr) {
    const c = defOf(cr.key), p = tend(x, y - 1, z, cr);
    look(p, x, y - 1, z);
    const pc = Math.floor(p.t / c.grow * 100), wet = p.nw || p.w > now();
    const s = `${c.name} 長了 ${pc}%`;
    if (p.ok === false) return `${s}。${c.light === 'sun' ? '這裡曬不到太陽，沒辦法行光合作用，所以停止生長' : '菇類喜歡陰暗，上面要有東西遮住才會長'}`;
    if (!wet) return `${s}。土太乾了，要澆水才會繼續長`;
    return `${s}，長得很好${p.home ? '（這裡的氣候很適合它）' : ''}，大約還要 ${Math.max(1, Math.ceil((c.grow - p.t) / rateOf(c, p) / 60))} 分鐘`;
  }

  async function care(x, y, z, cr) {
    const c = defOf(cr.key), p = tend(x, y - 1, z, cr);
    const msg = status(x, y, z, cr);
    if (p.asked || p.ok === false || !game.quiz.canAsk(performance.now())) { game.hud.toast(msg); return; }
    const sci = game.quiz.enabledPool().some((q) => q.subject === 'science');
    const r = await game.ask('farm', { ...(sci ? { subject: 'science' } : {}), title: `🌱 照顧${c.name}`, reward: `這一片${c.name}長得更快` });
    if (!r) return;
    p.asked = 1;
    if (!r.correct) { game.hud.toast(msg); return; }
    // 答對：附近 2 格內自己的作物都長大三成
    let n = 0;
    for (const [k2, q] of Object.entries(F.plots)) {
      const [a, b, d] = k2.split(',').map(Number);
      if (!q.c || b !== y - 1 || Math.abs(a - x) > 2 || Math.abs(d - z) > 2) continue;
      q.t = Math.min(defOf(q.c).grow, q.t + defOf(q.c).grow * 0.3); n++;
      splash(a, b, d, 0x8aff8a, 8);
    }
    game.hud.toast(`照顧得真好！附近 ${n} 株作物長大了一截`, 'good');
  }

  // 使用（右鍵／放置鍵／點畫面）。回傳 true 表示處理完了
  F.use = (hit) => {
    const s = game.inv.held, it = s && ITEMS[s.id];
    const cr = hit && cropOf(hit.id);
    if (cr && cr.stage === 2) { harvest(hit.x, hit.y, hit.z, defOf(cr.key), true); return true; }
    if (it && it.can) {
      const y = hit && (cr ? hit.y - 1 : hit.y);
      if (!hit || !isSoil(W().getBlock(hit.x, y, hit.z)) || s.dur <= 0) {
        const pp = game.player.pos, px = Math.floor(pp.x), py = Math.floor(pp.y), pz = Math.floor(pp.z);
        let found = false;
        for (let dx = -4; dx <= 4 && !found; dx++) for (let dz = -4; dz <= 4 && !found; dz++) for (let dy = -3; dy <= 1; dy++) if (W().getBlock(px + dx, py + dy, pz + dz) === B.WATER) { found = true; break; }
        if (found && s.dur < it.durability) { s.dur = it.durability; game.inv.changed(); game.hud.toast('澆水壺裝滿水了', 'good'); game.audio && game.audio.place && game.audio.place(); }
        else if (found) game.hud.toast('澆水壺是滿的，對著耕地或作物按「使用」來澆水');
        else game.hud.toast(s.dur <= 0 ? '澆水壺沒水了，到水邊按「使用」裝水' : '對著耕地或作物按「使用」來澆水');
        return true;
      }
      for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) if (isSoil(W().getBlock(hit.x + dx, y, hit.z + dz))) water(hit.x + dx, y, hit.z + dz);
      s.dur--; game.inv.changed(); game.hud.swing();
      game.audio && game.audio.place && game.audio.place();
      return true;
    }
    if (it && it.tool && it.tool.kind === 'hoe' && hit && !cr) { till(hit, it.tool); return true; }
    if (it && it.compost && cr) {
      const p = tend(hit.x, hit.y - 1, hit.z, cr), c = defOf(cr.key);
      if (p.t >= c.grow) return true;
      p.t = Math.min(c.grow, p.t + c.grow * 0.35);
      game.inv.consumeHeld(1); splash(hit.x, hit.y - 1, hit.z, 0x8aff8a, 10);
      hint('compost', '🌱 堆肥是微生物把果皮、落葉分解後的養分，能讓土壤變肥沃');
      return true;
    }
    if (it && SEEDS[s.id]) {
      const c = SEEDS[s.id];
      if (!hit) return true;
      if (cr) { game.hud.toast(status(hit.x, hit.y, hit.z, cr)); return true; }
      if (!isSoil(hit.id)) { game.hud.toast(`${it.name}要種在耕地上，先用鋤頭開墾`); return true; }
      if (!plant(hit.x, hit.y, hit.z, c)) { game.hud.toast('上面有東西擋住，種不下去'); return true; }
      game.inv.consumeHeld(1); game.hud.swing(); game.audio && game.audio.place && game.audio.place();
      const p = F.plots[kOf(hit.x, hit.y, hit.z)];
      if (p.ok === false) game.hud.toast(c.light === 'sun' ? `${c.name}要曬太陽才會長，這裡太暗了` : '菇類喜歡陰暗，上面要有屋頂或在洞窟裡才會長', 'warn');
      else hint('plant', `種下${c.name}了！附近 ${WATER_R} 格內有水、下雨，或用澆水壺澆水，土變深色就會長大`);
      return true;
    }
    if (cr) { care(hit.x, hit.y, hit.z, cr); return true; }
    return false;
  };

  // 打掉作物：成熟的有收成，還沒熟的只退回種子
  F.broken = (x, y, z, cr) => {
    const c = defOf(cr.key);
    if (cr.stage === 2) harvest(x, y, z, c, false);
    else {
      give(c.seed, 1);
      const p = F.plots[kOf(x, y - 1, z)];
      if (p) { p.c = null; p.t = 0; p.asked = 0; }
    }
  };
  // 野外花草順便掉種子
  F.wildDrop = (plantDef) => {
    const seeds = [...new Set((plantDef.drops || []).map((d) => SEED_FROM[d.id]).filter(Boolean))];
    if (plantDef.id === 'tallgrass') { if (Math.random() < 0.12) give('wheat_seed', 1); return; }
    for (const id of seeds) if (Math.random() < 0.45) give(id, 1);
  };

  let acc = 0;
  game.addUpdater((dt) => {
    if (!game.world || !game.running) return;
    if ((acc += dt) < 1) return;
    acc = 0; tick();
  });
  F.tick = tick;

  // 只存需要的欄位：[座標, 濕到什麼時候, 作物, 長了多少, 是否答過題, 附近有水, 環境可以, 氣候適合]
  game.saveHandlers.push((d) => {
    d.fields = { last: F.last, told: F.told, plots: Object.entries(F.plots).map(([k, p]) => [k, Math.round(p.w), p.c, Math.round(p.t), p.asked ? 1 : 0, p.nw ? 1 : 0, p.ok === false ? 0 : 1, p.home ? 1 : 0]) };
  });
  game.loadHandlers.push((d) => {
    const f = d.fields || {};
    F.plots = {}; F.last = f.last ?? null; F.told = f.told || {}; acc = 0;
    for (const r of f.plots || []) {
      if (r[2] && !defOf(r[2])) continue;
      const p = F.plots[r[0]] = { w: r[1] || 0, c: r[2] || null, t: r[3] || 0, asked: r[4], nw: !!r[5], ok: !!r[6], home: !!r[7], lk: 9 };
      p.wb = p.nw || p.w > (F.last || 0);
    }
  });
  game.newGameHandlers.push(() => { F.plots = {}; F.last = null; F.told = {}; });
  return F;
}
