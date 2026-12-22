# 依規格十二（A19）建立：10 套現有防具褲甲、10 面盾牌（圓盾／方盾／頭目自訂造型）、5 個背包（9~27 格）、12 個項鍊與戒指

def custom_shield_model(kind):
    """自訂盾牌 3D 模型（中心在原點、盾面朝 -Z、寬高約 0.6~0.9，顏色可用 a/b/c/h/d/g）。"""
    if kind == 'jade':  # 翠羽風盾：雙翼展翅紋章盾
        return [
            ['cyl', 0.68, 0.06, 0.68, 0, 0, 0, 'a', 1.5708, 0, 0],
            ['cyl', 0.74, 0.045, 0.74, 0, 0, 0.015, 'd', 1.5708, 0, 0],
            ['box', 0.16, 0.34, 0.05, -0.36, 0.16, -0.02, 'c', 0, 0, 0.45],
            ['box', 0.16, 0.34, 0.05, 0.36, 0.16, -0.02, 'c', 0, 0, -0.45],
            ['sphere', 0.2, 0.2, 0.1, 0, 0, -0.05, 'g'],
            ['box', 0.06, 0.3, 0.06, 0, 0, 0.08, 'h'],
        ]
    if kind == 'ice':  # 冰晶晶盾：菱形冰晶護盾
        return [
            ['box', 0.54, 0.54, 0.06, 0, 0, 0, 'a', 0, 0, 0.7854],
            ['box', 0.6, 0.6, 0.045, 0, 0, 0.015, 'd', 0, 0, 0.7854],
            ['cone', 0.12, 0.26, 0.06, 0, 0.42, -0.02, 'g'],
            ['cone', 0.12, 0.26, 0.06, 0, -0.42, -0.02, 'g', 3.1416, 0, 0],
            ['sphere', 0.18, 0.22, 0.1, 0, 0, -0.05, 'g'],
            ['box', 0.06, 0.3, 0.06, 0, 0, 0.08, 'h'],
        ]
    if kind == 'molten':  # 熔核炎盾：厚重鋸齒火山盾
        return [
            ['box', 0.64, 0.82, 0.07, 0, 0, 0, 'a'],
            ['box', 0.72, 0.08, 0.09, 0, 0.4, 0, 'd'],
            ['box', 0.72, 0.08, 0.09, 0, -0.4, 0, 'd'],
            ['box', 0.08, 0.82, 0.09, 0.34, 0, 0, 'd'],
            ['box', 0.08, 0.82, 0.09, -0.34, 0, 0, 'd'],
            ['cone', 0.1, 0.2, 0.07, -0.38, 0.22, -0.02, 'g', 0, 0, 1.2],
            ['cone', 0.1, 0.2, 0.07, 0.38, 0.22, -0.02, 'g', 0, 0, -1.2],
            ['sphere', 0.22, 0.22, 0.12, 0, 0.04, -0.05, 'g'],
            ['box', 0.06, 0.32, 0.06, 0, 0, 0.09, 'h'],
        ]
    # thunder：雷角神盾：雙雷角紋章方盾
    return [
        ['box', 0.6, 0.78, 0.065, 0, 0, 0, 'a'],
        ['box', 0.68, 0.07, 0.08, 0, 0.39, 0, 'd'],
        ['box', 0.68, 0.07, 0.08, 0, -0.39, 0, 'd'],
        ['cone', 0.1, 0.28, 0.08, -0.24, 0.48, -0.02, 'g', 0, 0, 0.32],
        ['cone', 0.1, 0.28, 0.08, 0.24, 0.48, -0.02, 'g', 0, 0, -0.32],
        ['box', 0.44, 0.07, 0.05, 0, 0.02, -0.04, 'g', 0, 0, 0.55],
        ['sphere', 0.18, 0.18, 0.1, 0, 0.02, -0.05, 'g'],
        ['box', 0.06, 0.3, 0.06, 0, 0, 0.08, 'h'],
    ]


