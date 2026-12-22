# 依規格十一（A18）建立 14 類共 45 把原創武器、自訂頭目武器 3D 模型、forge 配方與收購價
import math

R = math.pi

# 14 種武器類別與規格十一的數值範圍
WEAPON_SPEC = {
    'sword':      {'cname': '單手劍', 'dmg': (4, 14),  'spd': (0.38, 0.42), 'sell': (24, 55)},
    'dual':       {'cname': '雙刃刀', 'dmg': (3, 10),  'spd': (0.28, 0.32), 'sell': (24, 55)},
    'rapier':     {'cname': '突刺劍', 'dmg': (4, 12),  'spd': (0.32, 0.36), 'sell': (26, 60)},
    'katana':     {'cname': '長刃刀', 'dmg': (5, 14),  'spd': (0.43, 0.47), 'sell': (28, 65)},
    'greatsword': {'cname': '雙手劍', 'dmg': (10, 24), 'spd': (0.75, 0.85), 'sell': (38, 95)},
    'waraxe':     {'cname': '重戰斧', 'dmg': (9, 20),  'spd': (0.60, 0.70), 'sell': (34, 85)},
    'hammer':     {'cname': '重戰錘', 'dmg': (10, 22), 'spd': (0.75, 0.85), 'sell': (36, 90)},
    'spear':      {'cname': '騎士槍', 'dmg': (7, 17),  'spd': (0.50, 0.60), 'sell': (30, 75)},
    'halberd':    {'cname': '長柄戟', 'dmg': (9, 20),  'spd': (0.65, 0.75), 'sell': (34, 85)},
    'flail':      {'cname': '流星錘', 'dmg': (8, 18),  'spd': (0.65, 0.75), 'sell': (32, 80)},
    'fist':       {'cname': '鐵拳套', 'dmg': (3, 8),   'spd': (0.20, 0.24), 'sell': (22, 50)},
    'bow':        {'cname': '獵人弓', 'dmg': (5, 14),  'spd': (0.33, 0.37), 'sell': (28, 68)},
    'crossbow':   {'cname': '十字弩', 'dmg': (7, 18),  'spd': (0.85, 0.95), 'sell': (32, 82)},
    'sling':      {'cname': '大彈弓', 'dmg': (3, 9),   'spd': (0.26, 0.30), 'sell': (22, 52)},
    'staff':      {'cname': '魔法杖', 'dmg': (6, 16),  'spd': (0.40, 0.48), 'sell': (26, 85)},
}


