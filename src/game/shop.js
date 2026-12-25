// 雜貨攤：買基本食物與耗材、把身上的東西賣掉換金幣（越稀有越貴）
import { ITEMS } from './items.js';
import { B } from '../engine/blocks.js';
import { openPanel, confirmBox, esc } from '../ui/panel.js';
import { iconURL } from '../ui/icons.js';
import { renderCats, matchCat } from '../ui/itemFilter.js';
import { foldName } from './friendship.js';

let SHOP = { buy: [], sell: {} };

// 稀有度：依收購價分四級（顏色跟圖鑑一樣好認）
const RARITY = [
  { min: 25, name: '珍貴', color: '#ffc94a' },
  { min: 8, name: '稀有', color: '#7ab8ff' },
  { min: 2, name: '少見', color: '#7ee08a' },
  { min: 0, name: '普通', color: '#b8bcc6' },
];
export const rarityOf = (id) => {
  const v = SHOP.sell[id] || 0;
  return RARITY.find((r) => v >= r.min);
};

// 一個物品現在值多少金幣（工具依耐久度打折）
export function unitValue(stack) {
  const base = SHOP.sell[stack.id];
  if (!base) return 0;
  const it = ITEMS[stack.id];
  if (it && it.durability && stack.dur !== undefined) return Math.floor(base * Math.max(0.2, stack.dur / it.durability));
  return base;
}
const priceText = (v) => (v >= 1 ? `${Math.round(v * 100) / 100} 金幣` : `${Math.round(1 / v)} 個換 1 金幣`);

// 算出「最多賣 n 個」實際要拿走幾個、換到多少金幣（小數價格時多出來的留著）
function quote(v, n) {
  const coins = Math.floor(n * v + 1e-9);
  if (coins <= 0) return { coins: 0, use: 0 };
  return { coins, use: Math.min(n, Math.ceil(coins / v - 1e-9)) };
}

// 背包放不放得下
function canFit(inv, id, count) {
  const max = inv.maxStack(id);
  let room = 0;
  for (const s of inv.slots) {
    if (!s) room += max;
    else if (s.id === id && !s.dur) room += max - s.count;
    if (room >= count) return true;
  }
  return room >= count;
}

function itemDesc(id) {
  const it = ITEMS[id];
  if (!it) return '';
  if (it.food) return `吃了恢復飽食度 ${it.food}`;
  if (id === 'torch') return '放在地上照亮四周，洞窟必備';
  if (id === 'coal') return '熔煉爐的燃料，也能做火把';
  if (id === 'bed') return '晚上睡覺跳過夜晚，也是重生點';
  if (it.desc) return it.desc;
  return '';
}

// 出生地附近已經有某種方塊（線上世界別人放過）就直接沿用，不重複擺
export function findNearBlock(world, sx, sz, id, r = 6) {
  for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) {
    const x = sx + dx, z = sz + dz, s = world.surfaceY(x, z);
    for (let y = s - 3; y <= s + 2; y++) if (world.getBlock(x, y, z) === id) return { x, y, z };
  }
  return null;
}