# 10 件褲甲（補齊 iron 以外的所有現有防具套裝）
LEGS_DEF = [
    ('bark_legs',     '樹皮褲甲', 'bark',        0.06, 2, 1, '#6e4e32', {'hard_bark': 4, 'vine_rope': 2}, 12),
    ('crab_legs',     '蟹殼褲甲', 'crab',        0.08, 3, 2, '#d99058', {'crab_shell': 4, 'mud_shell': 2}, 18),
    ('grass_legs',    '草鱗褲甲', 'grass',       0.08, 3, 2, '#4e8c4d', {'scale_chip': 4, 'vine_rope': 2, 'iron_ingot': 1}, 22),
    ('stone_legs',    '石像褲甲', 'stone_guard', 0.09, 4, 3, '#757a82', {'stone_core': 2, 'stone_hide': 2, 'iron_ingot': 1}, 32),
    ('amethyst_legs', '紫晶褲甲', 'crystal',     0.09, 3, 3, '#c27dff', {'amethyst_bit': 3, 'quartz_chip': 2, 'iron_ingot': 1}, 34),
    ('frost_legs',    '冰晶褲甲', 'frost',       0.11, 4, 3, '#5ce1e6', {'ice_core': 2, 'frost_fur': 3, 'iron_ingot': 1}, 38),
    ('ash_legs',      '黑岩褲甲', 'ash',         0.11, 4, 3, '#4a404f', {'obsidian_chip': 3, 'ash_scale': 2, 'iron_ingot': 1}, 40),
    ('dino_legs',     '龍甲褲甲', 'dino',        0.12, 5, 3, '#789e54', {'dino_plate': 3, 'iron_ingot': 2}, 44),
    ('moss_legs',     '苔岩褲甲', 'moss',        0.13, 5, 4, '#5fa856', {'moss_core': 2, 'moss_shell': 3, 'iron_ingot': 2}, 52),
    ('molten_legs',   '熔核褲甲', 'molten',      0.13, 6, 4, '#ff6a2b', {'molten_core': 2, 'flame_scale': 3, 'iron_ingot': 2}, 60),
]

