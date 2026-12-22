// 成長系統的資料：六項素質、技能樹、護符、強化費用（數值集中在這裡方便調整）

// 六項素質（名稱統一兩個字），初始都是 5
export const STATS = [
  { id: 'vit', name: '體力', desc: '最大生命值 +2' },
  { id: 'end', name: '耐力', desc: '最大體力值 +8（衝刺、翻滾更久）' },
  { id: 'str', name: '力量', desc: '重型武器傷害、負重上限 +2' },
  { id: 'dex', name: '敏捷', desc: '輕型武器傷害、翻滾無敵時間變長' },
  { id: 'int', name: '智慧', desc: '大絕量表累積 +5%、答對得到的經驗 +5%' },
  { id: 'luk', name: '幸運', desc: '小型魔物多掉素材、剝取次數變多' },
];
export const BASE_STAT = 5;

// 升到下一級需要的經驗值
export const xpNeed = (level) => 30 + 20 * (level - 1);

// 經驗值來源
export const XP = {
  correct: 8,        // 答對一題
  wrong: 2,          // 答錯也有一點點（鼓勵作答）
  boss: 120,         // 打倒大型魔物
  small: { fluffbun: 3, mudblob: 5, shadebat: 5 },
};

// 武器素質加成等級
export const GRADE = { S: 1.0, A: 0.8, B: 0.6, C: 0.4, D: 0.2 };

// 強化：+1～+10，每級傷害 +8%
export const ENH_MAX = 10;
export const ENH_BONUS = 0.08;
export function enhanceCost(itemId, level) {
  // level = 要升到的等級
  const need = {};
  if (level <= 3) need.iron_ingot = level + 1;
  else if (level <= 6) need.gold_ingot = level - 2;
  else need.diamond = level - 5;
  if (itemId.startsWith('moss_')) need.moss_shell = Math.ceil(level / 2);   // 苔岩系武器要加苔岩殼
  return need;
}

// 護符（名稱統一四個字），可以同時裝 2 個
export const CHARMS = {
  charm_heal: { name: '回春護符', desc: '答對題目時回復 3 點生命' },
  charm_mine: { name: '礦工護符', desc: '挖掘速度提升 25%' },
  charm_wise: { name: '學者護符', desc: '答對題目得到的經驗值 +50%' },
  charm_wind: { name: '疾風護符', desc: '體力回復速度提升 30%' },
};
export const CHARM_SLOTS = 2;

// 技能樹：每種武器三條分支，由下往上解鎖
// type：passive 被動、ult 大絕招、enh 大絕招強化；free：一開始就會
export const TREES = {
  sword: {
    name: '單手劍',
    branches: [
      { id: 'atk', name: '攻擊', nodes: [
        { id: 'sw_a1', name: '鋒利劍刃', type: 'passive', cost: 1, desc: '單手劍傷害提高 10%' },
        { id: 'sw_a2', name: '連段終結', type: 'passive', cost: 1, desc: '連續攻擊的第 3 下傷害提高 40%' },
        { id: 'sw_a3', name: '旋風迴斬', type: 'ult', cost: 0, free: true, desc: '旋轉一圈，對周圍 7 格內的魔物造成大量傷害' },
        { id: 'sw_a4', name: '迴斬強化', type: 'enh', cost: 2, desc: '旋風迴斬範圍變成 9 格、傷害提高 20%' },
      ] },
      { id: 'tec', name: '技巧', nodes: [
        { id: 'sw_t1', name: '弱點看破', type: 'passive', cost: 1, desc: '打中頭部（弱點）的傷害從 1.5 倍提高到 1.8 倍' },
        { id: 'sw_t2', name: '翻滾反擊', type: 'passive', cost: 1, desc: '翻滾後 1.5 秒內的下一擊必定爆擊' },
        { id: 'sw_t3', name: '疾風連刺', type: 'ult', cost: 2, desc: '對前方最近的一隻魔物連續突刺 5 下，單體傷害最高' },
        { id: 'sw_t4', name: '連刺強化', type: 'enh', cost: 2, desc: '疾風連刺變成 7 下' },
      ] },
      { id: 'grd', name: '守護', nodes: [
        { id: 'sw_g1', name: '堅毅之心', type: 'passive', cost: 1, desc: '受到的傷害再減少 5%' },
        { id: 'sw_g2', name: '喘息調整', type: 'passive', cost: 1, desc: '體力回復速度提高 25%' },
        { id: 'sw_g3', name: '守護劍陣', type: 'ult', cost: 2, desc: '張開劍陣 8 秒：受到的傷害只剩兩成，靠近的魔物每秒被劍陣反擊' },
        { id: 'sw_g4', name: '劍陣強化', type: 'enh', cost: 2, desc: '守護劍陣持續 12 秒，施放時回復 6 點生命' },
      ] },
    ],
  },
  hammer: { name: '重戰錘', locked: '拿到重戰錘之後開放（之後的版本加入）', branches: [] },
  bow: { name: '獵人弓', locked: '拿到獵人弓之後開放（之後的版本加入）', branches: [] },
  common: {
    name: '共同技能',
    branches: [
      { id: 'travel', name: '旅行', nodes: [
        { id: 'co_tp', name: '魔法傳送', type: 'skill', cost: 10, desc: '打開大地圖（M），點任何去過的地方就能直接傳送過去。冷卻 90 秒，和頭目戰鬥時不能用。（站在傳送點上互相傳送不用學這招）' },
      ] },
      { id: 'hotkey', name: '快捷欄', nodes: [
        { id: 'co_hk2', name: '快捷欄二', type: 'passive', cost: 1, desc: '技能快捷欄多 1 格（共 2 格）。一開始就有 1 格。' },
        { id: 'co_hk3', name: '快捷欄三', type: 'passive', cost: 3, desc: '技能快捷欄多 1 格（共 3 格）' },
        { id: 'co_hk4', name: '快捷欄四', type: 'passive', cost: 5, desc: '技能快捷欄多 1 格（共 4 格）' },
        { id: 'co_hk5', name: '快捷欄五', type: 'passive', cost: 7, desc: '技能快捷欄多 1 格（共 5 格）' },
      ] },
    ],
  },
  wisdom: {
    name: '智慧之道',
    branches: [
      { id: 'wis', name: '智慧', nodes: [
        { id: 'wi_1', name: '提示之光', type: 'passive', cost: 1, desc: '大絕招答題時，每天 3 次可以刪掉一個錯誤選項' },
        { id: 'wi_2', name: '量表充能', type: 'passive', cost: 1, desc: '一般攻擊累積大絕量表的速度提高 25%' },
        { id: 'wi_3', name: '連擊專注', type: 'passive', cost: 2, desc: '大絕招連續答對的加成上限從 2.0 倍提高到 2.5 倍' },
        { id: 'wi_4', name: '溫故知新', type: 'passive', cost: 2, desc: '答對錯題本裡的題目時，經驗值加倍' },
      ] },
    ],
  },
};

// 所有技能節點（id → 節點，附上所屬樹與前置技能）
export const NODES = {};
for (const [treeId, tree] of Object.entries(TREES)) {
  for (const br of tree.branches) {
    br.nodes.forEach((n, i) => { NODES[n.id] = { ...n, tree: treeId, branch: br.id, prev: i > 0 ? br.nodes[i - 1].id : null }; });
  }
}
export const ULT_OF_ENH = { sw_a4: 'sw_a3', sw_t4: 'sw_t3', sw_g4: 'sw_g3' };
