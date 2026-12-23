# 產生 A32（規格十五）四種新地形的生物、素材、裝備與料理（目前：茂密森林 forest）

def part(pid, size, pos, color, shape='box', anim='none', phase=0, parent=None, glow=False, top=None, rot=None):
    p = {'id': pid, 'shape': shape, 'size': size, 'pos': pos, 'color': color, 'anim': anim}
    if phase:
        p['phase'] = phase
    if parent:
        p['parent'] = parent
    if glow:
        p['glow'] = True
    if top is not None:
        p['top'] = top
    if rot:
        p['rot'] = rot
    return p


def _quadruped(c1, c2, c3, eye='#ffffff', horn=False, ear=True, snout=True, tail='short', med=False):
    s = 1.65 if med else 1.0
    parts = [
        part('body', [0.44*s, 0.36*s, 0.68*s], [0, 0.44*s, 0], c1, shape='box', anim='bob'),
        part('chest', [0.36*s, 0.28*s, 0.24*s], [0, 0.02*s, 0.24*s], c3, shape='box', parent='body'),
        part('back_ridge', [0.22*s, 0.1*s, 0.48*s], [0, 0.2*s, -0.02*s], c2, shape='box', parent='body'),
        part('head', [0.32*s, 0.3*s, 0.32*s], [0, 0.22*s, 0.42*s], c1, shape='box', anim='headLook', parent='body'),
        part('eyeL', [0.06*s, 0.06*s, 0.04*s], [-0.1*s, 0.06*s, 0.16*s], eye, shape='sphere', glow=True, parent='head'),
        part('eyeR', [0.06*s, 0.06*s, 0.04*s], [0.1*s, 0.06*s, 0.16*s], eye, shape='sphere', glow=True, parent='head'),
        part('legFL', [0.12*s, 0.3*s, 0.12*s], [-0.15*s, 0.15*s, 0.24*s], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0),
        part('legFR', [0.12*s, 0.3*s, 0.12*s], [0.15*s, 0.15*s, 0.24*s], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0.5),
        part('legBL', [0.12*s, 0.3*s, 0.12*s], [-0.15*s, 0.15*s, -0.24*s], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0.5),
        part('legBR', [0.12*s, 0.3*s, 0.12*s], [0.15*s, 0.15*s, -0.24*s], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0),
    ]
    if snout:
        parts.append(part('snout', [0.18*s, 0.14*s, 0.16*s], [0, -0.04*s, 0.2*s], c2, shape='box', parent='head'))
    if ear:
        parts.append(part('earL', [0.08*s, 0.18*s, 0.06*s], [-0.14*s, 0.18*s, -0.02*s], c2, shape='cone', rot=[-10, 0, 18], parent='head'))
        parts.append(part('earR', [0.08*s, 0.18*s, 0.06*s], [0.14*s, 0.18*s, -0.02*s], c2, shape='cone', rot=[-10, 0, -18], parent='head'))
    if horn:
        parts.append(part('hornL', [0.06*s, 0.26*s, 0.06*s], [-0.1*s, 0.26*s, 0.02*s], c2, shape='cone', rot=[12, 0, 22], parent='head'))
        parts.append(part('hornR', [0.06*s, 0.26*s, 0.06*s], [0.1*s, 0.26*s, 0.02*s], c2, shape='cone', rot=[12, 0, -22], parent='head'))
    if tail == 'bushy':
        parts.append(part('tail', [0.22*s, 0.28*s, 0.34*s], [0, 0.16*s, -0.46*s], c2, shape='sphere', anim='tailWag', parent='body'))
    elif tail == 'long':
        parts.append(part('tail', [0.1*s, 0.1*s, 0.44*s], [0, 0.04*s, -0.48*s], c2, shape='cylinder', top=0.5, rot=[75, 0, 0], anim='tailWag', parent='body'))
    else:
        parts.append(part('tail', [0.12*s, 0.12*s, 0.18*s], [0, 0.08*s, -0.38*s], c2, shape='sphere', anim='tailWag', parent='body'))
    if med:
        # 補齊中型生物 >= 20 個部位（肩甲、膝節、趾爪、背刺）
        parts.extend([
            part('shldrL', [0.22*s, 0.22*s, 0.24*s], [-0.24*s, 0.06*s, 0.22*s], c2, shape='box', parent='body'),
            part('shldrR', [0.22*s, 0.22*s, 0.24*s], [0.24*s, 0.06*s, 0.22*s], c2, shape='box', parent='body'),
            part('crest1', [0.1*s, 0.18*s, 0.12*s], [0, 0.24*s, 0.16*s], c2, shape='cone', rot=[-15, 0, 0], parent='body'),
            part('crest2', [0.09*s, 0.16*s, 0.1*s], [0, 0.22*s, -0.04*s], c2, shape='cone', rot=[-18, 0, 0], parent='body'),
            part('crest3', [0.08*s, 0.14*s, 0.09*s], [0, 0.2*s, -0.22*s], c2, shape='cone', rot=[-22, 0, 0], parent='body'),
            part('hoofFL', [0.14*s, 0.08*s, 0.14*s], [0, -0.14*s, 0.02*s], c2, shape='box', parent='legFL'),
            part('hoofFR', [0.14*s, 0.08*s, 0.14*s], [0, -0.14*s, 0.02*s], c2, shape='box', parent='legFR'),
            part('hoofBL', [0.14*s, 0.08*s, 0.14*s], [0, -0.14*s, 0.02*s], c2, shape='box', parent='legBL'),
            part('hoofBR', [0.14*s, 0.08*s, 0.14*s], [0, -0.14*s, 0.02*s], c2, shape='box', parent='legBR'),
        ])
    return {'radius': 0.45*s, 'height': 0.95*s, 'parts': parts}


