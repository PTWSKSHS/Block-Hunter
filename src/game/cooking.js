// 料理系統核心：註冊新食材與料理、烹煮扣料、食用回血與加成計時、存讀檔
import { ITEMS, registerItems } from './items.js';
import { openCookingPanel } from '../ui/cookingUI.js';

const ING_ICON = {
  mushroom: { shape: 'apple', color: '#a87c56' },
  wild_herb: { shape: 'apple', color: '#62b858' },
  honey_pot: { shape: 'gem', color: '#f0b843' },
  wheat_ear: { shape: 'stick', color: '#e6c860' },
  fresh_egg: { shape: 'lump', color: '#f5efe0' },
  river_fish: { shape: 'meat', color: '#68b0d8' },
  frost_berry: { shape: 'apple', color: '#7ce4ff' },
  chili_pod: { shape: 'apple', color: '#e84830' },
  rock_salt: { shape: 'crystal', color: '#eef5fa' },
  fresh_milk: { shape: 'lump', color: '#ffffff' },
};

export async function setupCooking(game) {
  const res = await fetch('data/cooking.json');
  const data = await res.json();

  // 註冊新食材與全部料理到物品表
  const toRegister = [];
  for (const ing of data.newIngredients || []) {
    if (!ITEMS[ing.id]) {
      toRegister.push({
        id: ing.id,
        name: ing.name,
        type: ing.edible ? 'food' : 'material',
        food: ing.edible ? 2 : undefined,
        rarity: 1,
        desc: ing.desc,
        icon: ING_ICON[ing.id] || { shape: 'lump', color: '#88c966' },
      });
    }
  }
  const recipeMap = {};
  for (const r of data.recipes || []) {
    recipeMap[r.id] = r;
    if (!ITEMS[r.id]) {
      toRegister.push({
        id: r.id,
        name: r.name,
        type: 'food',
        food: r.food,
        heal: r.heal,
        effects: r.effects,
        rarity: r.rarity || 1,
        desc: r.desc,
        icon: { shape: r.station === 'pot' ? 'meat' : 'bread', color: r.rarity >= 3 ? '#ffd257' : '#f0a850' },
      });
    }
  }
  registerItems(toRegister);

  const state = {
    discovered: {},
    activeBuffs: [], // [{ type, value, left }]
  };

  let prevDefense = 0;
  function syncBuffs() {
    const b = game.buff || (game.buff = { attack: 0, defense: 0, stamina: 0, dig: 0, xp: 0, cold: false, heat: false });
    b.attack = 0;
    b.defense = 0;
    b.stamina = 0;
    b.dig = 0;
    b.xp = 0;
    b.cold = false;
    b.heat = false;

    for (const ef of state.activeBuffs) {
      if (ef.type === 'cold') b.cold = true;
      else if (ef.type === 'heat') b.heat = true;
      else if (ef.type === 'attack' || ef.type === 'defense' || ef.type === 'stamina' || ef.type === 'dig' || ef.type === 'xp') {
        const ratio = (ef.value || 0) / 100;
        if (ratio > b[ef.type]) b[ef.type] = ratio;
      }
    }
    if (b.defense !== prevDefense) {
      prevDefense = b.defense;
      if (game.updateArmor) game.updateArmor();
    }
  }

  function applyEffects(effects = []) {
    for (const ef of effects) {
      const idx = state.activeBuffs.findIndex((x) => x.type === ef.type);
      const item = { type: ef.type, value: ef.value || 1, left: ef.duration || 60 };
      if (idx >= 0) state.activeBuffs[idx] = item;
      else state.activeBuffs.push(item);
    }
    syncBuffs();
  }

  function canCook(recipe) {
    return recipe.ingredients.every((ing) => game.inv.count(ing.id) >= ing.count);
  }

  function cookDish(recipeId) {
    const r = recipeMap[recipeId];
    if (!r || !canCook(r)) {
      game.hud.toast('食材不夠，沒辦法烹煮這道料理', 'warn');
      return false;
    }
    // 預留一格確認放得下
    for (const ing of r.ingredients) game.inv.remove(ing.id, ing.count);
    const left = game.inv.add(r.id, 1);
    if (left > 0) {
      // 背包滿了退還食材
      for (const ing of r.ingredients) game.inv.add(ing.id, ing.count);
      game.hud.toast('背包已經滿了，清出空間再煮菜吧！', 'warn');
      return false;
    }
    game.inv.changed();
    const firstTime = !state.discovered[r.id];
    state.discovered[r.id] = true;
    game.audio.craft();
    if (game.emit) game.emit('craft', { id: r.id });
    game.hud.toast(firstTime ? `新料理登錄圖鑑！「${r.name}」完成！` : `煮好了「${r.name}」！`, 'good');
    return true;
  }

  function eatDish(recipeId) {
    const r = recipeMap[recipeId];
    if (!r || game.inv.count(r.id) < 1) {
      game.hud.toast('背包裡沒有這道料理', 'warn');
      return false;
    }
    game.inv.remove(r.id, 1);
    game.inv.changed();
    if (game.player) {
      game.player.food = Math.min(game.player.maxFood, game.player.food + (r.food || 0));
      if (r.heal) game.player.hp = Math.min(game.player.maxHp, game.player.hp + r.heal);
    }
    applyEffects(r.effects || []);
    game.audio.eat();
    game.hud.toast(`享用了「${r.name}」！飽食 +${r.food}${r.heal ? `、生命 +${r.heal}` : ''}`, 'good');
    return true;
  }

  // 從快捷欄吃料理時也套用回血與加成
  if (typeof game.eat === 'function') {
    const origEat = game.eat.bind(game);
    game.eat = () => {
      const s = game.inv.held;
      let it = s && ITEMS[s.id];
      if (!it || it.type !== 'food') {
        const slot = game.inv.slots.find((x) => x && ITEMS[x.id] && ITEMS[x.id].type === 'food');
        it = slot ? ITEMS[slot.id] : null;
      }
      const r = it && recipeMap[it.id];
      if (!r) return origEat();
      if (game.player.food >= game.player.maxFood && !r.heal && !(r.effects && r.effects.length)) {
        game.hud.toast('現在還很飽');
        return;
      }
      eatDish(r.id);
    };
  }

  // 每幀更新加成倒數與持續回血
  game.addUpdater((dt) => {
    if (!state.activeBuffs.length) return;
    let changed = false;
    for (let i = state.activeBuffs.length - 1; i >= 0; i--) {
      const ef = state.activeBuffs[i];
      if (ef.type === 'regen' && game.player && game.player.hp < game.player.maxHp) {
        game.player.hp = Math.min(game.player.maxHp, game.player.hp + (ef.value || 1) * 0.25 * dt);
      }
      ef.left -= dt;
      if (ef.left <= 0) {
        state.activeBuffs.splice(i, 1);
        changed = true;
      }
    }
    if (changed) syncBuffs();
  });

  // 存讀檔與新遊戲重置
  game.saveHandlers.push((d) => {
    d.cooking = {
      discovered: { ...state.discovered },
      activeBuffs: state.activeBuffs.map((b) => ({ ...b })),
    };
  });
  game.loadHandlers.push((d) => {
    const c = (d && d.cooking) || {};
    state.discovered = { ...(c.discovered || {}) };
    state.activeBuffs = Array.isArray(c.activeBuffs) ? c.activeBuffs.map((b) => ({ ...b })) : [];
    syncBuffs();
  });
  game.newGameHandlers.push(() => {
    state.discovered = {};
    state.activeBuffs = [];
    syncBuffs();
  });

  game.openCooking = () => openCookingPanel(game, state, data, { canCook, cookDish, eatDish });
}