export async function setupShop(game) {
  try { SHOP = await (await fetch('data/shop.json')).json(); } catch (e) { console.warn('讀不到商店價格表', e); }
  game.shopData = SHOP;

  // 出生地旁邊擺一座雜貨攤（舊存檔也會補上）
  game.addUpdater(() => {
    if (game.shopPos || !game.world || !game.spawn || game.dead) return;
    const sx = Math.floor(game.spawn.x), sz = Math.floor(game.spawn.z);
    if (!game.world.isReady(sx - 6, sz - 6) || !game.world.isReady(sx + 6, sz + 6)) return;
    const had = findNearBlock(game.world, sx, sz, B.SHOP);
    if (had) { game.shopPos = had; return; }
    for (const [dx, dz] of [[3, 0], [0, 3], [-3, 0], [0, -3], [3, 3], [-3, -3]]) {
      const x = sx + dx, z = sz + dz;
      const y = game.world.surfaceY(x, z);
      const below = game.world.getBlock(x, y - 1, z);
      if (y <= 0 || y >= 62 || below === B.WATER || below === B.LAVA || below < 0) continue;
      if (game.world.getBlock(x, y, z) !== B.AIR) continue;
      game.world.setBlock(x, y, z, B.SHOP);
      game.shopPos = { x, y, z };
      setTimeout(() => game.hud.toast('出生地旁邊有一座「雜貨攤」（紅白條紋屋頂），右鍵可以買食物、賣素材！', 'good'), 4000);
      return;
    }
    game.shopPos = { x: sx, y: 0, z: sz, none: true };   // 找不到空地就算了，玩家還是可以自己做
  });
  game.saveHandlers.push((d) => { d.shopPos = game.shopPos || null; });
  game.loadHandlers.push((d) => { game.shopPos = d.shopPos || null; });
  game.newGameHandlers.push(() => { game.shopPos = null; game.inv.add('gold_coin', 10); });

  game.openShop = (off, who) => openShop(game, off, who);
  // 獵戶的攤子：只賣當地小型魔物掉的戰利品（城市的獵戶還有洞窟的），不收購
  game.openHunter = (off, who, town) => openShop(game, off, who, {
    title: `獵戶的戰利品攤`, goods: lootGoods(game, town.biome, town.kind === 'city'),
    hint: `這裡賣的是${town.name}附近小型魔物身上的戰利品${town.kind === 'city' ? '，還有從洞窟帶回來的' : ''}。不同地形的村莊，賣的東西不一樣；自己打魔物拿最省錢！`,
  });
}

// 礦石和晶石不算戰利品，要自己去挖
const NOT_LOOT = new Set(['cobble', 'coal', 'iron_ore', 'gold_ore', 'diamond', 'ice_crystal', 'fire_crystal', 'thunder_crystal', 'wisdom_gem']);
const LOOT_RATE = 3;   // 賣價是收購價的幾倍（打八折後仍比收購價高，不能買進賣出賺錢）

const LOOT_PRICE = { magma_drop: 16, vine_rope: 8 };   // 這兩樣加工後比較值錢，要賣貴一點才不會被拿來賺價差

// 某種地形的小型魔物會掉的東西：[{ id, count, price, desc }]，便宜的排前面
export function lootGoods(game, biome, cave) {
  const from = new Map();
  for (const d of Object.values(game.mobs.defs.small)) {
    if (d.creature && d.size !== 'small') continue;   // 中型生物的素材要自己打
    if (!(d.biomes || []).includes(biome) && !(cave && d.cave)) continue;
    for (const [id] of d.drops || []) {
      if (NOT_LOOT.has(id) || !ITEMS[id] || !SHOP.sell[id]) continue;
      if (!from.has(id)) from.set(id, []);
      from.get(id).push(d.name);
    }
  }
  return [...from].map(([id, who]) => ({
    id, count: 1, price: LOOT_PRICE[id] || Math.max(3, Math.ceil(SHOP.sell[id] * LOOT_RATE)),
    desc: `${who.slice(0, 3).join('、')}${who.length > 3 ? `等 ${who.length} 種魔物` : ''}會掉`,
  })).sort((a, b) => a.price - b.price);
}