# 10 面盾牌（圓盾 variant=0、方盾 variant=1、頭目自訂造型）
SHIELDS_DEF = [
    ('grass_shield',   '草鱗圓盾', 0.48, 18, 0.02, 2, 1, {'blade': '#5ea856', 'guard': '#8c6642', 'handle': '#573d27', 'gem': '#a8ff66', 'variant': 0}, None, {'scale_chip': 3, 'vine_rope': 2}, 18, '草原龍鱗包覆的輕巧圓盾，能擋下接近一半傷害。'),
    ('crab_shield',    '蟹殼圓盾', 0.54, 16, 0.02, 3, 2, {'blade': '#d99058', 'guard': '#8c5d3c', 'handle': '#5c3c24', 'gem': '#70ba56', 'variant': 0}, None, {'crab_shell': 4, 'iron_ingot': 1}, 24, '硬蟹殼製成的堅實圓盾，適合新手舉盾格擋。'),
    ('frost_shield',   '霜毛圓盾', 0.60, 15, 0.03, 3, 2, {'blade': '#b3e5fc', 'guard': '#6aa6d9', 'handle': '#3a4a66', 'gem': '#5ce1e6', 'variant': 0}, None, {'frost_fur': 3, 'ice_carapace': 2, 'iron_ingot': 1}, 30, '寒地冰甲與雪毛製成的圓盾，防寒又耐打。'),
    ('stone_shield',   '石像方盾', 0.66, 14, 0.04, 5, 3, {'blade': '#7e8691', 'guard': '#555c66', 'handle': '#4a3828', 'gem': '#5ce1e6', 'variant': 1}, None, {'stone_core': 2, 'stone_hide': 3, 'iron_ingot': 2}, 38, '石像核鍛造的厚重方盾，能穩穩擋下重擊。'),
    ('dino_shield',    '龍甲方盾', 0.72, 13, 0.04, 5, 3, {'blade': '#789e54', 'guard': '#c9b885', 'handle': '#543c26', 'gem': '#ff8c33', 'variant': 1}, None, {'dino_plate': 3, 'iron_ingot': 2}, 44, '龍背甲層疊鍛造的大方盾，格擋效果出色。'),
    ('basalt_shield',  '玄岩方盾', 0.74, 12, 0.05, 6, 3, {'blade': '#6e6068', 'guard': '#ff6a2b', 'handle': '#423338', 'gem': '#ffaa33', 'variant': 1}, None, {'basalt_horn': 3, 'obsidian_chip': 2, 'iron_ingot': 2}, 48, '玄岩角與黑岩片打造的火山方盾，防火又耐震。'),
    ('jade_shield',    '翠羽風盾', 0.76, 11, 0.04, 4, 4, {'blade': '#4ca662', 'guard': '#265934', 'handle': '#304f36', 'gem': '#a8ff66', 'variant': 0}, 'jade', {'wyvern_scale': 3, 'oak_heart': 1, 'iron_ingot': 2}, 58, '翠羽飛龍素材打造的展翼圓盾，輕盈且格擋耗體低。'),
    ('ice_shield',     '冰晶晶盾', 0.79, 10, 0.05, 5, 4, {'blade': '#7ce4ff', 'guard': '#d6ecff', 'handle': '#354966', 'gem': '#ffffff', 'variant': 1}, 'ice', {'ice_core': 2, 'frost_wing': 2, 'iron_ingot': 2}, 64, '霜翼冰龍冰晶鑄成的菱形晶盾，防禦極高。'),
    ('molten_shield',  '熔核炎盾', 0.83, 10, 0.06, 7, 4, {'blade': '#5c3438', 'guard': '#ff6a2b', 'handle': '#3b2024', 'gem': '#ffee44', 'variant': 1}, 'molten', {'molten_core': 2, 'flame_scale': 3, 'iron_ingot': 2}, 75, '熔核方龍素材鍛造的重裝炎盾，能擋下八成以上傷害。'),
    ('thunder_shield', '雷角神盾', 0.85,  9, 0.06, 6, 4, {'blade': '#6d638a', 'guard': '#ffe047', 'handle': '#38304d', 'gem': '#66f2ff', 'variant': 1}, 'thunder', {'thunder_horn': 2, 'thunder_crystal': 2, 'iron_ingot': 2}, 80, '雷角岩獸雙角鑲嵌的頂級神盾，舉盾體力消耗極低。'),
]

# 5 個背包（9、18、27 格）
BACKPACKS_DEF = [
    ('leaf_pack',    '葉毛背包', 9,  1, 1, '#7bc468', {'fox_tail': 2, 'vine_rope': 3}, 14, '葉尾毛與青藤繩編織的小背包，可多帶 9 格物品。'),
    ('vine_pack',    '青藤背包', 9,  1, 2, '#5aa34d', {'vine_rope': 4, 'soft_wool': 3}, 16, '堅韌青藤編成的探索背包，可多帶 9 格物品。'),
    ('snow_pack',    '雪狐背包', 18, 2, 3, '#d6ecff', {'snow_tail': 4, 'frost_fur': 3, 'vine_rope': 2}, 32, '保暖厚實的雙層雪原背包，可多帶 18 格物品。'),
    ('dino_pack',    '龍皮背包', 18, 2, 3, '#8bb567', {'dino_plate': 3, 'wyvern_scale': 2, 'vine_rope': 3}, 38, '龍背甲加固的大容量背包，可多帶 18 格物品。'),
    ('flame_pack',   '炎龍背包', 27, 3, 4, '#ff6a2b', {'flame_scale': 4, 'molten_core': 1, 'oak_heart': 2}, 65, '傳說級超大容量探險背包，可多帶 27 格物品！'),
]

