// 劇情與任務系統：載入序章與第一章資料、事件追蹤進度、對話與獎勵、存讀檔
import { openStoryPanel } from '../ui/storyUI.js';

export async function setupStory(game) {
  const [pRes, c1Res, c2Res, c3Res, c4Res, fnRes] = await Promise.all([
    fetch('data/story/prologue.json').then((r) => r.json()),
    fetch('data/story/chapter1.json').then((r) => r.json()),
    fetch('data/story/chapter2.json').then((r) => r.json()),
    fetch('data/story/chapter3.json').then((r) => r.json()),
    fetch('data/story/chapter4.json').then((r) => r.json()),
    fetch('data/story/finale.json').then((r) => r.json()),
  ]);
  const chapters = [pRes, c1Res, c2Res, c3Res, c4Res, fnRes];

  const state = {
    chapterIdx: 0,
    active: {}, // { questId: progress }
    done: {},   // { questId: true }
  };

  function currentChapter() {
    return chapters[Math.min(state.chapterIdx, chapters.length - 1)];
  }

  function isAvailable(q) {
    if (state.done[q.id] || state.active[q.id] !== undefined) return false;
    return (q.requires || []).every((reqId) => state.done[reqId]);
  }

  function initChapterDefaults() {
    const ch = currentChapter();
    if (!ch) return;
    // 若本章尚無任何進行中或已完成主線，自動開啟第一個無前置的主線任務
    const hasMain = ch.quests.some((q) => q.type === 'main' && (state.active[q.id] !== undefined || state.done[q.id]));
    if (!hasMain) {
      const first = ch.quests.find((q) => q.type === 'main' && !(q.requires || []).length);
      if (first) state.active[first.id] = 0;
    }
  }

  function syncCollectCounts() {
    const ch = currentChapter();
    if (!ch || !game.inv) return;
    for (const q of ch.quests) {
      if (state.active[q.id] !== undefined && q.goal && q.goal.type === 'collect') {
        const have = game.inv.count(q.goal.target);
        state.active[q.id] = Math.min(q.goal.count || 1, have);
      }
    }
  }

  function bumpQuest(type, matchFn, amount = 1) {
    const ch = currentChapter();
    if (!ch) return;
    for (const q of ch.quests) {
      if (state.active[q.id] === undefined) continue;
      if (!q.goal || q.goal.type !== type) continue;
      if (!matchFn(q.goal)) continue;
      const need = q.goal.count || 1;
      const prev = state.active[q.id];
      const next = Math.min(need, prev + amount);
      if (next !== prev) {
        state.active[q.id] = next;
        if (next >= need) {
          game.hud.toast(`任務目標達成！「${q.title}」可到營火堆領獎`, 'good');
        }
      }
    }
  }

  function startQuest(questId) {
    const ch = currentChapter();
    const q = ch && ch.quests.find((x) => x.id === questId);
    if (!q || !isAvailable(q)) return false;
    state.active[q.id] = 0;
    syncCollectCounts();
    game.hud.toast(`接取任務：${q.title}`, 'good');
    return true;
  }

  function markTalked(npcId) {
    bumpQuest('talk', (g) => g.target === npcId, 1);
  }

  function canClaim(q) {
    syncCollectCounts();
    const cur = state.active[q.id];
    return cur !== undefined && cur >= (q.goal.count || 1);
  }

  function claimReward(questId) {
    const ch = currentChapter();
    const q = ch && ch.quests.find((x) => x.id === questId);
    if (!q || !canClaim(q)) return false;

    const rw = q.reward || {};
    for (const it of rw.items || []) {
      game.inv.add(it.id, it.count || 1);
      if (game.hud.pickup) game.hud.pickup(it.id, it.count || 1);
    }
    if (rw.gold) game.inv.add('gold_coin', rw.gold);
    game.inv.changed();
    if (rw.xp && game.growth) game.growth.addXp(rw.xp, q.title);

    delete state.active[q.id];
    state.done[q.id] = true;
    game.audio.correct();
    game.hud.toast(`完成任務「${q.title}」！獲得獎勵！`, 'big');

    // 檢查本章主線是否全數完成，若是則推進下一章
    const mainDone = ch.quests.filter((x) => x.type === 'main').every((x) => state.done[x.id]);
    if (mainDone && state.chapterIdx + 1 < chapters.length) {
      state.chapterIdx++;
      initChapterDefaults();
      const nextCh = currentChapter();
      game.hud.toast(`開啟新章節：${nextCh.title}`, 'big');
    } else {
      // 自動開啟下一階段無條件可接的後續主線或通知
      const nextMain = ch.quests.find((x) => x.type === 'main' && isAvailable(x));
      if (nextMain) state.active[nextMain.id] = 0;
    }
    syncCollectCounts();
    return true;
  }

  // 訂閱遊戲事件（僅使用規格九介面）
  if (typeof game.on === 'function') {
    game.on('kill', (d) => bumpQuest('kill', (g) => d && g.target === d.key, 1));
    game.on('craft', (d) => bumpQuest('craft', (g) => d && g.target === d.id, 1));
    game.on('collect', () => syncCollectCounts());
    game.on('answer', (d) => {
      if (d && d.correct) bumpQuest('answer', (g) => g.target === 'any' || g.target === d.subject, 1);
    });
    game.on('biome', (d) => {
      if (!d) return;
      bumpQuest('reach', (g) => {
        if ((g.target === 'camp' || g.target === 'nest_moss') && d.biome === 'grass') return true;
        if (g.target === 'nest_snow' && d.biome === 'snow') return true;
        if (g.target === 'nest_lava' && d.biome === 'lava') return true;
        if (g.target === 'cave' && d.biome === 'cave') return true;
        return false;
      }, 1);
    });
    game.on('talk', (d) => {
      if (d && d.npc) markTalked(d.npc);
    });
    game.on('town', (d) => {
      if (d && d.id === 'spawn') bumpQuest('reach', (g) => g.target === 'village', 1);
    });
    game.on('ruin', (d) => {
      if (!d) return;
      const ruin = (game.ruins || []).find((r) => r.id === d.id);
      const bm = ruin ? ['grass', 'snow', 'lava'][ruin.biome] : null;
      bumpQuest('ruin', (g) => g.target === d.what && (!g.biome || g.biome === 'any' || g.biome === bm), 1);
    });
    game.on('pet', (d) => {
      if (!d) return;
      bumpQuest('pet', (g) => g.target === d.what && (!g.key || g.key === 'any' || g.key === d.key), 1);
    });
    game.on('core', (d) => {
      if (!d) return;
      bumpQuest('core', (g) => g.target === d.what && (!g.id || g.id === 'any' || g.id === d.id), 1);
    });
    game.on('finale', (d) => {
      if (d && d.what === 'clear') bumpQuest('finale', (g) => g.target === 'clear', 1);
    });
    game.on('level', (d) => {
      const ch = currentChapter();
      if (!ch || !d) return;
      for (const q of ch.quests) {
        if (state.active[q.id] !== undefined && q.goal && q.goal.type === 'level') {
          state.active[q.id] = Math.min(q.goal.count || 1, d.level || 1);
        }
      }
    });
  }

  // 存讀檔與新遊戲重置
  game.saveHandlers.push((d) => {
    d.story = {
      chapterIdx: state.chapterIdx,
      active: { ...state.active },
      done: { ...state.done },
    };
  });
  game.loadHandlers.push((d) => {
    const s = (d && d.story) || {};
    state.chapterIdx = Number.isInteger(s.chapterIdx) ? Math.min(s.chapterIdx, chapters.length - 1) : 0;
    state.active = { ...(s.active || {}) };
    state.done = { ...(s.done || {}) };
    initChapterDefaults();
    syncCollectCounts();
  });
  game.newGameHandlers.push(() => {
    state.chapterIdx = 0;
    state.active = {};
    state.done = {};
    initChapterDefaults();
  });

  initChapterDefaults();

  game.openStory = () => {
    // 打開營火堆劇情介面時，可視為抵達營火據點
    bumpQuest('reach', (g) => g.target === 'camp', 1);
    syncCollectCounts();
    openStoryPanel(game, chapters, state, {
      currentChapter,
      isAvailable,
      startQuest,
      markTalked,
      canClaim,
      claimReward,
    });
  };
}
