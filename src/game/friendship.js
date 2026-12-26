// 村民好感度：聊天、送禮、委託會增加好感；好感越高，折扣越多，還會收到特別委託、回禮與紀念禮物
import { ITEMS } from './items.js';
import { FISH } from './fishData.js';
import { openPanel, confirmBox, esc } from '../ui/panel.js';
import { iconURL } from '../ui/icons.js';
import { renderCats, matchCat } from '../ui/itemFilter.js';
import { hashName } from './villagerLook.js';

export const LEVELS = [
  { need: 0, name: '初次見面' }, { need: 15, name: '漸漸熟悉' }, { need: 40, name: '要好朋友' }, { need: 75, name: '知心好友' }, { need: 120, name: '最佳摯友' },
];
export const DISCOUNT = [0, 5, 10, 15, 20];                       // 每一級商店便宜百分之幾
const FOLD = ['', '九五折', '九折', '八五折', '八折'];
const GAIN = { chat: 1, love: 12, like: 6, ok: 3, quest: 6, questWrong: 2, special: 15, specialWrong: 8 };

// ---------- 禮物分類 ----------
const isFish = (id) => id === 'river_fish' || FISH.some((f) => f.id === id);
const GROUP = {
  flower: ['花草', (id) => id.startsWith('plant_') || ['petal_leaf', 'clover_leaf', 'sun_pollen'].includes(id)],
  meal: ['料理', (id) => id.startsWith('cook_') || ['bread', 'cooked_meat'].includes(id)],
  fish: ['魚類', isFish],
  crop: ['農產品', (id) => ['wheat_ear', 'wild_herb', 'mushroom', 'frost_berry', 'chili_pod', 'apple', 'fresh_milk', 'fresh_egg', 'bird_egg', 'honey_pot', 'honey_comb', 'rock_salt'].includes(id)],
  metal: ['礦物', (id) => ['coal', 'iron_ingot', 'gold_ingot', 'iron_ore', 'gold_ore', 'diamond', 'ore_scrap', 'moss_brick', 'quartz_chip', 'obsidian_chip', 'basalt_horn'].includes(id)],
  crystal: ['晶石', (id) => /crystal$|_gem$|_core$|_pearl$|amethyst|aurora_dust|quartz|ice_shard/.test(id)],
  fur: ['毛皮羽毛', (id) => /fur$|_wool$|_down$|feather$|_tail$|_plume?$|plum$|_wing$/.test(id)],
  farm: ['農牧用品', (id) => /_seed$|berry_shoot|shroom_spore|compost|animal_feed|leash/.test(id)],
};
// 每種職業喜歡的類別、最愛的候選（每個人依名字固定一樣）、想要的東西、會回送的東西
const TASTE = {
  村長: { like: ['meal', 'flower'], love: ['cook_herb_tea', 'cook_apple_pie', 'plant_sunflower'], want: [['apple', 5], ['log', 12], ['bread', 3], ['wild_herb', 4]], back: [['gold_coin', 8], ['map_piece', 1]], keep: 'charm_wise' },
  鐵匠: { like: ['metal', 'meal'], love: ['iron_ingot', 'gold_ingot', 'cooked_meat'], want: [['coal', 8], ['iron_ingot', 3], ['cobble', 30], ['log', 10]], back: [['iron_ingot', 2], ['coal', 6]], keep: 'charm_mine' },
  廚師: { like: ['crop', 'fish'], love: ['spot_fish', 'honey_pot', 'mushroom'], want: [['mushroom', 4], ['wheat_ear', 5], ['raw_meat', 4], ['apple', 5], ['silver_fish', 2]], back: [['cooked_meat', 3], ['bread', 4]], keep: 'charm_heal' },
  學者: { like: ['crystal', 'flower'], love: ['ice_crystal', 'plant_bellflower', 'cook_scholar_tea'], want: [['glass', 6], ['torch', 8], ['slime_ball', 3], ['wild_herb', 4]], back: [['mana_potion', 2], ['wisdom_gem', 1]], keep: 'charm_wise' },
  飼育員: { like: ['crop', 'fur', 'farm'], love: ['animal_feed', 'apple', 'fresh_milk'], want: [['animal_feed', 6], ['wheat_ear', 5], ['apple', 5], ['bun_fur', 3]], back: [['animal_feed', 6], ['leash', 1]], keep: 'charm_heal' },
  商人: { like: ['crystal', 'fur'], love: ['gold_ingot', 'gold_fish', 'bun_fur'], want: [['bun_fur', 3], ['slime_ball', 3], ['iron_ingot', 3], ['log', 12]], back: [['gold_coin', 10], ['map_piece', 1]], keep: 'charm_wind' },
  獵戶: { like: ['meal', 'fur'], love: ['cooked_meat', 'cook_herb_tea', 'cook_apple_pie'], want: [['stick', 16], ['cooked_meat', 3], ['torch', 8], ['log', 12]], back: [['raw_meat', 4], ['gold_coin', 8]], keep: 'charm_wind' },
  旅館老闆: { like: ['meal', 'crop'], love: ['cook_honey_milk', 'bread', 'plant_yellowbud'], want: [['bun_fur', 3], ['planks', 20], ['apple', 5], ['torch', 8]], back: [['bread', 4], ['mana_potion', 2]], keep: 'charm_heal' },
  農夫: { like: ['farm', 'meal'], love: ['compost', 'cook_herb_bread', 'cook_salt_fish'], want: [['raw_meat', 4], ['log', 12], ['stick', 16], ['silver_fish', 2]], back: [['wheat_seed', 6], ['compost', 3]], keep: 'charm_wind' },
  牧場主人: { like: ['farm', 'crop'], love: ['animal_feed', 'wheat_ear', 'cook_milk_porridge'], want: [['animal_feed', 6], ['log', 12], ['wheat_ear', 5], ['wild_herb', 4]], back: [['fresh_milk', 2], ['animal_feed', 6]], keep: 'charm_heal' },
  村民: { like: ['flower', 'meal', 'crop'], love: ['apple', 'plant_sunflower', 'plant_yellowbud', 'bread', 'silver_fish', 'cook_honey_toast', 'soft_wool', 'cook_apple_pie'], want: [['apple', 5], ['raw_meat', 4], ['log', 10], ['torch', 8], ['mushroom', 4], ['bun_fur', 3]], back: [['apple', 4], ['gold_coin', 6]], keep: 'charm_wind' },
  旅人: { like: ['crystal', 'meal'], love: ['moon_fish'], want: [['torch', 8], ['bat_wing', 2], ['bread', 3]], back: [['map_piece', 1], ['mana_potion', 2]], keep: 'charm_wise' },
};
const STORY_LOVE = { elder: 'cook_herb_tea', smith: 'gold_ingot', chef: 'honey_pot', scholar: 'cook_scholar_tea', keeper: 'fresh_milk', merchant: 'cook_chili_soup', traveler: 'moon_fish' };
// 劇情角色平常說的話（好感低 → 高）
const STORY_LINES = {
  elder: ['我是青苔村的長老，慢慢走、慢慢看，村子歡迎你。', '年紀大了，最喜歡坐在廣場喝杯熱茶。', '看著你一天天長大，我真替你高興。'],
  smith: ['想要好武器？先拿好素材來！', '爐火一點起來，我就忘了時間。', '你的裝備交給我，我一定用最好的手藝。'],
  chef: ['肚子餓了嗎？出發前要吃飽喔！', '我正在研究新菜，聞到香味了嗎？', '有你當第一個試吃的人，我做菜更有勁了！'],
  scholar: ['你好，要不要來翻翻錯題本？', '每次弄懂一題，晶核就亮一點點。', '跟你討論題目，是我一天最開心的時候。'],
  keeper: ['嘿！你有好好照顧你的夥伴嗎？', '魔物寶寶最喜歡溫柔的人了。', '夥伴們一看到你就開心，我也是！'],
  merchant: ['雪地裡趕路，一盞燈比什麼都重要。', '商隊走過很多地方，還是這裡的熱湯最好喝。', '你是我在雪原上最信得過的朋友。'],
  traveler: ['……風裡有晶核的聲音，你聽見了嗎？', '月光照在湖面上的時候，會有特別的魚。', '你一直沒有停下腳步。這樣很好。'],
};
const WARM = ['你來啦！今天想聊什麼？', '看到你真開心！', '有你這個朋友真好！'];
const SAY = {
  love: ['哇！這是我最喜歡的東西！你怎麼知道的？', '太棒了，我會好好珍惜它的！'],
  like: ['好棒的禮物，謝謝你！', '這個我很喜歡，謝謝！'],
  ok: ['謝謝你想到我。', '你真有心，謝謝。'],
};
const pick = (a) => a[Math.floor(Math.random() * a.length)];

