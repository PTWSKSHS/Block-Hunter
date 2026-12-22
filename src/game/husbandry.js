// 動物畜養：用栓繩牽溫和的動物回家，綁在原地就是牠的家（像圍欄）
// 同一種動物有 2 頭以上住在一起就會自己生小寶寶；小動物慢慢長大；餵飼料長得更快、更快生寶寶
import * as THREE from 'three';
import { SmallMob } from './mobs.js';
import { ITEMS } from './items.js';
import { iconURL } from '../ui/icons.js';

const BREED_R = 8;          // 兩頭距離多近才會繁殖
const CROWD_R = 16;         // 這個範圍內同種最多幾頭
const MAX_CROWD = 12;
const TETHER_R = 5;         // 綁在原地後可以走動的範圍
const MAX_LEASH = 4;        // 同時最多牽幾頭
const GROW_TIME = 600;      // 小動物長大要多久（遊戲裡一天）
const BREED_CD = 300;       // 生完要休息多久（半天）
const FED_BREED = 20;       // 吃飼料後多久會想生寶寶
const FREEZE_R = 48;
const PROD_TIME = 180;      // 預設多久產出一次（遊戲裡約 0.3 天）
const PROD_MAX = 3;         // 最多累積幾個        // 離玩家太遠就先停著（那裡的地形可能沒載入）

