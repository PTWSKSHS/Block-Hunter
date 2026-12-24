// 世界奇景與地底大洞窟：第一次找到有獎勵與小知識，之後可以傳送；沒找到前，村民會指路
import { hallOf } from '../engine/caves.js';

const DIR = ['東邊', '東南邊', '南邊', '西南邊', '西邊', '西北邊', '北邊', '東北邊'];

export function setupWonders(game) {
  const W = game.wonders = { found: {}, heard: {} };
  const list = () => (game.layout ? [...(game.layout.wonders || []), ...(game.layout.caves || [])] : []);
  W.known = (id) => !!(W.found[id] || W.heard[id]);
  W.list = list;

  function discover(w) {
    W.found[w.id] = true;
    const cave = w.id[0] === 'c', n = Object.keys(W.found).length;
    const gold = cave ? 40 : 30;
    game.inv.add('gold_coin', gold); game.inv.add('wisdom_gem', 1);
    game.audio.pickup && game.audio.pickup();
    game.hud.toast(`${cave ? '🕳️' : '🗿'} 發現「${w.name}」！得到 ${gold} 枚金幣和 1 顆智慧寶石（${n}/${list().length}）`, 'big');
    setTimeout(() => game.hud.toast(`📖 ${w.fact}`, 'good'), 2500);
    game.emit && game.emit('wonder', { id: w.id });
    game.autoSave && game.autoSave();
  }

  let t = 0;
  game.addUpdater((dt) => {
    if ((t -= dt) > 0 || !game.player || !game.layout) return;
    t = 0.5;
    const p = game.player.pos;
    for (const w of list()) {
      if (W.found[w.id]) continue;
      if (w.id[0] === 'c') {         // 洞窟要走進地底大廳才算
        const h = hallOf(w);
        if (p.y < 24 && Math.hypot(p.x - h.x, p.z - h.z) < 20) discover(w);
        else if (Math.hypot(p.x - w.x, p.z - w.z) < 14) W.heard[w.id] = true;
      } else if (Math.hypot(p.x - w.x, p.z - w.z) < 16) discover(w);
    }
  });

  // 村民指路：說出離這裡最近、還沒聽過的一個，並標在地圖上
  W.hint = (pos) => {
    const left = list().filter((w) => !W.known(w.id));
    if (!left.length) return '';
    const d = (w) => Math.hypot(w.x - pos.x, w.z - pos.z);
    const w = left.sort((a, b) => d(a) - d(b))[0];
    W.heard[w.id] = true;
    const a = Math.atan2(w.z - pos.z, w.x - pos.x);
    return `你聽過「${w.name}」嗎？從這裡往${DIR[(Math.round(a / (Math.PI / 4)) + 8) % 8]}走大約 ${Math.round(d(w) / 50) * 50} 步就到了。我幫你標在地圖上！`;
  };

  game.saveHandlers.push((d) => { d.wonders = { found: W.found, heard: W.heard }; });
  game.loadHandlers.push((d) => { const s = d.wonders || {}; W.found = s.found || {}; W.heard = s.heard || {}; });
  game.newGameHandlers.push(() => { W.found = {}; W.heard = {}; });
}