# 12 個飾品（6 條項鍊 + 6 枚戒指，bonus 最多兩種）
ACCESSORIES_DEF = [
    # 項鍊 (neck)
    ('dew_necklace',     '露珠項鍊', 'neck', {'hp': 3}, {'color': '#7ee8ff'}, 1, {'dew_drop': 3, 'vine_rope': 2}, 15, '晨露珠串成的清涼項鍊，生命上限 +3。'),
    ('sun_necklace',     '日光項鍊', 'neck', {'attack': 0.05}, {'color': '#ffe047'}, 2, {'sun_pollen': 3, 'gold_ingot': 1}, 24, '日光粉閃耀著暖意，攻擊力 +5%。'),
    ('aurora_necklace',  '極光項鍊', 'neck', {'attack': 0.07, 'hp': 4}, {'color': '#8ce8ff'}, 3, {'aurora_dust': 2, 'ice_core': 1, 'gold_ingot': 1}, 42, '極光粉打造的夢幻項鍊，攻擊 +7%、生命上限 +4。'),
    ('amethyst_necklace','紫晶項鍊', 'neck', {'attack': 0.09, 'defense': 0.03}, {'color': '#c27dff'}, 3, {'amethyst_bit': 3, 'gold_ingot': 1}, 45, '洞窟紫晶製成的護身項鍊，攻擊 +9%、減傷 +3%。'),
    ('flame_necklace',   '炎龍項鍊', 'neck', {'attack': 0.13, 'hp': 6}, {'color': '#ff6a2b'}, 4, {'flame_scale': 3, 'molten_core': 1, 'gold_ingot': 1}, 68, '炎龍鱗鍛造的戰士項鍊，攻擊 +13%、生命上限 +6。'),
    ('thunder_necklace', '雷獸項鍊', 'neck', {'attack': 0.14, 'defense': 0.05}, {'color': '#ffd84d'}, 4, {'thunder_horn': 2, 'thunder_crystal': 2, 'gold_ingot': 1}, 74, '雷角岩獸核心飾品，攻擊 +14%、減傷 +5%。'),
    # 戒指 (ring)
    ('clover_ring',      '幸運戒指', 'ring', {'hp': 4}, {'color': '#7be36b'}, 1, {'clover_leaf': 4, 'iron_ingot': 1}, 16, '幸運草鑲嵌的翠綠戒指，生命上限 +4。'),
    ('quartz_ring',      '白晶戒指', 'ring', {'defense': 0.04}, {'color': '#e6f0ff'}, 2, {'quartz_chip': 4, 'iron_ingot': 1}, 24, '白晶碎打磨而成的戒環，受到傷害再減少 4%。'),
    ('snow_ring',        '雪晶戒指', 'ring', {'defense': 0.05, 'hp': 5}, {'color': '#9be2ff'}, 3, {'snow_pearl': 3, 'ice_core': 1, 'gold_ingot': 1}, 40, '雪晶珠打造的冰晶戒，減傷 +5%、生命上限 +5。'),
    ('obsidian_ring',    '黑岩戒指', 'ring', {'defense': 0.07, 'attack': 0.05}, {'color': '#7a6b8f'}, 3, {'obsidian_chip': 3, 'ember_core': 1, 'gold_ingot': 1}, 46, '黑岩片鍛造的堅固指環，減傷 +7%、攻擊 +5%。'),
    ('dino_ring',        '龍牙戒指', 'ring', {'attack': 0.10, 'hp': 5}, {'color': '#f0e2c2'}, 3, {'dino_fang': 3, 'dino_plate': 1, 'gold_ingot': 1}, 48, '恐龍牙雕琢的勇者指環，攻擊 +10%、生命上限 +5。'),
    ('molten_ring',      '熔核戒指', 'ring', {'defense': 0.09, 'hp': 8}, {'color': '#ff5722'}, 4, {'molten_core': 2, 'gold_ingot': 2}, 72, '熔核晶打造的頂級守護戒，減傷 +9%、生命上限 +8。'),
]