def custom_model(kind):
    """為各類別頭目高級武器建立獨特 3D 模型（握把在原點、往 +Y 延伸，<= 40 部位）。"""
    if kind == 'sword':  # 雷角單手劍：雙叉雷電護手＋發光鋸齒雷刃
        return [
            ['cyl', 0.06, 0.32, 0.06, 0, 0, 0, 'h'],
            ['sphere', 0.1, 0.1, 0.1, 0, -0.18, 0, 'd'],
            ['box', 0.44, 0.07, 0.09, 0, 0.18, 0, 'd'],
            ['cone', 0.07, 0.22, 0.07, -0.22, 0.28, 0, 'g', 0, 0, 0.55],
            ['cone', 0.07, 0.22, 0.07, 0.22, 0.28, 0, 'g', 0, 0, -0.55],
            ['sphere', 0.1, 0.1, 0.06, 0, 0.19, 0, 'g'],
            ['box', 0.12, 0.78, 0.035, 0, 0.6, 0, 'a'],
            ['box', 0.04, 0.74, 0.045, 0, 0.6, 0, 'g'],
            ['cone', 0.12, 0.24, 0.035, 0, 1.11, 0, 'c'],
        ]
    if kind == 'dual':  # 熔核雙刃刀：烈焰雙角刃＋熔核寶石
        return [
            ['cyl', 0.055, 0.24, 0.055, 0, 0, 0, 'h'],
            ['box', 0.28, 0.06, 0.08, 0, 0.14, 0, 'd'],
            ['sphere', 0.09, 0.09, 0.05, 0, 0.15, 0, 'g'],
            ['box', 0.09, 0.52, 0.03, 0, 0.43, 0, 'a'],
            ['box', 0.03, 0.48, 0.035, 0.03, 0.43, 0, 'g'],
            ['cone', 0.08, 0.18, 0.03, 0, 0.76, 0, 'c'],
            ['cone', 0.06, 0.14, 0.03, -0.07, 0.46, 0, 'g', 0, 0, 0.7],
        ]
    if kind == 'rapier':  # 紫晶突刺劍：紫晶花萼護手＋細長水晶刺劍
        return [
            ['cyl', 0.05, 0.26, 0.05, 0, 0, 0, 'h'],
            ['sphere', 0.08, 0.08, 0.08, 0, -0.15, 0, 'g'],
            ['cone', 0.26, 0.16, 0.26, 0, 0.16, 0, 'd', R, 0, 0],
            ['box', 0.36, 0.035, 0.035, 0, 0.19, 0, 'd'],
            ['sphere', 0.09, 0.09, 0.09, 0, 0.2, 0, 'g'],
            ['box', 0.04, 0.96, 0.04, 0, 0.7, 0, 'a'],
            ['box', 0.025, 0.92, 0.048, 0, 0.7, 0, 'g'],
            ['cone', 0.05, 0.18, 0.05, 0, 1.26, 0, 'c'],
        ]
    if kind == 'katana':  # 炎龍長刃刀：龍翼護手＋弧形烈焰刀身
        p = [
            ['cyl', 0.055, 0.38, 0.055, 0, 0, 0, 'h'],
            ['box', 0.28, 0.04, 0.16, 0, 0.21, 0, 'd'],
            ['cone', 0.06, 0.16, 0.06, -0.16, 0.26, 0, 'g', 0, 0, 0.6],
            ['cone', 0.06, 0.16, 0.06, 0.16, 0.26, 0, 'g', 0, 0, -0.6],
        ]
        for i in range(4):
            ox = -0.012 - i * i * 0.012
            oy = 0.36 + i * 0.27
            rz = 0.03 + i * 0.05
            p.append(['box', 0.075, 0.29, 0.025, ox, oy, 0, 'a', 0, 0, rz])
            p.append(['box', 0.025, 0.29, 0.032, ox + 0.032, oy, 0, 'g', 0, 0, rz])
        p.append(['cone', 0.06, 0.16, 0.03, -0.14, 1.38, 0, 'c', 0, 0, 0.22])
        return p
    if kind == 'greatsword':  # 熔核雙手劍：龍翼巨劍造型（兩側翼刃＋熔核發光劍脊）
        return [
            ['cyl', 0.065, 0.44, 0.065, 0, -0.05, 0, 'h'],
            ['sphere', 0.12, 0.12, 0.12, 0, -0.3, 0, 'g'],
            ['box', 0.68, 0.1, 0.12, 0, 0.2, 0, 'd'],
            ['cone', 0.12, 0.36, 0.08, -0.36, 0.34, 0, 'g', 0, 0, 0.45],
            ['cone', 0.12, 0.36, 0.08, 0.36, 0.34, 0, 'g', 0, 0, -0.45],
            ['sphere', 0.15, 0.15, 0.1, 0, 0.22, 0, 'g'],
            ['box', 0.28, 1.18, 0.055, 0, 0.84, 0, 'a'],
            ['box', 0.07, 1.12, 0.07, 0, 0.84, 0, 'g'],
            ['box', 0.16, 0.28, 0.04, -0.16, 0.72, 0, 'c', 0, 0, 0.25],
            ['box', 0.16, 0.28, 0.04, 0.16, 0.72, 0, 'c', 0, 0, -0.25],
            ['cone', 0.26, 0.34, 0.055, 0, 1.58, 0, 'c'],
        ]
    if kind == 'waraxe':  # 黑曜重戰斧：雙刃巨斧＋熔岩核心
        return [
            ['cyl', 0.06, 1.18, 0.06, 0, 0.38, 0, 'h'],
            ['box', 0.14, 0.18, 0.14, 0, 0.84, 0, 'd'],
            ['sphere', 0.14, 0.14, 0.14, 0, 0.84, 0, 'g'],
            ['box', 0.34, 0.44, 0.055, 0.2, 0.84, 0, 'a'],
            ['box', 0.06, 0.52, 0.065, 0.38, 0.84, 0, 'g'],
            ['box', 0.28, 0.38, 0.05, -0.18, 0.84, 0, 'b'],
            ['box', 0.05, 0.44, 0.06, -0.33, 0.84, 0, 'c'],
            ['cone', 0.1, 0.28, 0.1, 0, 1.14, 0, 'c'],
        ]
    if kind == 'hammer':  # 熔岩重戰錘：火山岩錘頭＋雙側發光晶柱
        return [
            ['cyl', 0.065, 1.06, 0.065, 0, 0.32, 0, 'h'],
            ['sphere', 0.1, 0.1, 0.1, 0, -0.2, 0, 'd'],
            ['box', 0.56, 0.32, 0.32, 0, 0.88, 0, 'a'],
            ['box', 0.08, 0.38, 0.38, 0.3, 0.88, 0, 'g'],
            ['box', 0.08, 0.38, 0.38, -0.3, 0.88, 0, 'g'],
            ['cone', 0.12, 0.26, 0.12, 0, 1.12, 0, 'g'],
            ['cone', 0.1, 0.22, 0.1, 0.36, 0.88, 0, 'c', 0, 0, -R / 2],
            ['cone', 0.1, 0.22, 0.1, -0.36, 0.88, 0, 'c', 0, 0, R / 2],
        ]
    if kind == 'spear':  # 雷角騎士槍：雙電角護圈＋螺旋雷槍尖
        return [
            ['cyl', 0.055, 1.82, 0.055, 0, 0.42, 0, 'h'],
            ['sphere', 0.14, 0.14, 0.14, 0, 1.32, 0, 'g'],
            ['cone', 0.08, 0.32, 0.08, -0.14, 1.44, 0, 'g', 0, 0, 0.38],
            ['cone', 0.08, 0.32, 0.08, 0.14, 1.44, 0, 'g', 0, 0, -0.38],
            ['box', 0.12, 0.34, 0.04, 0, 1.56, 0, 'a'],
            ['cone', 0.12, 0.36, 0.045, 0, 1.9, 0, 'c'],
        ]
    if kind == 'halberd':  # 炎鱗長柄戟：火龍戟刃＋龍尾鉤＋長槍尖
        return [
            ['cyl', 0.055, 1.84, 0.055, 0, 0.42, 0, 'h'],
            ['box', 0.12, 0.16, 0.12, 0, 1.32, 0, 'd'],
            ['sphere', 0.12, 0.12, 0.12, 0, 1.32, 0, 'g'],
            ['box', 0.34, 0.36, 0.045, 0.2, 1.34, 0, 'a'],
            ['box', 0.055, 0.46, 0.055, 0.38, 1.34, 0, 'g'],
            ['cone', 0.09, 0.28, 0.05, -0.18, 1.34, 0, 'c', 0, 0, R / 2],
            ['cone', 0.09, 0.46, 0.06, 0, 1.72, 0, 'c'],
        ]
    if kind == 'flail':  # 雷電流星錘：鍊條＋發光雷電巨球＋6根電刺
        p = [
            ['cyl', 0.06, 0.44, 0.06, 0, 0, 0, 'h'],
            ['box', 0.11, 0.07, 0.11, 0, 0.23, 0, 'd'],
        ]
        for i in range(4):
            p.append(['sphere', 0.055, 0.055, 0.055, 0.03 * i, 0.3 + 0.08 * i, 0, 'd'])
        p.append(['sphere', 0.3, 0.3, 0.3, 0.2, 0.68, 0, 'a'])
        p.append(['sphere', 0.22, 0.22, 0.32, 0.2, 0.68, 0, 'g'])
        for x, y, z, rx, rz in [
            (0.37, 0.68, 0, 0, -R / 2), (0.03, 0.68, 0, 0, R / 2),
            (0.2, 0.85, 0, 0, 0), (0.2, 0.51, 0, R, 0),
            (0.2, 0.68, 0.17, R / 2, 0), (0.2, 0.68, -0.17, -R / 2, 0),
        ]:
            p.append(['cone', 0.07, 0.15, 0.07, x, y, z, 'g', rx, 0, rz])
        return p
    if kind == 'fist':  # 炎核鐵拳套：重裝熔核拳套＋三根發光指虎刺
        return [
            ['box', 0.28, 0.24, 0.32, 0, 0, 0, 'a'],
            ['box', 0.3, 0.08, 0.1, 0, 0.11, -0.14, 'd'],
            ['cone', 0.06, 0.13, 0.06, -0.09, 0.2, -0.14, 'g'],
            ['cone', 0.06, 0.15, 0.06, 0, 0.21, -0.14, 'g'],
            ['cone', 0.06, 0.13, 0.06, 0.09, 0.2, -0.14, 'g'],
            ['box', 0.26, 0.22, 0.15, 0, -0.01, 0.21, 'd'],
            ['sphere', 0.12, 0.12, 0.06, 0, 0.02, -0.16, 'g'],
        ]
    if kind == 'bow':  # 翠羽獵人弓：弧形彎曲雙翼弓臂＋發光弓弦（含 string 標籤）
        return [
            ['box', 0.08, 0.22, 0.08, 0, 0, 0, 'h'],
            ['sphere', 0.11, 0.11, 0.11, 0, 0, -0.04, 'g'],
            ['box', 0.06, 0.28, 0.06, 0, 0.22, -0.06, 'a', 0.35, 0, 0],
            ['box', 0.055, 0.28, 0.055, 0, 0.44, 0.04, 'a', 0.68, 0, 0],
            ['box', 0.045, 0.26, 0.045, 0, 0.61, 0.18, 'c', 0.98, 0, 0],
            ['cone', 0.055, 0.16, 0.055, 0, 0.71, 0.29, 'g', 1.05, 0, 0],
            ['box', 0.06, 0.28, 0.06, 0, -0.22, -0.06, 'a', -0.35, 0, 0],
            ['box', 0.055, 0.28, 0.055, 0, -0.44, 0.04, 'a', -0.68, 0, 0],
            ['box', 0.045, 0.26, 0.045, 0, -0.61, 0.18, 'c', -0.98, 0, 0],
            ['cone', 0.055, 0.16, 0.055, 0, -0.71, 0.29, 'g', -1.05 + R, 0, 0],
            ['box', 0.014, 1.38, 0.014, 0, 0, 0.28, 'g', 0, 0, 0, 'string'],
        ]
    if kind == 'crossbow':  # 暗影十字弩：蝙蝠翼雙弩臂＋發光弩弦與弩箭（含 string／ammo）
        return [
            ['box', 0.1, 0.1, 0.78, 0, 0, 0.05, 'h'],
            ['box', 0.075, 0.24, 0.1, 0, -0.14, 0.28, 'h'],
            ['box', 0.92, 0.06, 0.07, 0, 0.02, -0.28, 'a'],
            ['cone', 0.08, 0.22, 0.08, 0.48, 0.04, -0.24, 'g', 0, 0, -0.6],
            ['cone', 0.08, 0.22, 0.08, -0.48, 0.04, -0.24, 'g', 0, 0, 0.6],
            ['sphere', 0.1, 0.1, 0.1, 0, 0.05, -0.26, 'g'],
            ['box', 0.88, 0.014, 0.014, 0, 0.05, -0.18, 'g', 0, 0, 0, 'string'],
            ['box', 0.03, 0.03, 0.54, 0, 0.07, -0.1, 'c', 0, 0, 0, 'ammo'],
        ]
    # sling: 餘燼大彈弓（整體約 0.6 倍，含 string／ammo）
    return [
        ['cyl', 0.04, 0.22, 0.04, 0, 0, 0, 'h'],
        ['box', 0.04, 0.2, 0.04, -0.07, 0.17, 0, 'a', 0, 0, 0.42],
        ['box', 0.04, 0.2, 0.04, 0.07, 0.17, 0, 'a', 0, 0, -0.42],
        ['cone', 0.045, 0.09, 0.045, -0.11, 0.28, 0, 'g'],
        ['cone', 0.045, 0.09, 0.045, 0.11, 0.28, 0, 'g'],
        ['box', 0.01, 0.14, 0.01, -0.1, 0.28, 0.04, 'g', -0.6, 0, 0, 'string'],
        ['box', 0.01, 0.14, 0.01, 0.1, 0.28, 0.04, 'g', -0.6, 0, 0, 'string'],
        ['box', 0.06, 0.03, 0.02, 0, 0.25, 0.09, 'd', 0, 0, 0, 'string'],
        ['sphere', 0.045, 0.045, 0.045, 0, 0.25, 0.1, 'g', 0, 0, 0, 'ammo'],
    ]


