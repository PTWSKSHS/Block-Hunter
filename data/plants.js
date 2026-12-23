// 野外植物資料（主執行緒與 Worker 共用，所以用 JS 檔而不是 JSON）
// 規格見 HANDOFF_ANTIGRAVITY.md A24。名稱三個字。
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
    "id": "tallgrass",
    "name": "青草叢",
    "biome": "grass",
    "density": 0.1,
    "pattern": [
      ".....a.......a..",
      "..a..a...a...a..",
      "..a..ab..a..ba..",
      "..ab.ab..ab.ba..",
      ".bab.ab.bab.bab.",
      ".bab.abbbab.bab.",
      ".babbabbbabbbab.",
      "bbabbabbbabbbabb"
    ],
    "palette": {
      "a": "#8ad860",
      "b": "#4a9a3a"
    },
    "drops": [
      {
        "id": "wild_herb",
        "min": 1,
        "max": 1,
        "chance": 0.08
      }
    ]
  },
  {
    "id": "yellowbud",
    "name": "小黃花",
    "biome": "grass",
    "density": 0.012,
    "pattern": [
      ".....pppp.......",
      "....ppccpp......",
      "....ppccpp......",
      ".....pppp.......",
      ".......s........",
      ".......s..l.....",
      ".....l.s.ll.....",
      ".....llsll......",
      ".......s........",
      ".......s........"
    ],
    "palette": {
      "p": "#ffd83a",
      "c": "#e07a1a",
      "s": "#3a8a30",
      "l": "#5ab848"
    }
  },
  {
    "id": "bellflower",
    "name": "紫鈴花",
    "biome": "grass",
    "density": 0.008,
    "pattern": [
      ".......s........",
      "......ss........",
      ".....pps..s.....",
      "....pppp..ss....",
      "....p..p.pps....",
      ".........pppp...",
      ".......s.p..p...",
      "......ls........",
      ".......sl.......",
      ".......s........"
    ],
    "palette": {
      "p": "#b070e8",
      "s": "#3a8a30",
      "l": "#5ab848"
    }
  },
  {
    "id": "wildwheat",
    "name": "野麥叢",
    "biome": "grass",
    "density": 0.01,
    "pattern": [
      "..y....y....y...",
      ".yy...yy...yy...",
      ".yy...yy...yy...",
      "..yy...yy...yy..",
      "..s....s....s...",
      "..s....s....s...",
      "..s...s.s...s...",
      ".s....s..s...s..",
      ".s...s...s....s."
    ],
    "palette": {
      "y": "#f0c850",
      "s": "#b8a050"
    },
    "drops": [
      {
        "id": "wheat_ear",
        "min": 1,
        "max": 2,
        "chance": 1.0
      }
    ]
  },
  {
    "id": "nectarflower",
    "name": "蜜露花",
    "biome": "grass",
    "density": 0.012,
    "pattern": [
      "...ppp....ppp...",
      "..ppcpp..ppcpp..",
      "...ppp....ppp...",
      "....s......s....",
      "....s..ll..s....",
      "....sl.ss.ls....",
      ".....ssssss.....",
      ".......ss.......",
      ".......ss......."
    ],
    "palette": {
      "p": "#ff9ed2",
      "c": "#ffd83a",
      "s": "#3a8a30",
      "l": "#66c952"
    },
    "drops": [
      {
        "id": "honey_pot",
        "min": 1,
        "max": 1,
        "chance": 1.0
      }
    ],
    "self": true
  },
  {
    "id": "honeysuckle",
    "name": "蜜糖花",
    "biome": "grass",
    "density": 0.008,
    "light": 2,
    "pattern": [
      ".......s........",
      "......ss........",
      ".....pps..s.....",
      "....pppp..ss....",
      "....p..p.pps....",
      ".........pppp...",
      ".......s.p..p...",
      "......ls........",
      ".......sl.......",
      ".......s........"
    ],
    "palette": {
      "p": "#ffe878",
      "s": "#4a963c",
      "l": "#7be064"
    },
    "drops": [
      {
        "id": "honey_pot",
        "min": 1,
        "max": 2,
        "chance": 1.0
      }
    ],
    "self": true
  },
  {
    "id": "herbsprout",
    "name": "香草芽",
    "biome": "grass",
    "density": 0.015,
    "pattern": [
      "..l..........l..",
      ".lll...ll...lll.",
      "..lll.llll.lll..",
      "...llllllllll...",
      "....llssssll....",
      "..lll.ssss.lll..",
      "......ssss......",
      ".....ssssss....."
    ],
    "palette": {
      "l": "#6ee072",
      "s": "#387d3b"
    },
    "drops": [
      {
        "id": "wild_herb",
        "min": 1,
        "max": 2,
        "chance": 1.0
      }
    ],
    "self": true
  },
  {
    "id": "cloverpatch",
    "name": "幸運草",
    "biome": "grass",
    "density": 0.012,
    "pattern": [
      "....gg....gg....",
      "...gggg..gggg...",
      "....gg.dd.gg....",
      "...gg.dddd.gg...",
      "..gggg.ss.gggg..",
      "...gg..ss..gg...",
      ".......ss.......",
      "......ssss......"
    ],
    "palette": {
      "g": "#4db853",
      "d": "#8ef584",
      "s": "#2e7534"
    },
    "drops": [
      {
        "id": "clover_leaf",
        "min": 1,
        "max": 1,
        "chance": 0.7
      }
    ],
    "self": true
  },
  {
    "id": "sunflower",
    "name": "向陽花",
    "biome": "grass",
    "density": 0.008,
    "light": 3,
    "pattern": [
      ".....pppp.......",
      "....ppccpp......",
      "....ppccpp......",
      ".....pppp.......",
      ".......s........",
      ".......s..l.....",
      ".....l.s.ll.....",
      ".....llsll......",
      ".......s........",
      ".......s........"
    ],
    "palette": {
      "p": "#ffe033",
      "c": "#7a4a1e",
      "s": "#3d8f34",
      "l": "#6bd15a"
    },
    "drops": [
      {
        "id": "sun_pollen",
        "min": 1,
        "max": 1,
        "chance": 0.8
      }
    ],
    "self": true
  },
  {
    "id": "berrybush",
    "name": "野莓叢",
    "biome": "grass",
    "density": 0.01,
    "pattern": [
      ".....gghgg......",
      "...gghrgghg.....",
      "..ghrgghgrhg....",
      "..gghgrghggg....",
      ".ghrggghgrgg....",
      "..gghgrghggh....",
      "...ggh.s.hg.....",
      ".......s........"
    ],
    "palette": {
      "g": "#3f8a42",
      "h": "#64ba68",
      "r": "#ff5268",
      "s": "#5a3a2a"
    },
    "drops": [
      {
        "id": "berry_seed",
        "min": 1,
        "max": 2,
        "chance": 1.0
      }
    ],
    "self": true
  },
  {
    "id": "dewleaf",
    "name": "晨露葉",
    "biome": "grass",
    "density": 0.01,
    "light": 2,
    "pattern": [
      "......ll..ll....",
      ".....lllllll....",
      "....ll..s..ll...",
      "........s.......",
      "....ll..s.......",
      "...llll.s..ll...",
      ".....ll.s.lll...",
      "........s......."
    ],
    "palette": {
      "l": "#5ce1e6",
      "s": "#3c8c64"
    },
    "drops": [
      {
        "id": "dew_drop",
        "min": 1,
        "max": 1,
        "chance": 0.8
      }
    ],
    "self": true
  },
  {
    "id": "goldoat",
    "name": "金燕麥",
    "biome": "grass",
    "density": 0.01,
    "pattern": [
      "..y....y....y...",
      ".yy...yy...yy...",
      ".yy...yy...yy...",
      "..yy...yy...yy..",
      "..s....s....s...",
      "..s....s....s...",
      "..s...s.s...s...",
      ".s....s..s...s..",
      ".s...s...s....s."
    ],
    "palette": {
      "y": "#ffe680",
      "s": "#c9a64b"
    },
    "drops": [
      {
        "id": "wheat_ear",
        "min": 1,
        "max": 2,
        "chance": 1.0
      }
    ],
    "self": true
  },
  {
    "id": "frostgrass",
    "name": "冰晶草",
    "biome": "snow",
    "density": 0.03,
    "light": 4,
    "pattern": [
      ".......a........",
      "...a...a...a....",
      "...ab.aba.ab....",
      "..aab.aba.abb...",
      "..abb.abb.abb...",
      ".aabbaabbaabb...",
      ".abbbabbbabbb..."
    ],
    "palette": {
      "a": "#e8fbff",
      "b": "#7fd8f0"
    }
  },
  {
    "id": "frostberry",
    "name": "冰莓叢",
    "biome": "snow",
    "density": 0.012,
    "pattern": [
      ".....gghgg......",
      "...gghrgghg.....",
      "..ghrgghgrhg....",
      "..gghgrghggg....",
      ".ghrggghgrgg....",
      "..gghgrghggh....",
      "...ggh.s.hg.....",
      ".......s........"
    ],
    "palette": {
      "g": "#4a8a7a",
      "h": "#6ab0a0",
      "r": "#7ce4ff",
      "s": "#5a4a3a"
    },
    "drops": [
      {
        "id": "frost_berry",
        "min": 1,
        "max": 3,
        "chance": 1.0
      }
    ]
  },
  {
    "id": "snowberry",
    "name": "雪莓枝",
    "biome": "snow",
    "density": 0.01,
    "light": 2,
    "pattern": [
      ".....gghgg......",
      "...gghrgghg.....",
      "..ghrgghgrhg....",
      "..gghgrghggg....",
      ".ghrggghgrgg....",
      "..gghgrghggh....",
      "...ggh.s.hg.....",
      ".......s........"
    ],
    "palette": {
      "g": "#5b9aa8",
      "h": "#8cd2e0",
      "r": "#ffffff",
      "s": "#4e4238"
    },
    "drops": [
      {
        "id": "frost_berry",
        "min": 1,
        "max": 2,
        "chance": 1.0
      }
    ],
    "self": true
  },
  {
    "id": "frostflower",
    "name": "霜雪花",
    "biome": "snow",
    "density": 0.014,
    "light": 3,
    "pattern": [
      ".....pppp.......",
      "....ppccpp......",
      "....ppccpp......",
      ".....pppp.......",
      ".......s........",
      ".......s..l.....",
      ".....l.s.ll.....",
      ".....llsll......",
      ".......s........",
      ".......s........"
    ],
    "palette": {
      "p": "#c4f0ff",
      "c": "#4da6ff",
      "s": "#4e7c96",
      "l": "#7dbad9"
    },
    "drops": [
      {
        "id": "frost_dust",
        "min": 1,
        "max": 1,
        "chance": 0.8
      }
    ],
    "self": true
  },
  {
    "id": "snowlotus",
    "name": "雪蓮花",
    "biome": "snow",
    "density": 0.01,
    "light": 5,
    "pattern": [
      "....pp....pp....",
      "..pppp.cc.pppp..",
      "..pppppccppppp..",
      "...pppppppppp...",
      "..gggggggggggg..",
      "...gggggggggg..."
    ],
    "palette": {
      "p": "#e6f9ff",
      "c": "#ffe866",
      "g": "#5ba3b8"
    },
    "drops": [
      {
        "id": "snow_pearl",
        "min": 1,
        "max": 1,
        "chance": 0.6
      }
    ],
    "self": true
  },
  {
    "id": "mintfern",
    "name": "薄荷蕨",
    "biome": "snow",
    "density": 0.014,
    "pattern": [
      "..l..........l..",
      ".lll...ll...lll.",
      "..lll.llll.lll..",
      "...llllllllll...",
      "....llssssll....",
      "..lll.ssss.lll..",
      "......ssss......",
      ".....ssssss....."
    ],
    "palette": {
      "l": "#7ef2d4",
      "s": "#3e7d74"
    },
    "drops": [
      {
        "id": "wild_herb",
        "min": 1,
        "max": 2,
        "chance": 1.0
      }
    ],
    "self": true
  },
  {
    "id": "aurorafern",
    "name": "極光蕨",
    "biome": "snow",
    "density": 0.012,
    "light": 7,
    "pattern": [
      "..l..........l..",
      ".lll...ll...lll.",
      "..lll.llll.lll..",
      "...llllllllll...",
      "....llssssll....",
      "..lll.ssss.lll..",
      "......ssss......",
      ".....ssssss....."
    ],
    "palette": {
      "l": "#8cffd9",
      "s": "#5b72b8"
    },
    "drops": [
      {
        "id": "aurora_dust",
        "min": 1,
        "max": 1,
        "chance": 0.35
      }
    ],
    "self": true
  },
  {
    "id": "icebell",
    "name": "冰鈴蘭",
    "biome": "snow",
    "density": 0.012,
    "light": 4,
    "pattern": [
      ".......s........",
      "......ss........",
      ".....pps..s.....",
      "....pppp..ss....",
      "....p..p.pps....",
      ".........pppp...",
      ".......s.p..p...",
      "......ls........",
      ".......sl.......",
      ".......s........"
    ],
    "palette": {
      "p": "#b3e5ff",
      "s": "#4b7a8c",
      "l": "#82bcd4"
    }
  },
  {
    "id": "chillcap",
    "name": "寒霜菇",
    "biome": "snow",
    "density": 0.016,
    "light": 3,
    "pattern": [
      "....cccccc......",
      "...ccdccdcc.....",
      "..cccccccccc....",
      "..cdccccccdc....",
      ".....ssss.......",
      ".....ssss.......",
      ".....ssss.......",
      "....ssssss......"
    ],
    "palette": {
      "c": "#7ce4ff",
      "d": "#ffffff",
      "s": "#cfe4f2"
    },
    "drops": [
      {
        "id": "mushroom",
        "min": 1,
        "max": 1,
        "chance": 0.9
      }
    ],
    "self": true
  },
  {
    "id": "pinecone",
    "name": "雪松芽",
    "biome": "snow",
    "density": 0.016,
    "pattern": [
      ".....a.......a..",
      "..a..a...a...a..",
      "..a..ab..a..ba..",
      "..ab.ab..ab.ba..",
      ".bab.ab.bab.bab.",
      ".bab.abbbab.bab.",
      ".babbabbbabbbab.",
      "bbabbabbbabbbabb"
    ],
    "palette": {
      "a": "#9ad6c8",
      "b": "#4a7a78"
    },
    "drops": [
      {
        "id": "stick",
        "min": 1,
        "max": 1,
        "chance": 0.4
      }
    ],
    "self": true
  },
  {
    "id": "flameflower",
    "name": "火焰花",
    "biome": "lava",
    "density": 0.015,
    "light": 6,
    "pattern": [
      ".....pppp.......",
      "....ppccpp......",
      "....ppccpp......",
      ".....pppp.......",
      ".......s........",
      ".......s..l.....",
      ".....l.s.ll.....",
      ".....llsll......",
      ".......s........",
      ".......s........"
    ],
    "palette": {
      "p": "#ff8a20",
      "c": "#ffe060",
      "s": "#5a3a2a",
      "l": "#8a5a3a"
    }
  },
  {
    "id": "chilibush",
    "name": "辣椒叢",
    "biome": "lava",
    "density": 0.012,
    "pattern": [
      ".....gghgg......",
      "...gghrgghg.....",
      "..ghrgghgrhg....",
      "..gghgrghggg....",
      ".ghrggghgrgg....",
      "..gghgrghggh....",
      "...ggh.s.hg.....",
      ".......s........"
    ],
    "palette": {
      "g": "#6a7a3a",
      "h": "#8a9a4a",
      "r": "#e84830",
      "s": "#5a3a2a"
    },
    "drops": [
      {
        "id": "chili_pod",
        "min": 1,
        "max": 2,
        "chance": 1.0
      }
    ]
  },
  {
    "id": "drygrass",
    "name": "枯草叢",
    "biome": "lava",
    "density": 0.04,
    "pattern": [
      ".....a.......a..",
      "..a..a...a...a..",
      "..a..ab..a..ba..",
      "..ab.ab..ab.ba..",
      ".bab.ab.bab.bab.",
      ".bab.abbbab.bab.",
      ".babbabbbabbbab.",
      "bbabbabbbabbbabb"
    ],
    "palette": {
      "a": "#c8a060",
      "b": "#8a6a3a"
    },
    "drops": [
      {
        "id": "stick",
        "min": 1,
        "max": 1,
        "chance": 0.2
      }
    ]
  },
  {
    "id": "blazepepper",
    "name": "烈焰椒",
    "biome": "lava",
    "density": 0.01,
    "light": 4,
    "pattern": [
      ".....gghgg......",
      "...gghrgghg.....",
      "..ghrgghgrhg....",
      "..gghgrghggg....",
      ".ghrggghgrgg....",
      "..gghgrghggh....",
      "...ggh.s.hg.....",
      ".......s........"
    ],
    "palette": {
      "g": "#7a4a2a",
      "h": "#a86838",
      "r": "#ff5722",
      "s": "#42261e"
    },
    "drops": [
      {
        "id": "chili_pod",
        "min": 1,
        "max": 3,
        "chance": 1.0
      }
    ],
    "self": true
  },
  {
    "id": "sparkweed",
    "name": "火星草",
    "biome": "lava",
    "density": 0.016,
    "light": 5,
    "pattern": [
      ".......a........",
      "...a...a...a....",
      "...ab.aba.ab....",
      "..aab.aba.abb...",
      "..abb.abb.abb...",
      ".aabbaabbaabb...",
      ".abbbabbbabbb..."
    ],
    "palette": {
      "a": "#ffb84d",
      "b": "#cc441a"
    },
    "drops": [
      {
        "id": "ember_dust",
        "min": 1,
        "max": 1,
        "chance": 0.7
      }
    ],
    "self": true
  },
  {
    "id": "magmacap",
    "name": "熔岩菇",
    "biome": "lava",
    "density": 0.012,
    "light": 6,
    "pattern": [
      "....cccccc......",
      "...ccdccdcc.....",
      "..cccccccccc....",
      "..cdccccccdc....",
      ".....ssss.......",
      ".....ssss.......",
      ".....ssss.......",
      "....ssssss......"
    ],
    "palette": {
      "c": "#ff5722",
      "d": "#ffe066",
      "s": "#6e4e4e"
    },
    "drops": [
      {
        "id": "mushroom",
        "min": 1,
        "max": 1,
        "chance": 0.8
      }
    ],
    "self": true
  },
  {
    "id": "cinderfern",
    "name": "灰燼蕨",
    "biome": "lava",
    "density": 0.012,
    "pattern": [
      "..l..........l..",
      ".lll...ll...lll.",
      "..lll.llll.lll..",
      "...llllllllll...",
      "....llssssll....",
      "..lll.ssss.lll..",
      "......ssss......",
      ".....ssssss....."
    ],
    "palette": {
      "l": "#b88c68",
      "s": "#5c4238"
    },
    "drops": [
      {
        "id": "coal",
        "min": 1,
        "max": 1,
        "chance": 0.45
      }
    ],
    "self": true
  },
  {
    "id": "flamecactus",
    "name": "火仙掌",
    "biome": "lava",
    "density": 0.01,
    "light": 2,
    "pattern": [
      "......gggg......",
      "......gddg......",
      "..gg..gggg..gg..",
      "..gg..gggg..gg..",
      "..gggggggggggg..",
      "......gggg......",
      "......gddg......",
      ".....gggggg....."
    ],
    "palette": {
      "g": "#8a5e3b",
      "d": "#ff7733"
    },
    "drops": [
      {
        "id": "chili_pod",
        "min": 1,
        "max": 1,
        "chance": 0.6
      }
    ],
    "self": true
  },
  {
    "id": "emberlotus",
    "name": "炎蓮花",
    "biome": "lava",
    "density": 0.008,
    "light": 7,
    "pattern": [
      "....pp....pp....",
      "..pppp.cc.pppp..",
      "..pppppccppppp..",
      "...pppppppppp...",
      "..gggggggggggg..",
      "...gggggggggg..."
    ],
    "palette": {
      "p": "#ff6a2b",
      "c": "#ffee55",
      "g": "#5c3832"
    },
    "drops": [
      {
        "id": "ember_core",
        "min": 1,
        "max": 1,
        "chance": 0.25
      }
    ],
    "self": true
  },
  {
    "id": "ashbell",
    "name": "赤鈴花",
    "biome": "lava",
    "density": 0.01,
    "light": 4,
    "pattern": [
      ".......s........",
      "......ss........",
      ".....pps..s.....",
      "....pppp..ss....",
      "....p..p.pps....",
      ".........pppp...",
      ".......s.p..p...",
      "......ls........",
      ".......sl.......",
      ".......s........"
    ],
    "palette": {
      "p": "#ff6644",
      "s": "#6b4436",
      "l": "#9c6648"
    }
  },
  {
    "id": "glowshroom",
    "name": "螢光菇",
    "biome": "cave",
    "density": 0.055,
    "light": 9,
    "pattern": [
      "....cccccc......",
      "...ccdccdcc.....",
      "..cccccccccc....",
      "..cdccccccdc....",
      ".....ssss.......",
      ".....ssss.......",
      ".....ssss.......",
      "....ssssss......"
    ],
    "palette": {
      "c": "#5ae8c8",
      "d": "#d8fff4",
      "s": "#e8e0c8"
    },
    "drops": [
      {
        "id": "mushroom",
        "min": 1,
        "max": 1,
        "chance": 1.0
      }
    ],
    "self": true
  },
  {
    "id": "browncap",
    "name": "棕傘菇",
    "biome": "cave",
    "density": 0.03,
    "pattern": [
      ".....cccc.......",
      "....ccddcc......",
      "...cccccccc.....",
      "......ss........",
      "......ss...ccc..",
      "......ss..ccdcc.",
      ".....ssss...s...",
      "....ssssss.sss.."
    ],
    "palette": {
      "c": "#b88252",
      "d": "#ebd2b0",
      "s": "#dfd3c3"
    },
    "drops": [
      {
        "id": "mushroom",
        "min": 1,
        "max": 2,
        "chance": 1.0
      }
    ],
    "self": true
  },
  {
    "id": "ambercap",
    "name": "琥珀菇",
    "biome": "cave",
    "density": 0.02,
    "light": 6,
    "pattern": [
      "....cccccc......",
      "...ccdccdcc.....",
      "..cccccccccc....",
      "..cdccccccdc....",
      ".....ssss.......",
      ".....ssss.......",
      ".....ssss.......",
      "....ssssss......"
    ],
    "palette": {
      "c": "#ffaa33",
      "d": "#fff0a8",
      "s": "#e6d8be"
    },
    "drops": [
      {
        "id": "mushroom",
        "min": 1,
        "max": 2,
        "chance": 1.0
      }
    ],
    "self": true
  },
  {
    "id": "mossshroom",
    "name": "青苔菇",
    "biome": "cave",
    "density": 0.022,
    "light": 3,
    "pattern": [
      ".....cccc.......",
      "....ccddcc......",
      "...cccccccc.....",
      "......ss........",
      "......ss...ccc..",
      "......ss..ccdcc.",
      ".....ssss...s...",
      "....ssssss.sss.."
    ],
    "palette": {
      "c": "#66c968",
      "d": "#b8ffb0",
      "s": "#cfd6c5"
    },
    "drops": [
      {
        "id": "spore_cap",
        "min": 1,
        "max": 1,
        "chance": 0.85
      }
    ],
    "self": true
  },
  {
    "id": "lumifern",
    "name": "發光蕨",
    "biome": "cave",
    "density": 0.02,
    "light": 7,
    "pattern": [
      "..l..........l..",
      ".lll...ll...lll.",
      "..lll.llll.lll..",
      "...llllllllll...",
      "....llssssll....",
      "..lll.ssss.lll..",
      "......ssss......",
      ".....ssssss....."
    ],
    "palette": {
      "l": "#66ffdb",
      "s": "#326e68"
    },
    "drops": [
      {
        "id": "glow_powder",
        "min": 1,
        "max": 1,
        "chance": 0.7
      }
    ],
    "self": true
  },
  {
    "id": "crystalreed",
    "name": "紫晶草",
    "biome": "cave",
    "density": 0.018,
    "light": 6,
    "pattern": [
      ".......a........",
      "...a...a...a....",
      "...ab.aba.ab....",
      "..aab.aba.abb...",
      "..abb.abb.abb...",
      ".aabbaabbaabb...",
      ".abbbabbbabbb..."
    ],
    "palette": {
      "a": "#e0b3ff",
      "b": "#944dff"
    },
    "drops": [
      {
        "id": "amethyst_bit",
        "min": 1,
        "max": 1,
        "chance": 0.25
      }
    ],
    "self": true
  },
  {
    "id": "saltcrystal",
    "name": "鹽晶草",
    "biome": "cave",
    "density": 0.018,
    "light": 4,
    "pattern": [
      ".......a........",
      "...a...a...a....",
      "...ab.aba.ab....",
      "..aab.aba.abb...",
      "..abb.abb.abb...",
      ".aabbaabbaabb...",
      ".abbbabbbabbb..."
    ],
    "palette": {
      "a": "#ffffff",
      "b": "#c9d6e8"
    },
    "drops": [
      {
        "id": "rock_salt",
        "min": 1,
        "max": 2,
        "chance": 0.9
      }
    ],
    "self": true
  },
  {
    "id": "quartzbud",
    "name": "白晶花",
    "biome": "cave",
    "density": 0.012,
    "light": 5,
    "pattern": [
      ".....pppp.......",
      "....ppccpp......",
      "....ppccpp......",
      ".....pppp.......",
      ".......s........",
      ".......s..l.....",
      ".....l.s.ll.....",
      ".....llsll......",
      ".......s........",
      ".......s........"
    ],
    "palette": {
      "p": "#e6f2ff",
      "c": "#7ce4ff",
      "s": "#5c6b7a",
      "l": "#8ea2b8"
    },
    "drops": [
      {
        "id": "quartz_chip",
        "min": 1,
        "max": 1,
        "chance": 0.5
      }
    ],
    "self": true
  },
  {
    "id": "echofern",
    "name": "迴聲草",
    "biome": "cave",
    "density": 0.013,
    "light": 5,
    "pattern": [
      "......ll..ll....",
      ".....lllllll....",
      "....ll..s..ll...",
      "........s.......",
      "....ll..s.......",
      "...llll.s..ll...",
      ".....ll.s.lll...",
      "........s......."
    ],
    "palette": {
      "l": "#a88eff",
      "s": "#4b3f73"
    },
    "drops": [
      {
        "id": "wild_herb",
        "min": 1,
        "max": 1,
        "chance": 0.7
      }
    ],
    "self": true
  },
  {
    "id": "thunderbud",
    "name": "雷鳴花",
    "biome": "cave",
    "density": 0.01,
    "light": 8,
    "pattern": [
      "...ppp....ppp...",
      "..ppcpp..ppcpp..",
      "...ppp....ppp...",
      "....s......s....",
      "....s..ll..s....",
      "....sl.ss.ls....",
      ".....ssssss.....",
      ".......ss.......",
      ".......ss......."
    ],
    "palette": {
      "p": "#ffe047",
      "c": "#66f2ff",
      "s": "#484066",
      "l": "#7a6ea6"
    },
    "drops": [
      {
        "id": "thunder_dust",
        "min": 1,
        "max": 1,
        "chance": 0.4
      }
    ],
    "self": true
  },
  {
    "id": "forestfern",
    "name": "林蔭蕨",
    "biome": "forest",
    "density": 0.06,
    "pattern": [
      "..a..........a..",
      ".aab........baa.",
      ".aabb..aa..bbaa.",
      "..aabbabbaabaa..",
      "...abbbabbba....",
      "..aaabbbbbaaa...",
      "..abbbbbbbbbb...",
      "...bbbbbbbbbb..."
    ],
    "palette": {
      "a": "#5ec750",
      "b": "#2e7d32"
    },
    "drops": [
      {
        "id": "wild_herb",
        "min": 1,
        "max": 1,
        "chance": 0.18
      }
    ],
    "self": true
  },
  {
    "id": "porcini",
    "name": "牛肝菌",
    "biome": "forest",
    "density": 0.02,
    "pattern": [
      "....cccccc......",
      "...ccddddcc.....",
      "..ccddddddcc....",
      "....ssssss...ccc",
      "....ssssss..ccdc",
      "....ssssss...sss",
      "....ssssss...sss",
      "...ssssssss.ssss"
    ],
    "palette": {
      "c": "#9c5a2c",
      "s": "#f2dec0",
      "d": "#6e3c1b"
    },
    "drops": [
      {
        "id": "mushroom",
        "min": 1,
        "max": 2,
        "chance": 0.9
      }
    ],
    "self": true
  },
  {
    "id": "forestamber",
    "name": "琥珀菌",
    "biome": "forest",
    "density": 0.015,
    "light": 4,
    "pattern": [
      "....cccccc......",
      "...ccddddcc.....",
      "..ccddddddcc....",
      "....ssssss...ccc",
      "....ssssss..ccdc",
      "....ssssss...sss",
      "....ssssss...sss",
      "...ssssssss.ssss"
    ],
    "palette": {
      "c": "#f59f27",
      "s": "#ffe7b3",
      "d": "#d46a15"
    },
    "drops": [
      {
        "id": "mushroom",
        "min": 1,
        "max": 1,
        "chance": 0.85
      }
    ],
    "self": true
  },
  {
    "id": "dewmoss",
    "name": "涵水苔",
    "biome": "forest",
    "density": 0.04,
    "pattern": [
      "................",
      ".....aaaa.......",
      "...aaacccaa.....",
      "..aaccccccaab...",
      ".aaacbbbbbaabb..",
      ".bbbbbbbbbbbbb..",
      "bbbbbbbbbbbbbbbb"
    ],
    "palette": {
      "a": "#74d65c",
      "b": "#3b8c3b",
      "c": "#9af0ff"
    },
    "drops": [
      {
        "id": "dew_drop",
        "min": 1,
        "max": 1,
        "chance": 0.25
      }
    ],
    "self": true
  },
  {
    "id": "orchidvine",
    "name": "樹蘭花",
    "biome": "forest",
    "density": 0.015,
    "pattern": [
      ".......s........",
      "......ss........",
      ".....pps..s.....",
      "....pppp..ss....",
      "....p..p.pps....",
      ".........pppp...",
      ".......s.p..p...",
      "......ls........",
      ".......sl.......",
      ".......s........"
    ],
    "palette": {
      "p": "#f29be8",
      "s": "#357a38",
      "l": "#63b856"
    },
    "drops": [
      {
        "id": "honey_pot",
        "min": 1,
        "max": 1,
        "chance": 0.3
      }
    ],
    "self": true
  },
  {
    "id": "shadetruffle",
    "name": "松露菌",
    "biome": "forest",
    "density": 0.01,
    "pattern": [
      "................",
      ".....aaaa.......",
      "...aaacccaa.....",
      "..aaccccccaab...",
      ".aaacbbbbbaabb..",
      ".bbbbbbbbbbbbb..",
      "bbbbbbbbbbbbbbbb"
    ],
    "palette": {
      "a": "#4a3525",
      "b": "#2c1e14",
      "c": "#7a5c43"
    },
    "drops": [
      {
        "id": "mushroom",
        "min": 1,
        "max": 2,
        "chance": 0.95
      }
    ],
    "self": true
  },
  {
    "id": "forestclover",
    "name": "林苜蓿",
    "biome": "forest",
    "density": 0.025,
    "pattern": [
      "...ppp....ppp...",
      "..ppcpp..ppcpp..",
      "...ppp....ppp...",
      "....s......s....",
      "....s..ll..s....",
      "....sl.ss.ls....",
      ".....ssssss.....",
      ".......ss.......",
      ".......ss......."
    ],
    "palette": {
      "p": "#6ce05a",
      "c": "#b8ff9e",
      "s": "#2e7d32",
      "l": "#4eb348"
    },
    "drops": [
      {
        "id": "wild_herb",
        "min": 1,
        "max": 1,
        "chance": 0.4
      }
    ],
    "self": true
  },
  {
    "id": "fireflypod",
    "name": "螢光草",
    "biome": "forest",
    "density": 0.012,
    "light": 7,
    "pattern": [
      ".......a........",
      "...a...a...a....",
      "...ab.aba.ab....",
      "..aab.aba.abb...",
      "..abb.abb.abb...",
      ".aabbaabbaabb...",
      ".abbbabbbabbb..."
    ],
    "palette": {
      "a": "#d9ff70",
      "b": "#64b83b"
    },
    "drops": [
      {
        "id": "glow_gel",
        "min": 1,
        "max": 1,
        "chance": 0.3
      }
    ],
    "self": true
  },
  {
    "id": "woodsorrel",
    "name": "酢漿花",
    "biome": "forest",
    "density": 0.013,
    "pattern": [
      ".....pppp.......",
      "....ppccpp......",
      "....ppccpp......",
      ".....pppp.......",
      ".......s........",
      ".......s..l.....",
      ".....l.s.ll.....",
      ".....llsll......",
      ".......s........",
      ".......s........"
    ],
    "palette": {
      "p": "#ffd1e8",
      "c": "#ffe36e",
      "s": "#367d38",
      "l": "#5eb555"
    },
    "drops": [
      {
        "id": "wild_herb",
        "min": 1,
        "max": 1,
        "chance": 0.5
      }
    ],
    "self": true
  },
  {
    "id": "seaoats",
    "name": "海燕麥",
    "biome": "coast",
    "density": 0.015,
    "pattern": [
      "..y....y....y...",
      ".yy...yy...yy...",
      ".yy...yy...yy...",
      "..yy...yy...yy..",
      "..s....s....s...",
      "..s....s....s...",
      "..s...s.s...s...",
      ".s....s..s...s..",
      ".s...s...s....s."
    ],
    "palette": {
      "y": "#e8d284",
      "s": "#78a65a"
    },
    "drops": [
      {
        "id": "wheat_ear",
        "min": 1,
        "max": 2,
        "chance": 0.8
      }
    ],
    "self": true
  },
  {
    "id": "beachrose",
    "name": "海濱花",
    "biome": "coast",
    "density": 0.008,
    "pattern": [
      ".....pppp.......",
      "....ppccpp......",
      "....ppccpp......",
      ".....pppp.......",
      ".......s........",
      ".......s..l.....",
      ".....l.s.ll.....",
      ".....llsll......",
      ".......s........",
      ".......s........"
    ],
    "palette": {
      "p": "#ff85a8",
      "c": "#ffe066",
      "s": "#3a8c4c",
      "l": "#66c276"
    },
    "drops": [
      {
        "id": "honey_pot",
        "min": 1,
        "max": 1,
        "chance": 0.3
      }
    ],
    "self": true
  },
  {
    "id": "saltglass",
    "name": "鹽角草",
    "biome": "coast",
    "density": 0.01,
    "pattern": [
      ".....a.......a..",
      "..a..a...a...a..",
      "..a..ab..a..ba..",
      "..ab.ab..ab.ba..",
      ".bab.ab.bab.bab.",
      ".bab.abbbab.bab.",
      ".babbabbbabbbab.",
      "bbabbabbbabbbabb"
    ],
    "palette": {
      "a": "#8ee0a8",
      "b": "#4d9e70"
    },
    "drops": [
      {
        "id": "rock_salt",
        "min": 1,
        "max": 1,
        "chance": 0.65
      }
    ],
    "self": true
  },
  {
    "id": "palmfern",
    "name": "椰蕨叢",
    "biome": "coast",
    "density": 0.01,
    "pattern": [
      "..a..........a..",
      ".aab........baa.",
      ".aabb..aa..bbaa.",
      "..aabbabbaabaa..",
      "...abbbabbba....",
      "..aaabbbbbaaa...",
      "..abbbbbbbbbb...",
      "...bbbbbbbbbb..."
    ],
    "palette": {
      "a": "#70d663",
      "b": "#358c3b"
    },
    "drops": [
      {
        "id": "wild_herb",
        "min": 1,
        "max": 1,
        "chance": 0.3
      }
    ],
    "self": true
  },
  {
    "id": "coralvine",
    "name": "珊瑚藤",
    "biome": "coast",
    "density": 0.007,
    "light": 4,
    "pattern": [
      "...ppp....ppp...",
      "..ppcpp..ppcpp..",
      "...ppp....ppp...",
      "....s......s....",
      "....s..ll..s....",
      "....sl.ss.ls....",
      ".....ssssss.....",
      ".......ss.......",
      ".......ss......."
    ],
    "palette": {
      "p": "#ff7b6b",
      "c": "#ffd1b3",
      "s": "#3d8f68",
      "l": "#6ec79b"
    },
    "drops": [
      {
        "id": "wild_herb",
        "min": 1,
        "max": 1,
        "chance": 0.4
      }
    ],
    "self": true
  },
  {
    "id": "tidalherb",
    "name": "潮間草",
    "biome": "coast",
    "density": 0.008,
    "pattern": [
      "......ll..ll....",
      ".....lllllll....",
      "....ll..s..ll...",
      "........s.......",
      "....ll..s.......",
      "...llll.s..ll...",
      ".....ll.s.lll...",
      "........s......."
    ],
    "palette": {
      "l": "#5cd6b4",
      "s": "#2e7d6c"
    },
    "drops": [
      {
        "id": "wild_herb",
        "min": 1,
        "max": 1,
        "chance": 0.6
      }
    ],
    "self": true
  },
  {
    "id": "dunegrass",
    "name": "沙丘草",
    "biome": "coast",
    "density": 0.01,
    "pattern": [
      ".....a.......a..",
      "..a..a...a...a..",
      "..a..ab..a..ba..",
      "..ab.ab..ab.ba..",
      ".bab.ab.bab.bab.",
      ".bab.abbbab.bab.",
      ".babbabbbabbbab.",
      "bbabbabbbabbbabb"
    ],
    "palette": {
      "a": "#c9d67c",
      "b": "#879c4e"
    },
    "self": true
  },
  {
    "id": "driftkelp",
    "name": "海帶葉",
    "biome": "coast",
    "density": 0.005,
    "water": true,
    "pattern": [
      "....a......b....",
      "...ab.....ba....",
      "...ba.....ab....",
      "..ab..a...ba....",
      "..ba.ab...ab....",
      "..ab.ba...ba....",
      "..ba.ab...ab....",
      "..bbbbbbbbbb...."
    ],
    "palette": {
      "a": "#3cb878",
      "b": "#1d6e4a"
    },
    "drops": [
      {
        "id": "rock_salt",
        "min": 1,
        "max": 1,
        "chance": 0.4
      }
    ],
    "self": true
  },
  {
    "id": "seafoamleaf",
    "name": "海蓮葉",
    "biome": "coast",
    "density": 0.005,
    "water": true,
    "pattern": [
      "......pppp......",
      ".....ppccpp.....",
      "......pppp......",
      "..gggggggggggg..",
      ".ggggggddgggggg.",
      "..gggggggggggg.."
    ],
    "palette": {
      "p": "#a6f4ff",
      "c": "#fff2a6",
      "g": "#35a685",
      "d": "#1f705a"
    },
    "self": true
  },
  {
    "id": "sandcactus",
    "name": "沙球掌",
    "biome": "desert",
    "density": 0.012,
    "pattern": [
      "......pppp......",
      ".....ppccpp.....",
      "....g.gggg.g....",
      "....gggggggg....",
      "....g.gggg.g....",
      "....g.gddg.g....",
      "......gddg......",
      "......gddg......",
      "......gggg......"
    ],
    "palette": {
      "p": "#ff7597",
      "c": "#ffe36e",
      "g": "#4fa84c",
      "d": "#2c6b2d"
    },
    "drops": [
      {
        "id": "dew_drop",
        "min": 1,
        "max": 1,
        "chance": 0.45
      }
    ],
    "self": true
  },
  {
    "id": "desertlily",
    "name": "沙百合",
    "biome": "desert",
    "density": 0.008,
    "pattern": [
      ".....pppp.......",
      "....ppccpp......",
      "....ppccpp......",
      ".....pppp.......",
      ".......s........",
      ".......s..l.....",
      ".....l.s.ll.....",
      ".....llsll......",
      ".......s........",
      ".......s........"
    ],
    "palette": {
      "p": "#fff3c4",
      "c": "#f29f3d",
      "s": "#6e9649",
      "l": "#9ac26b"
    },
    "drops": [
      {
        "id": "honey_pot",
        "min": 1,
        "max": 1,
        "chance": 0.35
      }
    ],
    "self": true
  },
  {
    "id": "camelthorn",
    "name": "駱駝刺",
    "biome": "desert",
    "density": 0.012,
    "pattern": [
      ".....a.......a..",
      "..a..a...a...a..",
      "..a..ab..a..ba..",
      "..ab.ab..ab.ba..",
      ".bab.ab.bab.bab.",
      ".bab.abbbab.bab.",
      ".babbabbbabbbab.",
      "bbabbabbbabbbabb"
    ],
    "palette": {
      "a": "#c2b26b",
      "b": "#7d703b"
    },
    "drops": [
      {
        "id": "wild_herb",
        "min": 1,
        "max": 1,
        "chance": 0.25
      }
    ],
    "self": true
  },
  {
    "id": "sunaloe",
    "name": "金蘆薈",
    "biome": "desert",
    "density": 0.01,
    "pattern": [
      "..a..........a..",
      ".aab........baa.",
      ".aabb..aa..bbaa.",
      "..aabbabbaabaa..",
      "...abbbabbba....",
      "..aaabbbbbaaa...",
      "..abbbbbbbbbb...",
      "...bbbbbbbbbb..."
    ],
    "palette": {
      "a": "#7dc76f",
      "b": "#438547"
    },
    "drops": [
      {
        "id": "dew_drop",
        "min": 1,
        "max": 1,
        "chance": 0.5
      }
    ],
    "self": true
  },
  {
    "id": "tumblebush",
    "name": "風滾草",
    "biome": "desert",
    "density": 0.012,
    "pattern": [
      "................",
      ".....aaaa.......",
      "...aaacccaa.....",
      "..aaccccccaab...",
      ".aaacbbbbbaabb..",
      ".bbbbbbbbbbbbb..",
      "bbbbbbbbbbbbbbbb"
    ],
    "palette": {
      "a": "#d4b878",
      "b": "#8f7440",
      "c": "#ead6a4"
    },
    "drops": [
      {
        "id": "wheat_ear",
        "min": 1,
        "max": 1,
        "chance": 0.3
      }
    ],
    "self": true
  },
  {
    "id": "oasisreed",
    "name": "綠洲蘆",
    "biome": "desert",
    "density": 0.006,
    "pattern": [
      "..y....y....y...",
      ".yy...yy...yy...",
      ".yy...yy...yy...",
      "..yy...yy...yy..",
      "..s....s....s...",
      "..s....s....s...",
      "..s...s.s...s...",
      ".s....s..s...s..",
      ".s...s...s....s."
    ],
    "palette": {
      "y": "#e8d06b",
      "s": "#5da653"
    },
    "drops": [
      {
        "id": "wheat_ear",
        "min": 1,
        "max": 2,
        "chance": 0.7
      }
    ],
    "self": true
  },
  {
    "id": "dunesage",
    "name": "沙鼠尾",
    "biome": "desert",
    "density": 0.006,
    "pattern": [
      "......ll..ll....",
      ".....lllllll....",
      "....ll..s..ll...",
      "........s.......",
      "....ll..s.......",
      "...llll.s..ll...",
      ".....ll.s.lll...",
      "........s......."
    ],
    "palette": {
      "l": "#98b88c",
      "s": "#566e4e"
    },
    "drops": [
      {
        "id": "wild_herb",
        "min": 1,
        "max": 1,
        "chance": 0.65
      }
    ],
    "self": true
  },
  {
    "id": "moonagave",
    "name": "夜龍舌",
    "biome": "desert",
    "density": 0.005,
    "light": 4,
    "pattern": [
      ".......a........",
      "...a...a...a....",
      "...ab.aba.ab....",
      "..aab.aba.abb...",
      "..abb.abb.abb...",
      ".aabbaabbaabb...",
      ".abbbabbbabbb..."
    ],
    "palette": {
      "a": "#9ae8d8",
      "b": "#448f88"
    },
    "drops": [
      {
        "id": "honey_pot",
        "min": 1,
        "max": 1,
        "chance": 0.35
      }
    ],
    "self": true
  },
  {
    "id": "miragebud",
    "name": "幻沙花",
    "biome": "desert",
    "density": 0.004,
    "light": 5,
    "pattern": [
      "...ppp....ppp...",
      "..ppcpp..ppcpp..",
      "...ppp....ppp...",
      "....s......s....",
      "....s..ll..s....",
      "....sl.ss.ls....",
      ".....ssssss.....",
      ".......ss.......",
      ".......ss......."
    ],
    "palette": {
      "p": "#ffb36b",
      "c": "#fff2a6",
      "s": "#6e8c48",
      "l": "#9dbf6b"
    },
    "drops": [
      {
        "id": "chili_pod",
        "min": 1,
        "max": 1,
        "chance": 0.4
      }
    ],
    "self": true
  },
  {
    "id": "swamplily",
    "name": "濕地蓮",
    "biome": "swamp",
    "density": 0.025,
    "water": true,
    "pattern": [
      "......pppp......",
      ".....ppccpp.....",
      "......pppp......",
      "..gggggggggggg..",
      ".ggggggddgggggg.",
      "..gggggggggggg.."
    ],
    "palette": {
      "p": "#ffaad4",
      "c": "#fff280",
      "g": "#3b8c4e",
      "d": "#235c31"
    },
    "drops": [
      {
        "id": "honey_pot",
        "min": 1,
        "max": 1,
        "chance": 0.35
      }
    ],
    "self": true
  },
  {
    "id": "duckweedmat",
    "name": "青浮萍",
    "biome": "swamp",
    "density": 0.035,
    "water": true,
    "pattern": [
      "................",
      "..aa....bb..aa..",
      ".abba..baab.aa..",
      "..aa..abbbba....",
      "....aa..bb...aa.",
      ".aabba.aa..abba."
    ],
    "palette": {
      "a": "#8ee05c",
      "b": "#4fa33b"
    },
    "drops": [
      {
        "id": "wild_herb",
        "min": 1,
        "max": 1,
        "chance": 0.25
      }
    ],
    "self": true
  },
  {
    "id": "wateriris",
    "name": "沼澤鳶",
    "biome": "swamp",
    "density": 0.02,
    "water": true,
    "pattern": [
      "...ppp....ppp...",
      "..ppcpp..ppcpp..",
      "...ppp....ppp...",
      "....s......s....",
      "....s..ll..s....",
      "....sl.ss.ls....",
      ".....ssssss.....",
      ".......ss.......",
      ".......ss......."
    ],
    "palette": {
      "p": "#b48cff",
      "c": "#ffe873",
      "s": "#357a49",
      "l": "#5fb86d"
    },
    "drops": [
      {
        "id": "dew_drop",
        "min": 1,
        "max": 1,
        "chance": 0.4
      }
    ],
    "self": true
  },
  {
    "id": "cattailreed",
    "name": "香蒲蘆",
    "biome": "swamp",
    "density": 0.035,
    "pattern": [
      "..y....y....y...",
      ".yy...yy...yy...",
      ".yy...yy...yy...",
      "..yy...yy...yy..",
      "..s....s....s...",
      "..s....s....s...",
      "..s...s.s...s...",
      ".s....s..s...s..",
      ".s...s...s....s."
    ],
    "palette": {
      "y": "#7d4e2d",
      "s": "#4c9442"
    },
    "drops": [
      {
        "id": "wheat_ear",
        "min": 1,
        "max": 2,
        "chance": 0.5
      }
    ],
    "self": true
  },
  {
    "id": "mudfern",
    "name": "濕地蕨",
    "biome": "swamp",
    "density": 0.03,
    "pattern": [
      "..a..........a..",
      ".aab........baa.",
      ".aabb..aa..bbaa.",
      "..aabbabbaabaa..",
      "...abbbabbba....",
      "..aaabbbbbaaa...",
      "..abbbbbbbbbb...",
      "...bbbbbbbbbb..."
    ],
    "palette": {
      "a": "#65bd59",
      "b": "#2e6e36"
    },
    "drops": [
      {
        "id": "wild_herb",
        "min": 1,
        "max": 1,
        "chance": 0.35
      }
    ],
    "self": true
  },
  {
    "id": "bogmoss",
    "name": "泥炭苔",
    "biome": "swamp",
    "density": 0.025,
    "pattern": [
      "................",
      ".....aaaa.......",
      "...aaacccaa.....",
      "..aaccccccaab...",
      ".aaacbbbbbaabb..",
      ".bbbbbbbbbbbbb..",
      "bbbbbbbbbbbbbbbb"
    ],
    "palette": {
      "a": "#5fa84c",
      "b": "#356132",
      "c": "#8ae06e"
    },
    "drops": [
      {
        "id": "dew_drop",
        "min": 1,
        "max": 1,
        "chance": 0.35
      }
    ],
    "self": true
  },
  {
    "id": "swampcap",
    "name": "幽沼菇",
    "biome": "swamp",
    "density": 0.015,
    "light": 5,
    "pattern": [
      "....cccccc......",
      "...ccddddcc.....",
      "..ccddddddcc....",
      "....ssssss...ccc",
      "....ssssss..ccdc",
      "....ssssss...sss",
      "....ssssss...sss",
      "...ssssssss.ssss"
    ],
    "palette": {
      "c": "#5ce6c8",
      "s": "#d4fff5",
      "d": "#2ea38c"
    },
    "drops": [
      {
        "id": "mushroom",
        "min": 1,
        "max": 2,
        "chance": 0.85
      }
    ],
    "self": true
  },
  {
    "id": "willowherb",
    "name": "柳葉蘭",
    "biome": "swamp",
    "density": 0.012,
    "pattern": [
      ".......s........",
      "......ss........",
      ".....pps..s.....",
      "....pppp..ss....",
      "....p..p.pps....",
      ".........pppp...",
      ".......s.p..p...",
      "......ls........",
      ".......sl.......",
      ".......s........"
    ],
    "palette": {
      "p": "#e882c8",
      "s": "#3d8247",
      "l": "#6ab868"
    },
    "drops": [
      {
        "id": "honey_pot",
        "min": 1,
        "max": 1,
        "chance": 0.35
      }
    ],
    "self": true
  },
  {
    "id": "mistlantern",
    "name": "霧燈草",
    "biome": "swamp",
    "density": 0.008,
    "light": 7,
    "pattern": [
      ".......a........",
      "...a...a...a....",
      "...ab.aba.ab....",
      "..aab.aba.abb...",
      "..abb.abb.abb...",
      ".aabbaabbaabb...",
      ".abbbabbbabbb..."
    ],
    "palette": {
      "a": "#a8ff9e",
      "b": "#3da663"
    },
    "drops": [
      {
        "id": "glow_gel",
        "min": 1,
        "max": 1,
        "chance": 0.35
      }
    ],
    "self": true
  }
];
