# 產生 A35（規格十八）9 隻大型魔物：主角海龍、海獸與新地形頭目

def bp(pid, size, pos, color, shape='box', anim='none', phase=0, parent=None, glow=False, top=None, rot=None, brk=None):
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
    if brk:
        p['breakable'] = brk
    return p


def build_abyssal_seadragon():
    # 主角海龍：深靛藍＋發光青金，7 節長蛇身＋高背鰭＋龍角＋雙長鬚＋胸鰭（48 部位，無腳）
    c1, c2, c3, c4, eye = '#113355', '#2be0d8', '#ffe37a', '#0a1f36', '#7affff'
    parts = [
        # 主軀幹第 1 節（高處留背鰭，底部約 38% 泡在水裡）
        bp('seg1', [0.88, 0.72, 1.05], [0, 0.78, 0.55], c1, shape='sphere', anim='bob'),
        bp('belly1', [0.68, 0.24, 0.9], [0, -0.26, 0], c3, shape='box', parent='seg1'),
        bp('neck', [0.58, 0.62, 0.72], [0, 0.28, 0.72], c1, shape='cylinder', top=0.85, rot=[22, 0, 0], parent='seg1'),
        bp('head', [0.76, 0.56, 0.92], [0, 0.34, 0.32], c1, shape='box', anim='headLook', parent='neck'),
        bp('snout', [0.52, 0.3, 0.56], [0, -0.04, 0.62], c4, shape='box', parent='head'),
        bp('jaw', [0.46, 0.16, 0.52], [0, -0.24, 0.56], c3, shape='box', parent='head'),
        bp('fangL', [0.08, 0.2, 0.08], [-0.16, -0.18, 0.76], '#ffffff', shape='cone', rot=[180, 0, 0], parent='head'),
        bp('fangR', [0.08, 0.2, 0.08], [0.16, -0.18, 0.76], '#ffffff', shape='cone', rot=[180, 0, 0], parent='head'),
        bp('eyeL', [0.14, 0.14, 0.08], [-0.34, 0.14, 0.24], eye, shape='sphere', glow=True, parent='head'),
        bp('eyeR', [0.14, 0.14, 0.08], [0.34, 0.14, 0.24], eye, shape='sphere', glow=True, parent='head'),
        bp('browL', [0.18, 0.1, 0.34], [-0.28, 0.26, 0.14], c2, shape='box', glow=True, parent='head'),
        bp('browR', [0.18, 0.1, 0.34], [0.28, 0.26, 0.14], c2, shape='box', glow=True, parent='head'),
        bp('hornL', [0.14, 0.72, 0.14], [-0.24, 0.48, -0.2], c3, shape='cone', rot=[-42, 0, 22], glow=True, parent='head', brk='horn'),
        bp('hornR', [0.14, 0.72, 0.14], [0.24, 0.48, -0.2], c3, shape='cone', rot=[-42, 0, -22], glow=True, parent='head', brk='horn'),
        bp('crown_gem', [0.2, 0.28, 0.2], [0, 0.34, 0.06], c2, shape='cone', glow=True, parent='head', brk='horn'),
        bp('whiskerL', [0.06, 0.78, 0.06], [-0.3, -0.02, 0.68], c2, shape='cylinder', top=0.4, rot=[55, -35, 0], glow=True, parent='head'),
        bp('whiskerR', [0.06, 0.78, 0.06], [0.3, -0.02, 0.68], c2, shape='cylinder', top=0.4, rot=[55, 35, 0], glow=True, parent='head'),
        bp('cheekFinL', [0.42, 0.28, 0.08], [-0.5, 0.02, -0.14], c2, shape='box', rot=[0, -28, 12], parent='head'),
        bp('cheekFinR', [0.42, 0.28, 0.08], [0.5, 0.02, -0.14], c2, shape='box', rot=[0, 28, -12], parent='head'),
        # 雙側胸鰭（游泳用，無腳）
        bp('pectL', [0.95, 0.08, 0.56], [-0.74, -0.02, 0.18], c2, shape='box', rot=[0, 18, 12], glow=True, anim='wingFlap', parent='seg1'),
        bp('pectR', [0.95, 0.08, 0.56], [0.74, -0.02, 0.18], c2, shape='box', rot=[0, -18, -12], glow=True, anim='wingFlap', parent='seg1'),
        # 第 2~7 節蛇形長身（每節接著前一節，後段帶 tailWag）
        bp('seg2', [0.84, 0.68, 0.96], [0, 0.02, -0.82], c1, shape='sphere', anim='bob', phase=0.15, parent='seg1'),
        bp('seg3', [0.76, 0.62, 0.92], [0, 0.0, -0.78], c4, shape='sphere', anim='bob', phase=0.3, parent='seg2'),
        bp('seg4', [0.68, 0.56, 0.88], [0, -0.02, -0.74], c1, shape='sphere', anim='tailWag', phase=0.1, parent='seg3'),
        bp('seg5', [0.56, 0.48, 0.82], [0, -0.02, -0.68], c4, shape='sphere', anim='tailWag', phase=0.25, parent='seg4'),
        bp('seg6', [0.44, 0.38, 0.74], [0, -0.02, -0.62], c1, shape='sphere', anim='tailWag', phase=0.4, parent='seg5'),
        bp('seg7', [0.3, 0.28, 0.68], [0, 0, -0.56], c2, shape='cone', rot=[-90, 0, 0], anim='tailWag', phase=0.55, parent='seg6', brk='tail'),
        # 尾鰭
        bp('tailFinL', [0.62, 0.07, 0.46], [-0.28, 0, -0.2], c2, shape='box', rot=[0, 26, 0], glow=True, parent='seg7', brk='tail'),
        bp('tailFinR', [0.62, 0.07, 0.46], [0.28, 0, -0.2], c2, shape='box', rot=[0, -26, 0], glow=True, parent='seg7', brk='tail'),
        bp('tailSpine', [0.1, 0.42, 0.32], [0, 0.24, 0.08], c3, shape='cone', rot=[-28, 0, 0], glow=True, parent='seg7', brk='tail'),
        # 高聳背鰭（露出水面）
        bp('dorsal1', [0.12, 0.58, 0.38], [0, 0.48, 0.1], c2, shape='cone', rot=[-18, 0, 0], glow=True, parent='seg1', brk='dorsal'),
        bp('dorsal2', [0.12, 0.64, 0.4], [0, 0.5, 0], c3, shape='cone', rot=[-18, 0, 0], glow=True, parent='seg2', brk='dorsal'),
        bp('dorsal3', [0.1, 0.56, 0.36], [0, 0.44, 0], c2, shape='cone', rot=[-20, 0, 0], glow=True, parent='seg3', brk='dorsal'),
        bp('dorsal4', [0.1, 0.48, 0.32], [0, 0.38, 0], c3, shape='cone', rot=[-22, 0, 0], glow=True, parent='seg4'),
        bp('dorsal5', [0.08, 0.38, 0.28], [0, 0.32, 0], c2, shape='cone', rot=[-24, 0, 0], glow=True, parent='seg5'),
        bp('dorsal6', [0.08, 0.3, 0.24], [0, 0.26, 0], c3, shape='cone', rot=[-26, 0, 0], glow=True, parent='seg6'),
        # 側腹發光鱗片裝飾（湊足 44+ 部位）
        bp('scaleL2', [0.12, 0.22, 0.52], [-0.42, 0.04, 0], c2, shape='box', glow=True, parent='seg2'),
        bp('scaleR2', [0.12, 0.22, 0.52], [0.42, 0.04, 0], c2, shape='box', glow=True, parent='seg2'),
        bp('scaleL3', [0.1, 0.2, 0.46], [-0.38, 0.04, 0], c3, shape='box', glow=True, parent='seg3'),
        bp('scaleR3', [0.1, 0.2, 0.46], [0.38, 0.04, 0], c3, shape='box', glow=True, parent='seg3'),
        bp('scaleL4', [0.08, 0.18, 0.4], [-0.34, 0.04, 0], c2, shape='box', glow=True, parent='seg4'),
        bp('scaleR4', [0.08, 0.18, 0.4], [0.34, 0.04, 0], c2, shape='box', glow=True, parent='seg4'),
        bp('pelvL', [0.56, 0.06, 0.34], [-0.48, -0.06, 0], c2, shape='box', rot=[0, 14, 10], anim='wingFlap', parent='seg3'),
        bp('pelvR', [0.56, 0.06, 0.34], [0.48, -0.06, 0], c2, shape='box', rot=[0, -14, -10], anim='wingFlap', parent='seg3'),
    ]
    return {'radius': 2.2, 'height': 1.9, 'parts': parts}


