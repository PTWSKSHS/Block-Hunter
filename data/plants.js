// 野外植物資料（主執行緒與 Worker 共用，所以用 JS 檔而不是 JSON）
// 規格見 HANDOFF_ANTIGRAVITY.md 規格十二。名稱三個字。
//   id       英文小寫代號（不可重複，方塊會叫 plant_<id>）
//   name     名稱（三個字）
//   biome    'grass' 草原、'snow' 雪原、'lava' 熔岩、'cave' 洞窟（地底洞穴的地面）
//   density  每一格地面長出這種植物的機率（0～0.12；同一區全部加起來不要超過 0.25）
//   light    會發光（0～15，0 = 不發光）
//   pattern  16 格寬的像素圖（由上往下，最後一列貼地；'.' 是透明）
//   palette  pattern 裡每個字母的顏色
//   drops    打掉時掉落：[{ id, min, max, chance }]；不寫就掉落植物本身
//   self     有 drops 時是否也掉落植物本身（可以拿去種在別處當裝飾）
export const PLANTS = [
  {
    id: 'tallgrass', name: '青草叢', biome: 'grass', density: 0.1,
    pattern: [
      '.....a.......a..',
      '..a..a...a...a..',
      '..a..ab..a..ba..',
      '..ab.ab..ab.ba..',
      '.bab.ab.bab.bab.',
      '.bab.abbbab.bab.',
      '.babbabbbabbbab.',
      'bbabbabbbabbbabb',
    ],
    palette: { a: '#8ad860', b: '#4a9a3a' },
    drops: [{ id: 'wild_herb', min: 1, max: 1, chance: 0.08 }],
  },
  {
    id: 'yellowbud', name: '小黃花', biome: 'grass', density: 0.012,
    pattern: [
      '.....pppp.......',
      '....ppccpp......',
      '....ppccpp......',
      '.....pppp.......',
      '.......s........',
      '.......s..l.....',
      '.....l.s.ll.....',
      '.....llsll......',
      '.......s........',
      '.......s........',
    ],
    palette: { p: '#ffd83a', c: '#e07a1a', s: '#3a8a30', l: '#5ab848' },
  },
  {
    id: 'bellflower', name: '紫鈴花', biome: 'grass', density: 0.008,
    pattern: [
      '.......s........',
      '......ss........',
      '.....pps..s.....',
      '....pppp..ss....',
      '....p..p.pps....',
      '.........pppp...',
      '.......s.p..p...',
      '......ls........',
      '.......sl.......',
      '.......s........',
    ],
    palette: { p: '#b070e8', s: '#3a8a30', l: '#5ab848' },
  },
  {
    id: 'wildwheat', name: '野麥叢', biome: 'grass', density: 0.005,
    pattern: [
      '..y....y....y...',
      '.yy...yy...yy...',
      '.yy...yy...yy...',
      '..yy...yy...yy..',
      '..s....s....s...',
      '..s....s....s...',
      '..s...s.s...s...',
      '.s....s..s...s..',
      '.s...s...s....s.',
    ],
    palette: { y: '#f0c850', s: '#b8a050' },
    drops: [{ id: 'wheat_ear', min: 1, max: 2, chance: 1 }],
  },
  {
    id: 'frostgrass', name: '冰晶草', biome: 'snow', density: 0.03, light: 4,
    pattern: [
      '.......a........',
      '...a...a...a....',
      '...ab.aba.ab....',
      '..aab.aba.abb...',
      '..abb.abb.abb...',
      '.aabbaabbaabb...',
      '.abbbabbbabbb...',
    ],
    palette: { a: '#e8fbff', b: '#7fd8f0' },
  },
  {
    id: 'frostberry', name: '冰莓叢', biome: 'snow', density: 0.008,
    pattern: [
      '.....gghgg......',
      '...gghrgghg.....',
      '..ghrgghgrhg....',
      '..gghgrghggg....',
      '.ghrggghgrgg....',
      '..gghgrghggh....',
      '...ggh.s.hg.....',
      '.......s........',
    ],
    palette: { g: '#4a8a7a', h: '#6ab0a0', r: '#7ce4ff', s: '#5a4a3a' },
    drops: [{ id: 'frost_berry', min: 1, max: 3, chance: 1 }],
  },
  {
    id: 'flameflower', name: '火焰花', biome: 'lava', density: 0.015, light: 6,
    pattern: [
      '.......y........',
      '......yoy.......',
      '.....yoroy......',
      '.....orrro......',
      '......oro.......',
      '.......s........',
      '......ls........',
      '.......sl.......',
      '.......s........',
    ],
    palette: { y: '#ffe060', o: '#ff8a20', r: '#e83a1a', s: '#5a3a2a', l: '#8a5a3a' },
  },
  {
    id: 'chilibush', name: '辣椒叢', biome: 'lava', density: 0.008,
    pattern: [
      '.....gghgg......',
      '...gghrgghg.....',
      '..ghrrgghrhg....',
      '..gghrrghrgg....',
      '.ghggrhggrgg....',
      '..gghgrghggh....',
      '...ggh.s.hg.....',
      '.......s........',
    ],
    palette: { g: '#6a7a3a', h: '#8a9a4a', r: '#e84830', s: '#5a3a2a' },
    drops: [{ id: 'chili_pod', min: 1, max: 2, chance: 1 }],
  },
  {
    id: 'drygrass', name: '枯草叢', biome: 'lava', density: 0.04,
    pattern: [
      '...a........a...',
      '...a..a.....a...',
      '..ab..a..a..ab..',
      '..ab.ab..a..ab..',
      '.bab.ab.bab.bab.',
      '.babbabbbab.bab.',
      'bbabbabbbabbbabb',
    ],
    palette: { a: '#c8a060', b: '#8a6a3a' },
    drops: [{ id: 'stick', min: 1, max: 1, chance: 0.2 }],
  },
  {
    id: 'glowshroom', name: '螢光菇', biome: 'cave', density: 0.06, light: 9,
    pattern: [
      '....cccccc......',
      '...ccdccdcc.....',
      '..cccccccccc....',
      '..cdccccccdc....',
      '.....ssss.......',
      '.....ssss.......',
      '.....ssss.......',
      '....ssssss......',
    ],
    palette: { c: '#5ae8c8', d: '#d8fff4', s: '#e8e0c8' },
    drops: [{ id: 'mushroom', min: 1, max: 1, chance: 1 }],
    self: true,
  },
];