export function setupHusbandry(game) {
  const H = game.husbandry = { list: [], pending: null };
  const ray = new THREE.Vector3();

  // 能不能養：溫和、不會飛、不是中型以上、不是洞窟生物；資料可以寫 farm: false 排除
  const farmable = (m) => m && !m.isBoss && m.def && !m.def.hostile && !m.def.flying && m.def.size !== 'medium' && !m.def.cave && m.def.farm !== false;
  const nameOf = (m) => m.def.name;

  // 這種動物會產出什麼：資料有 produce 就用；沒有就用掉落物裡第一個不是肉的
  function produceOf(m) {
    const p = m.def.produce;
    if (p && ITEMS[p.id]) return { id: p.id, n: p.count || 1, every: p.every || PROD_TIME };
    const ds = (m.def.drops || []).filter((d) => ITEMS[d[0]]);
    const d = ds.find((x) => !/meat|raw/.test(x[0])) || ds[0];
    return d ? { id: d[0], n: 1, every: PROD_TIME } : null;
  }

  // 頭上的產物小圖示
  const texCache = {};
  function badge(m) {
    const pr = produceOf(m);
    if (!pr) return null;
    if (!texCache[pr.id]) { const t = new THREE.TextureLoader().load(iconURL(pr.id)); t.magFilter = THREE.NearestFilter; texCache[pr.id] = t; }
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texCache[pr.id], depthTest: false }));
    s.scale.set(0.5, 0.5, 0.5); s.visible = false; s.renderOrder = 10;
    game.scene.add(s);
    return s;
  }

  function collect(m) {
    const pr = produceOf(m);
    if (!pr || m.prodN <= 0) return false;
    const n = m.prodN * pr.n;
    game.inv.add(pr.id, n); game.hud.pickup(pr.id, n);
    m.prodN = 0; m.prodT = pr.every;
    game.particles.colorBurst(m.pos.x, m.pos.y + 1, m.pos.z, 0xffffff, 8, 2, 0.5);
    game.audio && game.audio.pickup && game.audio.pickup();
    game.stats && game.stats.collected && game.stats.collected(m.key, pr.id, n);
    return true;
  }

  function makeMob(key, x, y, z) {
    const defs = game.mobs.defs.small, def = defs[key];
    if (!def) return null;
    const m = def.creature && game.CreatureClass ? new game.CreatureClass(game, def, key) : new SmallMob(game, def, key);
    m.pos.set(x, y, z);
    game.mobs.add(m);
    return m;
  }

  // 把一隻動物變成「自己養的」：換上牽繩／家的行為、不會消失、不會被自己打傷
  function adopt(m, opt = {}) {
    if (m.owned) return m;
    m.owned = true;
    m.leashed = !!opt.leashed;
    m.tether = opt.tether || null;
    m.baby = !!opt.baby;
    m.growT = opt.growT ?? (m.baby ? GROW_TIME : 0);
    m.breedCd = opt.breedCd ?? 60;
    m.fedT = 0;
    const pr0 = produceOf(m);
    m.prodT = opt.prodT ?? (pr0 ? pr0.every : 0);
    m.prodN = opt.prodN ?? 0;
    m.badge = badge(m);
    const orig = m.update.bind(m);
    m.damage = () => {};   // 自己養的動物不會被誤傷
    m.update = (dt) => {
      const p = game.player.pos;
      const d = m.pos.distanceTo(p);
      if (d > FREEZE_R && !m.leashed) return;   // 遠處先停著
      if (m.baby) {
        m.growT -= dt;
        const s = 0.5 + 0.5 * Math.max(0, 1 - m.growT / GROW_TIME);
        m.group.scale.setScalar(s);
        if (m.growT <= 0) { m.baby = false; m.group.scale.setScalar(1); m.breedCd = 30; if (d < 20) game.hud.toast(`${nameOf(m)}長大了！`, 'good'); }
      }
      if (m.restT !== undefined) m.restT = 5;    // 不會被嚇跑
      m.fleeT = 0;
      if (m.leashed) {
        // 牽著走：跟在玩家後面
        const dx = p.x - m.pos.x, dz = p.z - m.pos.z, fd = Math.hypot(dx, dz);
        if (fd > 14) { m.pos.set(p.x - dx / fd * 2, p.y, p.z - dz / fd * 2); m.vel.set(0, 0, 0); }
        const sp = Math.max(m.def.speed || 2, 4.5);
        const go = fd > 2.6 ? 1 : 0;
        m.yaw = Math.atan2(dx, dz);
        m.move(dt, dx / (fd || 1) * sp * go, dz / (fd || 1) * sp * go);
        if (m.onGround && m.blocked) m.vel.y = 7;
        m.baseUpdate(dt);
        m.t = (m.t || 0) + dt;
        if (m.animate) m.animate(dt, Math.hypot(m.vel.x, m.vel.z));
        return;
      }
      orig(dt);
      if (m.tether) {
        const tx = m.tether.x - m.pos.x, tz = m.tether.z - m.pos.z, td = Math.hypot(tx, tz);
        if (td > TETHER_R) { m.pos.x += tx / td * (td - TETHER_R); m.pos.z += tz / td * (td - TETHER_R); m.yaw = Math.atan2(tx, tz); }
      }
    };
    // 牽繩：一條線連到玩家或木樁
    const lineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    m.rope = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0xc9a46a }));
    m.rope.frustumCulled = false;
    game.scene.add(m.rope);
    H.list.push(m);
    return m;
  }

  function setTether(m, pos) {
    m.leashed = false;
    m.tether = { x: pos.x, y: pos.y, z: pos.z };
    if (m.stake) game.scene.remove(m.stake);
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.0, 0.16), new THREE.MeshLambertMaterial({ color: 0x7a5228 }));
    st.position.set(pos.x, pos.y + 0.5, pos.z);
    game.scene.add(st);
    m.stake = st;
  }

  function release(m) {
    if (m.rope) { game.scene.remove(m.rope); m.rope.geometry.dispose(); }
    if (m.stake) game.scene.remove(m.stake);
    if (m.badge) { game.scene.remove(m.badge); m.badge.material.dispose(); }
  }

  // 準心（平板是手指）瞄到的動物
  function aimedMob(st) {
    const cam = game.camera;
    if (st.aim) {
      const r = game.renderer.domElement.getBoundingClientRect();
      ray.set(((st.aim.x - r.left) / r.width) * 2 - 1, -((st.aim.y - r.top) / r.height) * 2 + 1, 0.5).unproject(cam).sub(cam.position).normalize();
    } else cam.getWorldDirection(ray);
    const hit = game.mobs.raycast(cam.position, ray, 4.5);
    return hit && hit.mob;
  }

  function interact(m) {
    const inv = game.inv, held = inv.held, hid = held && held.id;
    if (!m.owned) {
      if (!farmable(m)) { if (hid === 'leash' || hid === 'animal_feed') game.hud.toast(`${nameOf(m)}不能養`); return false; }
      if (hid === 'animal_feed') { game.hud.toast(`先用栓繩把${nameOf(m)}牽回家，才能開始養喔`); return true; }
      if (hid !== 'leash') return false;
      if (H.list.filter((x) => x.leashed).length >= MAX_LEASH) { game.hud.toast(`一次最多牽 ${MAX_LEASH} 頭動物，先把牠們綁好`); return true; }
      inv.consumeHeld(1);
      adopt(m, { leashed: true });
      game.hud.toast(`🪢 牽到了${nameOf(m)}！帶牠回家，再對牠按右鍵（平板點牠）就會綁在原地`, 'good');
      return true;
    }
    if (hid === 'animal_feed') {
      inv.consumeHeld(1);
      if (m.baby) { m.growT = Math.max(0, m.growT * 0.5); game.hud.toast(`${nameOf(m)}寶寶吃得好開心，長得更快了！`); }
      else { m.breedCd = Math.min(m.breedCd, FED_BREED); m.fedT = 30; game.hud.toast(`${nameOf(m)}吃飽了，很快就會想生寶寶！`); }
      game.particles.colorBurst(m.pos.x, m.pos.y + 1, m.pos.z, 0xffd84a, 10, 2, 0.6);
      return true;
    }
    if (m.leashed) { setTether(m, m.pos.clone()); game.hud.toast(`${nameOf(m)}綁好了，牠會在這附近 ${TETHER_R} 格內活動`, 'good'); return true; }
    if (hid !== 'leash') {
      if (collect(m)) return true;
      if (m.baby) { game.hud.toast(`${nameOf(m)}寶寶還小，長大了才會有產物`); return true; }
      const pr = produceOf(m);
      if (pr) { game.hud.toast(`${nameOf(m)}還沒有${ITEMS[pr.id].name}，大約再 ${Math.ceil(m.prodT / 60)} 分鐘`); return true; }
      return false;
    }
    if (H.list.filter((x) => x.leashed).length >= MAX_LEASH) { game.hud.toast(`一次最多牽 ${MAX_LEASH} 頭動物`); return true; }
    m.leashed = true; m.tether = null;
    if (m.stake) { game.scene.remove(m.stake); m.stake = null; }
    game.hud.toast(`🪢 牽起${nameOf(m)}，牠會跟著你走`);
    return true;
  }

  // 繁殖：同種、都是大人、都休息夠了、距離 8 格內 → 生一隻小寶寶
  function breedTick() {
    for (const a of H.list) {
      if (!a.alive || a.baby || a.leashed || a.breedCd > 0) continue;
      const mate = H.list.find((b) => b !== a && b.alive && b.key === a.key && !b.baby && !b.leashed && b.breedCd <= 0 && b.pos.distanceTo(a.pos) < BREED_R);
      if (!mate) continue;
      const crowd = H.list.filter((b) => b.alive && b.key === a.key && b.pos.distanceTo(a.pos) < CROWD_R).length;
      if (crowd >= MAX_CROWD) { a.breedCd = mate.breedCd = BREED_CD; continue; }
      const x = (a.pos.x + mate.pos.x) / 2, z = (a.pos.z + mate.pos.z) / 2;
      const baby = makeMob(a.key, x, Math.max(a.pos.y, mate.pos.y) + 0.3, z);
      if (!baby) continue;
      adopt(baby, { baby: true, tether: a.tether || mate.tether });
      if (baby.tether) setTether(baby, baby.tether);
      baby.group.scale.setScalar(0.5);
      a.breedCd = mate.breedCd = BREED_CD;
      game.particles.colorBurst(x, a.pos.y + 1.2, z, 0xff8fb0, 16, 2.5, 0.9);
      if (a.pos.distanceTo(game.player.pos) < 30) game.hud.toast(`🐣 ${nameOf(a)}生了小寶寶！`, 'good');
      game.stats && game.stats.bred && game.stats.bred(a.key);
    }
  }

  let tick = 0;
  game.addUpdater((dt, st) => {
    if (!game.mobs || !game.world) return;
    // 讀檔：把存起來的動物放回世界
    if (H.pending) {
      for (const r of H.pending) {
        const m = makeMob(r.key, r.x, r.y, r.z);
        if (!m) continue;
        adopt(m, { baby: r.baby, growT: r.growT, prodT: r.prodT, prodN: r.prodN, breedCd: r.breedCd, leashed: r.leashed });
        if (r.tether) setTether(m, r.tether);
        if (m.baby) m.group.scale.setScalar(0.5 + 0.5 * Math.max(0, 1 - m.growT / GROW_TIME));
      }
      H.pending = null;
    }
    // 右鍵／使用／點一下：對著動物時牽、綁、餵
    if (st.pressed.has('place') || st.pressed.has('use') || st.pressed.has('tap')) {
      const m = aimedMob(st);
      if (m && interact(m)) { st.pressed.delete('place'); st.pressed.delete('use'); st.pressed.delete('tap'); }
    }
    for (const m of H.list) {
      if (!m.alive) continue;
      m.breedCd -= dt;
      // 產物：大人、沒被牽著時慢慢累積；餵過飼料產得快一倍
      if (!m.baby && !m.leashed && m.badge && m.prodN < PROD_MAX) {
        m.prodT -= dt * (m.fedT > 0 ? 2 : 1);
        if (m.prodT <= 0) { m.prodN++; m.prodT = produceOf(m).every; }
      }
      if (m.badge) {
        m.badge.visible = m.prodN > 0 && m.pos.distanceTo(game.player.pos) < 24;
        if (m.badge.visible) { m.badge.position.set(m.pos.x, m.pos.y + (m.height || 1) * m.group.scale.y + 0.55 + Math.sin(performance.now() / 300) * 0.06, m.pos.z); m.badge.scale.setScalar(0.38 + 0.08 * m.prodN); }
      }
      if (m.fedT > 0) { m.fedT -= dt; if (Math.random() < dt * 2) game.particles.colorBurst(m.pos.x, m.pos.y + 1.2, m.pos.z, 0xff8fb0, 2, 1, 0.5); }
      // 繩子
      const a = m.rope.geometry.attributes.position;
      if (m.leashed) { const p = game.player.pos; a.setXYZ(0, m.pos.x, m.pos.y + 0.6, m.pos.z); a.setXYZ(1, p.x, p.y + 1.0, p.z); m.rope.visible = true; }
      else if (m.tether) { a.setXYZ(0, m.pos.x, m.pos.y + 0.6, m.pos.z); a.setXYZ(1, m.tether.x, m.tether.y + 0.9, m.tether.z); m.rope.visible = m.pos.distanceTo(game.player.pos) < 40; }
      else m.rope.visible = false;
      a.needsUpdate = true;
    }
    // 移掉已經不存在的
    for (let i = H.list.length - 1; i >= 0; i--) if (!H.list[i].alive) { release(H.list[i]); H.list.splice(i, 1); }
    if ((tick += dt) > 2) { tick = 0; breedTick(); }
  });

  // 換世界、讀檔時清掉
  const clearAll = () => { for (const m of H.list) { release(m); if (m.alive) m.remove(); } H.list = []; };
  game.saveHandlers.push((d) => {
    d.farm = H.list.filter((m) => m.alive).map((m) => ({ key: m.key, x: +m.pos.x.toFixed(2), y: +m.pos.y.toFixed(2), z: +m.pos.z.toFixed(2), baby: m.baby, growT: Math.round(m.growT), prodT: Math.round(m.prodT), prodN: m.prodN, breedCd: Math.round(Math.max(0, m.breedCd)), leashed: m.leashed, tether: m.tether }));
  });
  game.loadHandlers.push((d) => { clearAll(); H.pending = (d.farm || []).filter((r) => r && r.key); });
  game.newGameHandlers.push(() => { clearAll(); H.pending = null; });
  H.farmable = farmable; H.produceOf = produceOf; H.collect = collect; H.adopt = adopt; H.interact = interact;
  return H;
}

export { ITEMS };
