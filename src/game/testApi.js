// 自動測試介面：只有網址加上 ?test 時才會載入（給 tools/smoke-test.html 使用）
// 規格見 HANDOFF_ANTIGRAVITY.md 3.4 規格五。這裡的函式名稱與回傳格式不可任意更改。
import { closeAll, panelOpen } from '../ui/panel.js';

export function setupTestApi(game) {
  const errors = [];
  const push = (msg) => errors.push(String(msg).slice(0, 500));
  const origErr = console.error.bind(console);
  console.error = (...a) => { push(a.map((x) => (x && x.stack) || x).join(' ')); origErr(...a); };
  addEventListener('error', (e) => push(e.message || e.error));
  addEventListener('unhandledrejection', (e) => push((e.reason && (e.reason.stack || e.reason.message)) || e.reason));

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const step = (n = 1) => {
    for (let i = 0; i < n; i++) { game.paused = false; game.lastT = performance.now() - 33; game.frame(); }
  };
  const state = () => {
    const p = game.player, gr = game.growth;
    return {
      running: !!game.running,
      scene: game.bgmScene ? game.bgmScene() : '',
      hp: p ? Math.round(p.hp * 10) / 10 : 0,
      maxHp: p ? p.maxHp : 0,
      food: p ? Math.round(p.food * 10) / 10 : 0,
      pos: p ? { x: +p.pos.x.toFixed(2), y: +p.pos.y.toFixed(2), z: +p.pos.z.toFixed(2) } : null,
      level: gr ? gr.d.level : 0,
      xp: gr ? gr.d.xp : 0,
      gold: game.inv ? game.inv.count('gold_coin') : 0,
      itemKinds: game.inv ? game.inv.slots.filter(Boolean).length : 0,
      panelOpen: panelOpen(),
      questions: game.quiz ? (game.quiz.all || game.quiz.questions || []).length : 0,
    };
  };

  window.__test = {
    version: 1,
    errors,
    ready: () => !!(game.quiz && document.getElementById('loading').classList.contains('hide')),
    state,
    step,
    async newGame({ seed = 12345, name = '測試員' } = {}) {
      closeAll();
      game.startNew(seed, { name });
      for (let i = 0; i < 80; i++) {
        step(2); await wait(100);
        const s = state();
        if (s.running && game.world.isReady(s.pos.x, s.pos.z) && game.growth && game.growth.d.campInit) break;
      }
      closeAll();
      return state();
    },
    // 出一題並自動作答；correct 決定答對或答錯。回傳 { shown, subject, type, correct }
    async quiz({ entry = 'ore', correct = true } = {}) {
      game.__testAnswer = correct ? '__test_right__' : '__test_wrong__';
      const before = game.quiz.record ? (game.quiz.record.history || []).length : 0;
      const r = await Promise.race([game.ask(entry), wait(5000).then(() => 'timeout')]);
      game.__testAnswer = null;
      if (r === 'timeout') { closeAll(); return { shown: false, error: 'timeout' }; }
      if (!r) return { shown: false, error: 'no-question' };
      return { shown: true, correct: r.correct, recorded: game.quiz.record ? (game.quiz.record.history || []).length > before : null };
    },
    // 存讀檔來回：序列化 → 重新讀入，比較關鍵數值
    roundTrip() {
      const before = state();
      const d = JSON.parse(JSON.stringify(game.serialize()));
      game.loadHandlers.forEach((h) => h(d));
      const after = state();
      return { ok: before.level === after.level && before.maxHp === after.maxHp && before.itemKinds === after.itemKinds, before, after, bytes: JSON.stringify(d).length };
    },
    // 打開某個畫面看會不會出錯：bag | char | skill | camp | shop | forge | dex | pause | settings
    async open(name) {
      closeAll();
      const g = game;
      const map = {
        bag: () => g.invUI && g.invUI.open('bag'),
        char: () => g.openCharacter(),
        skill: () => g.openSkills(),
        camp: () => g.openCamp(g.growth.d.camps[0]),
        shop: () => g.openShop(),
        forge: async () => (await import('../ui/forgeUI.js')).openForge(g),
        dex: () => g.openDex && g.openDex(),
        pause: async () => (await import('../ui/menu.js')).showPause(g),
        settings: async () => { const m = await import('../ui/menu.js'); m.showSettings ? m.showSettings(g) : m.showPause(g); },
      };
      if (!map[name]) return { ok: false, error: 'unknown' };
      const n = errors.length;
      try { await map[name](); } catch (e) { push(e.stack || e.message); }
      await wait(150);
      const ok = panelOpen() && errors.length === n;
      closeAll();
      return { ok };
    },
    give(id, count = 1) { return game.inv.add(id, count); },
    closeAll,
  };
}
