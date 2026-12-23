// 農作物資料（主執行緒與 Worker 共用，不能 import three）
//   grow   要「濕潤」多久才會成熟（遊戲秒，一天 600 秒）
//   light  'sun' 要曬得到太陽、'shade' 要在陰暗的地方（頭上有遮蔽）
//   home   適合的氣候：在那個區域長得快一半（0 草原、1 雪原、2 熔岩）
//   art    成熟的樣子（16 格寬，最後一列貼地）；f 是果實，小時候會畫成葉子
export const CROPS = [
  {
    key: 'wheat', name: '小麥', seed: 'wheat_seed', give: 'wheat_ear', min: 2, max: 3, grow: 420, light: 'sun', home: 0,
    fact: '植物行光合作用，需要陽光、水和二氧化碳，製造出養分和氧氣。',
    pal: { f: '#f0c850', s: '#b8a050', l: '#7ab84a' },
    art: ['..f...f...f...f.', '.fff.fff.fff.fff', '.fff.fff.fff.fff', '..f...f...f...f.', '.fff.fff.fff.fff', '..s...s...s...s.', '..s...s...s...s.', '..sl..s..ls...s.', '..s..ls...s..ls.', '..sl..s...sl..s.', '..s...sl..s...s.', '..s...s...s...s.'],
  },
  {
    key: 'herb', name: '香草', seed: 'herb_seed', give: 'wild_herb', min: 2, max: 3, grow: 300, light: 'sun', home: 0,
    fact: '葉子是植物製造養分的地方，葉片表面的氣孔可以讓氣體和水分進出。',
    pal: { f: '#d0a8f0', s: '#387d3b', l: '#6ee072' },
    art: ['...f.......f....', '..fff.....fff...', '...l...f...l....', '.llsll.f.llsll..', '...s..fff..s....', '.llsll.l.llsll..', '...s.llsll.s....', '.llsll.s.llsll..', '...sllllllls....', '....lllslll.....', '......lsl.......', '.......s........'],
  },
  {
    key: 'berry', name: '冰莓', seed: 'berry_shoot', give: 'frost_berry', min: 2, max: 3, grow: 540, light: 'sun', home: 1,
    fact: '生物有適應環境的本領：冰莓喜歡寒冷，種在雪原長得比較快。',
    pal: { f: '#7ce4ff', s: '#6a4a32', l: '#4aa878' },
    art: ['.....llll.......', '...llllflll.....', '..llfllllllll...', '..lllllllfllll..', '.llllfllllllfl..', '.lflllllflllll..', '.llllllllllfll..', '..llfllllfllll..', '...llllllllll...', '.....sslss......', '......ss........', '......ss........'],
  },
  {
    key: 'chili', name: '辣椒', seed: 'chili_seed', give: 'chili_pod', min: 2, max: 3, grow: 540, light: 'sun', home: 2,
    fact: '辣椒的花授粉以後，子房會長大變成果實，裡面藏著種子。',
    pal: { f: '#e84830', s: '#3a7a30', l: '#5ab848' },
    art: ['......lll.......', '....lllslll.....', '..lllllslllll...', '..l.fl.s.lf.l...', '....f.lsl.f.....', '..l.f..s..f.l...', '.llll.lsl.llll..', '..f...lsl...f...', '..f....s....f...', '..f....s....f...', '.......s........', '.......s........'],
  },
  {
    key: 'shroom', name: '菇菇', seed: 'shroom_spore', give: 'mushroom', min: 2, max: 3, grow: 360, light: 'shade', home: -1,
    fact: '菇類是真菌，不是植物：沒有葉綠素，不行光合作用，喜歡陰暗潮濕的地方。',
    pal: { f: '#c08a5a', s: '#f0e4d0', l: '#dcc8a8' },
    art: ['.......fff......', '......fffff.....', '.....fffffff....', '.....ffsffsf....', '..ff....s.......', '.ffff...s..fff..', 'ffsfff..s.fffff.', '..s.....s...s...', '..s.....s...s...', '..s.....s...s...'],
  },
];
export const CROP_STAGES = 3;          // 0 幼苗、1 長大中、2 成熟
export const MID_AT = 0.4;             // 長到四成變成「長大中」
export const stageOf = (c, t) => (t >= c.grow ? 2 : t >= c.grow * MID_AT ? 1 : 0);
