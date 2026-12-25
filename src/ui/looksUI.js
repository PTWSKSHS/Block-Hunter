// 稱號與外觀：解鎖判斷、換裝畫面（可轉動的預覽）、「看看自己」、存檔與線上顯示
import * as THREE from 'three';
import { openPanel, esc } from './panel.js';
import { Avatar } from '../net/online.js';
import { GROUPS, titleName, packLook, dressAvatar, decoratePet } from '../game/lookParts.js';

const TABS = [['t', '🏅 稱號'], ['c', '🧣 披風'], ['h', '🎩 頭飾'], ['s', '👕 衣服'], ['r', '💇 頭髮'], ['p', '🐾 夥伴裝飾']];
const KIND = { t: '稱號', c: '披風', h: '頭飾', p: '夥伴裝飾' };
const fresh = () => ({ t: '', c: '', h: '', s: '', r: '', p: '', seen: null });

export function setupLooks(game) {
  const K = game.looks = { d: fresh() };
  const myName = () => (game.options && game.options.name) || '冒險者';
  K.title = () => titleName(K.d.t);
  K.net = () => packLook(K.d);

  // ---------- 解鎖 ----------
  function ctx() {
    const sub = {}; let right = 0;
    for (const h of (game.quiz && game.quiz.record.history) || []) if (h.c) { right++; sub[h.s] = (sub[h.s] || 0) + 1; }
    return { ach: game.stats.d.ach, lv: game.growth ? game.growth.d.level : 1, right, sub, bond: Math.max(0, ...((game.pets && game.pets.list) || []).map((p) => p.bond || 0)) };
  }
  K.unlocked = (g, id, c = ctx()) => { const x = GROUPS[g].find((y) => y[0] === id); return !!x && (!x[3] || x[3](c)); };
  function check() {
    const c = ctx(), got = [];
    for (const g of Object.keys(KIND)) for (const x of GROUPS[g]) if (x[0] && x[3](c)) got.push([g, x]);
    // 第一次（舊存檔）只提醒一次，不要一次跳出一大串
    if (!K.d.seen) { K.d.seen = got.map(([g, x]) => g + x[0]); if (got.length > 5) game.hud.toast(`🎽 你以前的努力已經解鎖 ${got.length} 種稱號與外觀！到「角色」畫面按「稱號與外觀」換上`, 'good'); return; }
    for (const [g, x] of got) if (!K.d.seen.includes(g + x[0])) { K.d.seen.push(g + x[0]); game.hud.toast(`🎽 解鎖${KIND[g]}：${x[1]}`, 'good'); }
  }
  K.check = check;

  // ---------- 夥伴裝飾 ----------
  let petBody = null, petKey = '';
  function syncPet() {
    const b = game.pets && game.pets.ent && game.pets.ent.body;
    if (b === petBody && petKey === K.d.p) return;
    petBody = b || null; petKey = K.d.p;
    if (b) decoratePet(b, K.d.p);
  }

  // ---------- 看看自己：鏡頭繞著自己轉一圈，按任何移動或攻擊鍵就回來 ----------
  const cam = new THREE.PerspectiveCamera(60, 1, 0.08, 400);
  let self = null;
  K.lookAtMe = () => {
    const p = game.player;
    if (self || game.dead) return;
    if (game.pets && game.pets.riding || (game.cart && game.cart.riding) || p.inWater || p.gliding) { game.hud.toast('先站在地上，再看看自己吧'); return; }
    const av = new Avatar(game.scene, 'me', myName());
    av.setTitle(K.title()); dressAvatar(av, K.d); av.target.copy(p.pos); av.yaw = p.yaw;
    self = { av, t: 0, pos: p.pos.clone(), hp: p.hp };
    game.hud.toast('📷 看看自己：動一下就會回到遊戲');
  };
  const endSelf = () => { if (self) self.av.dispose(); self = null; };
  K.camera = () => {
    if (!self) return null;
    const p = game.player, a = p.yaw + Math.PI + self.t * 0.8, c = new THREE.Vector3(p.pos.x, p.pos.y + 1.25, p.pos.z), dir = new THREE.Vector3(Math.sin(a), 0.22, Math.cos(a)).normalize();
    // 後面有牆就拉近
    let d = 0.8; while (d < 3.4 && !solidAt(c.x + dir.x * (d + 0.3), c.y + dir.y * (d + 0.3), c.z + dir.z * (d + 0.3))) d += 0.2;
    cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix();
    cam.position.copy(c).addScaledVector(dir, d); cam.lookAt(c);
    return cam;
  };
  const solidAt = (x, y, z) => { const id = game.world.getBlock(Math.floor(x), Math.floor(y), Math.floor(z)); return id > 0 && game.world.isSolid ? game.world.isSolid(Math.floor(x), Math.floor(y), Math.floor(z)) : id > 0; };

  let tick = 1;
  game.addUpdater((dt, st) => {
    if (!game.player || !game.world) return;
    syncPet();
    if (self) {
      self.t += dt; self.av.update(dt);
      const p = game.player;
      if (self.t > 12 || p.pos.distanceTo(self.pos) > 0.4 || p.hp < self.hp || (self.t > 0.4 && st && st.pressed && st.pressed.size)) endSelf();
    }
    if ((tick -= dt) <= 0) { tick = 4; check(); }
  });

  // ---------- 換裝畫面 ----------
  function preview(host) {
    const cv = document.createElement('canvas'); cv.width = 440; cv.height = 600; cv.className = 'lk-view'; host.appendChild(cv);
    const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }), s = new THREE.Scene(), c = new THREE.PerspectiveCamera(35, 440 / 600, 0.1, 30);
    r.setSize(440, 600, false);
    s.add(new THREE.HemisphereLight(0xffffff, 0x8890a0, 2.4)); const l = new THREE.DirectionalLight(0xffffff, 1.6); l.position.set(-2, 4, -4); s.add(l);
    c.position.set(0, 1.9, -5.6); c.lookAt(0, 1.5, 0);
    const av = new Avatar(s, 'me', myName());
    let rot = 0.5, drag = null, auto = true, raf = 0, last = performance.now();
    cv.onpointerdown = (e) => { drag = e.clientX; auto = false; cv.setPointerCapture(e.pointerId); };
    cv.onpointermove = (e) => { if (drag !== null) { rot += (e.clientX - drag) * 0.012; drag = e.clientX; } };
    cv.onpointerup = cv.onpointercancel = () => { drag = null; };
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (auto) rot += dt * 0.7;
      av.g.rotation.y = rot;
      const w = Math.sin(now / 420); av.armL.rotation.x = w * 0.25; av.armR.rotation.x = -w * 0.25;
      if (av.capeG) av.capeG.rotation.x = -0.14 - Math.abs(w) * 0.08;
      r.render(s, c);
    };
    raf = requestAnimationFrame(loop);
    return { draw() { av.setTitle(K.title()); dressAvatar(av, K.d); }, face(back) { auto = false; rot = back ? Math.PI + 0.5 : 0.4; }, stop() { cancelAnimationFrame(raf); av.dispose(); r.dispose(); r.forceContextLoss(); } };
  }
  K.open = (tab = 't') => {
    check();
    let pv = null;
    const p = openPanel(`<h2>🎽 稱號與外觀</h2><div class="lk-wrap"><div id="lkPrev"></div><div class="lk-side"><div class="row lk-tabs">${TABS.map(([k, n]) => `<button class="btn small gray" data-k="${k}">${n}</button>`).join('')}</div><div id="lkList"></div></div></div>
      <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn gray" id="lkMe">📷 看看自己</button><button class="btn green" id="lkOk">完成</button></div>`, { onClose: () => { pv && pv.stop(); pv = null; game.autoSave && game.autoSave(); } });
    pv = preview(p.querySelector('#lkPrev'));
    const list = p.querySelector('#lkList');
    const render = () => {
      const c = ctx(), G = GROUPS[tab], color = tab === 's' || tab === 'r';
      p.querySelectorAll('[data-k]').forEach((b) => { b.className = `btn small ${b.dataset.k === tab ? 'green' : 'gray'}`; });
      const have = G.filter((x) => x[0] && (color || x[3](c))).length;
      list.innerHTML = `<p class="muted" style="margin:6px 0">${color ? '顏色可以隨時更換。' : `已解鎖 ${have}／${G.length - 1}。外觀只是好看，不會改變能力。`}${tab === 'p' && !(game.pets && game.pets.list.length) ? '有夥伴以後就看得到。' : ''}</p>
        <div class="lk-grid">${G.map((x) => { const ok = color || x[3](c), on = K.d[tab] === x[0]; return `<button class="lk-item${on ? ' on' : ''}" data-id="${esc(x[0])}" ${ok ? '' : 'disabled'}><b>${ok ? '' : '🔒 '}${color ? `<i style="background:${x[0] || (tab === 'r' ? '#3a2a1a' : 'linear-gradient(90deg,#c44,#4a4,#46c)')}"></i>` : ''}${x[1]}</b>${x[2] ? `<span>${x[2]}</span>` : ''}</button>`; }).join('')}</div>`;
      list.querySelectorAll('[data-id]').forEach((b) => { b.onclick = () => { K.d[tab] = b.dataset.id; syncPet(); render(); if (tab === 'c') pv.face(true); if (tab === 'h' || tab === 's' || tab === 'r') pv.face(false); }; });
      pv && pv.draw();
    };
    p.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => { tab = b.dataset.k; render(); }; });
    p.querySelector('#lkOk').onclick = () => p.close();
    p.querySelector('#lkMe').onclick = () => { p.close(); document.querySelectorAll('.panel [id$="Close"]').forEach((b) => b.click()); game.input.requestLock(); K.lookAtMe(); };
    render();
  };

  game.saveHandlers.push((d) => { d.looks = K.d; });
  game.loadHandlers.push((d) => { K.d = { ...fresh(), ...(d.looks || {}) }; tick = 6; });
  game.newGameHandlers.push(() => { K.d = fresh(); tick = 1; });
  const prev = game.onWorldCreated;
  game.onWorldCreated = () => { endSelf(); petBody = null; prev && prev(); };
}