def _flyer(c1, c2, c3, eye='#ffee66', glow=False):
    return {
        'radius': 0.4, 'height': 0.85,
        'parts': [
            part('body', [0.34, 0.36, 0.46], [0, 0.5, 0], c1, shape='sphere', anim='bob'),
            part('chest', [0.28, 0.24, 0.24], [0, -0.04, 0.14], c3, shape='box', parent='body'),
            part('head', [0.28, 0.26, 0.28], [0, 0.22, 0.22], c1, shape='sphere', anim='headLook', parent='body'),
            part('beak', [0.1, 0.09, 0.16], [0, -0.02, 0.16], c3, shape='cone', rot=[90, 0, 0], parent='head'),
            part('tuftL', [0.08, 0.16, 0.08], [-0.11, 0.16, 0], c2, shape='cone', rot=[0, 0, 20], parent='head'),
            part('tuftR', [0.08, 0.16, 0.08], [0.11, 0.16, 0], c2, shape='cone', rot=[0, 0, -20], parent='head'),
            part('eyeL', [0.07, 0.07, 0.04], [-0.1, 0.04, 0.13], eye, shape='sphere', glow=True, parent='head'),
            part('eyeR', [0.07, 0.07, 0.04], [0.1, 0.04, 0.13], eye, shape='sphere', glow=True, parent='head'),
            part('wingL', [0.54, 0.05, 0.34], [-0.38, 0.06, 0], c2, shape='box', glow=glow, anim='wingFlap', parent='body'),
            part('wingR', [0.54, 0.05, 0.34], [0.38, 0.06, 0], c2, shape='box', glow=glow, anim='wingFlap', parent='body'),
            part('tail', [0.24, 0.05, 0.3], [0, 0.02, -0.34], c2, shape='box', rot=[-14, 0, 0], parent='body'),
            part('legL', [0.07, 0.2, 0.07], [-0.09, 0.14, 0.02], c3, shape='cylinder', top=0.65, anim='legSwing', phase=0),
            part('legR', [0.07, 0.2, 0.07], [0.09, 0.14, 0.02], c3, shape='cylinder', top=0.65, anim='legSwing', phase=0.5),
        ],
    }