# A22：雪原(5~8)、洞窟(9~12)、熔岩(13~16) 與頭目素材裝備(+2並加主要素質6~10)的 req 需求；草原普通裝備不加 req
GEAR_REQ_MAP = {
    'stone_legs':        {'level': 10, 'vit': 7},
    'amethyst_legs':     {'level': 11, 'int': 7},
    'frost_legs':        {'level': 7},
    'ash_legs':          {'level': 14, 'vit': 8},
    'dino_legs':         {'level': 7, 'str': 6},
    'moss_legs':         {'level': 8, 'vit': 6},
    'molten_legs':       {'level': 17, 'vit': 9},
    'frost_shield':      {'level': 6},
    'stone_shield':      {'level': 10, 'vit': 7},
    'dino_shield':       {'level': 7, 'vit': 6},
    'basalt_shield':     {'level': 14, 'vit': 8},
    'jade_shield':       {'level': 8, 'dex': 7},
    'ice_shield':        {'level': 10, 'vit': 8},
    'molten_shield':     {'level': 17, 'vit': 9},
    'thunder_shield':    {'level': 14, 'vit': 8},
    'snow_pack':         {'level': 7},
    'dino_pack':         {'level': 8, 'str': 6},
    'flame_pack':        {'level': 16, 'str': 8},
    'aurora_necklace':   {'level': 9, 'int': 7},
    'amethyst_necklace': {'level': 12, 'int': 8},
    'flame_necklace':    {'level': 17, 'str': 9},
    'thunder_necklace':  {'level': 14, 'int': 8},
    'quartz_ring':       {'level': 10},
    'snow_ring':         {'level': 8, 'vit': 6},
    'obsidian_ring':     {'level': 15, 'vit': 8},
    'dino_ring':         {'level': 7, 'str': 6},
    'molten_ring':       {'level': 18, 'vit': 10},
    'tidal_helm':        {'level': 7},
    'tidal_chest':       {'level': 8, 'vit': 6},
    'tidal_legs':        {'level': 7},
    'tidal_boots':       {'level': 6},
}

SET_ELEMENT_MAP = {
    'bark': 'wood', 'crab': 'water', 'grass': 'wood', 'stone_guard': 'earth',
    'crystal': 'dark', 'frost': 'ice', 'ash': 'fire', 'dino': 'wood',
    'moss': 'earth', 'molten': 'fire', 'tidal': 'water',
}

SHIELD_ELEMENT_MAP = {
    'grass_shield': 'wood', 'crab_shield': 'water', 'frost_shield': 'ice',
    'stone_shield': 'earth', 'dino_shield': 'wood', 'basalt_shield': 'fire',
    'jade_shield': 'wood', 'ice_shield': 'ice', 'molten_shield': 'fire',
    'thunder_shield': 'thunder',
}

TIDAL_ARMOR_DEF = [
    ('tidal_helm',  '潮汐頭盔', 'head', 0.10, 4, 4, '#5ce1ff', {'tidal_fin': 2, 'tidal_pearl': 1, 'iron_ingot': 1}, 48),
    ('tidal_chest', '潮汐鎧甲', 'body', 0.17, 6, 4, '#2e6b9e', {'tidal_fin': 4, 'tidal_pearl': 1, 'iron_ingot': 2}, 68),
    ('tidal_legs',  '潮汐褲甲', 'legs', 0.12, 5, 4, '#3d82bd', {'tidal_fin': 3, 'iron_ingot': 2}, 52),
    ('tidal_boots', '潮汐護靴', 'feet', 0.08, 3, 4, '#5ce1ff', {'tidal_fin': 2, 'dew_drop': 2, 'iron_ingot': 1}, 42),
]


