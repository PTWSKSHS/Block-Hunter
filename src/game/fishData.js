// 魚的資料
//   where   coast 海岸、swamp 沼澤、grass 草原與一般水域、snow 雪原、cave 地底、lava 岩漿
//   rarity  1 普通、2 少見、3 稀有；time / rain：只在這個時候出現（day、night；下雨時）
//   size    體長範圍（公分）
export const FISH = [
  { id: 'river_fish', name: '清溪鮮魚', where: ['grass', 'snow', 'cave'], rarity: 1, size: [12, 28], fact: '魚用鰓呼吸：水流過鰓的時候，溶在水裡的氧氣會進到血液裡。' },
  { id: 'silver_fish', name: '銀鱗鯽魚', color: '#c8d4e0', where: ['grass'], rarity: 1, size: [10, 24], fact: '魚身體兩側有「側線」，可以感覺到水流和震動。' },
  { id: 'spot_fish', name: '花斑鱸魚', color: '#7a9a4a', where: ['grass'], rarity: 2, rain: true, size: [25, 55], fact: '鱸魚會吃小魚和蝦子，在食物鏈裡屬於消費者。' },
  { id: 'gold_fish', name: '金冠鯉魚', color: '#ffb83a', where: ['grass'], rarity: 3, time: 'day', size: [40, 85], fact: '魚鱗上有一圈一圈的紋路，可以用來估計年齡，就像樹木的年輪。' },
  { id: 'moon_fish', name: '月光銀魚', color: '#b8c8ff', where: ['grass'], rarity: 3, time: 'night', size: [30, 60], fact: '夜行性動物在晚上活動，可以避開白天的天敵，也減少搶食物的對手。' },
  { id: 'frost_fish', name: '冰晶鱒魚', color: '#8ae0f0', where: ['snow'], rarity: 1, size: [15, 35], fact: '冰會浮在水面上，像蓋了一層被子，底下的水不容易結冰，魚才能過冬。' },
  { id: 'fluff_fish', name: '雪絨胖魚', color: '#f0f4ff', where: ['snow'], rarity: 2, size: [20, 45], fact: '住在寒冷地方的動物，常常有厚厚的脂肪幫忙保暖。' },
  { id: 'aurora_fish', name: '極光彩魚', color: '#7affc0', where: ['snow'], rarity: 3, time: 'night', size: [35, 70], fact: '極光是太陽送來的帶電粒子，撞上高空的大氣而發出的光。' },
  { id: 'blind_fish', name: '洞穴盲魚', color: '#e8c0c0', where: ['cave'], rarity: 1, size: [6, 14], fact: '長期住在黑暗洞穴的魚，有些眼睛已經退化，改用側線感覺四周。' },
  { id: 'lamp_fish', name: '螢燈小魚', color: '#9aff6a', where: ['cave'], rarity: 2, size: [8, 20], fact: '有些住在黑暗深海的魚會自己發光，用來引誘獵物或尋找同伴。' },
  { id: 'ember_fish', name: '火紋熱魚', color: '#ff7a3a', where: ['lava'], rarity: 1, size: [15, 40], fact: '真實世界沒有魚能住在岩漿裡；不過深海熱泉旁邊，真的住著許多特別的生物。' },
  { id: 'magma_fish', name: '熔甲巨魚', color: '#c03a2a', where: ['lava'], rarity: 3, size: [60, 120], fact: '岩漿冷卻變硬以後會形成火成岩，例如玄武岩和安山岩。' },
  { id: 'reef_fish', name: '珊瑚小魚', color: '#ff9a4a', where: ['coast'], rarity: 1, size: [6, 16], fact: '珊瑚是動物，不是植物。許多小魚靠珊瑚礁躲避敵人、找食物。' },
  { id: 'glide_fish', name: '藍翼飛魚', color: '#4a90e0', where: ['coast'], rarity: 2, size: [18, 35], fact: '飛魚有寬大的胸鰭，躍出水面後可以在空中滑翔，躲開追來的大魚。' },
  { id: 'spear_fish', name: '長槍旗魚', color: '#3a5a9a', where: ['coast'], rarity: 3, size: [120, 260], fact: '旗魚的身體是流線型，可以減少水的阻力，所以游得很快。' },
  { id: 'mud_fish', name: '泥灘跳魚', color: '#a08a5a', where: ['swamp'], rarity: 1, size: [6, 14], fact: '彈塗魚的皮膚保持濕潤時也能吸收氧氣，所以退潮後還能在泥灘上活動。' },
  { id: 'beard_fish', name: '長鬚鯰魚', color: '#5a6a5a', where: ['swamp'], rarity: 2, time: 'night', size: [30, 70], fact: '鯰魚嘴邊的鬚可以感覺氣味和味道，在混濁的水裡也找得到食物。' },
];
export const RARITY_NAME = { 1: '普通', 2: '少見', 3: '稀有' };
export const WHERE_NAME = { coast: '海岸的海水', swamp: '沼澤的水', grass: '草原的湖水', snow: '雪原的湖水', cave: '地底的水', lava: '熔岩荒地的岩漿' };
export const fishWhen = (f) => f.where.map((w) => WHERE_NAME[w]).join('、') + (f.time === 'night' ? '，只在晚上' : f.time === 'day' ? '，只在白天' : '') + (f.rain ? '，只在下雨時' : '');