def _insect(c1, c2, c3, eye='#ffee44', blades=False):
    parts = [
        part('body', [0.36, 0.26, 0.56], [0, 0.32, 0], c1, shape='sphere', anim='bob'),
        part('shell', [0.34, 0.14, 0.44], [0, 0.12, -0.02], c2, shape='box', parent='body'),
        part('head', [0.24, 0.22, 0.24], [0, 0.1, 0.34], c1, shape='box', anim='headLook', parent='body'),
        part('eyeL', [0.07, 0.07, 0.05], [-0.1, 0.05, 0.11], eye, shape='sphere', glow=True, parent='head'),
        part('eyeR', [0.07, 0.07, 0.05], [0.1, 0.05, 0.11], eye, shape='sphere', glow=True, parent='head'),
        part('antL', [0.03, 0.22, 0.03], [-0.07, 0.18, 0.08], c3, shape='cylinder', top=0.4, rot=[25, 0, 15], parent='head'),
        part('antR', [0.03, 0.22, 0.03], [0.07, 0.18, 0.08], c3, shape='cylinder', top=0.4, rot=[25, 0, -15], parent='head'),
        part('legFL', [0.06, 0.22, 0.06], [-0.2, 0.12, 0.18], c3, shape='cylinder', top=0.6, rot=[0, 0, 20], anim='legSwing', phase=0),
        part('legFR', [0.06, 0.22, 0.06], [0.2, 0.12, 0.18], c3, shape='cylinder', top=0.6, rot=[0, 0, -20], anim='legSwing', phase=0.5),
        part('legBL', [0.06, 0.22, 0.06], [-0.2, 0.12, -0.18], c3, shape='cylinder', top=0.6, rot=[0, 0, 20], anim='legSwing', phase=0.5),
        part('legBR', [0.06, 0.22, 0.06], [0.2, 0.12, -0.18], c3, shape='cylinder', top=0.6, rot=[0, 0, -20], anim='legSwing', phase=0),
    ]
    if blades:
        parts.append(part('bladeL', [0.06, 0.34, 0.14], [-0.22, 0.04, 0.32], c2, shape='cone', rot=[60, 0, 10], parent='body'))
        parts.append(part('bladeR', [0.06, 0.34, 0.14], [0.22, 0.04, 0.32], c2, shape='cone', rot=[60, 0, -10], parent='body'))
    return {'radius': 0.42, 'height': 0.72, 'parts': parts}