// off：村民好感折扣（便宜百分之幾），who：是哪位商人；買越多份越省，總價不足 1 金幣的部分進位
// only：專賣店（{ title, goods, hint }），只賣不收
function openShop(game, off = 0, who = '', only = null) {
  const stock = (only ? only.goods : SHOP.buy).filter((b) => ITEMS[b.id]);
  const cost = (price, q) => Math.max(1, Math.ceil(price * q * (100 - off) / 100 - 1e-9));
  let tab = 'buy';
  const filt = { buy: { cat: 'all' }, sell: { cat: 'all' } };
  const inv = game.inv;
  const p = openPanel(`<h2>${only ? only.title : '雜貨攤'}</h2>
    <div class="row" style="justify-content:space-between;align-items:center">
      <div class="row" ${only ? 'style="display:none"' : ''}><button class="btn small" id="shBuy">買東西</button><button class="btn small gray" id="shSell">賣東西</button></div>
      <div class="shop-coin"><img src="${iconURL('gold_coin')}"> <b id="shCoin"></b> 金幣</div>
    </div>
    ${only ? `<p class="muted">${esc(only.hint)}</p>` : ''}
    ${off ? `<p class="fr-hint">💖 ${esc(who)}給你${foldName(off)}：原價 × ${100 - off}%，不滿 1 金幣的部分算 1 金幣，一次買 5 份更划算！</p>` : ''}
    <div class="cat-row" id="shCats" style="margin-top:8px"></div>
    <div id="shBody" class="shop-list"></div>
    <div class="row" style="justify-content:flex-end"><button class="btn gray" id="shClose">離開</button></div>`, { cls: 'wide' });
  const $ = (s) => p.querySelector(s);
  const toast = (t, k) => game.hud.toast(t, k);

  const row = (id, title, sub, right) => {
    const r = rarityOf(id);
    return `<div class="shop-row"><img class="shop-ico" src="${iconURL(id)}">
      <div class="shop-name"><b>${title}</b> <span class="shop-tag" style="color:${r.color};border-color:${r.color}">${r.name}</span><div class="muted">${sub}</div></div>
      <div class="shop-btns">${right}</div></div>`;
  };

  const render = () => {
    $('#shCoin').textContent = inv.count('gold_coin');
    $('#shBuy').className = `btn small${tab === 'buy' ? '' : ' gray'}`;
    $('#shSell').className = `btn small${tab === 'sell' ? '' : ' gray'}`;
    const coins = inv.count('gold_coin');
    if (tab === 'buy') {
      const goods = stock;
      renderCats($('#shCats'), goods.map((b) => b.id), filt.buy, render);
      $('#shBody').innerHTML = goods.map((b, i) => !matchCat(filt.buy.cat, b.id) ? '' : row(b.id,
        `${esc(ITEMS[b.id].name)}${b.count > 1 ? ` ×${b.count}` : ''}`, esc(b.desc ? `${b.desc}・身上有 ${inv.count(b.id)} 個` : itemDesc(b.id)),
        `<span class="shop-price">${cost(b.price, 1) < b.price ? `<s class="muted">${b.price}</s> ` : ''}${cost(b.price, 1)} 金幣</span>
         <button class="btn small green" data-buy="${i}" data-q="1" ${coins < cost(b.price, 1) ? 'disabled' : ''}>買</button>
         <button class="btn small" data-buy="${i}" data-q="5" ${coins < cost(b.price, 5) ? 'disabled' : ''}>買 5 份${off ? `（${cost(b.price, 5)}）` : ''}</button>`)).join('');
      return;
    }
    // 賣東西：可疊的同物品合在一起，工具一件一件列
    const groups = [];
    inv.slots.forEach((s, i) => {
      if (!s || s.id === 'gold_coin' || !SHOP.sell[s.id]) return;
      if (s.dur !== undefined) groups.push({ id: s.id, count: 1, slot: i, v: unitValue(s) });
      else {
        const g = groups.find((x) => x.id === s.id && x.slot === undefined);
        if (g) g.count += s.count; else groups.push({ id: s.id, count: s.count, v: unitValue(s) });
      }
    });
    groups.sort((a, b) => b.v - a.v);
    renderCats($('#shCats'), groups.map((g) => g.id), filt.sell, render);
    $('#shBody').innerHTML = (groups.map((g, i) => {
      if (!matchCat(filt.sell.cat, g.id)) return '';
      const one = quote(g.v, 1), all = quote(g.v, g.count);
      const dur = g.slot !== undefined ? `（耐久 ${Math.round(inv.slots[g.slot].dur / ITEMS[g.id].durability * 100)}%）` : '';
      const btns = g.slot !== undefined
        ? `<button class="btn small" data-sell="${i}" data-n="1" ${all.coins ? '' : 'disabled'}>賣掉（${all.coins}）</button>`
        : `${g.v >= 1 ? `<button class="btn small" data-sell="${i}" data-n="1">賣 1 個</button>` : ''}
           <button class="btn small" data-sell="${i}" data-n="${g.count}" ${all.coins ? '' : 'disabled'}>全部賣（${all.coins}）</button>`;
      return row(g.id, `${esc(ITEMS[g.id].name)} ×${g.count}${dur}`, `收購價：${priceText(g.v)}${!all.coins ? `，數量不夠換 1 金幣` : ''}`, btns);
    }).join('') || `<p class="muted">${groups.length ? '這一類沒有商人想收的東西。' : '背包裡沒有商人想收的東西。'}</p>`)
      + '<p class="muted">越稀有的東西賣得越貴：普通 → 少見 → 稀有 → 珍貴。泥土、工作台這類東西商人不收；工具和裝備依剩下的耐久度打折。</p>';
    $('#shBody').querySelectorAll('[data-sell]').forEach((b) => b.onclick = () => sell(groups[b.dataset.sell], Number(b.dataset.n)));
  };

  const buy = (b, q) => {
    const total = cost(b.price, q), n = b.count * q;
    if (inv.count('gold_coin') < total) return toast('金幣不夠', 'warn');
    if (!canFit(inv, b.id, n)) return toast('背包滿了，先整理一下', 'warn');
    inv.remove('gold_coin', total);
    inv.add(b.id, n);
    game.audio.pickup && game.audio.pickup();
    toast(`買了 ${ITEMS[b.id].name} ×${n}（-${total} 金幣）`, 'good');
    render();
  };

  const sell = async (g, n) => {
    if (!g) return;
    const it = ITEMS[g.id];
    if (g.slot !== undefined) {
      const s = inv.slots[g.slot];
      if (!s || s.id !== g.id) return render();
      const coins = unitValue(s);
      if (!(await confirmBox(`確定要把「${it.name}」賣掉嗎？可以換到 ${coins} 金幣，賣掉就拿不回來了。${s.cards ? '（插著的卡片會先收回卡冊）' : ''}`, '賣掉'))) return;
      if (game.cards) game.cards.strip(s);
      inv.slots[g.slot] = null;
      inv.add('gold_coin', coins);
      finish(it.name, 1, coins);
      return;
    }
    const { coins, use } = quote(g.v, Math.min(n, inv.count(g.id)));
    if (!coins) return;
    if (g.v >= 8 && use > 1 && !(await confirmBox(`確定要賣掉 ${use} 個「${it.name}」嗎？這是${rarityOf(g.id).name}素材，鍛造裝備可能用得到。`, '賣掉'))) return;
    inv.remove(g.id, use);
    const left = inv.add('gold_coin', coins);
    if (left > 0) { inv.remove('gold_coin', coins - left); inv.add(g.id, use); toast('背包滿了，放不下金幣', 'warn'); return render(); }
    finish(it.name, use, coins);
  };
  const finish = (name, n, coins) => {
    game.audio.craft && game.audio.craft();
    toast(`賣掉 ${name} ×${n}，得到 ${coins} 金幣`, 'good');
    render();
  };

  p.querySelector('#shBody').addEventListener('click', (e) => {
    const b = e.target.closest('[data-buy]');
    if (b && !b.disabled) buy(stock[b.dataset.buy], Number(b.dataset.q));
  });
  $('#shBuy').onclick = () => { tab = 'buy'; render(); };
  $('#shSell').onclick = () => { tab = 'sell'; render(); };
  $('#shClose').onclick = () => p.close();
  render();
}