# 45 把武器清冊（6 把保留原 ID 並升級為五字名＋look＋model + 39 把新武器，14 類每類至少 3 把）
# 欄位：(id, name, kind, dmg, spd, scale, req, dur, rarity, look, needs, custom, desc)
WEAPONS_DEF = [
    # --- 單手劍 sword (4~14, 0.38~0.42) ---
    ('frost_sword',    '冰牙單手劍', 'sword',  8, 0.39, {'str': 'C', 'dex': 'B'}, {'dex': 4}, 340, 2,
     {'blade': '#bfe8ff', 'handle': '#3a4a66', 'guard': '#8cb7d9', 'gem': '#5ce1e6', 'variant': 0},
     {'frost_tusk': 3, 'iron_ingot': 2}, False, '冰牙尖鍛造的鋒利單手劍，揮擊輕快。'),
    ('prism_sword',    '晶鱗單手劍', 'sword',  8, 0.39, {'str': 'C', 'dex': 'B'}, {'dex': 5}, 360, 3,
     {'blade': '#5ce1e6', 'handle': '#2f3d57', 'guard': '#a3f0f5', 'gem': '#c27dff', 'variant': 2},
     {'prism_gem': 2, 'iron_ingot': 2}, False, '晶鱗石鍛造的輕快單手劍，刀刃閃耀藍光。'),
    ('obsidian_sword', '黑岩單手劍', 'sword',  9, 0.40, {'str': 'B', 'dex': 'C'}, {'str': 5}, 420, 3,
     {'blade': '#4e4259', 'handle': '#2b1e24', 'guard': '#ff6a2b', 'gem': '#ff9e3d', 'variant': 1},
     {'obsidian_chip': 3, 'ember_core': 1, 'iron_ingot': 2}, False, '黑岩片與餘燼石鍛造的厚重單手劍，威力強勁。'),
    ('dino_sword',     '龍牙單手劍', 'sword',  9, 0.38, {'str': 'B', 'dex': 'B'}, {'str': 5, 'dex': 5}, 450, 3,
     {'blade': '#f0e2c2', 'handle': '#5e4028', 'guard': '#87a860', 'gem': '#ffe047', 'variant': 1},
     {'dino_fang': 3, 'iron_ingot': 2}, False, '恐龍牙鍛造的精良單手劍，出手俐落且耐久度高。'),
    ('wyvern_sword',   '飛龍單手劍', 'sword',  9, 0.38, {'str': 'C', 'dex': 'B'}, {'dex': 5}, 420, 3,
     {'blade': '#7ee081', 'handle': '#304f36', 'guard': '#c8e884', 'gem': '#ffe600', 'variant': 2},
     {'wyvern_scale': 3, 'iron_ingot': 2}, False, '飛龍鱗鍛造的輕快單手劍，揮舞時如疾風般俐落。'),
    ('thunder_sword',  '雷角單手劍', 'sword', 12, 0.38, {'str': 'B', 'dex': 'B'}, {'str': 6, 'dex': 6}, 520, 4,
     {'blade': '#ffe047', 'handle': '#38304d', 'guard': '#8e83b0', 'gem': '#66f2ff', 'variant': 2},
     {'thunder_horn': 2, 'thunder_crystal': 2, 'iron_ingot': 2}, True, '雷角岩獸頭目角打造的高級單手劍，劍身帶有雷紋。'),

    # --- 雙刃刀 dual (3~10, 0.28~0.32) ---
    ('petal_dual',     '草葉雙刃刀', 'dual',   5, 0.30, {'dex': 'B'}, None, 280, 1,
     {'blade': '#6fd474', 'handle': '#5c4028', 'guard': '#a3d977', 'gem': '#fff066'},
     {'fox_tail': 2, 'scale_chip': 2, 'iron_ingot': 1}, False, '草原龍鱗與葉尾毛纏柄製成的輕盈雙刀。'),
    ('frost_dual',     '霜毛雙刃刀', 'dual',   7, 0.29, {'dex': 'A'}, {'dex': 5}, 380, 3,
     {'blade': '#a6e1ff', 'handle': '#42556b', 'guard': '#d6ecff', 'gem': '#4dc4ff'},
     {'frost_fur': 3, 'frost_tusk': 2, 'iron_ingot': 2}, False, '雪原寒冰雙刃，連斬速度快得幾乎看不見。'),
    ('molten_dual',    '熔核雙刃刀', 'dual',  10, 0.28, {'str': 'C', 'dex': 'A'}, {'dex': 7}, 520, 4,
     {'blade': '#ff6a2b', 'handle': '#3d2226', 'guard': '#8a4f54', 'gem': '#ffea47'},
     {'molten_core': 1, 'flame_scale': 3, 'iron_ingot': 2}, True, '熔核晶鍛造的頂級雙刀，揮動時拖曳熾熱火光。'),

    # --- 突刺劍 rapier (4~12, 0.32~0.36) ---
    ('bee_rapier',     '蜂針突刺劍', 'rapier', 6, 0.34, {'dex': 'B'}, None, 300, 2,
     {'blade': '#f2d45c', 'handle': '#523b21', 'guard': '#b58d3d', 'gem': '#7ae85c'},
     {'bee_wax': 3, 'boar_spine': 2, 'iron_ingot': 1}, False, '刺背針與蜂蠟打磨出的細長刺劍，專攻弱點。'),
    ('ice_rapier',     '冰晶突刺劍', 'rapier', 8, 0.33, {'dex': 'A'}, {'dex': 5}, 390, 3,
     {'blade': '#9be2ff', 'handle': '#354861', 'guard': '#cceeff', 'gem': '#66f2ff'},
     {'ice_shard': 3, 'chill_scale': 2, 'iron_ingot': 2}, False, '碎冰晶凝聚而成的細劍，出劍筆直且容易爆擊。'),
    ('amethyst_rapier','紫晶突刺劍', 'rapier', 11, 0.32, {'dex': 'S'}, {'dex': 7}, 520, 4,
     {'blade': '#c27dff', 'handle': '#2e2445', 'guard': '#947aff', 'gem': '#66f2ff'},
     {'amethyst_bit': 3, 'echo_wing': 2, 'gold_ingot': 1}, True, '暗影翼龍紫晶打造的細劍，閃電般刺穿目標。'),

    # --- 長刃刀 katana (5~14, 0.43~0.47) ---
    ('wind_katana',    '風紋長刃刀', 'katana', 7, 0.45, {'dex': 'B', 'str': 'C'}, None, 320, 2,
     {'blade': '#b8e8b0', 'handle': '#3c543e', 'guard': '#7cb874', 'gem': '#ffe047'},
     {'moth_dust': 3, 'crest_plum': 2, 'iron_ingot': 2}, False, '風紋粉焠火的彎刀，橫掃前方扇形十分流暢。'),
    ('frostw_katana',  '霜翼長刃刀', 'katana', 10, 0.44, {'dex': 'A', 'str': 'C'}, {'dex': 5}, 420, 3,
     {'blade': '#c7ecff', 'handle': '#30435c', 'guard': '#7aa6d6', 'gem': '#4da6ff'},
     {'frost_wing': 3, 'ice_core': 1, 'iron_ingot': 2}, False, '霜翼羽翼打造的彎刀，刀身輕薄鋒利。'),
    ('flame_katana',   '炎龍長刃刀', 'katana', 14, 0.43, {'dex': 'A', 'str': 'B'}, {'str': 5, 'dex': 7}, 560, 4,
     {'blade': '#ff7733', 'handle': '#381e22', 'guard': '#c94c24', 'gem': '#ffee44'},
     {'flame_scale': 4, 'molten_core': 1, 'gold_ingot': 1}, True, '炎龍鱗鍛造的頂級長刃刀，一刀橫掃燃起烈焰。'),

    # --- 雙手劍 greatsword (10~24, 0.75~0.85) ---
    ('oak_greatsword', '橡木雙手劍', 'greatsword', 13, 0.82, {'str': 'B'}, {'str': 4}, 380, 2,
     {'blade': '#8ec96b', 'handle': '#4f3520', 'guard': '#6e4e32', 'gem': '#a8ff66'},
     {'oak_heart': 2, 'hard_bark': 4, 'iron_ingot': 2}, False, '橡木心打造的厚重巨劍，蓄力揮砍威力驚人。'),
    ('aurora_gsword',  '極光雙手劍', 'greatsword', 18, 0.78, {'str': 'A'}, {'str': 6}, 480, 3,
     {'blade': '#8ce8ff', 'handle': '#354966', 'guard': '#c4f2ff', 'gem': '#ff88ff'},
     {'aurora_dust': 3, 'ice_core': 2, 'iron_ingot': 3}, False, '極光粉染出七彩光澤的巨劍，破甲力極強。'),
    ('molten_gsword',  '熔核雙手劍', 'greatsword', 23, 0.76, {'str': 'S'}, {'str': 8}, 600, 4,
     {'blade': '#ff5722', 'handle': '#3b2024', 'guard': '#7a3f44', 'gem': '#ffe047'},
     {'molten_core': 2, 'flame_scale': 4, 'iron_ingot': 3}, True, '熔核方龍雙翼造型的超大型雙手劍，蓄力必殺！'),

    # --- 重戰斧 waraxe (9~20, 0.60~0.70) ---
    ('shell_waraxe',   '硬殼重戰斧', 'waraxe', 11, 0.68, {'str': 'B'}, {'str': 4}, 360, 2,
     {'blade': '#b38b6d', 'handle': '#573d27', 'guard': '#7a593d', 'gem': '#70ba56'},
     {'crab_shell': 4, 'stone_hide': 2, 'iron_ingot': 2}, False, '硬蟹殼打磨成的厚斧，劈砍容易震暈對手。'),
    ('basalt_waraxe',  '玄岩重戰斧', 'waraxe', 15, 0.64, {'str': 'A'}, {'str': 6}, 450, 3,
     {'blade': '#8c7d85', 'handle': '#423338', 'guard': '#d96b38', 'gem': '#ff8c2b'},
     {'basalt_horn': 3, 'magma_drop': 2, 'iron_ingot': 2}, False, '玄岩角打造的火山重斧，劈擊力道十足。'),
    ('obsidian_waraxe','黑曜重戰斧', 'waraxe', 19, 0.62, {'str': 'S'}, {'str': 8}, 580, 4,
     {'blade': '#7a6b8f', 'handle': '#3d334a', 'guard': '#b89ed9', 'gem': '#ff6a2b'},
     {'obsidian_chip': 4, 'molten_core': 1, 'iron_ingot': 3}, True, '黑曜魔像雙刃重斧，附帶灼熱熔岩晶核。'),

    # --- 重戰錘 hammer (10~22, 0.75~0.85) ---
    ('stone_hammer',   '石像重戰錘', 'hammer', 13, 0.82, {'str': 'B'}, {'str': 4}, 400, 2,
     {'blade': '#8a929e', 'handle': '#4a3828', 'guard': '#b0b8c4', 'gem': '#5ce1e6'},
     {'stone_core': 2, 'ore_scrap': 4, 'iron_ingot': 2}, False, '石像核打造的重戰錘，最容易把魔物敲暈。'),
    ('icecore_hammer', '冰核重戰錘', 'hammer', 17, 0.79, {'str': 'A'}, {'str': 6}, 490, 3,
     {'blade': '#7ce4ff', 'handle': '#394f66', 'guard': '#d6ecff', 'gem': '#ffffff'},
     {'ice_core': 3, 'ice_carapace': 3, 'iron_ingot': 2}, False, '冰岩核重錘，砸地時迸出冰霜衝擊。'),
    ('lava_hammer',    '熔岩重戰錘', 'hammer', 21, 0.76, {'str': 'S'}, {'str': 8}, 600, 4,
     {'blade': '#6e4e54', 'handle': '#362124', 'guard': '#a36b5e', 'gem': '#ff6a2b'},
     {'molten_core': 2, 'obsidian_chip': 3, 'ember_core': 2}, True, '黑曜與熔核晶融合的火山巨錘，暈眩能力頂尖。'),

    # --- 騎士槍 spear (7~17, 0.50~0.60) ---
    ('spine_spear',    '刺針騎士槍', 'spear',   9, 0.56, {'str': 'C', 'dex': 'B'}, None, 320, 2,
     {'blade': '#d6c89c', 'handle': '#573d27', 'guard': '#859c5b', 'gem': '#ff8c33'},
     {'boar_spine': 4, 'hard_bark': 2, 'iron_ingot': 1}, False, '刺背針接成的長槍，直刺距離遠且能穿透。'),
    ('frost_spear',    '霜牙騎士槍', 'spear',  13, 0.54, {'str': 'B', 'dex': 'A'}, {'dex': 6}, 440, 3,
     {'blade': '#bfe8ff', 'handle': '#3a4a66', 'guard': '#e0f4ff', 'gem': '#4ad0ff'},
     {'frost_tusk': 3, 'ice_core': 1, 'iron_ingot': 2}, False, '霜牙雪狼長牙打磨成的冰槍，穿刺極為犀利。'),
    ('thunder_spear',  '雷角騎士槍', 'spear',  17, 0.51, {'str': 'A', 'dex': 'A'}, {'str': 6, 'dex': 7}, 560, 4,
     {'blade': '#ffe047', 'handle': '#423a5c', 'guard': '#8e83b0', 'gem': '#66f2ff'},
     {'thunder_horn': 2, 'thunder_dust': 3, 'iron_ingot': 2}, True, '雷角岩獸巨角製成的騎士槍，閃耀電青光環。'),

    # --- 長柄戟 halberd (9~20, 0.65~0.75) ---
    ('dino_halberd',   '龍背長柄戟', 'halberd', 12, 0.72, {'str': 'B', 'dex': 'C'}, {'str': 5}, 420, 3,
     {'blade': '#8bb567', 'handle': '#543c26', 'guard': '#c9b885', 'gem': '#ff8c33'},
     {'dino_plate': 3, 'dino_fang': 2, 'iron_ingot': 2}, False, '龍背甲打造的大戟，110 度橫掃範圍極廣。'),
    ('chill_halberd',  '寒風長柄戟', 'halberd', 15, 0.69, {'str': 'A', 'dex': 'C'}, {'str': 6}, 480, 3,
     {'blade': '#80d8ff', 'handle': '#364d66', 'guard': '#cceeff', 'gem': '#5ce1e6'},
     {'chill_scale': 3, 'frost_horn': 2, 'iron_ingot': 2}, False, '寒風鱗鍛造的長戟，橫掃時帶出冰寒氣流。'),
    ('flame_halberd',  '炎鱗長柄戟', 'halberd', 19, 0.66, {'str': 'S', 'dex': 'B'}, {'str': 7, 'dex': 5}, 580, 4,
     {'blade': '#ff6a2b', 'handle': '#422226', 'guard': '#b86e42', 'gem': '#ffe047'},
     {'flame_scale': 4, 'ember_plume': 2, 'iron_ingot': 3}, True, '炎龍鱗鍛造的頂級長柄戟，橫掃千軍威力無雙。'),

    # --- 流星錘 flail (8~18, 0.65~0.75) ---
    ('moss_flail',     '苔磚流星錘', 'flail',  10, 0.72, {'str': 'B'}, {'str': 4}, 340, 2,
     {'blade': '#79a85d', 'handle': '#523b21', 'guard': '#9499a1', 'gem': '#a8ff66'},
     {'moss_brick': 4, 'vine_rope': 3, 'iron_ingot': 1}, False, '青藤繩綁著苔磚重球的流星錘，砸中容易暈眩。'),
    ('snow_flail',     '雪晶流星錘', 'flail',  14, 0.69, {'str': 'A'}, {'str': 6}, 440, 3,
     {'blade': '#b3ebff', 'handle': '#3f566e', 'guard': '#e6f7ff', 'gem': '#66d9ff'},
     {'snow_pearl': 3, 'ice_core': 1, 'iron_ingot': 2}, False, '雪晶珠鍛造的多刺流星錘，甩擊距離長。'),
    ('thunder_flail',  '雷電流星錘', 'flail',  18, 0.66, {'str': 'S'}, {'str': 7}, 560, 4,
     {'blade': '#ffd84d', 'handle': '#3c3454', 'guard': '#8e83b0', 'gem': '#66f2ff'},
     {'thunder_horn': 1, 'thunder_dust': 4, 'iron_ingot': 2}, True, '匯聚雷電粉與雷獸角的高階流星錘，電光四射。'),

    # --- 鐵拳套 fist (3~8, 0.20~0.24) ---
    ('crab_fist',      '蟹殼鐵拳套', 'fist',    4, 0.23, {'str': 'C', 'dex': 'B'}, None, 300, 1,
     {'blade': '#d99058', 'handle': '#5c3c24', 'guard': '#8c5d3c', 'gem': '#70ba56'},
     {'mud_shell': 3, 'crab_shell': 2}, False, '泥岩殼與硬蟹殼拼成的拳套，出拳超快。'),
    ('quartz_fist',    '白晶鐵拳套', 'fist',    6, 0.22, {'str': 'B', 'dex': 'A'}, {'dex': 5}, 400, 3,
     {'blade': '#e6f0ff', 'handle': '#4a5568', 'guard': '#b8c4d9', 'gem': '#5ce1e6'},
     {'quartz_chip': 4, 'stone_core': 1, 'iron_ingot': 1}, False, '白晶碎鑲嵌的輕巧拳套，連打手極快。'),
    ('flame_fist',     '炎核鐵拳套', 'fist',    8, 0.20, {'str': 'A', 'dex': 'A'}, {'str': 6, 'dex': 6}, 520, 4,
     {'blade': '#ff6a2b', 'handle': '#3b2024', 'guard': '#8a4a3f', 'gem': '#ffee44'},
     {'molten_core': 1, 'ember_core': 3, 'iron_ingot': 2}, True, '熔核晶驅動的炎拳套，近距離連打爆發力驚人。'),

    # --- 獵人弓 bow (5~14, 0.33~0.37) ---
    ('vine_bow',       '青藤獵人弓', 'bow',     7, 0.36, {'dex': 'B'}, None, 320, 1,
     {'blade': '#6ab557', 'handle': '#573d27', 'guard': '#a3d977', 'gem': '#ffe047'},
     {'vine_rope': 3, 'dew_horn': 2, 'stick': 2}, False, '青藤繩與嫩枝角製成的彈力長弓，拉滿射極遠。'),
    ('owl_bow',        '雪羽獵人弓', 'bow',    10, 0.35, {'dex': 'A'}, {'dex': 5}, 420, 3,
     {'blade': '#d6ecff', 'handle': '#3d526b', 'guard': '#9be2ff', 'gem': '#4da6ff'},
     {'owl_feather': 3, 'frost_horn': 2, 'iron_ingot': 1}, False, '雪白羽飾邊的寒冰長弓，穩定度極佳。'),
    ('jade_bow',       '翠羽獵人弓', 'bow',    14, 0.33, {'dex': 'S'}, {'dex': 7}, 540, 4,
     {'blade': '#4ca662', 'handle': '#265232', 'guard': '#a8ff66', 'gem': '#ffe047'},
     {'wyvern_scale': 3, 'oak_heart': 1, 'gold_ingot': 1}, True, '翠羽飛龍素材打造的頂級獵弓，箭矢疾如狂風。'),

    # --- 十字弩 crossbow (7~18, 0.85~0.95) ---
    ('bark_crossbow',  '硬木十字弩', 'crossbow', 9, 0.92, {'dex': 'B', 'str': 'C'}, None, 340, 2,
     {'blade': '#8c6642', 'handle': '#4f3520', 'guard': '#b8966e', 'gem': '#7de05a'},
     {'hard_bark': 4, 'vine_rope': 2, 'iron_ingot': 2}, False, '硬樹皮強化弩臂，不用蓄力就能射出穿透箭。'),
    ('ice_crossbow',   '冰甲十字弩', 'crossbow', 13, 0.89, {'dex': 'A', 'str': 'C'}, {'dex': 5}, 440, 3,
     {'blade': '#7bb8e0', 'handle': '#33465c', 'guard': '#cceeff', 'gem': '#66f2ff'},
     {'ice_carapace': 4, 'ice_core': 1, 'iron_ingot': 2}, False, '冰甲殼製成的重型連弩，彈道平直穿透強。'),
    ('shadow_crossbow','暗影十字弩', 'crossbow', 17, 0.86, {'dex': 'S'}, {'dex': 7}, 560, 4,
     {'blade': '#7862b5', 'handle': '#2b2442', 'guard': '#a88eff', 'gem': '#66f2ff'},
     {'echo_wing': 3, 'amethyst_bit': 2, 'iron_ingot': 2}, True, '暗影翼龍蝠翼打造的紫晶弩，射速極快且帶微光。'),

    # --- 大彈弓 sling (3~9, 0.26~0.30) ---
    ('dew_sling',      '嫩枝大彈弓', 'sling',   5, 0.29, {'dex': 'B'}, None, 280, 1,
     {'blade': '#87cc66', 'handle': '#5c4028', 'guard': '#b8e094', 'gem': '#ffe047'},
     {'dew_horn': 2, 'vine_rope': 2, 'soft_wool': 2}, False, '嫩枝角製成的輕巧彈弓，射得快又容易擊暈。'),
    ('glow_sling',     '螢光大彈弓', 'sling',   7, 0.28, {'dex': 'A'}, {'dex': 4}, 380, 2,
     {'blade': '#66f2d8', 'handle': '#384b5e', 'guard': '#a3fff0', 'gem': '#c27dff'},
     {'glow_powder': 3, 'spark_gland': 2, 'iron_ingot': 1}, False, '螢光粉塗裝的洞窟彈弓，在暗處也能精準瞄準。'),
    ('ember_sling',    '餘燼大彈弓', 'sling',   9, 0.26, {'dex': 'S'}, {'dex': 6}, 480, 3,
     {'blade': '#ff7733', 'handle': '#422629', 'guard': '#b86342', 'gem': '#ffee44'},
     {'ember_core': 3, 'ash_fur': 2, 'iron_ingot': 1}, True, '餘燼石與耐火毛製成的高彈力彈弓，連射火力強。'),
    # --- 水屬性頭目武器 ---
    ('tidal_spear',    '潮汐騎士槍', 'spear',  15, 0.52, {'str': 'B', 'dex': 'A'}, {'level': 8, 'dex': 6}, 500, 4,
     {'blade': '#5ce1ff', 'handle': '#1e4a73', 'guard': '#b8ecff', 'gem': '#ffe84d'},
     {'tidal_fin': 3, 'tidal_pearl': 1, 'iron_ingot': 2}, True, '潮汐海龍長角與海龍珠鍛造的水屬性長槍，能刺穿火系魔物。'),
]