A32_CREATURES = [
    # ---------- 茂密森林 (forest，10 種：2 hostile / 4 retaliate / 3 flee / 1 pack；2 可飼養) ----------
    {
        'id': 'moss_fawn', 'name': '苔角鹿', 'size': 'small', 'biomes': ['forest'], 'element': 'wood',
        'temper': 'flee', 'hp': 14, 'damage': 0, 'speed': 3.6, 'flying': False, 'time': 'day',
        'spawnWeight': 8, 'group': [1, 2], 'attack': {'range': 1.2, 'cooldown': 1.2, 'windup': 0.4},
        'model': _quadruped('#7a9e5e', '#4c7a38', '#a68b67', horn=True),
        'drops': [{'id': 'raw_meat', 'min': 1, 'max': 2, 'chance': 0.8}, {'id': 'forest_antler', 'min': 1, 'max': 1, 'chance': 0.5}],
        'produce': {'id': 'fresh_milk', 'count': 1, 'every': 240},
        'desc': '溫馴的森林小鹿，可以用栓繩帶回家養，定期產出鮮奶。',
    },
    {
        'id': 'acorn_boar', 'name': '橡果豬', 'size': 'small', 'biomes': ['forest'], 'element': 'wood',
        'temper': 'retaliate', 'hp': 18, 'damage': 2, 'speed': 2.8, 'flying': False, 'time': 'any',
        'spawnWeight': 7, 'group': [1, 2], 'attack': {'range': 1.4, 'cooldown': 1.3, 'windup': 0.45},
        'model': _quadruped('#6e4c32', '#9e7348', '#422c1b'),
        'drops': [{'id': 'raw_meat', 'min': 1, 'max': 2, 'chance': 0.85}, {'id': 'truffle_chunk', 'min': 1, 'max': 1, 'chance': 0.45}],
        'produce': {'id': 'truffle_chunk', 'count': 1, 'every': 300},
        'desc': '愛吃橡果的林間小豬，可以用栓繩帶回家養，會挖出松露。',
    },
    {
        'id': 'bark_owl', 'name': '木紋鴞', 'size': 'small', 'biomes': ['forest'], 'element': 'wind',
        'temper': 'retaliate', 'hp': 14, 'damage': 2, 'speed': 3.4, 'flying': True, 'time': 'night',
        'spawnWeight': 6, 'group': [1, 2], 'attack': {'range': 1.5, 'cooldown': 1.2, 'windup': 0.4},
        'model': _flyer('#7d5e43', '#523b28', '#cbb494', eye='#ffd447'),
        'drops': [{'id': 'forest_feather', 'min': 1, 'max': 2, 'chance': 0.85}, {'id': 'soft_down', 'min': 1, 'max': 1, 'chance': 0.35}],
        'desc': '披著樹皮花紋的夜行貓頭鷹，靜靜守護林冠。',
    },
    {
        'id': 'spore_squirrel', 'name': '孢子鼠', 'size': 'small', 'biomes': ['forest'], 'element': 'wood',
        'temper': 'flee', 'hp': 10, 'damage': 0, 'speed': 4.1, 'flying': False, 'time': 'day',
        'spawnWeight': 8, 'group': [1, 3], 'attack': {'range': 1.1, 'cooldown': 1.2, 'windup': 0.35},
        'model': _quadruped('#b87442', '#d99b52', '#7d4a26', tail='bushy'),
        'drops': [{'id': 'forest_fur', 'min': 1, 'max': 1, 'chance': 0.8}, {'id': 'spore_cap', 'min': 1, 'max': 1, 'chance': 0.45}],
        'desc': '尾巴蓬鬆如菌傘的小松鼠，會幫忙散播森林孢子。',
    },
    {
        'id': 'leaf_mantis', 'name': '葉刃螳', 'size': 'small', 'biomes': ['forest'], 'element': 'wood',
        'temper': 'hostile', 'hp': 22, 'damage': 3, 'speed': 3.3, 'flying': False, 'time': 'day',
        'spawnWeight': 5, 'group': [1, 2], 'attack': {'range': 1.6, 'cooldown': 1.1, 'windup': 0.4},
        'model': _insect('#4cb54c', '#8ae667', '#2c752c', eye='#fff055', blades=True),
        'drops': [{'id': 'mantis_blade', 'min': 1, 'max': 1, 'chance': 0.7}, {'id': 'forest_sap', 'min': 1, 'max': 1, 'chance': 0.5}],
        'desc': '擬態成翠綠樹葉的伏擊獵手，前肢如雙刃般鋒利。',
    },
    {
        'id': 'sap_beetle', 'name': '樹汁蟲', 'size': 'small', 'biomes': ['forest'], 'element': 'wood',
        'temper': 'retaliate', 'hp': 20, 'damage': 2, 'speed': 2.3, 'flying': False, 'time': 'any',
        'spawnWeight': 6, 'group': [1, 2], 'attack': {'range': 1.3, 'cooldown': 1.4, 'windup': 0.5},
        'model': _insect('#8a5228', '#e6982e', '#4d2b12', eye='#ffe480'),
        'drops': [{'id': 'forest_sap', 'min': 1, 'max': 2, 'chance': 0.85}, {'id': 'hard_bark', 'min': 1, 'max': 1, 'chance': 0.35}],
        'desc': '背甲閃耀琥珀光澤的林間甲蟲，受驚時會頂撞敵人。',
    },
    {
        'id': 'forest_moth', 'name': '林燈蛾', 'size': 'small', 'biomes': ['forest'], 'element': 'light',
        'temper': 'flee', 'hp': 10, 'damage': 0, 'speed': 3.5, 'flying': True, 'time': 'night',
        'spawnWeight': 6, 'group': [1, 3], 'attack': {'range': 1.1, 'cooldown': 1.2, 'windup': 0.35},
        'model': _flyer('#52804a', '#c9ff7a', '#355430', eye='#ffffaa', glow=True),
        'drops': [{'id': 'glow_gel', 'min': 1, 'max': 1, 'chance': 0.6}, {'id': 'forest_feather', 'min': 1, 'max': 1, 'chance': 0.6}],
        'desc': '夜間在巨樹間飛舞的發光大蛾，翅膀灑落微光粉塵。',
    },
    {
        'id': 'timber_wolf', 'name': '巨木狼', 'size': 'small', 'biomes': ['forest'], 'element': 'wood',
        'temper': 'pack', 'hp': 22, 'damage': 2, 'speed': 3.7, 'flying': False, 'time': 'any',
        'spawnWeight': 5, 'group': [2, 3], 'attack': {'range': 1.5, 'cooldown': 1.1, 'windup': 0.4},
        'model': _quadruped('#4f5c4a', '#768a6d', '#333b30', eye='#ffcf55', tail='long'),
        'drops': [{'id': 'raw_meat', 'min': 1, 'max': 2, 'chance': 0.8}, {'id': 'forest_fur', 'min': 1, 'max': 2, 'chance': 0.75}],
        'desc': '成群穿梭在巨木陰影中的森林狼，擅長包抄獵物。',
    },
    {
        'id': 'ancient_stag', 'name': '古樹鹿', 'size': 'medium', 'biomes': ['forest'], 'element': 'wood',
        'temper': 'retaliate', 'hp': 105, 'damage': 5, 'speed': 3.2, 'flying': False, 'time': 'any',
        'spawnWeight': 2, 'group': [1, 1], 'attack': {'range': 2.2, 'cooldown': 1.4, 'windup': 0.6},
        'model': _quadruped('#547548', '#8c693e', '#364d2e', eye='#b8ff7a', horn=True, med=True),
        'drops': [{'id': 'ancient_bark', 'min': 1, 'max': 2, 'chance': 0.9}, {'id': 'forest_antler', 'min': 1, 'max': 2, 'chance': 0.8}],
        'desc': '頭頂長出翠綠枝椏與苔蘚的森林守護獸，威嚴無比。',
    },
    {
        'id': 'thorn_prowler', 'name': '棘蔓豹', 'size': 'medium', 'biomes': ['forest'], 'element': 'wood',
        'temper': 'hostile', 'hp': 115, 'damage': 6, 'speed': 3.8, 'flying': False, 'time': 'any',
        'spawnWeight': 2, 'group': [1, 1], 'attack': {'range': 2.1, 'cooldown': 1.2, 'windup': 0.55},
        'model': _quadruped('#2e5233', '#61a849', '#1e3621', eye='#ff7744', ear=True, tail='long', med=True),
        'drops': [{'id': 'ancient_bark', 'min': 1, 'max': 2, 'chance': 0.85}, {'id': 'mantis_blade', 'min': 1, 'max': 2, 'chance': 0.75}],
        'desc': '披滿帶刺藤蔓的森林掠食者，潛伏在濃密樹蔭下。',
    },
]

