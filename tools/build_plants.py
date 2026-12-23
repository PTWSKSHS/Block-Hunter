# 產生 data/plants.js（42 種野外植物：草12、雪10、熔岩10、洞窟10，保留原 10 種範例）
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# 幾種 16 格寬的像素模板（可搭配不同 palette 產生多樣植物外型）
TPL = {
    'grass_tuft': [
        '.....a.......a..',
        '..a..a...a...a..',
        '..a..ab..a..ba..',
        '..ab.ab..ab.ba..',
        '.bab.ab.bab.bab.',
        '.bab.abbbab.bab.',
        '.babbabbbabbbab.',
        'bbabbabbbabbbabb',
    ],
    'flower_round': [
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
    'flower_bell': [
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
    'flower_twin': [
        '...ppp....ppp...',
        '..ppcpp..ppcpp..',
        '...ppp....ppp...',
        '....s......s....',
        '....s..ll..s....',
        '....sl.ss.ls....',
        '.....ssssss.....',
        '.......ss.......',
        '.......ss.......',
    ],
    'wheat': [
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
    'berry_bush': [
        '.....gghgg......',
        '...gghrgghg.....',
        '..ghrgghgrhg....',
        '..gghgrghggg....',
        '.ghrggghgrgg....',
        '..gghgrghggh....',
        '...ggh.s.hg.....',
        '.......s........',
    ],
    'crystal_spire': [
        '.......a........',
        '...a...a...a....',
        '...ab.aba.ab....',
        '..aab.aba.abb...',
        '..abb.abb.abb...',
        '.aabbaabbaabb...',
        '.abbbabbbabbb...',
    ],
    'mushroom_cap': [
        '....cccccc......',
        '...ccdccdcc.....',
        '..cccccccccc....',
        '..cdccccccdc....',
        '.....ssss.......',
        '.....ssss.......',
        '.....ssss.......',
        '....ssssss......',
    ],
    'mushroom_tall': [
        '.....cccc.......',
        '....ccddcc......',
        '...cccccccc.....',
        '......ss........',
        '......ss...ccc..',
        '......ss..ccdcc.',
        '.....ssss...s...',
        '....ssssss.sss..',
    ],
    'fern': [
        '..l..........l..',
        '.lll...ll...lll.',
        '..lll.llll.lll..',
        '...llllllllll...',
        '....llssssll....',
        '..lll.ssss.lll..',
        '......ssss......',
        '.....ssssss.....',
    ],
    'vine_sprout': [
        '......ll..ll....',
        '.....lllllll....',
        '....ll..s..ll...',
        '........s.......',
        '....ll..s.......',
        '...llll.s..ll...',
        '.....ll.s.lll...',
        '........s.......',
    ],
    'clover': [
        '....gg....gg....',
        '...gggg..gggg...',
        '....gg.dd.gg....',
        '...gg.dddd.gg...',
        '..gggg.ss.gggg..',
        '...gg..ss..gg...',
        '.......ss.......',
        '......ssss......',
    ],
    'cactus_mini': [
        '......gggg......',
        '......gddg......',
        '..gg..gggg..gg..',
        '..gg..gggg..gg..',
        '..gggggggggggg..',
        '......gggg......',
        '......gddg......',
        '.....gggggg.....',
    ],
    'lotus': [
        '....pp....pp....',
        '..pppp.cc.pppp..',
        '..pppppccppppp..',
        '...pppppppppp...',
        '..gggggggggggg..',
        '...gggggggggg...',
    ],
}

# (id, name, biome, density, light, tpl, palette, drops, self)
PLANTS_SPEC = [
    # === 草原 grass（12 種，density 總和 = 0.215 <= 0.25）===
    ('tallgrass',    '青草叢', 'grass', 0.100, 0, 'grass_tuft',   {'a': '#8ad860', 'b': '#4a9a3a'}, [('wild_herb', 1, 1, 0.08)], False),
    ('yellowbud',    '小黃花', 'grass', 0.012, 0, 'flower_round', {'p': '#ffd83a', 'c': '#e07a1a', 's': '#3a8a30', 'l': '#5ab848'}, None, False),
    ('bellflower',   '紫鈴花', 'grass', 0.008, 0, 'flower_bell',  {'p': '#b070e8', 's': '#3a8a30', 'l': '#5ab848'}, None, False),
    ('wildwheat',    '野麥叢', 'grass', 0.010, 0, 'wheat',        {'y': '#f0c850', 's': '#b8a050'}, [('wheat_ear', 1, 2, 1.0)], False),
    ('nectarflower', '蜜露花', 'grass', 0.012, 0, 'flower_twin',  {'p': '#ff9ed2', 'c': '#ffd83a', 's': '#3a8a30', 'l': '#66c952'}, [('honey_pot', 1, 1, 1.0)], True),
    ('honeysuckle',  '蜜糖花', 'grass', 0.008, 2, 'flower_bell',  {'p': '#ffe878', 's': '#4a963c', 'l': '#7be064'}, [('honey_pot', 1, 2, 1.0)], True),
    ('herbsprout',   '香草芽', 'grass', 0.015, 0, 'fern',         {'l': '#6ee072', 's': '#387d3b'}, [('wild_herb', 1, 2, 1.0)], True),
    ('cloverpatch',  '幸運草', 'grass', 0.012, 0, 'clover',       {'g': '#4db853', 'd': '#8ef584', 's': '#2e7534'}, [('clover_leaf', 1, 1, 0.7)], True),
    ('sunflower',    '向陽花', 'grass', 0.008, 3, 'flower_round', {'p': '#ffe033', 'c': '#7a4a1e', 's': '#3d8f34', 'l': '#6bd15a'}, [('sun_pollen', 1, 1, 0.8)], True),
    ('berrybush',    '野莓叢', 'grass', 0.010, 0, 'berry_bush',   {'g': '#3f8a42', 'h': '#64ba68', 'r': '#ff5268', 's': '#5a3a2a'}, [('berry_seed', 1, 2, 1.0)], True),
    ('dewleaf',      '晨露葉', 'grass', 0.010, 2, 'vine_sprout',  {'l': '#5ce1e6', 's': '#3c8c64'}, [('dew_drop', 1, 1, 0.8)], True),
    ('goldoat',      '金燕麥', 'grass', 0.010, 0, 'wheat',        {'y': '#ffe680', 's': '#c9a64b'}, [('wheat_ear', 1, 2, 1.0)], True),

    # === 雪原 snow（10 種，density 總和 = 0.146 <= 0.25）===
    ('frostgrass',   '冰晶草', 'snow', 0.030, 4, 'crystal_spire', {'a': '#e8fbff', 'b': '#7fd8f0'}, None, False),
    ('frostberry',   '冰莓叢', 'snow', 0.012, 0, 'berry_bush',    {'g': '#4a8a7a', 'h': '#6ab0a0', 'r': '#7ce4ff', 's': '#5a4a3a'}, [('frost_berry', 1, 3, 1.0)], False),
    ('snowberry',    '雪莓枝', 'snow', 0.010, 2, 'berry_bush',    {'g': '#5b9aa8', 'h': '#8cd2e0', 'r': '#ffffff', 's': '#4e4238'}, [('frost_berry', 1, 2, 1.0)], True),
    ('frostflower',  '霜雪花', 'snow', 0.014, 3, 'flower_round',  {'p': '#c4f0ff', 'c': '#4da6ff', 's': '#4e7c96', 'l': '#7dbad9'}, [('frost_dust', 1, 1, 0.8)], True),
    ('snowlotus',    '雪蓮花', 'snow', 0.010, 5, 'lotus',         {'p': '#e6f9ff', 'c': '#ffe866', 'g': '#5ba3b8'}, [('snow_pearl', 1, 1, 0.6)], True),
    ('mintfern',     '薄荷蕨', 'snow', 0.014, 0, 'fern',          {'l': '#7ef2d4', 's': '#3e7d74'}, [('wild_herb', 1, 2, 1.0)], True),
    ('aurorafern',   '極光蕨', 'snow', 0.012, 7, 'fern',          {'l': '#8cffd9', 's': '#5b72b8'}, [('aurora_dust', 1, 1, 0.35)], True),
    ('icebell',      '冰鈴蘭', 'snow', 0.012, 4, 'flower_bell',   {'p': '#b3e5ff', 's': '#4b7a8c', 'l': '#82bcd4'}, None, False),
    ('chillcap',     '寒霜菇', 'snow', 0.016, 3, 'mushroom_cap',  {'c': '#7ce4ff', 'd': '#ffffff', 's': '#cfe4f2'}, [('mushroom', 1, 1, 0.9)], True),
    ('pinecone',     '雪松芽', 'snow', 0.016, 0, 'grass_tuft',    {'a': '#9ad6c8', 'b': '#4a7a78'}, [('stick', 1, 1, 0.4)], True),

    # === 熔岩 lava（10 種，density 總和 = 0.145 <= 0.25）===
    ('flameflower',  '火焰花', 'lava', 0.015, 6, 'flower_round',  {'p': '#ff8a20', 'c': '#ffe060', 's': '#5a3a2a', 'l': '#8a5a3a'}, None, False),
    ('chilibush',    '辣椒叢', 'lava', 0.012, 0, 'berry_bush',    {'g': '#6a7a3a', 'h': '#8a9a4a', 'r': '#e84830', 's': '#5a3a2a'}, [('chili_pod', 1, 2, 1.0)], False),
    ('drygrass',     '枯草叢', 'lava', 0.040, 0, 'grass_tuft',    {'a': '#c8a060', 'b': '#8a6a3a'}, [('stick', 1, 1, 0.2)], False),
    ('blazepepper',  '烈焰椒', 'lava', 0.010, 4, 'berry_bush',    {'g': '#7a4a2a', 'h': '#a86838', 'r': '#ff5722', 's': '#42261e'}, [('chili_pod', 1, 3, 1.0)], True),
    ('sparkweed',    '火星草', 'lava', 0.016, 5, 'crystal_spire', {'a': '#ffb84d', 'b': '#cc441a'}, [('ember_dust', 1, 1, 0.7)], True),
    ('magmacap',     '熔岩菇', 'lava', 0.012, 6, 'mushroom_cap',  {'c': '#ff5722', 'd': '#ffe066', 's': '#6e4e4e'}, [('mushroom', 1, 1, 0.8)], True),
    ('cinderfern',   '灰燼蕨', 'lava', 0.012, 0, 'fern',          {'l': '#b88c68', 's': '#5c4238'}, [('coal', 1, 1, 0.45)], True),
    ('flamecactus',  '火仙掌', 'lava', 0.010, 2, 'cactus_mini',   {'g': '#8a5e3b', 'd': '#ff7733'}, [('chili_pod', 1, 1, 0.6)], True),
    ('emberlotus',   '炎蓮花', 'lava', 0.008, 7, 'lotus',         {'p': '#ff6a2b', 'c': '#ffee55', 'g': '#5c3832'}, [('ember_core', 1, 1, 0.25)], True),
    ('ashbell',      '赤鈴花', 'lava', 0.010, 4, 'flower_bell',   {'p': '#ff6644', 's': '#6b4436', 'l': '#9c6648'}, None, False),

    # === 洞窟 cave（10 種，density 總和 = 0.218 <= 0.25）===
    ('glowshroom',   '螢光菇', 'cave', 0.055, 9, 'mushroom_cap',  {'c': '#5ae8c8', 'd': '#d8fff4', 's': '#e8e0c8'}, [('mushroom', 1, 1, 1.0)], True),
    ('browncap',     '棕傘菇', 'cave', 0.030, 0, 'mushroom_tall', {'c': '#b88252', 'd': '#ebd2b0', 's': '#dfd3c3'}, [('mushroom', 1, 2, 1.0)], True),
    ('ambercap',     '琥珀菇', 'cave', 0.020, 6, 'mushroom_cap',  {'c': '#ffaa33', 'd': '#fff0a8', 's': '#e6d8be'}, [('mushroom', 1, 2, 1.0)], True),
    ('mossshroom',   '青苔菇', 'cave', 0.022, 3, 'mushroom_tall', {'c': '#66c968', 'd': '#b8ffb0', 's': '#cfd6c5'}, [('spore_cap', 1, 1, 0.85)], True),
    ('lumifern',     '發光蕨', 'cave', 0.020, 7, 'fern',          {'l': '#66ffdb', 's': '#326e68'}, [('glow_powder', 1, 1, 0.7)], True),
    ('crystalreed',  '紫晶草', 'cave', 0.018, 6, 'crystal_spire', {'a': '#e0b3ff', 'b': '#944dff'}, [('amethyst_bit', 1, 1, 0.25)], True),
    ('saltcrystal',  '鹽晶草', 'cave', 0.018, 4, 'crystal_spire', {'a': '#ffffff', 'b': '#c9d6e8'}, [('rock_salt', 1, 2, 0.9)], True),
    ('quartzbud',    '白晶花', 'cave', 0.012, 5, 'flower_round',  {'p': '#e6f2ff', 'c': '#7ce4ff', 's': '#5c6b7a', 'l': '#8ea2b8'}, [('quartz_chip', 1, 1, 0.5)], True),
    ('echofern',     '迴聲草', 'cave', 0.013, 5, 'vine_sprout',   {'l': '#a88eff', 's': '#4b3f73'}, [('wild_herb', 1, 1, 0.7)], True),
    ('thunderbud',   '雷鳴花', 'cave', 0.010, 8, 'flower_twin',   {'p': '#ffe047', 'c': '#66f2ff', 's': '#484066', 'l': '#7a6ea6'}, [('thunder_dust', 1, 1, 0.4)], True),

    # ---------- 茂密森林 (forest，9 種，density 總和 0.210 <= 0.25) ----------
    ('forestfern',   '林蔭蕨', 'forest', 0.060, 0, 'fern_fan',      {'a': '#5ec750', 'b': '#2e7d32'}, [('wild_herb', 1, 1, 0.18)], True),
    ('porcini',      '牛肝菌', 'forest', 0.020, 0, 'shroom_duo',    {'c': '#9c5a2c', 's': '#f2dec0', 'd': '#6e3c1b'}, [('mushroom', 1, 2, 0.9)], True),
    ('forestamber',  '琥珀菌', 'forest', 0.015, 4, 'shroom_duo',    {'c': '#f59f27', 's': '#ffe7b3', 'd': '#d46a15'}, [('mushroom', 1, 1, 0.85)], True),
    ('dewmoss',      '涵水苔', 'forest', 0.040, 0, 'moss_cushion',  {'a': '#74d65c', 'b': '#3b8c3b', 'c': '#9af0ff'}, [('dew_drop', 1, 1, 0.25)], True),
    ('orchidvine',   '樹蘭花', 'forest', 0.015, 0, 'flower_bell',   {'p': '#f29be8', 's': '#357a38', 'l': '#63b856'}, [('honey_pot', 1, 1, 0.3)], True),
    ('shadetruffle', '松露菌', 'forest', 0.010, 0, 'moss_cushion',  {'a': '#4a3525', 'b': '#2c1e14', 'c': '#7a5c43'}, [('mushroom', 1, 2, 0.95)], True),
    ('forestclover', '林苜蓿', 'forest', 0.025, 0, 'flower_twin',   {'p': '#6ce05a', 'c': '#b8ff9e', 's': '#2e7d32', 'l': '#4eb348'}, [('wild_herb', 1, 1, 0.4)], True),
    ('fireflypod',   '螢光草', 'forest', 0.012, 7, 'crystal_spire', {'a': '#d9ff70', 'b': '#64b83b'}, [('glow_gel', 1, 1, 0.3)], True),
    ('woodsorrel',   '酢漿花', 'forest', 0.013, 0, 'flower_round',  {'p': '#ffd1e8', 'c': '#ffe36e', 's': '#367d38', 'l': '#5eb555'}, [('wild_herb', 1, 1, 0.5)], True),

    # ---------- 蔚藍海岸 (coast，9 種，density 總和 0.078 <= 0.08，含水面植物) ----------
    ('seaoats',      '海燕麥', 'coast', 0.015, 0, 'wheat',         {'y': '#e8d284', 's': '#78a65a'}, [('wheat_ear', 1, 2, 0.8)], True),
    ('beachrose',    '海濱花', 'coast', 0.008, 0, 'flower_round',  {'p': '#ff85a8', 'c': '#ffe066', 's': '#3a8c4c', 'l': '#66c276'}, [('honey_pot', 1, 1, 0.3)], True),
    ('saltglass',    '鹽角草', 'coast', 0.010, 0, 'grass_tuft',    {'a': '#8ee0a8', 'b': '#4d9e70'}, [('rock_salt', 1, 1, 0.65)], True),
    ('palmfern',     '椰蕨叢', 'coast', 0.010, 0, 'fern_fan',      {'a': '#70d663', 'b': '#358c3b'}, [('wild_herb', 1, 1, 0.3)], True),
    ('coralvine',    '珊瑚藤', 'coast', 0.007, 4, 'flower_twin',   {'p': '#ff7b6b', 'c': '#ffd1b3', 's': '#3d8f68', 'l': '#6ec79b'}, [('wild_herb', 1, 1, 0.4)], True),
    ('tidalherb',    '潮間草', 'coast', 0.008, 0, 'vine_sprout',   {'l': '#5cd6b4', 's': '#2e7d6c'}, [('wild_herb', 1, 1, 0.6)], True),
    ('dunegrass',    '沙丘草', 'coast', 0.010, 0, 'grass_tuft',    {'a': '#c9d67c', 'b': '#879c4e'}, [], True),
    ('driftkelp',    '海帶葉', 'coast', 0.005, 0, 'sea_kelp',      {'a': '#3cb878', 'b': '#1d6e4a'}, [('rock_salt', 1, 1, 0.4)], True),
    ('seafoamleaf',  '海蓮葉', 'coast', 0.005, 0, 'water_lily',    {'p': '#a6f4ff', 'c': '#fff2a6', 'g': '#35a685', 'd': '#1f705a'}, [], True),

    # ---------- 黃沙大漠 (desert，9 種，density 總和 0.075 <= 0.08，耐旱／儲水／夜行) ----------
    ('sandcactus',   '沙球掌', 'desert', 0.012, 0, 'cactus_flower', {'p': '#ff7597', 'c': '#ffe36e', 'g': '#4fa84c', 'd': '#2c6b2d'}, [('dew_drop', 1, 1, 0.45)], True),
    ('desertlily',   '沙百合', 'desert', 0.008, 0, 'flower_round',  {'p': '#fff3c4', 'c': '#f29f3d', 's': '#6e9649', 'l': '#9ac26b'}, [('honey_pot', 1, 1, 0.35)], True),
    ('camelthorn',   '駱駝刺', 'desert', 0.012, 0, 'grass_tuft',    {'a': '#c2b26b', 'b': '#7d703b'}, [('wild_herb', 1, 1, 0.25)], True),
    ('sunaloe',      '金蘆薈', 'desert', 0.010, 0, 'fern_fan',      {'a': '#7dc76f', 'b': '#438547'}, [('dew_drop', 1, 1, 0.5)], True),
    ('tumblebush',   '風滾草', 'desert', 0.012, 0, 'moss_cushion',  {'a': '#d4b878', 'b': '#8f7440', 'c': '#ead6a4'}, [('wheat_ear', 1, 1, 0.3)], True),
    ('oasisreed',    '綠洲蘆', 'desert', 0.006, 0, 'wheat',         {'y': '#e8d06b', 's': '#5da653'}, [('wheat_ear', 1, 2, 0.7)], True),
    ('dunesage',     '沙鼠尾', 'desert', 0.006, 0, 'vine_sprout',   {'l': '#98b88c', 's': '#566e4e'}, [('wild_herb', 1, 1, 0.65)], True),
    ('moonagave',    '夜龍舌', 'desert', 0.005, 4, 'crystal_spire', {'a': '#9ae8d8', 'b': '#448f88'}, [('honey_pot', 1, 1, 0.35)], True),
    ('miragebud',    '幻沙花', 'desert', 0.004, 5, 'flower_twin',   {'p': '#ffb36b', 'c': '#fff2a6', 's': '#6e8c48', 'l': '#9dbf6b'}, [('chili_pod', 1, 1, 0.4)], True),

    # ---------- 沼澤濕地 (swamp，9 種，density 總和 0.205 <= 0.25，含 3 種水面植物) ----------
    ('swamplily',    '濕地蓮', 'swamp', 0.025, 0, 'water_lily',    {'p': '#ffaad4', 'c': '#fff280', 'g': '#3b8c4e', 'd': '#235c31'}, [('honey_pot', 1, 1, 0.35)], True),
    ('duckweedmat',  '青浮萍', 'swamp', 0.035, 0, 'duckweed',      {'a': '#8ee05c', 'b': '#4fa33b'}, [('wild_herb', 1, 1, 0.25)], True),
    ('wateriris',    '沼澤鳶', 'swamp', 0.020, 0, 'flower_twin',   {'p': '#b48cff', 'c': '#ffe873', 's': '#357a49', 'l': '#5fb86d'}, [('dew_drop', 1, 1, 0.4)], True),
    ('cattailreed',  '香蒲蘆', 'swamp', 0.035, 0, 'wheat',         {'y': '#7d4e2d', 's': '#4c9442'}, [('wheat_ear', 1, 2, 0.5)], True),
    ('mudfern',      '濕地蕨', 'swamp', 0.030, 0, 'fern_fan',      {'a': '#65bd59', 'b': '#2e6e36'}, [('wild_herb', 1, 1, 0.35)], True),
    ('bogmoss',      '泥炭苔', 'swamp', 0.025, 0, 'moss_cushion',  {'a': '#5fa84c', 'b': '#356132', 'c': '#8ae06e'}, [('dew_drop', 1, 1, 0.35)], True),
    ('swampcap',     '幽沼菇', 'swamp', 0.015, 5, 'shroom_duo',    {'c': '#5ce6c8', 's': '#d4fff5', 'd': '#2ea38c'}, [('mushroom', 1, 2, 0.85)], True),
    ('willowherb',   '柳葉蘭', 'swamp', 0.012, 0, 'flower_bell',   {'p': '#e882c8', 's': '#3d8247', 'l': '#6ab868'}, [('honey_pot', 1, 1, 0.35)], True),
    ('mistlantern',  '霧燈草', 'swamp', 0.008, 7, 'crystal_spire', {'a': '#a8ff9e', 'b': '#3da663'}, [('glow_gel', 1, 1, 0.35)], True),
]

TPL.update({
    'fern_fan': [
        '..a..........a..',
        '.aab........baa.',
        '.aabb..aa..bbaa.',
        '..aabbabbaabaa..',
        '...abbbabbba....',
        '..aaabbbbbaaa...',
        '..abbbbbbbbbb...',
        '...bbbbbbbbbb...',
    ],
    'shroom_duo': [
        '....cccccc......',
        '...ccddddcc.....',
        '..ccddddddcc....',
        '....ssssss...ccc',
        '....ssssss..ccdc',
        '....ssssss...sss',
        '....ssssss...sss',
        '...ssssssss.ssss',
    ],
    'moss_cushion': [
        '................',
        '.....aaaa.......',
        '...aaacccaa.....',
        '..aaccccccaab...',
        '.aaacbbbbbaabb..',
        '.bbbbbbbbbbbbb..',
        'bbbbbbbbbbbbbbbb',
    ],
    'water_lily': [
        '......pppp......',
        '.....ppccpp.....',
        '......pppp......',
        '..gggggggggggg..',
        '.ggggggddgggggg.',
        '..gggggggggggg..',
    ],
    'duckweed': [
        '................',
        '..aa....bb..aa..',
        '.abba..baab.aa..',
        '..aa..abbbba....',
        '....aa..bb...aa.',
        '.aabba.aa..abba.',
    ],
    'cactus_flower': [
        '......pppp......',
        '.....ppccpp.....',
        '....g.gggg.g....',
        '....gggggggg....',
        '....g.gggg.g....',
        '....g.gddg.g....',
        '......gddg......',
        '......gddg......',
        '......gggg......',
    ],
    'sea_kelp': [
        '....a......b....',
        '...ab.....ba....',
        '...ba.....ab....',
        '..ab..a...ba....',
        '..ba.ab...ab....',
        '..ab.ba...ba....',
        '..ba.ab...ab....',
        '..bbbbbbbbbb....',
    ],
})

WATER_PLANTS = {'driftkelp', 'seafoamleaf', 'swamplily', 'duckweedmat', 'wateriris'}


def main():
    plants = []
    for pid, name, biome, dens, light, tpl_key, pal, drops, self_drop in PLANTS_SPEC:
        obj = {
            'id': pid,
            'name': name,
            'biome': biome,
            'density': dens,
        }
        if light:
            obj['light'] = light
        if pid in WATER_PLANTS:
            obj['water'] = True
        obj['pattern'] = TPL[tpl_key]
        obj['palette'] = pal
        if drops:
            obj['drops'] = [{'id': did, 'min': mn, 'max': mx, 'chance': ch} for did, mn, mx, ch in drops]
        if self_drop:
            obj['self'] = True
        plants.append(obj)

    header = (
        "// 野外植物資料（主執行緒與 Worker 共用，所以用 JS 檔而不是 JSON）\n"
        "// 規格見 HANDOFF_ANTIGRAVITY.md A24。名稱三個字。\n"
        "//   id       英文小寫代號（不可重複，方塊會叫 plant_<id>）\n"
        "//   name     名稱（三個字）\n"
        "//   biome    'grass' 草原、'snow' 雪原、'lava' 熔岩、'cave' 洞窟（地底洞穴的地面）\n"
        "//   density  每一格地面長出這種植物的機率（0～0.12；同一區全部加起來不要超過 0.25）\n"
        "//   light    會發光（0～15，0 = 不發光）\n"
        "//   pattern  16 格寬的像素圖（由上往下，最後一列貼地；'.' 是透明）\n"
        "//   palette  pattern 裡每個字母的顏色\n"
        "//   drops    打掉時掉落：[{ id, min, max, chance }]；不寫就掉落植物本身\n"
        "//   self     有 drops 時是否也掉落植物本身（可以拿去種在別處當裝飾）\n"
    )
    body = 'export const PLANTS = ' + json.dumps(plants, ensure_ascii=False, indent=2) + ';\n'
    out = os.path.join(ROOT, 'data', 'plants.js')
    with open(out, 'w', encoding='utf-8') as f:
        f.write(header + body)
    print(f'plants.js written: {len(plants)} plants')


if __name__ == '__main__':
    main()