# A22：雪原(5~8)、洞窟(9~12)、熔岩(13~16) 與頭目素材裝備(+2並加主要素質6~10)的 req 需求；草原普通裝備不加 req
WEAPON_REQ_MAP = {
    'frost_sword':     {'level': 6, 'dex': 6},
    'prism_sword':     {'level': 10, 'dex': 7},
    'obsidian_sword':  {'level': 15, 'str': 8},
    'dino_sword':      {'level': 7, 'str': 6, 'dex': 6},
    'wyvern_sword':    {'level': 7, 'dex': 6},
    'thunder_sword':   {'level': 13, 'str': 8, 'dex': 8},
    'frost_dual':      {'level': 7, 'dex': 6},
    'molten_dual':     {'level': 17, 'dex': 9},
    'ice_rapier':      {'level': 7, 'dex': 6},
    'amethyst_rapier': {'level': 13, 'dex': 8},
    'frostw_katana':   {'level': 9, 'dex': 7},
    'flame_katana':    {'level': 17, 'str': 8, 'dex': 9},
    'oak_greatsword':  {'level': 7, 'str': 6},
    'aurora_gsword':   {'level': 10, 'str': 8},
    'molten_gsword':   {'level': 18, 'str': 10},
    'basalt_waraxe':   {'level': 14, 'str': 8},
    'obsidian_waraxe': {'level': 17, 'str': 9},
    'stone_hammer':    {'level': 10, 'str': 7},
    'icecore_hammer':  {'level': 9, 'str': 7},
    'lava_hammer':     {'level': 18, 'str': 10},
    'frost_spear':     {'level': 7, 'dex': 6},
    'thunder_spear':   {'level': 14, 'str': 8, 'dex': 8},
    'dino_halberd':    {'level': 7, 'str': 6},
    'chill_halberd':   {'level': 8, 'str': 7},
    'flame_halberd':   {'level': 17, 'str': 9, 'dex': 7},
    'snow_flail':      {'level': 8, 'str': 7},
    'thunder_flail':   {'level': 14, 'str': 9},
    'quartz_fist':     {'level': 10, 'dex': 7},
    'flame_fist':      {'level': 17, 'str': 8, 'dex': 8},
    'owl_bow':         {'level': 7, 'dex': 6},
    'jade_bow':        {'level': 8, 'dex': 7},
    'ice_crossbow':    {'level': 8, 'dex': 7},
    'shadow_crossbow': {'level': 13, 'dex': 8},
    'glow_sling':      {'level': 10, 'dex': 7},
    'ember_sling':     {'level': 14, 'dex': 8},
}