A35_BOSSES = [
    {
        'id': 'abyssalseadragon', 'name': '蒼淵海龍', 'size': 'giant', 'biome': 'coast', 'time': 'any',
        'swim': True, 'water': 'sea', 'flying': False,
        'scale': 3.2, 'hp': 2600, 'speed': 4.0, 'aggroRange': 30, 'element': 'water', 'rageColor': '#2be0d8',
        'enrageAt': 0.5, 'fleeAt': 0, 'respawnDays': 3, 'nestDistance': [1500, 3200],
        'model': build_abyssal_seadragon(),
        'breakable': {
            'horn': {'name': '龍角冠', 'hp': 240, 'drop': 'abyss_scale'},
            'dorsal': {'name': '背鰭甲', 'hp': 260, 'drop': 'abyss_scale'},
            'tail': {'name': '淵龍尾', 'hp': 220, 'drop': 'abyss_pearl'},
        },
        'attacks': [
            {'type': 'bite', 'name': '海龍咬擊', 'damage': 13, 'range': 4.5, 'angle': 70, 'windup': 0.7, 'cooldown': 2.5, 'maxDist': 5.5, 'recover': 0.9, 'announce': False},
            {'type': 'charge', 'name': '怒濤衝岸', 'element': 'water', 'damage': 18, 'speed': 18, 'duration': 1.2, 'windup': 0.9, 'cooldown': 6.0, 'minDist': 6, 'maxDist': 32, 'recover': 1.2},
            {'type': 'tailSwipe', 'name': '淵尾橫掃', 'damage': 15, 'radius': 6.8, 'windup': 0.85, 'cooldown': 4.8, 'maxDist': 6.5, 'recover': 1.0, 'needPart': 'tail'},
            {'type': 'breath', 'name': '深淵水柱', 'element': 'water', 'damage': 6, 'range': 14, 'angle': 32, 'duration': 2.2, 'windup': 1.0, 'cooldown': 8.0, 'maxDist': 14, 'recover': 1.2},
            {'type': 'rain', 'name': '滄溟暴雨', 'element': 'water', 'damage': 10, 'count': 9, 'spread': 11, 'radius': 2.8, 'windup': 1.15, 'delay': 0.85, 'cooldown': 10.5, 'maxDist': 32, 'recover': 1.3, 'enragedOnly': True},
            {'type': 'roar', 'name': '海皇咆哮', 'damage': 7, 'radius': 13, 'knock': 20, 'windup': 0.85, 'cooldown': 11.5, 'maxDist': 12, 'recover': 1.0, 'enragedOnly': True},
        ],
        'carve': [['abyss_scale', 0.85], ['abyss_pearl', 0.7], ['sea_pearl', 0.8]], 'carveTimes': 4,
        'desc': '稱霸深邃大海的巨型海龍，身長七節帶著青金背鰭，能衝上岸邊撲擊。',
    },
]
