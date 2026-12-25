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
  charm_rage: { name: '狂暴護符', desc: '攻擊力 +12%' },
  charm_tundra: { name: '冰原護符', desc: '防禦 +6%，在雪原冰峰體力回復也比較快' },
  charm_magma: { name: '熔岩護符', desc: '攻擊力 +8%，岩漿的灼傷也比較輕' },
  charm_storm: { name: '雷霆護符', desc: '攻擊力 +5%、生命上限 +2，體力回復速度提升 30%' },
  charm_shade: { name: '暗影護符', desc: '生命上限 +4，夜晚看得比較清楚' },
};
export const CHARM_SLOTS = 2;

// 技能樹：每種武器三條分支，由下往上解鎖
// type：passive 被動、ult 大絕招、enh 大絕招強化；free：一開始就會
export const TREES = {
  sword: {
    name: '單手劍',
    weapons: '單手劍、雙刃刀、突刺劍、長刃刀、騎士槍、鐵拳套',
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
  hammer: {
    name: '重戰錘',
    weapons: '雙手劍、重戰斧、重戰錘、長柄戟、流星錘',
    branches: [
      { id: 'atk', name: '攻擊', nodes: [
        { id: 'ha_a1', name: '沉重打擊', type: 'passive', cost: 1, desc: '重戰錘類武器傷害提高 10%' },
        { id: 'ha_a2', name: '蓄力大師', type: 'passive', cost: 1, desc: '重戰錘類武器蓄力時間縮短 25%' },
        { id: 'ha_a3', name: '震地衝擊', type: 'ult', cost: 0, free: true, desc: '高高躍起往地面重擊，震波打中周圍 7.5 格內所有魔物' },
        { id: 'ha_a4', name: '震地強化', type: 'enh', cost: 2, desc: '震地衝擊範圍變成 9.5 格、傷害提高 20%' },
      ] },
      { id: 'tec', name: '技巧', nodes: [
        { id: 'ha_t1', name: '破甲重擊', type: 'passive', cost: 1, desc: '拿重戰錘類武器打大型魔物時，傷害提高 15%' },
        { id: 'ha_t2', name: '暈眩專家', type: 'passive', cost: 1, desc: '打出暈眩的機率提高 50%' },
        { id: 'ha_t3', name: '旋風重錘', type: 'ult', cost: 2, desc: '掄著武器原地轉 3 圈，每一圈都打中周圍 5 格內的魔物' },
        { id: 'ha_t4', name: '重錘強化', type: 'enh', cost: 2, desc: '旋風重錘變成轉 5 圈' },
      ] },
      { id: 'grd', name: '守護', nodes: [
        { id: 'ha_g1', name: '鐵壁身軀', type: 'passive', cost: 1, desc: '受到的傷害再減少 5%' },
        { id: 'ha_g2', name: '背水一戰', type: 'passive', cost: 1, desc: '生命低於三成時，重戰錘類武器傷害提高 25%' },
        { id: 'ha_g3', name: '震天戰吼', type: 'ult', cost: 2, desc: '大吼一聲：10 秒內攻擊力變成 1.5 倍，並把周圍的小型魔物震退' },
        { id: 'ha_g4', name: '戰吼強化', type: 'enh', cost: 2, desc: '震天戰吼持續 15 秒，施放時回復 6 點生命' },
      ] },
    ],
  },
  bow: {
    name: '獵人弓',
    weapons: '獵人弓、十字弩、大彈弓',
    branches: [
      { id: 'atk', name: '攻擊', nodes: [
        { id: 'bo_a1', name: '精準射擊', type: 'passive', cost: 1, desc: '獵人弓類武器傷害提高 10%' },
        { id: 'bo_a2', name: '快速拉弓', type: 'passive', cost: 1, desc: '獵人弓類武器蓄力時間縮短 25%' },
        { id: 'bo_a3', name: '流星箭雨', type: 'ult', cost: 0, free: true, desc: '朝天空射出一把箭，箭雨落在前方（會自動瞄準最近的魔物），打中 6 格內所有魔物' },
        { id: 'bo_a4', name: '箭雨強化', type: 'enh', cost: 2, desc: '流星箭雨範圍變成 8 格、傷害提高 20%' },
      ] },
      { id: 'tec', name: '技巧', nodes: [
        { id: 'bo_t1', name: '弱點獵手', type: 'passive', cost: 1, desc: '用獵人弓類武器打中頭部（弱點）的傷害從 1.5 倍提高到 1.8 倍' },
        { id: 'bo_t2', name: '節省彈藥', type: 'passive', cost: 1, desc: '射擊時有 30% 機率不消耗箭或彈丸' },
        { id: 'bo_t3', name: '貫穿光箭', type: 'ult', cost: 2, desc: '射出一道光箭，直線貫穿前方 22 格內的所有魔物' },
        { id: 'bo_t4', name: '光箭強化', type: 'enh', cost: 2, desc: '貫穿光箭傷害提高 30%，被射中的魔物會暈眩' },
      ] },
      { id: 'grd', name: '守護', nodes: [
        { id: 'bo_g1', name: '輕盈步伐', type: 'passive', cost: 1, desc: '翻滾消耗的體力減少 25%' },
        { id: 'bo_g2', name: '遠距優勢', type: 'passive', cost: 1, desc: '離魔物 8 格以上時，獵人弓類武器傷害提高 15%' },
        { id: 'bo_g3', name: '束縛陷阱', type: 'ult', cost: 2, desc: '在腳下張開藤蔓陷阱：周圍 6 格內的魔物被綁住 4 秒，趁機拉開距離' },
        { id: 'bo_g4', name: '陷阱強化', type: 'enh', cost: 2, desc: '束縛陷阱綁住 6 秒，施放時回復 6 點生命' },
      ] },
    ],
  },
  magic: {
    name: '魔法杖',
    weapons: '魔法杖',
    branches: [
      { id: 'atk', name: '攻擊', nodes: [
        { id: 'ma_a1', name: '魔力增幅', type: 'passive', cost: 1, desc: '魔力彈和魔法技能的威力提高 15%' },
        { id: 'ma_a2', name: '快速詠唱', type: 'passive', cost: 1, desc: '魔法技能的冷卻時間縮短 25%' },
        { id: 'ma_a3', name: '隕石天降', type: 'ult', cost: 0, free: true, desc: '召喚巨大隕石落在前方（會自動瞄準最近的魔物），打中 5.5 格內所有魔物' },
        { id: 'ma_a4', name: '隕石強化', type: 'enh', cost: 2, desc: '隕石天降範圍變成 7 格、傷害提高 25%' },
      ] },
      { id: 'ele', name: '元素', nodes: [
        { id: 'ma_e1', name: '火球術', type: 'skill', cost: 1, desc: '射出火球，撞到魔物或方塊就爆炸，打中 3.5 格內的魔物（魔力 18，冷卻 3 秒）' },
        { id: 'ma_e2', name: '冰霜新星', type: 'skill', cost: 2, desc: '以自己為中心放出寒氣，周圍 5.5 格的魔物受傷並被凍住 3 秒（魔力 25，冷卻 10 秒）' },
        { id: 'ma_e3', name: '雷霆落擊', type: 'skill', cost: 2, desc: '天上的雷打中附近 16 格內最近的 4 隻魔物，有機會打暈（魔力 30，冷卻 8 秒）' },
        { id: 'ma_e4', name: '元素精通', type: 'passive', cost: 3, desc: '魔法威力再提高 20%；火球爆炸變大、凍住更久、雷霆打 6 隻' },
      ] },
      { id: 'grd', name: '守護', nodes: [
        { id: 'ma_g1', name: '魔力泉源', type: 'passive', cost: 1, desc: '魔力上限 +30，自然恢復快 30%' },
        { id: 'ma_g2', name: '治癒術', type: 'skill', cost: 2, desc: '回復生命（6 點＋智慧加成）。拿什麼武器都能用（魔力 25，冷卻 12 秒）' },
        { id: 'ma_g3', name: '魔法護盾', type: 'skill', cost: 2, desc: '8 秒內受到的傷害減半（魔力 30，冷卻 20 秒）' },
        { id: 'ma_g4', name: '冥想', type: 'passive', cost: 2, desc: '站著不動時魔力恢復快 50%；答對題目多回 15 點魔力' },
      ] },
    ],
  },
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