A32_ITEMS = [
    # 森林素材與食材
    {'id': 'forest_sap', 'name': '琥珀汁', 'type': 'material', 'rarity': 1, 'stack': 99,
     'icon': {'shape': 'gem', 'color': '#f59f27'}, 'desc': '森林甲蟲分泌的香甜樹脂，可泡茶或製成裝備塗料。'},
    {'id': 'forest_fur', 'name': '林絨毛', 'type': 'material', 'rarity': 1, 'stack': 99,
     'icon': {'shape': 'lump', 'color': '#8c694a'}, 'desc': '柔軟保暖的森林獸毛，適合縫製護具。'},
    {'id': 'forest_feather', 'name': '木紋羽', 'type': 'material', 'rarity': 1, 'stack': 99,
     'icon': {'shape': 'scale', 'color': '#a8845c'}, 'desc': '輕盈帶樹皮斑紋的羽毛，適合製作弓箭。'},
    {'id': 'mantis_blade', 'name': '翠葉刃', 'type': 'material', 'rarity': 2, 'stack': 99,
     'icon': {'shape': 'horn', 'color': '#64d158'}, 'desc': '葉刃螳的前肢利刃，鋒利又輕巧。'},
    {'id': 'forest_antler', 'name': '古木角', 'type': 'material', 'rarity': 2, 'stack': 99,
     'icon': {'shape': 'horn', 'color': '#785a3a'}, 'desc': '如樹枝分岔的堅實鹿角，可鍛造長槍與盾牌。'},
    {'id': 'ancient_bark', 'name': '靈木皮', 'type': 'material', 'rarity': 3, 'stack': 99,
     'icon': {'shape': 'scale', 'color': '#49733d'}, 'desc': '蘊含自然木屬性能量的堅韌樹皮，防禦力極佳。'},
    {'id': 'truffle_chunk', 'name': '黑松露', 'type': 'food', 'food': 4, 'heal': 3, 'rarity': 2, 'stack': 32,
     'icon': {'shape': 'apple', 'color': '#4a3525'}, 'desc': '香氣濃郁的森林珍貴菌類，可直接食用或煮湯。'},
    # 森林武器（element: wood）
    {'id': 'forest_sword', 'name': '翠葉單手劍', 'type': 'weapon', 'slot': 'hand', 'rarity': 2, 'stack': 1, 'element': 'wood',
     'weapon': {'kind': 'sword', 'damage': 9, 'speed': 0.40, 'range': 2.6, 'element': 'wood',
                'look': {'blade': '#64d158', 'handle': '#6b4728', 'guard': '#49733d', 'gem': '#d9ff70'}},
     'icon': {'color': '#64d158'}, 'desc': '以翠葉刃與靈木皮鍛造的森林單手劍。'},
    {'id': 'forest_dual', 'name': '林影雙刃刀', 'type': 'weapon', 'slot': 'hand', 'rarity': 2, 'stack': 1, 'element': 'wood',
     'weapon': {'kind': 'dual', 'damage': 7, 'speed': 0.30, 'range': 2.3, 'element': 'wood',
                'look': {'blade': '#8ae667', 'handle': '#523b28', 'guard': '#366130', 'gem': '#f59f27'}},
     'icon': {'color': '#8ae667'}, 'desc': '輕巧高速的雙持森林短刃，連擊流暢。'},
    {'id': 'forest_bow', 'name': '木羽獵人弓', 'type': 'weapon', 'slot': 'hand', 'rarity': 2, 'stack': 1, 'element': 'wood',
     'weapon': {'kind': 'bow', 'damage': 10, 'speed': 0.35, 'range': 14, 'element': 'wood',
                'look': {'blade': '#a8845c', 'handle': '#5c3c22', 'guard': '#49733d', 'gem': '#74d65c'}},
     'icon': {'color': '#a8845c'}, 'desc': '用木紋羽與古木角製作的輕便獵弓。'},
    {'id': 'forest_spear', 'name': '古角騎士槍', 'type': 'weapon', 'slot': 'hand', 'rarity': 3, 'stack': 1, 'element': 'wood',
     'req': {'level': 4},
     'weapon': {'kind': 'spear', 'damage': 12, 'speed': 0.55, 'range': 3.3, 'element': 'wood',
                'look': {'blade': '#785a3a', 'handle': '#49733d', 'guard': '#64d158', 'gem': '#d9ff70'}},
     'icon': {'color': '#785a3a'}, 'desc': '以古木角為槍尖的長槍，適合在林間突刺。'},
    # 森林防具套裝（4 件 + 盾牌，element: wood）
    {'id': 'forest_helm', 'name': '靈木頭盔', 'type': 'armor', 'slot': 'head', 'set': 'forest', 'armor': 0.08, 'rarity': 2, 'stack': 1,
     'element': 'wood', 'req': {'level': 4},
     'icon': {'shape': 'scale', 'color': '#49733d'}, 'desc': '靈木皮與林絨毛編織的輕便頭盔。'},
    {'id': 'forest_chest', 'name': '靈木胸甲', 'type': 'armor', 'slot': 'body', 'set': 'forest', 'armor': 0.13, 'rarity': 3, 'stack': 1,
     'element': 'wood', 'req': {'level': 4},
     'icon': {'shape': 'scale', 'color': '#49733d'}, 'desc': '堅韌靈木皮打造的胸甲，具木屬性防護。'},
    {'id': 'forest_legs', 'name': '靈木護腿', 'type': 'armor', 'slot': 'legs', 'set': 'forest', 'armor': 0.10, 'rarity': 2, 'stack': 1,
     'element': 'wood', 'req': {'level': 4},
     'icon': {'shape': 'leggings', 'color': '#49733d'}, 'desc': '靈木皮與林絨毛縫製的護腿，方便林間奔跑。'},
    {'id': 'forest_boots', 'name': '靈木戰靴', 'type': 'armor', 'slot': 'feet', 'set': 'forest', 'armor': 0.07, 'rarity': 2, 'stack': 1,
     'element': 'wood', 'req': {'level': 4},
     'icon': {'shape': 'scale', 'color': '#49733d'}, 'desc': '防滑靜音的森林戰靴。'},
    {'id': 'forest_shield', 'name': '古木圓盾', 'type': 'shield', 'slot': 'offhand', 'armor': 0.03, 'weight': 4, 'rarity': 2, 'stack': 1,
     'element': 'wood', 'req': {'level': 4},
     'shield': {'block': 0.62, 'stamina': 14, 'look': {'blade': '#49733d', 'handle': '#6b4728', 'guard': '#785a3a'}},
     'icon': {'shape': 'shield', 'color': '#49733d'}, 'desc': '古木角強化邊框的木屬性圓盾。'},
]

