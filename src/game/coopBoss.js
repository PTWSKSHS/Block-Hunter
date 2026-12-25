// 家庭連線（二）：線上世界一起打大型魔物
// 做法（不用改資料庫規則）：每個人在自己的 online 資料多放幾個欄位
//   bn：我身邊這隻頭目的 key（沒有就是 ''）
//   bd：我對這隻頭目造成的累計傷害 { i: 這隻頭目的編號, n: 累計傷害 }
//   b ：只有「隊長」才送：頭目狀態 { i, hp, x, y, z, yw, s: 狀態, e: 生氣, dead }
// 同一隻頭目旁邊 uid 最小的人當隊長：只有隊長跑魔物 AI，隊員的頭目跟著隊長的畫面動；
// 隊員打的傷害由隊長加總；頭目倒下時每個人都在自己身邊拿到素材堆（各自剝取＝分享素材）
import { setVariant } from './variants.js';

export function setupCoopBoss(game) {
  const net = new Map();          // uid → 最近一次的 online 資料
  let myDmg = { i: '', n: 0 };
  const applied = new Map();      // 隊長用：uid → 已經套用過的傷害
  let lastB = null;

  game.onNetPlayer = (id, v) => { net.set(id, { v, t: performance.now() }); };
  game.onNetPlayerLeft = (id) => { net.delete(id); applied.delete(id); };

  const on = () => game.onlineState && game.onlineState.active;
  const myUid = () => game.onlineState && game.onlineState.uid;
  const fresh = (e) => performance.now() - e.t < 4000;

  // 這隻頭目的隊長是誰：已經在當隊長的人優先（ls 越早越優先），
  // 這樣答題暫停回來的人不會用自己停住的舊畫面把頭目血量蓋回去
  let myLs = 0;
  function leaderOf(key) {
    let best = null, bestLs = Infinity;
    if (myLs) { best = myUid(); bestLs = myLs; }
    for (const [id, e] of net) {
      const L = e.v.b;
      if (!fresh(e) || e.v.bn !== key || !L || L.dead || !L.ls) continue;
      if (L.ls < bestLs || (L.ls === bestLs && id < best)) { best = id; bestLs = L.ls; }
    }
    if (best) return best;
    best = myUid();
    for (const [id, e] of net) if (fresh(e) && e.v.bn === key && id < best) best = id;
    return best;
  }

  // 頭目第一次出現時給一個編號，並包住 update／damage／die
  function hook(b) {
    if (b.coopHooked) return;
    b.coopHooked = true;
    b.coopId = (myUid() || 'x') + ':' + Date.now().toString(36);
    const upd = b.update.bind(b), dmg = b.damage.bind(b), die = b.die.bind(b);
    b.rawDamage = dmg;
    b.update = (dt) => {
      if (!b.puppet) return upd(dt);
      // 隊員：跟著隊長送來的位置與狀態
      b.baseUpdate(dt); b.t += dt;
      const T = b.netT;
      if (T) {
        const dx = T.x - b.pos.x, dz = T.z - b.pos.z, dd = Math.hypot(dx, dz);
        const k = Math.min(1, dt * 8);
        b.pos.x += dx * k; b.pos.y += (T.y - b.pos.y) * k; b.pos.z += dz * k;
        let dy = T.yw - b.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); b.yaw += dy * k;
        if (b.state !== T.s) {
          // 隊長畫面上的頭目剛出完招：如果我站在招式範圍內，我也會被打到
          const prev = b.state;
          b.setState(T.s, 1);
          if (['wind', 'charge', 'leap', 'dive', 'lunge', 'breath'].includes(prev) && ['recover', 'chase'].includes(T.s)) hitMe(b, prev);
        }
        b.walkT += dt * Math.min(dd * 8, 8);
        b.animate(dt, Math.min(dd * 8, 6));
      }
    };
    b.damage = (n, part, g) => {
      if (on()) { if (myDmg.i !== b.coopId) myDmg = { i: b.coopId, n: 0 }; myDmg.n += n; game.netDirty = true; }
      if (b.puppet) {
        // 隊員：照樣算部位破壞與受擊效果，但血量以隊長為準，不在這邊倒下
        const hp = b.hp; dmg(n, part, g); if (b.alive) b.hp = Math.max(1, Math.min(hp, b.hp)); return;
      }
      return dmg(n, part, g);
    };
    b.die = (g) => { if (b.puppet && !b.netDead) { b.hp = 1; b.alive = true; return; } return die(g); };
  }

  // 隊員被頭目的招式打到（範圍：近戰在身邊，吐息在正前方一段距離）
  function hitMe(b, kind) {
    const p = game.player.pos;
    const dx = p.x - b.pos.x, dz = p.z - b.pos.z, dist = Math.hypot(dx, dz);
    if (Math.abs(p.y - b.pos.y) > b.height + 2) return;
    const front = (dx * Math.sin(b.yaw) + dz * Math.cos(b.yaw)) / Math.max(dist, 0.01);
    const hit = kind === 'breath' ? dist < b.radius + 9 && front > 0.7 : kind === 'wind' ? dist < b.radius + 2.5 && front > 0.2 : dist < b.radius + 2;
    if (hit) b.hurtPlayer((b.def.damage || 5) * (kind === 'breath' ? 0.8 : 1), kind === 'breath' ? 0 : 6);
  }

  // 給 online.js：多送的欄位
  game.netExtra = () => {
    const b = game.boss;
    const out = { bn: b && b.alive ? b.key : '', bd: myDmg };
    if (b && b.alive && !b.puppet) {
      out.b = { i: b.coopId, ls: myLs, v: b.variant || '', hp: Math.round(b.hp * 10) / 10, x: +b.pos.x.toFixed(2), y: +b.pos.y.toFixed(2), z: +b.pos.z.toFixed(2), yw: +b.yaw.toFixed(2), s: b.state, e: b.enraged ? 1 : 0, dead: 0 };
    } else if (lastB && lastB.dead) out.b = lastB;
    else out.b = null;
    return out;
  };

  let tick = 0, lastRun = 0;
  game.addUpdater((dt) => {
    const b = game.boss;
    if (!on()) { if (b && b.puppet) b.puppet = false; myLs = 0; return; }
    // 剛從答題（暫停）回來：先放下隊長身分，有人接手就跟著他
    const now = performance.now();
    if (lastRun && now - lastRun > 1500) myLs = 0;
    lastRun = now;
    // 頭目剛倒下：讓隊員知道（送 3 秒）
    if (lastB && lastB.dead && performance.now() - lastB.at > 3000) lastB = null;
    if (!b || !b.alive) return;
    hook(b);
    tick -= dt;
    const leader = leaderOf(b.key);
    if (leader === myUid()) {
      if (!myLs) myLs = Date.now();
      // 隊長：加總隊員的傷害
      if (b.puppet) {
        // 剛接手隊長：之前隊員送來的傷害已經算在血量裡，不要重複
        b.puppet = false;
        for (const [id, e] of net) { const d = e.v.bd; if (d && d.i === b.coopId) applied.set(id + d.i, d.n); }
        game.hud.toast(`你是這場${b.name}戰鬥的隊長！`, 'good');
      }
      for (const [id, e] of net) {
        const d = e.v.bd;
        if (!fresh(e) || e.v.bn !== b.key || !d || d.i !== b.coopId) continue;
        const was = applied.get(id + d.i) || 0;
        if (d.n > was) { applied.set(id + d.i, d.n); b.rawDamage(d.n - was, 'body', game); }
      }
      if (tick <= 0) { tick = 0.25; game.netDirty = true; }
      if (!b.alive) lastB = { i: b.coopId, dead: 1, at: performance.now(), x: +b.pos.x.toFixed(1), z: +b.pos.z.toFixed(1) };
    } else {
      myLs = 0;
      // 隊員：用隊長的頭目資料
      const e = net.get(leader), L = e && e.v.b;
      if (!L) { b.puppet = false; return; }
      if (!b.puppet) { b.puppet = true; game.hud.toast(`和隊友一起打${b.name}！`, 'good'); }
      b.coopId = L.i;
      b.netT = L;
      setVariant(b, L.v || null);      // 強化個體以隊長為準
      if (!L.dead) {
        b.hp = Math.min(b.maxHp, Math.max(1, L.hp));
        if (L.e && !b.enraged) b.onHurt && b.onHurt(0, 'body');
      } else {
        b.netDead = true; b.puppet = false;
        b.pos.set(L.x, b.pos.y, L.z);
        b.hp = 0; b.die(game);
        game.hud.toast('隊伍一起打倒了大型魔物！每個人都可以剝取自己的素材', 'big');
      }
      if (tick <= 0) { tick = 0.5; game.netDirty = true; }
    }
  });
}