def staff_model(theme):
    """為頭目／高級魔法杖建立專屬 3D 造型（握把在原點、往 +Y 延伸至約 1.15）。"""
    if theme == 'oak':  # 橡木魔法杖：雙叉樹枝＋懸浮翡翠核
        return [
            ['cyl', 0.055, 1.15, 0.055, 0, 0.2, 0, 'h'],
            ['cyl', 0.08, 0.06, 0.08, 0, -0.36, 0, 'd'],
            ['box', 0.05, 0.24, 0.05, -0.09, 0.86, 0, 'h', 0, 0, 0.45],
            ['box', 0.05, 0.24, 0.05, 0.09, 0.86, 0, 'h', 0, 0, -0.45],
            ['sphere', 0.16, 0.16, 0.16, 0, 0.96, 0, 'g'],
            ['cone', 0.06, 0.14, 0.06, -0.16, 1.0, 0, 'c', 0, 0, 0.3],
            ['cone', 0.06, 0.14, 0.06, 0.16, 1.0, 0, 'c', 0, 0, -0.3],
        ]
    if theme == 'glacier':  # 霜翼魔法杖：冰龍雙翼杖頭＋菱形冰核
        return [
            ['cyl', 0.05, 1.2, 0.05, 0, 0.22, 0, 'h'],
            ['cyl', 0.09, 0.07, 0.09, 0, 0.8, 0, 'd'],
            ['box', 0.22, 0.06, 0.04, -0.14, 0.92, 0, 'c', 0, 0, 0.4],
            ['box', 0.22, 0.06, 0.04, 0.14, 0.92, 0, 'c', 0, 0, -0.4],
            ['box', 0.14, 0.14, 0.14, 0, 0.98, 0, 'g', 0, 0, 0.785],
            ['cone', 0.08, 0.22, 0.08, 0, 1.16, 0, 'c'],
        ]
    if theme == 'amethyst':  # 紫晶魔法杖：三叉紫晶皇冠＋雷電核心
        return [
            ['cyl', 0.05, 1.2, 0.05, 0, 0.22, 0, 'h'],
            ['box', 0.12, 0.06, 0.12, 0, 0.8, 0, 'd'],
            ['cone', 0.06, 0.24, 0.06, -0.12, 0.94, 0, 'c', 0, 0, 0.35],
            ['cone', 0.06, 0.24, 0.06, 0.12, 0.94, 0, 'c', 0, 0, -0.35],
            ['sphere', 0.15, 0.15, 0.15, 0, 0.96, 0, 'g'],
            ['cone', 0.07, 0.22, 0.07, 0, 1.14, 0, 'g'],
        ]
    if theme == 'flame':  # 炎龍魔法杖：雙龍角＋懸浮火球
        return [
            ['cyl', 0.055, 1.22, 0.055, 0, 0.22, 0, 'h'],
            ['box', 0.14, 0.08, 0.14, 0, 0.8, 0, 'd'],
            ['cone', 0.06, 0.28, 0.06, -0.12, 0.96, 0, 'c', 0, 0, 0.3],
            ['cone', 0.06, 0.28, 0.06, 0.12, 0.96, 0, 'c', 0, 0, -0.3],
            ['sphere', 0.17, 0.17, 0.17, 0, 0.98, 0, 'g'],
        ]
    # molten：熔核魔法杖：黑曜巨爪＋雙環熔核晶
    return [
        ['cyl', 0.06, 1.24, 0.06, 0, 0.22, 0, 'h'],
        ['cyl', 0.1, 0.08, 0.1, 0, 0.8, 0, 'd'],
        ['box', 0.24, 0.05, 0.24, 0, 0.96, 0, 'd', 0.3, 0, 0.3],
        ['sphere', 0.19, 0.19, 0.19, 0, 0.98, 0, 'g'],
        ['cone', 0.06, 0.2, 0.06, -0.16, 1.02, 0, 'g', 0, 0, 0.45],
        ['cone', 0.06, 0.2, 0.06, 0.16, 1.02, 0, 'g', 0, 0, -0.45],
        ['cone', 0.08, 0.24, 0.08, 0, 1.18, 0, 'c'],
    ]


