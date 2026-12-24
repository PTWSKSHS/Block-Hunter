// 傳送：傳送點（主要地點之間互傳，不用學技能）＋魔法傳送（共同技能，地圖上任何探索過的地方）
import * as THREE from 'three';
import { openPanel, esc } from '../ui/panel.js';

const NEAR = 2.6;          // 站在傳送點多近可以使用
const MAGIC_CD = 90;       // 魔法傳送冷卻（秒）

export function setupTeleport(game) {
  const T = game.teleport = { points: [], active: new Set(), cdEnd: 0, fix: null };
  const models = new Map();
  let builtFor = '', nearId = null;

  // 傳送點位置：出生點、雜貨攤、每個頭目巢穴外圍（朝出生點方向 45 格，避開頭目的地盤）
  function buildPoints() {
    const gen = game.world.gen, pts = [];
    const add = (id, name, x, z) => { x = Math.floor(x) + 0.5; z = Math.floor(z) + 0.5; pts.push({ id, name, x, z, y: gen.heightAt(Math.floor(x), Math.floor(z)) }); };
    // 有村莊與城市時：傳送點就是各個村鎮的廣場（城市對城市）
    if (game.towns && game.towns.length) {
      for (const t of game.towns) add(t.id, t.name, t.x, t.z);
      // 世界奇景旁邊、大洞窟門口也有傳送點
      for (const w of (game.layout && game.layout.wonders) || []) add(w.id, w.name, w.x, w.z + 13);
      for (const c of (game.layout && game.layout.caves) || []) { const [dx, dz] = [[1, 0], [0, 1], [-1, 0], [0, -1]][c.dir]; add(c.id, c.name, c.x - dx * 6 - dz * 5, c.z - dz * 6 + dx * 5); }
      for (const m of models.values()) game.scene.remove(m);
      models.clear();
      T.points = pts;
      for (const p of pts) models.set(p.id, makeModel(p));
      return;
    }
    add('spawn', '出生之地', game.spawn.x + 4, game.spawn.z + 4);
    // 雜貨攤離出生點很近就不另外放
    if (game.shopPos && !game.shopPos.none && Math.hypot(game.shopPos.x - game.spawn.x, game.shopPos.z - game.spawn.z) > 40) add('shop', '雜貨攤前', game.shopPos.x + 3, game.shopPos.z - 3);
    for (const n of game.nests || []) {
      const dx = game.spawn.x - n.x, dz = game.spawn.z - n.z, d = Math.hypot(dx, dz) || 1;
      const off = Math.min(45, d * 0.6);
      add('nest_' + n.key, (n.def.name || '頭目') + '前哨', n.x + dx / d * off, n.z + dz / d * off);
    }
    for (const m of models.values()) game.scene.remove(m);
    models.clear();
    T.points = pts;
    for (const p of pts) models.set(p.id, makeModel(p));
  }

  // 傳送點模型：石座＋石柱＋會轉的發光晶石（啟動後變亮藍色）
  function makeModel(p) {
    const g = new THREE.Group();
    const stone = new THREE.MeshLambertMaterial({ color: 0x6d7480, flatShading: true });
    const dark = new THREE.MeshLambertMaterial({ color: 0x4a505a, flatShading: true });
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.4, 2.2), dark); base.position.y = 0.2;
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.3, 1.6), stone); step.position.y = 0.55;
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.6, 0.6), stone); pillar.position.y = 1.5;
    const gemMat = new THREE.MeshBasicMaterial({ color: 0x8a96a8 });
    const gem = new THREE.Group();
    const top = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.6, 4), gemMat); top.position.y = 0.3;
    const bot = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.6, 4), gemMat); bot.rotation.x = Math.PI; bot.position.y = -0.3;
    gem.add(top, bot); gem.position.y = 3.0;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.06, 6, 24), gemMat); ring.rotation.x = Math.PI / 2; ring.position.y = 0.75;
    g.add(base, step, pillar, gem, ring);
    g.position.set(p.x, p.y, p.z);
    g.userData = { gem, gemMat, ring };
    game.scene.add(g);
    return g;
  }

  function refreshLook() {
    for (const p of T.points) {
      const m = models.get(p.id); if (!m) continue;
      m.userData.gemMat.color.set(T.active.has(p.id) ? 0x5ce1ff : 0x8a96a8);
    }
  }

  // 真正把玩家搬過去：先放在高處，等那裡的地形載入完再落到地面
  function teleportTo(x, z, label) {
    const g = game, p = g.player;
    g.effects && g.effects.screenFlash('rgba(120,220,255,0.8)', 500);
    g.particles.colorBurst(p.pos.x, p.pos.y + 1, p.pos.z, 0x5ce1ff, 30, 6, 1.2);
    g.audio.ult && g.audio.ult();
    p.pos.set(x, Math.max(p.pos.y, g.world.gen.heightAt(Math.floor(x), Math.floor(z)) + 3), z);
    p.vel.set(0, 0, 0);
    p.invuln = 3;
    T.fix = { x, z, t: 0 };
    g.hud.toast(`✨ 傳送到「${label}」`, 'good');
  }

  function openMenu(here) {
    const list = T.points.filter((p) => p.id !== here.id && T.active.has(p.id));
    const html = `<h2>🌀 傳送點：${esc(here.name)}</h2>
      ${list.length ? `<p class="muted">選一個已經啟動的傳送點：</p><div class="col">${list.map((p) => `<button class="btn" data-tp="${p.id}">🌀 ${esc(p.name)}（${Math.round(Math.hypot(p.x - here.x, p.z - here.z))} 格）</button>`).join('')}</div>`
        : '<p>還沒有其他啟動的傳送點。到各地找傳送點（藍色晶石柱），站上去按 <b>F</b>（平板按「使用」）啟動，之後就能互相傳送！</p>'}
      <p class="muted">學會共同技能「魔法傳送」後，可以在大地圖（M）點任何去過的地方直接傳送。</p>
      <div class="row" style="justify-content:flex-end"><button class="btn green" id="tpClose">關閉</button></div>`;
    const panel = openPanel(html, {});
    panel.querySelector('#tpClose').onclick = () => panel.close();
    panel.querySelectorAll('[data-tp]').forEach((b) => b.onclick = () => {
      const p = T.points.find((x) => x.id === b.dataset.tp);
      panel.close();
      if (p) teleportTo(p.x, p.z + 1.6, p.name);
    });
  }

  // 頭目戰鬥中不能用魔法傳送
  function inBossFight() {
    const b = game.boss;
    return !!(b && b.alive && b.state && !['idle', 'sleep'].includes(b.state) && b.pos.distanceTo(game.player.pos) < 60);
  }

  // 大地圖點選（由小地圖呼叫）：學會魔法傳送才有用
  T.magic = (x, z, explored) => {
    const gr = game.growth;
    if (!gr || !gr.has('co_tp')) { game.hud.toast('要先在「共同技能」學會「魔法傳送」（10 點），才能從地圖直接傳送'); return; }
    if (!explored) { game.hud.toast('那裡還沒去過，不能傳送'); return; }
    const left = Math.ceil(T.cdEnd - game.playTime());
    if (left > 0) { game.hud.toast(`魔法傳送還要等 ${left} 秒`); return; }
    if (inBossFight()) { game.hud.toast('正在和頭目戰鬥，不能使用魔法傳送！', 'warn'); return; }
    T.cdEnd = game.playTime() + MAGIC_CD;
    game.minimap && game.minimap.big && game.minimap.toggleBig();
    teleportTo(x, z, '地圖上的位置');
  };

  let clock = 0;
  game.playTime = () => clock;

  game.addUpdater((dt, st) => {
    clock += dt;
    if (!game.world || !game.player) return;
    const key = game.seed + ':' + (game.shopPos ? game.shopPos.x : '') + ':' + (game.nests ? game.nests.length : 0) + ':' + (game.towns || []).map((t) => t.x + ',' + t.z).join(';');
    if (key !== builtFor) { builtFor = key; buildPoints(); refreshLook(); }
    // 傳送後：等地形載入再落地
    if (T.fix) {
      const p = game.player;
      T.fix.t += dt;
      p.vel.set(0, 0, 0);
      p.pos.x = T.fix.x; p.pos.z = T.fix.z;
      if (game.world.isReady(T.fix.x, T.fix.z) || T.fix.t > 6) {
        const y = game.world.surfaceY(Math.floor(T.fix.x), Math.floor(T.fix.z));
        if (y > 0) p.pos.y = y + 0.05;
        game.particles.colorBurst(p.pos.x, p.pos.y + 1, p.pos.z, 0x5ce1ff, 30, 6, 1.2);
        T.fix = null;
      }
    }
    // 傳送點動畫、靠近提示、按 F 使用
    const pp = game.player.pos;
    let near = null;
    for (const p of T.points) {
      const m = models.get(p.id);
      const d = Math.hypot(p.x - pp.x, p.z - pp.z);
      if (m) {
        m.visible = d < 160;
        if (m.visible) { m.userData.gem.rotation.y += dt * 1.5; m.userData.gem.position.y = 3 + Math.sin(clock * 2) * 0.15; }
        // 地形變了（剛載入）就把柱子放回地面
        if (d < 40 && game.world.isReady(p.x, p.z) && !p.snapped) { const y = game.world.surfaceY(Math.floor(p.x), Math.floor(p.z)); if (y > 0) { p.y = y; m.position.y = y; p.snapped = true; } }
      }
      if (d < NEAR && Math.abs(pp.y - p.y) < 3) near = p;
    }
    if (near && near.id !== nearId) game.hud.toast(T.active.has(near.id) ? `🌀 ${near.name}：按 F（平板按「使用」）選擇要傳送去哪裡` : `🌀 發現傳送點「${near.name}」！按 F（平板按「使用」）啟動`);
    nearId = near ? near.id : null;
    if (near && st.pressed.has('use')) {
      if (!T.active.has(near.id)) {
        T.active.add(near.id); refreshLook();
        game.hud.toast(`✨ 啟動了傳送點「${near.name}」！`, 'big');
        game.particles.colorBurst(near.x, near.y + 3, near.z, 0x5ce1ff, 40, 6, 1.4);
        game.audio.ult && game.audio.ult();
      } else openMenu(near);
      st.pressed.delete('use');
    }
  });

  game.saveHandlers.push((d) => { d.tpActive = [...T.active]; });
  game.loadHandlers.push((d) => { T.active = new Set(d.tpActive || ['spawn']); builtFor = ''; });
  game.newGameHandlers.push(() => { T.active = new Set(['spawn']); builtFor = ''; T.fix = null; T.cdEnd = 0; });
}
