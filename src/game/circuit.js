// 機關裝置：拉桿、壓力板通電 → 銅導線傳過去 → 活動門打開、電燈亮、尖刺升起、木頭門打開
// 每次有變動才重新計算那一條電路；線上世界由動手的人計算，其他人直接收到結果
import { B, BLOCKS } from '../engine/blocks.js';

const N6 = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
// 導線可以爬一格高的台階
const WIRE_LINK = [...N6, ...[[1, 0], [-1, 0], [0, 1], [0, -1]].flatMap(([x, z]) => [[x, 1, z], [x, -1, z]])];
const key = (x, y, z) => `${x},${y},${z}`;
const MAX = 600;

export function setupCircuit(game) {
  const W = () => game.world;
  const at = (x, y, z) => { const id = W().getBlock(x, y, z); return id > 0 ? BLOCKS[id] : null; };
  const kind = (d) => (d && d.circuit ? d.circuit.kind : '');
  const isSource = (d) => { const k = kind(d); return (k === 'lever' || k === 'plate') && d.circuit.on; };
  const pressed = new Map();   // 踩著的壓力板 → 剩餘時間
  let waiting = [];            // 要關但有人站在裡面的活動門
  const C = game.circuit = {};

  // 從一條導線找出整個相連的網路
  function network(x, y, z) {
    const cells = [], seen = new Set([key(x, y, z)]), q = [[x, y, z]];
    let powered = false;
    while (q.length && cells.length < MAX) {
      const [a, b, c] = q.pop(); cells.push([a, b, c]);
      for (const [dx, dy, dz] of N6) if (isSource(at(a + dx, b + dy, c + dz))) powered = true;
      for (const [dx, dy, dz] of WIRE_LINK) {
        const n = [a + dx, b + dy, c + dz], k = key(...n);
        if (!seen.has(k) && kind(at(...n)) === 'wire') { seen.add(k); q.push(n); }
      }
    }
    return { cells, powered, seen };
  }
  const live = (x, y, z) => N6.some(([dx, dy, dz]) => { const d = at(x + dx, y + dy, z + dz); return isSource(d) || (kind(d) === 'wire' && d.circuit.on); });
  const setOn = (x, y, z, on) => { const d = at(x, y, z); if (d && d.circuit && d.circuit.on !== on) { W().setBlock(x, y, z, d.circuit.other); return true; } return false; };

  // 位置附近有變動：重算碰得到的電路和裝置
  function update(list) {
    if (!list.length) return;
    W().batch(() => {
      const doneWire = new Set(), dev = new Map();
      const touch = (x, y, z) => { const d = at(x, y, z), k = kind(d); if (k === 'gate' || k === 'lamp' || k === 'spike' || (d && d.door)) dev.set(key(x, y, z), [x, y, z]); };
      const visit = (x, y, z) => {
        touch(x, y, z);
        if (kind(at(x, y, z)) !== 'wire' || doneWire.has(key(x, y, z))) return;
        const net = network(x, y, z);
        for (const k of net.seen) doneWire.add(k);
        for (const c of net.cells) { setOn(...c, net.powered); for (const [dx, dy, dz] of N6) touch(c[0] + dx, c[1] + dy, c[2] + dz); }
      };
      for (const [x, y, z] of list) { visit(x, y, z); for (const [dx, dy, dz] of WIRE_LINK) visit(x + dx, y + dy, z + dz); }
      const doneGate = new Set();
      for (const [k, [x, y, z]] of dev) {
        const d = at(x, y, z), kd = kind(d);
        if (d.door) {
          const by = d.door.top ? y - 1 : y, on = live(x, by, z) || live(x, by + 1, z);
          if (!on && d.door.open && (blocked(x, by, z) || blocked(x, by + 1, z))) waiting.push([x, by, z]);
          else if (d.door.open !== on) game.interact.toggleDoor(x, y, z, d);
        } else if (kd === 'gate') {
          // 相連的活動門一起開關
          if (doneGate.has(k)) continue;
          const group = [], q = [[x, y, z]]; doneGate.add(k);
          while (q.length && group.length < 100) { const p = q.pop(); group.push(p); for (const [dx, dy, dz] of N6) { const n = [p[0] + dx, p[1] + dy, p[2] + dz], nk = key(...n); if (!doneGate.has(nk) && kind(at(...n)) === 'gate') { doneGate.add(nk); q.push(n); } } }
          const on = group.some((p) => live(...p));
          let any = false;
          for (const p of group) {
            if (!on && blocked(...p)) { waiting.push(p); continue; }
            any = setOn(...p, on) || any;
          }
          if (any) game.audio.place && game.audio.place();
        } else {
          const on = live(x, y, z);
          if (setOn(x, y, z, on) && kd === 'spike' && on) game.audio.hit && game.audio.hit();
        }
      }
    });
  }
  const blocked = (x, y, z) => game.player.overlapsBlock(x, y, z) || (game.mobs && game.mobs.blockOverlapsMob(x, y, z));

  C.lever = (x, y, z) => {
    const d = at(x, y, z);
    W().setBlock(x, y, z, d.circuit.other);
    game.audio.place && game.audio.place(); game.hud.swing();
    update([[x, y, z]]);
    tip();
  };
  // 放了或挖掉跟電路有關的東西
  C.changed = (x, y, z, def) => {
    if (def.circuit || def.door) update([[x, y, z]]);
    else if (N6.some(([dx, dy, dz]) => at(x + dx, y + dy, z + dz)?.circuit) && !def.solid) update([[x, y, z]]);
    // 底下的方塊被挖掉，上面的導線、軌道等也一起掉下來
    if (!W().isSolid(x, y, z)) {
      const up = at(x, y + 1, z);
      if (up && !up.solid && (up.circuit || up.id === B.RAIL)) { W().setBlock(x, y + 1, z, B.AIR); game.inv.add(up.drop, 1); game.hud.pickup(up.drop, 1); update([[x, y + 1, z]]); }
    }
  };
  let tipped = false;
  const tip = () => { if (!tipped) { tipped = true; game.hud.toast('💡 拉桿像開關：扳過去就通電，銅導線會把電送到活動門、電燈和尖刺板'); } };

  const stand = (pos) => [Math.floor(pos.x), Math.floor(pos.y + 0.1), Math.floor(pos.z)];
  let t = 0, hurtT = 0;
  game.addUpdater((dt) => {
    if (!game.world || !game.running) return;
    t -= dt; hurtT -= dt;
    if (t > 0) return;
    const step = 0.1 - t; t = 0.1;
    // 誰踩在壓力板上
    const who = [game.player, ...game.mobs.list.filter((m) => m.alive)];
    if (game.pets && game.pets.ent) who.push(game.pets.ent);
    const ch = [], spiked = hurtT <= 0;
    if (spiked) hurtT = 0.7;
    for (const e of who) {
      const p = stand(e.pos), d = at(...p), k = kind(d);
      if (k === 'plate') {
        const kk = key(...p);
        if (!d.circuit.on) { W().setBlock(...p, d.circuit.other); ch.push(p); game.audio.place && game.audio.place(); }
        pressed.set(kk, { p, t: 0.7 });
      } else if (spiked && k === 'spike' && d.circuit.on && e.pos.y - p[1] < 0.75) {
        if (e === game.player) e.damage(2, 'spike');
        else if (e.damage && e.hp !== undefined && !e.owned && !(game.pets && e === game.pets.ent)) e.damage(e.isBoss ? 10 : Math.max(5, Math.round((e.maxHp || 10) * 0.25)), 'body', game);
      }
    }
    for (const [k, o] of pressed) {
      o.t -= step;
      if (o.t > 0) continue;
      const d = at(...o.p);
      if (!d && W().getBlock(...o.p) < 0) continue;   // 區塊還沒載入，等一下再彈起來
      pressed.delete(k);
      if (kind(d) === 'plate' && d.circuit.on) { W().setBlock(...o.p, d.circuit.other); ch.push(o.p); }
    }
    if (waiting.length) { const w = waiting; waiting = []; ch.push(...w); }
    if (ch.length) update(ch);
  });
  game.saveHandlers.push((d) => { d.plates = [...pressed.values()].map((o) => o.p); });
  game.loadHandlers.push((d) => { pressed.clear(); waiting = []; for (const p of d.plates || []) pressed.set(key(...p), { p, t: 1 }); });
  game.newGameHandlers.push(() => { pressed.clear(); waiting = []; });
}