export function setupFriendship(game) {
  const F = game.friends = { d: {}, owed: [] };
  game.saveHandlers.push((d) => { d.friends = F.d; d.friendOwed = F.owed; });
  game.loadHandlers.push((d) => { F.d = d.friends || {}; F.owed = d.friendOwed || [];
    // 獵戶原本每個村鎮各一位，現在是同一位福克斯：留下好感最高的那份
    for (const k of Object.keys(F.d)) if (k.endsWith(':hunter:1') && k !== 'all:hunter:1') { const o = F.d[k], a = F.d['all:hunter:1']; if (!a || o.p > a.p) F.d['all:hunter:1'] = o; delete F.d[k]; }
  });
  game.newGameHandlers.push(() => { F.d = {}; F.owed = []; });

  const rec = (n) => {
    const f = F.d[n.fid] ||= { p: 0, lv: 0 };
    f.name = n.name; f.role = n.role; f.town = n.type === 'hunter' ? '每個村鎮' : n.t.name; f.job = n.job;
    if (n.story) f.story = n.story;
    return f;
  };
  const taste = (n) => TASTE[n.job] || TASTE.村民;
  const loveOf = (n) => { const list = taste(n).love; return STORY_LOVE[n.story] || list[hashName(n.fid) % list.length]; };
  F.level = (n) => (F.d[n.fid] ? F.d[n.fid].lv : 0);
  F.reaction = (n, id) => (id === loveOf(n) ? 'love' : taste(n).like.some((g) => GROUP[g][1](id)) ? 'like' : 'ok');
  const itemName = (id) => (ITEMS[id] ? ITEMS[id].name : id);

  // 給東西；背包放不下的先寄放，下次聊天再拿
  function give(list) {
    const txt = [];
    for (const [id, n] of list) {
      if (!ITEMS[id]) continue;
      const left = game.inv.add(id, n) || 0;
      if (n - left > 0) game.hud.pickup && game.hud.pickup(id, n - left);
      if (left > 0) F.owed.push([id, left]);
      txt.push(`${itemName(id)}×${n}`);
    }
    if (F.owed.length) game.hud.toast('背包滿了，剩下的先由村民保管，整理好再來聊天就能拿', 'warn');
    return txt.join('、');
  }

  function levelReward(n, lv) {
    return [null, [['gold_coin', 5], ['mana_potion', 1]], [['gold_coin', 10], ['map_piece', 1]], [['gold_coin', 15], ['wisdom_gem', 1]], [['diamond', 2], [taste(n).keep, 1]]][lv];
  }
  function add(n, pts) {
    const f = rec(n);
    f.p = Math.min(LEVELS[4].need, f.p + pts);
    while (f.lv < 4 && f.p >= LEVELS[f.lv + 1].need) {
      f.lv++;
      const got = give(levelReward(n, f.lv));
      game.hud.toast(`💖 和${n.name}變成「${LEVELS[f.lv].name}」了！收到 ${got}`, 'big');
      const all = Object.values(F.d);
      game.stats.unlock('friend1');
      if (all.filter((x) => x.lv >= 2).length >= 5) game.stats.unlock('friend5');
      if (f.lv === 4) game.stats.unlock('friendmax');
    }
  }

  // ---------- 對話用 ----------
  F.greet = (n) => {
    const f = rec(n);
    if (F.owed.length) { const o = F.owed; F.owed = []; give(o); }
    if (f.c !== game.day) { f.c = game.day; add(n, GAIN.chat); }
  };
  F.line = (n) => {
    const lv = F.level(n);
    if (STORY_LINES[n.story]) return STORY_LINES[n.story][Math.floor(Math.random() * Math.min(3, lv + 1))];
    return lv >= 2 && Math.random() < 0.4 ? WARM[Math.min(2, lv - 2)] : null;
  };
  F.bar = (n) => bar(rec(n));
  F.quest = (n, correct) => add(n, correct ? GAIN.quest : GAIN.questWrong);
  F.shopOff = (n) => (['shop', 'foreign', 'hunter'].includes(n.type) ? DISCOUNT[F.level(n)] : 0);
  F.freeInn = (n) => F.level(n) >= 2;
  F.buttons = (n) => {
    const f = rec(n), out = [];
    out.push(f.g === game.day ? ['', '🎁 今天送過禮物了'] : ['gift', '🎁 送禮物']);
    if (f.lv >= 1 && special(n)) out.push(['special', '⭐ 特別委託']);
    if (f.lv >= 2 && (f.r === undefined || game.day - f.r >= 2)) out.push(['back', '🎀 收下回禮']);
    return out;
  };
  F.takeBack = (n) => {
    const f = rec(n);
    if (f.lv < 2 || (f.r !== undefined && game.day - f.r < 2)) return null;
    f.r = game.day;
    return `這是我準備的小禮物，請收下！（${give([pick(taste(n).back)])}）`;
  };

  // ---------- 特別委託：帶東西來，再答一題 ----------
  function special(n) {
    const f = rec(n);
    if (f.sd !== undefined && game.day - f.sd < 2) return null;
    if (!f.req) f.req = pick(taste(n).want).slice();
    return f.req;
  }
  F.openSpecial = (n, back) => {
    const f = rec(n), req = special(n);
    if (!req) return back();
    const [id, need] = req, gold = 12 + f.lv * 3;
    const have = game.inv.count(id), ok = have >= need;
    const p = openPanel(`<h2>⭐ ${esc(n.name)}的特別委託</h2>
      <p style="font-size:17px">可以幫我帶 <b>${esc(itemName(id))} ${need} 個</b>來嗎？順便請教你一個問題！</p>
      <div class="book-item fr-need"><div class="slot"><img src="${iconURL(id)}"></div><div>背包裡有 <b style="color:${ok ? '#8f8' : '#fb8'}">${have}</b> / ${need} 個<div class="e">答對：${gold} 金幣＋智慧晶石。答錯：${Math.floor(gold / 2)} 金幣。</div></div></div>
      <div class="row" style="justify-content:flex-end"><button class="btn gray" data-a="no">再等等</button><button class="btn green" data-a="ok" ${ok ? '' : 'disabled'}>交給${esc(n.name)}</button></div>`);
    p.querySelector('[data-a=no]').onclick = () => { p.close(); back(); };
    p.querySelector('[data-a=ok]').onclick = async () => {
      p.close();
      const r = await game.ask('villager', { title: `${n.name}的特別委託`, reward: `${gold} 金幣＋智慧晶石` });
      if (!r || game.inv.count(id) < need) return;
      game.inv.remove(id, need);
      f.req = null; f.sd = game.day;
      give(r.correct ? [['gold_coin', gold], ['wisdom_gem', 1]] : [['gold_coin', Math.floor(gold / 2)]]);
      add(n, r.correct ? GAIN.special : GAIN.specialWrong);
      back(r.correct ? '東西收到了，問題也解開了，你真厲害！' : '東西收到了，謝謝你！那個問題我們下次再一起想。');
    };
  };

  // ---------- 送禮 ----------
  const giftable = (s) => s && s.dur === undefined && ITEMS[s.id] && !ITEMS[s.id].durability && !/^(shard_|egg_|charm_)/.test(s.id)
    && !['gold_coin', 'treasure_map', 'map_piece', 'blueprint', 'wisdom_gem'].includes(s.id) && matchGear(s.id);
  const matchGear = (id) => !['armor', 'shield', 'accessory', 'backpack', 'weapon', 'tool', 'charm'].includes(ITEMS[id].type);
  F.openGift = (n, back) => {
    const f = rec(n), filt = { cat: 'all' };
    const p = openPanel(`<h2>🎁 送禮物給${esc(n.name)}</h2><p class="fr-hint">${hint(n, f)}</p><div class="cat-row" id="gfCats"></div><div id="gfBody" class="fr-gifts"></div>
      <div class="row" style="justify-content:flex-end"><button class="btn gray" id="gfBack">返回</button></div>`);
    p.querySelector('#gfBack').onclick = () => { p.close(); back(); };
    const render = () => {
      const ids = [...new Set(game.inv.slots.filter(giftable).map((s) => s.id))];
      renderCats(p.querySelector('#gfCats'), ids, filt, render);
      const show = ids.filter((id) => matchCat(filt.cat, id));
      p.querySelector('#gfBody').innerHTML = show.map((id) => {
        const k = (f.known || {})[id];
        return `<button class="fr-gift" data-id="${id}"><img src="${iconURL(id)}"><span>${esc(itemName(id))} ×${game.inv.count(id)}</span>${k ? `<i>${{ love: '💖', like: '😊', ok: '🙂' }[k]}</i>` : ''}</button>`;
      }).join('') || '<p class="muted">背包裡沒有適合當禮物的東西。花草、料理、魚和素材都可以送。</p>';
      p.querySelectorAll('[data-id]').forEach((b) => b.onclick = async () => {
        const id = b.dataset.id;
        if (((game.shopData && game.shopData.sell[id]) || 0) >= 8 && !(await confirmBox(`「${itemName(id)}」很珍貴，確定要送給${n.name}嗎？`, '送出去'))) return;
        if (f.g === game.day || !game.inv.count(id)) return;
        p.close();
        game.inv.remove(id, 1);
        const k = F.reaction(n, id);
        f.g = game.day; (f.known ||= {})[id] = k;
        game.audio.pickup && game.audio.pickup();
        add(n, GAIN[k]);
        back(`${pick(SAY[k])}（好感 +${GAIN[k]}）`);
      });
    };
    render();
  };
  function hint(n, f) {
    const likes = taste(n).like.map((g) => GROUP[g][0]).join('、'), known = f.known && f.known[loveOf(n)] === 'love';
    return `喜歡：${likes}。最愛：${f.lv >= 1 || known ? `<b>${esc(itemName(loveOf(n)))}</b>` : '？？？（變熟以後就會知道）'}。一天可以送一次。`;
  }

  // ---------- 圖鑑 ----------
  F.dexHTML = () => {
    const list = Object.entries(F.d);
    if (!list.length) return '<p>還沒有認識任何村民。走進村鎮，對著村民按「使用」聊聊天吧！</p>';
    const towns = {};
    for (const [fid, f] of list) (towns[f.town] ||= []).push([fid, f]);
    return `<p>認識了 ${list.length} 位村民，其中 ${list.filter(([, f]) => f.lv >= 2).length} 位是要好朋友以上。每天聊天、送禮、完成委託都會增加好感。</p>`
      + Object.entries(towns).map(([t, fs]) => `<h3 style="margin:10px 0 6px">🏘️ ${esc(t)}</h3>` + fs.sort((a, b) => b[1].p - a[1].p).map(([fid, f]) =>
        `<div class="book-item"><b style="font-size:19px">${esc(f.name)}</b> <span class="muted">${esc(f.role)}</span>${bar(f)}<div class="e">${hint({ fid, job: f.job, story: f.story }, f)}${f.g === game.day ? '' : ' <span style="color:#ffe28a">今天還沒送禮。</span>'}</div></div>`).join('')).join('');
  };
}

function bar(f) {
  const next = LEVELS[f.lv + 1], base = LEVELS[f.lv].need;
  const pc = next ? Math.round((f.p - base) / (next.need - base) * 100) : 100;
  return `<div class="fr-bar"><span class="fr-hearts">${'♥'.repeat(f.lv)}<i>${'♥'.repeat(4 - f.lv)}</i></span><b>${LEVELS[f.lv].name}</b><span class="fr-prog"><i style="width:${pc}%"></i></span><span class="muted">${next ? `還差 ${next.need - f.p}` : '滿了'}</span></div>`;
}
export const foldName = (off) => FOLD[DISCOUNT.indexOf(off)] || '';