# A23：10 把魔法杖（草2、雪3、洞2、熔岩3，涵蓋 ice/fire/thunder 與頭目自訂造型）
# (id, name, dmg, spd, element, scale, req, dur, rarity, look, needs, theme, desc)
STAFFS_DEF = [
    ('dew_staff',      '晨露魔法杖',  6, 0.45, 'ice',     {'int': 'B'}, None, 280, 1,
     {'blade': '#66e0ff', 'handle': '#573d27', 'guard': '#85c470', 'gem': '#a8ff66'},
     {'dew_drop': 3, 'stick': 2, 'wisdom_gem': 1}, None, '晨露珠凝結的入門魔法杖，能射出冰涼魔力彈。'),
    ('oak_staff',      '橡木魔法杖',  9, 0.44, 'thunder', {'int': 'A'}, {'level': 7, 'int': 6}, 380, 3,
     {'blade': '#a8ff66', 'handle': '#4f3520', 'guard': '#6e4e32', 'gem': '#ffe047'},
     {'oak_heart': 2, 'wyvern_scale': 2, 'wisdom_gem': 1}, 'oak', '古樹守衛橡木心製成的雙叉法杖，能喚來雷電魔彈。'),
    ('frost_staff',    '霜花魔法杖', 10, 0.44, 'ice',     {'int': 'A'}, {'level': 6, 'int': 6}, 380, 2,
     {'blade': '#9be2ff', 'handle': '#3a4a66', 'guard': '#cceeff', 'gem': '#5ce1e6'},
     {'frost_dust': 3, 'ice_crystal': 2, 'stick': 2}, None, '霜花粉打造的雪原法杖，魔力彈附帶寒冰減速。'),
    ('aurora_staff',   '極光魔法杖', 12, 0.43, 'ice',     {'int': 'A'}, {'level': 9, 'int': 8}, 450, 3,
     {'blade': '#7ef2d4', 'handle': '#354966', 'guard': '#d6ecff', 'gem': '#ff88ff'},
     {'aurora_dust': 3, 'ice_core': 1, 'gold_ingot': 1}, None, '極光粉閃耀夢幻光輝，射出的魔彈能短暫凍住敵人。'),
    ('glacier_staff',  '霜翼魔法杖', 14, 0.42, 'ice',     {'int': 'S'}, {'level': 10, 'int': 9}, 520, 4,
     {'blade': '#66d9ff', 'handle': '#2d4159', 'guard': '#d6ecff', 'gem': '#ffffff'},
     {'frost_wing': 3, 'ice_core': 2, 'wisdom_gem': 1}, 'glacier', '霜翼冰龍雙翼造型的頂級冰杖，蘊含極地寒氣。'),
    ('glow_staff',     '螢光魔法杖', 11, 0.44, 'thunder', {'int': 'A'}, {'level': 10, 'int': 7}, 420, 3,
     {'blade': '#66ffdb', 'handle': '#384b5e', 'guard': '#b8c4d9', 'gem': '#ffe600'},
     {'glow_powder': 3, 'quartz_chip': 2, 'iron_ingot': 1}, None, '洞窟螢光粉打造的雷屬性法杖，在暗處格外明亮。'),
    ('amethyst_staff', '紫晶魔法杖', 14, 0.42, 'thunder', {'int': 'S'}, {'level': 13, 'int': 9}, 520, 4,
     {'blade': '#c27dff', 'handle': '#2e2445', 'guard': '#8e83b0', 'gem': '#66f2ff'},
     {'amethyst_bit': 3, 'thunder_horn': 1, 'gold_ingot': 1}, 'amethyst', '紫晶與雷獸角共鳴的皇冠法杖，容易電暈魔物。'),
    ('ember_staff',    '餘燼魔法杖', 13, 0.44, 'fire',    {'int': 'A'}, {'level': 14, 'int': 8}, 460, 3,
     {'blade': '#ff8c2b', 'handle': '#422629', 'guard': '#7a4f54', 'gem': '#ffee44'},
     {'ember_core': 3, 'ember_plume': 2, 'iron_ingot': 1}, None, '餘燼石點燃的火焰法杖，能射出持續燃燒的火球。'),
    ('flame_staff',    '炎龍魔法杖', 15, 0.42, 'fire',    {'int': 'S'}, {'level': 16, 'int': 9}, 560, 4,
     {'blade': '#ff5722', 'handle': '#3b2024', 'guard': '#8a3f38', 'gem': '#ffe047'},
     {'flame_scale': 3, 'fire_crystal': 2, 'gold_ingot': 1}, 'flame', '炎龍雙角杖頭的強力火杖，魔力彈威猛熾熱。'),
    ('molten_staff',   '熔核魔法杖', 16, 0.41, 'fire',    {'int': 'S'}, {'level': 18, 'int': 10}, 620, 4,
     {'blade': '#ff6a2b', 'handle': '#2d2228', 'guard': '#7a6b8f', 'gem': '#ffffff'},
     {'molten_core': 2, 'obsidian_chip': 3, 'wisdom_gem': 1}, 'molten', '黑曜與熔核晶鍛造的傳說法杖，智慧越高威力越驚人。'),
    ('tidal_staff',    '潮汐魔法杖', 11, 0.43, 'water',   {'int': 'A'}, {'level': 8, 'int': 6}, 460, 4,
     {'blade': '#5ce1ff', 'handle': '#1e4a73', 'guard': '#9eeaff', 'gem': '#ffe84d'},
     {'tidal_pearl': 1, 'tidal_fin': 2, 'wisdom_gem': 1}, 'glacier', '潮汐海龍珠打造的藍色水屬性法杖，對火屬性魔物效果拔群。'),
]