def build_gear_bundle():
    """產生褲甲、盾牌、背包、飾品的 newItems、forge 配方與 shop.sell 收購價。"""
    items = []
    forge = []
    sell = {}

    for lid, name, sname, armor, weight, rarity, col, needs, price in LEGS_DEF:
        assert len(name) == 4, f'{lid} 名稱 {name} 須為四個字'
        it = {
            'id': lid,
            'name': name,
            'type': 'armor',
            'slot': 'legs',
            'armor': armor,
            'set': sname,
            'element': SET_ELEMENT_MAP[sname],
            'weight': weight,
            'rarity': rarity,
            'desc': f'{name[:2]}鍛造的護腿褲甲，與同套裝湊滿三件可發動套裝效果。',
            'icon': {'shape': 'leggings', 'color': col},
            'edible': False,
        }
        if lid in GEAR_REQ_MAP:
            it['req'] = GEAR_REQ_MAP[lid]
        items.append(it)
        forge.append({'result': {'id': lid, 'count': 1}, 'needs': needs})
        sell[lid] = price

    for tid, name, slot, armor, weight, rarity, col, needs, price in TIDAL_ARMOR_DEF:
        it = {
            'id': tid, 'name': name, 'type': 'armor', 'slot': slot,
            'armor': armor, 'set': 'tidal', 'element': 'water',
            'weight': weight, 'rarity': rarity,
            'desc': f'潮汐海龍素材鍛造的水屬性{name[2:]}，能有效減輕火屬性傷害。',
            'icon': {'shape': {'head': 'scale', 'body': 'scale', 'legs': 'leggings', 'feet': 'scale'}[slot], 'color': col},
            'edible': False,
        }
        if tid in GEAR_REQ_MAP:
            it['req'] = GEAR_REQ_MAP[tid]
        items.append(it)
        forge.append({'result': {'id': tid, 'count': 1}, 'needs': needs})
        sell[tid] = price

    for sid, name, blk, stam, armor, weight, rarity, look, mkind, needs, price, desc in SHIELDS_DEF:
        assert len(name) == 4, f'{sid} 名稱 {name} 須為四個字'
        sobj = {'block': blk, 'stamina': stam, 'look': look}
        if mkind:
            sobj['model'] = custom_shield_model(mkind)
        it = {
            'id': sid,
            'name': name,
            'type': 'shield',
            'slot': 'offhand',
            'element': SHIELD_ELEMENT_MAP[sid],
            'armor': armor,
            'weight': weight,
            'shield': sobj,
            'rarity': rarity,
            'desc': desc,
            'icon': {'shape': 'shield', 'color': look['blade']},
            'edible': False,
        }
        if sid in GEAR_REQ_MAP:
            it['req'] = GEAR_REQ_MAP[sid]
        items.append(it)
        forge.append({'result': {'id': sid, 'count': 1}, 'needs': needs})
        sell[sid] = price

    for pid, name, bag, weight, rarity, col, needs, price, desc in BACKPACKS_DEF:
        assert len(name) == 4, f'{pid} 名稱 {name} 須為四個字'
        it = {
            'id': pid,
            'name': name,
            'type': 'backpack',
            'slot': 'back',
            'bag': bag,
            'weight': weight,
            'rarity': rarity,
            'desc': desc,
            'icon': {'shape': 'backpack', 'color': col},
            'edible': False,
        }
        if pid in GEAR_REQ_MAP:
            it['req'] = GEAR_REQ_MAP[pid]
        items.append(it)
        forge.append({'result': {'id': pid, 'count': 1}, 'needs': needs})
        sell[pid] = price

    for aid, name, slot, bonus, icon_info, rarity, needs, price, desc in ACCESSORIES_DEF:
        assert len(name) == 4, f'{aid} 名稱 {name} 須為四個字'
        shape = 'necklace' if slot == 'neck' else 'ring'
        it = {
            'id': aid,
            'name': name,
            'type': 'accessory',
            'slot': slot,
            'bonus': bonus,
            'rarity': rarity,
            'desc': desc,
            'icon': {'shape': shape, 'color': icon_info['color']},
            'edible': False,
        }
        if aid in GEAR_REQ_MAP:
            it['req'] = GEAR_REQ_MAP[aid]
        items.append(it)
        forge.append({'result': {'id': aid, 'count': 1}, 'needs': needs})
        sell[aid] = price

    return items, forge, sell
