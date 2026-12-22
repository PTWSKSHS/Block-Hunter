// 晶核碎片：打倒四隻主要頭目各得一塊（社會碎片來自遺跡寶箱），帶回青苔村圖書館給學者淨化
// 淨化：答對 5 題該科的題目（答錯不會失敗），完成後得到能力點數與技能點數
import { ITEMS, registerItems } from './items.js';
import { openPanel, esc } from '../ui/panel.js';

export const SHARDS = [
  { id: 'shard_chinese', subject: 'chinese', name: '國語碎片', color: '#e05a5a', from: 'mossbeast', fromText: '打倒苔岩巨獸' },
  { id: 'shard_english', subject: 'english', name: '英語碎片', color: '#5a9ae0', from: 'frostfang', fromText: '打倒霜牙雪狼' },
  { id: 'shard_science', subject: 'science', name: '自然碎片', color: '#5ad07a', from: 'thunderbeast', fromText: '打倒雷角岩獸' },
  { id: 'shard_math', subject: 'math', name: '數學碎片', color: '#e0b040', from: 'moltendragon', fromText: '打倒熔核方龍' },
  { id: 'shard_social', subject: 'social', name: '社會碎片', color: '#b07ae0', from: 'ruin', fromText: '打開 5 個遺跡寶箱' },
];
const NEED = 5;

export function setupCores(game) {
  registerItems(SHARDS.map((s) => ({ id: s.id, name: s.name, type: 'material', stack: 1, icon: { shape: 'crystal', color: s.color },
    desc: `碎裂的知識晶核（${s.name.slice(0, 2)}）。帶回青苔村圖書館，請學者幫忙淨化：答對 ${NEED} 題${s.name.slice(0, 2)}題目就能淨化，得到能力點數與技能點數` })));
  const C = game.cores = { got: {}, done: {} };   // got：拿過；done：淨化完成

  function give(s) {
    if (C.got[s.id]) return;
    C.got[s.id] = true;
    game.inv.add(s.id, 1);
    game.hud.toast(`💎 得到了「${s.name}」！帶回青苔村圖書館請學者淨化`, 'big');
    game.emit && game.emit('core', { what: 'get', id: s.id });
  }
  game.on('kill', (d) => { if (!d || !d.boss) return; const s = SHARDS.find((x) => x.from === d.key); if (s) setTimeout(() => give(s), 1500); });
  game.on('ruin', (d) => { if (d && d.what === 'chest' && game.ruinSys && game.ruinSys.opened >= 5) give(SHARDS[4]); });

  async function purify(s) {
    let right = 0, tries = 0;
    while (right < NEED && tries < NEED * 3) {
      tries++;
      let r = await game.ask('ruin', { title: `💎 淨化${s.name}（${right}／${NEED}）`, reward: right === NEED - 1 ? '淨化完成！' : '碎片的光變亮了', subject: s.subject });
      if (r === null && tries === 1) r = await game.ask('ruin', { title: `💎 淨化${s.name}（${right}／${NEED}）`, reward: '碎片的光變亮了' });
      if (!r) return;
      if (r.correct) { right++; if (right < NEED) game.hud.toast(`💎 ${s.name}亮了一點（${right}／${NEED}）`, 'good'); }
      else game.hud.toast('碎片暗了一下……看完解說再試一題');
    }
    if (right < NEED) { game.hud.toast('今天先休息，下次再來淨化'); return; }
    game.inv.remove(s.id, 1);
    C.done[s.id] = true;
    const g = game.growth && game.growth.d;
    if (g) { g.statPoints += 2; g.skillPoints += 1; }
    game.growth && game.growth.addXp && game.growth.addXp(150, '淨化晶核');
    game.particles.colorBurst(game.player.pos.x, game.player.pos.y + 1.5, game.player.pos.z, parseInt(s.color.slice(1), 16), 50, 4, 1.4);
    game.audio.correct && game.audio.correct();
    const n = Object.keys(C.done).length;
    game.hud.toast(`✨ ${s.name}淨化完成！得到 2 點能力點數、1 點技能點數（晶核 ${n}／5）`, 'big');
    if (n === 5) setTimeout(() => game.hud.toast('🌟 五塊晶核碎片全部淨化了！晶核大陸的智慧回來了！', 'big'), 2500);
    game.emit && game.emit('core', { what: 'purify', id: s.id, count: n });
    game.autoSave && game.autoSave();
  }

  C.open = () => {
    const rows = SHARDS.map((s) => {
      const has = game.inv.count(s.id) > 0, done = C.done[s.id];
      const st = done ? '<span style="color:#7fe08a">✨ 已淨化</span>' : has ? `<button class="btn small green" data-p="${s.id}">淨化（答對 ${NEED} 題）</button>` : `<span class="muted">還沒拿到：${esc(s.fromText)}</span>`;
      return `<div class="row" style="justify-content:space-between;border-bottom:1px solid #334;padding:6px 0"><b style="color:${s.color}">💎 ${s.name}</b>${st}</div>`;
    }).join('');
    const n = Object.keys(C.done).length;
    const panel = openPanel(`<h2>💎 知識晶核（${n}／5）</h2><p class="muted">晶核碎成五塊，被魔物吞下了。拿回碎片後在這裡淨化：答對 ${NEED} 題該科題目（答錯不會失敗）。</p>
      <div class="col">${rows}</div><div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn gray" id="coClose">關閉</button></div>`, {});
    panel.querySelector('#coClose').onclick = () => panel.close();
    panel.querySelectorAll('[data-p]').forEach((b) => b.onclick = () => { panel.close(); purify(SHARDS.find((s) => s.id === b.dataset.p)); });
  };

  game.saveHandlers.push((d) => { d.cores = { got: C.got, done: C.done }; });
  game.loadHandlers.push((d) => { const c = d.cores || {}; C.got = c.got || {}; C.done = c.done || {}; });
  game.newGameHandlers.push(() => { C.got = {}; C.done = {}; });
  return C;
}