WEAPON_ELEMENT_MAP = {
    'frost_sword': 'ice', 'prism_sword': 'ice', 'obsidian_sword': 'fire', 'dino_sword': 'wood',
    'wyvern_sword': 'wind', 'thunder_sword': 'thunder', 'petal_dual': 'wood', 'frost_dual': 'ice',
    'molten_dual': 'fire', 'bee_rapier': 'wood', 'ice_rapier': 'ice', 'amethyst_rapier': 'dark',
    'wind_katana': 'wind', 'frostw_katana': 'ice', 'flame_katana': 'fire', 'oak_greatsword': 'wood',
    'aurora_gsword': 'ice', 'molten_gsword': 'fire', 'shell_waraxe': 'earth', 'basalt_waraxe': 'fire',
    'obsidian_waraxe': 'earth', 'stone_hammer': 'earth', 'icecore_hammer': 'ice', 'lava_hammer': 'fire',
    'spine_spear': 'wood', 'frost_spear': 'ice', 'thunder_spear': 'thunder', 'dino_halberd': 'wood',
    'chill_halberd': 'ice', 'flame_halberd': 'fire', 'moss_flail': 'earth', 'snow_flail': 'ice',
    'thunder_flail': 'thunder', 'crab_fist': 'water', 'quartz_fist': 'light', 'flame_fist': 'fire',
    'vine_bow': 'wood', 'owl_bow': 'ice', 'jade_bow': 'wood', 'bark_crossbow': 'wood',
    'ice_crossbow': 'ice', 'shadow_crossbow': 'dark', 'dew_sling': 'water', 'glow_sling': 'light',
    'ember_sling': 'fire', 'tidal_spear': 'water',
}