A32_FORGE = [
    {'result': {'id': 'forest_sword', 'count': 1}, 'needs': {'mantis_blade': 2, 'forest_sap': 2, 'stick': 2}},
    {'result': {'id': 'forest_dual', 'count': 1}, 'needs': {'mantis_blade': 2, 'forest_fur': 2}},
    {'result': {'id': 'forest_bow', 'count': 1}, 'needs': {'forest_feather': 3, 'forest_antler': 1, 'stick': 2}},
    {'result': {'id': 'forest_spear', 'count': 1}, 'needs': {'forest_antler': 2, 'ancient_bark': 2, 'stick': 2}},
    {'result': {'id': 'forest_helm', 'count': 1}, 'needs': {'ancient_bark': 2, 'forest_fur': 2}},
    {'result': {'id': 'forest_chest', 'count': 1}, 'needs': {'ancient_bark': 3, 'forest_fur': 2, 'forest_sap': 2}},
    {'result': {'id': 'forest_legs', 'count': 1}, 'needs': {'ancient_bark': 2, 'forest_fur': 2}},
    {'result': {'id': 'forest_boots', 'count': 1}, 'needs': {'forest_fur': 3, 'forest_sap': 2}},
    {'result': {'id': 'forest_shield', 'count': 1}, 'needs': {'ancient_bark': 2, 'forest_antler': 2}},
]

