// 魔物夜襲：每 5 天有一個晚上，魔物會從四條路衝向青苔村的廣場。人在村子裡就能一起防守，不在的話村民會自己守住（沒有損失）
// 防守的辦法：尖刺板、活動門、木柵欄拖住牠們；火把、燈籠、電燈的光會讓魔物走得比較慢
import { B, BLOCKS } from '../engine/blocks.js';
import { groundPool } from './tower.js';
import { groundY } from './mobs.js';

const EVERY = 5, WAVES = 3, START = 0.72, LATE = 0.82, END = 0.95;
const LANES = [['北', 0, -1], ['南', 0, 1], ['東', 1, 0], ['西', -1, 0]];
const HOLD = new Set([B.FENCE, B.GATE]);

export function setupRaid(game) {
  const R = game.raid = { run: null, d: { wins: 0, last: 0 } };
  const town = () => (game.towns || []).find((t) => t.id === 'spawn');
  const isRaidDay = (day = game.day) => day > 0 && day % EVERY === 0;
  R.nextDay = () => { let n = game.day; while (!isRaidDay(n) || (n === game.day && (R.d.last === n || game.time > LATE))) n++; return n; };
  R.status = () => { const n = R.nextDay() - game.day; return R.run ? '魔物夜襲進行中！' : `下一次魔物夜襲：${n === 0 ? '今天晚上' : n === 1 ? '明天晚上' : `${n} 天後的晚上`}（已守住 ${R.d.wins} 次）`; };
  const dist = (t) => Math.hypot(game.player.pos.x - t.x, game.player.pos.z - t.z);

  let el = null;
  function hud(html) {
    if (!el) { el = document.createElement('div'); el.id = 'raidHud'; document.getElementById('hud').appendChild(el); }
    el.style.display = html ? 'block' : 'none';
    if (html && el.dataset.h !== html) { el.innerHTML = html; el.dataset.h = html; }
  }

  // ---------- 開始與結束 ----------
  async function start() {
    const t = town(); if (!t || R.run) return;
    const run = R.run = { t, wave: 0, mobs: [], hp: 100, max: 100, wait: 4, away: 0, asking: true, weak: 1, first: LANES[Math.floor(Math.random() * 4)] };
    R.d.last = game.day;
    game.hud.toast('🚨 魔物夜襲！守住廣場，不要讓魔物碰到廣場中央！', 'big');
    game.audio.roar && game.audio.roar();
    const a = await game.ask('villager', { title: '🛡 守夜作戰會議', reward: '魔物的生命減少 25%' });
    if (R.run !== run) return;
    run.asking = false;
    if (a && a.correct) { run.weak = 0.75; game.hud.toast('🛡 作戰成功！村民設下埋伏，魔物的生命減少了', 'good'); }
  }
  R.start = start;
  function finish(win, msg) {
    const run = R.run; if (!run) return;
    for (const m of run.mobs) if (m.alive) { game.particles.colorBurst(m.pos.x, m.pos.y + 0.6, m.pos.z, 0x8a7ab0, 10); m.remove(); }
    R.run = null; hud('');
    if (!win) { game.hud.toast(msg, 'warn'); return; }
    R.d.wins++;
    const perfect = run.hp >= run.max, gold = 30 + Math.min(10, R.d.wins) * 8 + (perfect ? 30 : 0);
    game.inv.add('gold_coin', gold); game.inv.add('wisdom_gem', perfect ? 2 : 1);
    game.growth && game.growth.addXp(60 + R.d.wins * 10, '守住村子');
    game.audio.correct();
    game.hud.toast(`🎉 守住青苔村了！${perfect ? '廣場毫髮無傷！' : `廣場還剩 ${Math.round(run.hp)}%。`}村民送你 ${gold} 枚金幣和智慧晶石 ×${perfect ? 2 : 1}`, 'big');
    game.stats.unlock('raid1'); if (R.d.wins >= 5) game.stats.unlock('raid5'); if (perfect) game.stats.unlock('raidp');
    game.emit && game.emit('raid', { win: true, perfect });
    game.autoSave();
  }

  // ---------- 魔物 ----------
  function spawnWave() {
    const run = R.run, t = run.t, lv = (game.growth && game.growth.level) || (game.growth && game.growth.d && game.growth.d.lv) || 1;
    run.wave++;
    const f = Math.min(24, lv * 0.7 + R.d.wins + run.wave), pool = groundPool(game).filter(([, d]) => d.size !== 'medium');
    const lanes = run.wave === 1 ? [run.first] : [...LANES].sort(() => Math.random() - 0.5).slice(0, run.wave);
    const n = Math.min(12, 3 + run.wave + Math.floor(R.d.wins / 2));
    for (let i = 0; i < n; i++) {
      const [, dx, dz] = lanes[i % lanes.length], far = t.r + 10 + (i >> 1) * 1.6, side = (i % 3 - 1) * 0.9;
      const [key, d] = pool[Math.max(0, Math.min(pool.length - 1, Math.round((f / 34 + Math.random() * 0.12) * pool.length)))];
      const def = { ...d, hostile: true, temper: 'hostile', time: 'any', aggroRange: 7, hp: Math.round(d.hp * run.weak * (1 + f * 0.03)), speed: Math.max(2.2, Math.min(3.4, d.speed)) };
      const m = new game.CreatureClass(game, def, key), x = t.x + 0.5 + dx * far + dz * side, z = t.z + 0.5 + dz * far + dx * side;
      const y = game.world.surfaceY(Math.floor(x), Math.floor(z));
      m.pos.set(x, y > 0 ? y + 0.05 : t.y + 2, z);
      march(m, dx, dz);
      game.mobs.add(m); run.mobs.push(m); game.stats.seen(key);
    }
    game.hud.toast(`⚔ 第 ${run.wave}／${WAVES} 波：${lanes.map((l) => l[0]).join('、')}邊的路！`, 'big');
  }

  // 附近有沒有火光
  function lit(p) {
    const w = game.world, bx = Math.floor(p.x), by = Math.floor(p.y), bz = Math.floor(p.z);
    for (let y = 0; y <= 3; y++) for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) { const id = w.getBlock(bx + x, by + y, bz + z); if (id > 0 && BLOCKS[id].light >= 13) return true; }
    return false;
  }
  // 平常沿著路走向廣場；玩家靠近就改成打玩家（原本的 AI）
  function march(m, lx, lz) {
    const own = m.update.bind(m), run = R.run, t = run.t;
    let hitT = 1, stuck = 0, fails = 0, litT = Math.random() * 0.5, slow = false, side = 0, sideT = 0;
    m.raid = true;
    m.update = (dt) => {
      const p = game.player, dp = Math.hypot(p.pos.x - m.pos.x, p.pos.z - m.pos.z);
      if (R.run !== run || (dp < 6 && p.hp > 0 && Math.abs(p.pos.y - m.pos.y) < 3) || m.windup > 0) return own(dt);
      m.baseUpdate(dt); m.t += dt;
      const cx = t.x + 0.5 - m.pos.x, cz = t.z + 0.5 - m.pos.z, dc = Math.hypot(cx, cz);
      if ((litT -= dt) <= 0) { litT = 0.6; slow = lit(m.pos); }
      if (dc < 3.2) {
        m.yaw = Math.atan2(cx, cz); m.move(dt, 0, 0);
        if ((hitT -= dt) <= 0) {
          hitT = 1.7; run.hp = Math.max(0, run.hp - Math.max(3, m.def.damage * 1.5));
          game.particles.colorBurst(t.x + 0.5, t.y + 1.6, t.z + 0.5, 0xff8040, 8, 3, 0.8);
          game.audio.hit && game.audio.hit();
        }
      } else {
        // 先走回路中央，再沿著路往廣場
        const off = lx ? cz : cx, sp = m.def.speed * (slow ? 0.55 : 1);
        let wx = lx ? -lx : Math.max(-1, Math.min(1, off)), wz = lz ? -lz : Math.max(-1, Math.min(1, off));
        if (Math.abs(lx ? cx : cz) < 3) { wx = cx / dc; wz = cz / dc; }
        if (sideT > 0) { sideT -= dt; wx += lz * side; wz += lx * side; }
        const L = Math.hypot(wx, wz) || 1; wx = wx / L * sp; wz = wz / L * sp;
        m.yaw = Math.atan2(wx, wz);
        m.move(dt, wx, wz);
        if (m.blocked) {
          stuck += dt;
          const ax = Math.floor(m.pos.x + wx / sp * 0.9), az = Math.floor(m.pos.z + wz / sp * 0.9);
          const wallAhead = [0, 1].some((k) => HOLD.has(game.world.getBlock(ax, Math.floor(m.pos.y + 0.2) + k, az)));
          if (!wallAhead && m.onGround && stuck > 0.3) m.vel.y = 6;
          if (stuck > (wallAhead ? 6 : 1.6)) {
            stuck = 0;
            if (wallAhead || ++fails >= 2) { fails = 0; m.pos.x += wx / sp * 1.6; m.pos.z += wz / sp * 1.6; m.pos.y = Math.max(m.pos.y, groundY(game.world, m.pos.x, m.pos.z, m.pos.y + 5)); }   // 翻過柵欄或小山坡
            else { side = Math.random() < 0.5 ? 1 : -1; sideT = 1.2; }
          }
        } else stuck = Math.max(0, stuck - dt * 0.5);
      }
      m.animate(dt, Math.hypot(m.vel.x, m.vel.z));
    };
  }

  let told = '';
  game.addUpdater((dt) => {
    const t = town(); if (!t || !game.player || !game.world) return;
    const run = R.run, time = game.time;
    if (!run) {
      if (!isRaidDay() || R.d.last === game.day) return;
      const k = game.day + (time < 0.3 ? 'a' : time >= 0.6 && time < START ? 'b' : '');
      if (told !== k && k !== String(game.day)) {
        told = k;
        game.hud.toast(time < 0.3 ? '🛡 村長：今天晚上魔物可能會攻擊青苔村！有空的話來幫忙防守，可以先放尖刺板、柵欄和火把' : '🌙 天快黑了，今晚有魔物夜襲！想幫忙防守就到青苔村', 'big');
      }
      if (time >= START && time < LATE && dist(t) < t.r + 20 && game.world.isReady(t.x, t.z) && !(game.tower && game.tower.run) && !game.dead) start();
      else if (time >= LATE) { R.d.last = game.day; if (time < END) game.hud.toast('🛡 村民們自己守住了青苔村。下次有空再來幫忙吧！'); }
      return;
    }
    if (game.dead) return finish(false, '你倒下了，村民們接手守住了村子。下次再一起加油！');
    if (dist(t) > t.r + 40) { run.away += dt; if (run.away > 8) return finish(false, '你離開了青苔村，村民們自己守住了村子'); } else run.away = 0;
    const left = run.mobs.filter((m) => m.alive).length;
    if (run.hp <= 0) return finish(false, '💥 廣場被魔物弄亂了……村民們把魔物趕走，明天會整理好。下次多放一點尖刺板和火把吧！');
    if (!run.asking && left === 0) {
      if (run.wave >= WAVES) return finish(true);
      if ((run.wait -= dt) <= 0) { run.wait = 6; spawnWave(); }
    }
    // 天亮了：剩下的魔物逃走，算守住
    if ((time > END || time < 0.5) && run.wave) return finish(true);
    hud(`<b>🛡 守護青苔村</b>　第 ${Math.max(1, run.wave)}／${WAVES} 波<br>${left ? `魔物還有 ${left} 隻` : run.asking ? '作戰會議中' : '下一波快來了……'}<div class="hpb"><i style="width:${run.hp}%"></i></div>`);
  });

  game.saveHandlers.push((d) => { d.raid = R.d; });
  game.loadHandlers.push((d) => { R.run = null; hud(''); R.d = { wins: 0, last: 0, ...(d.raid || {}) }; told = ''; });
  game.newGameHandlers.push(() => { R.run = null; hud(''); R.d = { wins: 0, last: 0 }; told = ''; });
  // 小地圖用
  R.marks = () => (R.run ? R.run.mobs.filter((m) => m.alive).map((m) => m.pos) : []);
  return R;
}