def build_weapons_bundle():
    """產生 46 把武器 + 11 把魔法杖（共 57 把）的 newItems、forge 配方與 shop.sell 收購價。"""
    items = []
    forge = []
    sell = {}
    for wid, name, kind, dmg, spd, scale, _req, dur, rarity, look, needs, custom, desc in WEAPONS_DEF:
        spec = WEAPON_SPEC[kind]
        assert len(name) == 5 and name.endswith(spec['cname']), f'{wid} 名稱 {name} 須為五字且結尾 {spec["cname"]}'
        wobj = {
            'kind': kind,
            'damage': dmg,
            'speed': spd,
            'scale': scale,
            'look': look,
            'element': WEAPON_ELEMENT_MAP[wid],
        }
        req = WEAPON_REQ_MAP.get(wid)
        if req:
            wobj['req'] = req
        if custom:
            wobj['model'] = custom_model(kind)
        items.append({
            'id': wid,
            'name': name,
            'type': 'weapon',
            'element': WEAPON_ELEMENT_MAP[wid],
            'weapon': wobj,
            'durability': dur,
            'rarity': rarity,
            'desc': desc,
            'icon': {'color': look['blade']},
            'edible': False,
        })
        forge.append({'result': {'id': wid, 'count': 1}, 'needs': needs})
        # 收購價依傷害在該類別範圍內的比例計算（高於對應素材）
        dmin, dmax = spec['dmg']
        smin, smax = spec['sell']
        ratio = (dmg - dmin) / max(1, (dmax - dmin))
        sell[wid] = int(round(smin + ratio * (smax - smin)))

    spec = WEAPON_SPEC['staff']
    dmin, dmax = spec['dmg']
    smin, smax = spec['sell']
    for wid, name, dmg, spd, elem, scale, req, dur, rarity, look, needs, theme, desc in STAFFS_DEF:
        assert len(name) == 5 and name.endswith('魔法杖'), f'{wid} 名稱 {name} 須為五字且結尾魔法杖'
        wobj = {
            'kind': 'staff',
            'damage': dmg,
            'speed': spd,
            'element': elem,
            'scale': scale,
            'look': look,
        }
        if req:
            wobj['req'] = req
        if theme:
            wobj['model'] = staff_model(theme)
        items.append({
            'id': wid,
            'name': name,
            'type': 'weapon',
            'element': elem,
            'weapon': wobj,
            'durability': dur,
            'rarity': rarity,
            'desc': desc,
            'icon': {'color': look['blade']},
            'edible': False,
        })
        forge.append({'result': {'id': wid, 'count': 1}, 'needs': needs})
        ratio = (dmg - dmin) / max(1, (dmax - dmin))
        sell[wid] = int(round(smin + ratio * (smax - smin)))

    return items, forge, sell
