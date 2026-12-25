// 小礦車：拿著礦車對軌道按「使用」坐上去，沿著軌道跑；上坡變慢、下坡變快
import * as THREE from 'three';
import { B } from '../engine/blocks.js';

const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];

function buildCart() {
  const g = new THREE.Group();
  const iron = new THREE.MeshLambertMaterial({ color: 0x8d939e }), dark = new THREE.MeshLambertMaterial({ color: 0x565c68 });
  const box = (w, h, d, x, y, z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); g.add(b); };
  box(0.9, 0.1, 1.3, 0, 0.3, 0, dark);
  box(0.08, 0.5, 1.3, 0.46, 0.55, 0, iron); box(0.08, 0.5, 1.3, -0.46, 0.55, 0, iron);
  box(1, 0.5, 0.08, 0, 0.55, 0.66, iron); box(1, 0.5, 0.08, 0, 0.55, -0.66, iron);
  for (const x of [-0.42, 0.42]) for (const z of [-0.4, 0.4]) box(0.1, 0.24, 0.24, x, 0.18, z, dark);
  return g;
}

export function setupCart(game) {
  let ride = null, mesh = null, rollT = 0;
  const rail = (x, y, z) => game.world.getBlock(x, y, z) === B.RAIL;
  // 往某個方向的下一格軌道（可以高一格或低一格）
  const nextOf = (c, d) => { for (const dy of [0, 1, -1]) if (rail(c[0] + d[0], c[1] + dy, c[2] + d[1])) return [c[0] + d[0], c[1] + dy, c[2] + d[1]]; return null; };
  const lookDot = (d) => -Math.sin(game.player.yaw) * d[0] - Math.cos(game.player.yaw) * d[1];
  const same = (a, b) => a && b && a[0] === b[0] && a[1] === b[1] && a[2] === b[2];

  function off(msg) {
    if (!ride) return;
    const p = game.player;
    ride = null; p.cartStep = null; p.vel.set(0, 0, 0); p.fallStart = null; p.onGround = false;
    p.pos.y += 0.05;
    if (mesh) mesh.visible = false;
    if (msg) game.hud.toast(msg);
  }

  game.cart = {
    get riding() { return !!ride; },
    use(hit) {
      const s = game.inv.held;
      if (!s || s.id !== 'minecart') return false;
      if (ride) { off(); return true; }
      if (game.pets && game.pets.riding) { game.hud.toast('先從夥伴身上下來才能坐礦車'); return true; }
      ride = { cur: [hit.x, hit.y, hit.z], next: null, dir: null, t: 0, v: 0 };
      if (!mesh) { mesh = buildCart(); game.scene.add(mesh); }
      mesh.visible = true;
      game.player.cartStep = step;
      game.hud.toast('🛤 坐上礦車！前進加速、後退煞車，看著想去的方向可以選岔路，跳躍下車');
      return true;
    },
    off,
  };

  function choose(prefer) {
    const opts = DIRS.map((d) => ({ d, n: nextOf(ride.cur, d) })).filter((o) => o.n);
    // 行進中不會掉頭
    const ahead = ride.dir ? opts.filter((o) => !(o.d[0] === -ride.dir[0] && o.d[1] === -ride.dir[1])) : opts;
    const list = (ahead.length ? ahead : prefer ? opts : []).filter((o) => ride.dir && ahead.length ? true : lookDot(o.d) > -0.3);
    if (!list.length) return null;
    // 沒有岔路就照軌道走；有岔路看玩家面向哪邊
    list.sort((a, b) => lookDot(b.d) - lookDot(a.d));
    return list[0];
  }

  function step(dt, input) {
    const p = game.player;
    if (input.jump && !ride.jumpHeld) { ride.jumpHeld = true; off(); return; }
    ride.jumpHeld = !!input.jump;
    if (!rail(...ride.cur)) { off('軌道斷掉了！'); return; }
    if (ride.next && !rail(...ride.next)) { ride.next = null; ride.t = 0; ride.v = 0; }
    if (ride.v < 0.05 && input.mz > 0.3 && !ride.next) { ride.dir = null; const o = choose(true); if (o) { ride.dir = o.d; ride.next = o.n; ride.t = 0; ride.v = 0.8; } }
    // 停在兩格中間又看反方向：掉頭
    if (ride.v < 0.05 && input.mz > 0.3 && ride.next && ride.dir) {
      if (lookDot(ride.dir) < -0.3) { [ride.cur, ride.next] = [ride.next, ride.cur]; ride.t = 1 - ride.t; ride.dir = [-ride.dir[0], -ride.dir[1]]; }
      ride.v = 0.8;
    }
    const slope = ride.next ? ride.next[1] - ride.cur[1] : 0;
    ride.v += ((input.mz > 0.3 ? 5 : input.mz < -0.3 ? -12 : -0.7) - slope * 5) * dt;
    ride.v = Math.max(0, Math.min(slope < 0 ? 14 : 11, ride.v));
    if (slope > 0 && ride.v < 1 && input.mz > 0.3) ride.v = 1;   // 推著前進一定爬得上去
    let move = ride.v * dt;
    while (move > 0 && ride.next) {
      const left = 1 - ride.t;
      if (move < left) { ride.t += move; move = 0; break; }
      move -= left; ride.cur = ride.next; ride.t = 0; ride.next = null;
      const o = choose(false);
      if (o) { ride.dir = o.d; ride.next = o.n; } else { ride.v = 0; }
    }
    const a = ride.cur, b = ride.next || a, t = ride.t;
    const x = a[0] + (b[0] - a[0]) * t + 0.5, z = a[2] + (b[2] - a[2]) * t + 0.5, y = a[1] + (b[1] - a[1]) * t;
    p.pos.set(x, y + 0.3, z); p.vel.set(0, 0, 0); p.fallStart = null; p.onGround = true;
    if (p.invuln > 0) p.invuln -= dt;
    p.stamina = Math.min(p.maxStamina, p.stamina + p.staminaRegen * dt);
    mesh.position.set(x, y + 0.05, z);
    if (ride.dir) { mesh.rotation.y = Math.atan2(ride.dir[0], ride.dir[1]); mesh.rotation.order = 'YXZ'; mesh.rotation.x = -Math.atan(b[1] - a[1]); }
    rollT -= dt * ride.v;
    if (rollT <= 0 && ride.v > 1) { rollT = 3.2; game.audio.step && game.audio.step(); }
  }

  const reset = () => off();
  game.loadHandlers.push(reset); game.newGameHandlers.push(reset);
  game.addUpdater(() => { if (ride && (game.player.hp <= 0 || !game.player.cartStep)) off(); });
}