A32_SELL = {
    'forest_sap': 2, 'forest_fur': 2, 'forest_feather': 2,
    'mantis_blade': 5, 'forest_antler': 6, 'ancient_bark': 12, 'truffle_chunk': 6,
    'forest_sword': 22, 'forest_dual': 20, 'forest_bow': 24, 'forest_spear': 34,
    'forest_helm': 24, 'forest_chest': 36, 'forest_legs': 26, 'forest_boots': 20, 'forest_shield': 28,
}

A32_COOKING = [
    {
        'id': 'cook_amber_tea', 'name': '琥珀花茶',
        'ingredients': [{'id': 'forest_sap', 'count': 1}, {'id': 'wild_herb', 'count': 1}, {'id': 'honey_pot', 'count': 1}],
        'station': 'pot', 'food': 4, 'heal': 4,
        'effects': [{'type': 'stamina', 'value': 20, 'duration': 150}],
        'rarity': 1, 'unlock': 'discover',
        'desc': '以森林琥珀汁與香草沖泡的溫潤花茶，恢復體力。',
        'dex': '適度補充水分與天然植物多酚，能幫助消除疲勞。',
    },
    {
        'id': 'cook_truffle_soup', 'name': '松露濃湯',
        'ingredients': [{'id': 'truffle_chunk', 'count': 1}, {'id': 'mushroom', 'count': 1}, {'id': 'fresh_milk', 'count': 1}],
        'station': 'pot', 'food': 7, 'heal': 5,
        'effects': [{'type': 'defense', 'value': 12, 'duration': 150}],
        'rarity': 2, 'unlock': 'discover',
        'desc': '黑松露與鮮奶熬煮的濃郁菌湯，提升防禦力。',
        'dex': '菌菇富含膳食纖維，搭配牛奶蛋白質讓營養更均衡。',
    },
    {
        'id': 'cook_truffle_toast', 'name': '松露烤餅',
        'ingredients': [{'id': 'truffle_chunk', 'count': 1}, {'id': 'wheat_ear', 'count': 2}, {'id': 'rock_salt', 'count': 1}],
        'station': 'campfire', 'food': 6, 'heal': 4,
        'effects': [{'type': 'attack', 'value': 10, 'duration': 150}],
        'rarity': 2, 'unlock': 'discover',
        'desc': '將黑松露與小麥粉烤成的酥脆薄餅，香氣迷人。',
        'dex': '全穀物碳水化合物能提供穩定熱量，適合冒險前享用。',
    },
]


def merge_a32(base_creatures, base_new_items, recipes, sell, cook_data):
    c_ids = {c['id'] for c in A32_CREATURES}
    base_creatures[:] = [c for c in base_creatures if c['id'] not in c_ids] + A32_CREATURES

    i_ids = {it['id'] for it in A32_ITEMS}
    base_new_items[:] = [it for it in base_new_items if it['id'] not in i_ids] + A32_ITEMS

    f_ids = {r['result']['id'] for r in A32_FORGE}
    recipes['forge'] = [r for r in recipes.get('forge', []) if r['result']['id'] not in f_ids] + A32_FORGE

    for k, v in A32_SELL.items():
        sell[k] = v

    ck_ids = {d['id'] for d in A32_COOKING}
    cook_data['recipes'] = [r for r in cook_data.get('recipes', []) if r['id'] not in ck_ids] + A32_COOKING
