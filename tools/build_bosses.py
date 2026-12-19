# 保留既有 3 隻超大型頭目（霜牙雪狼、熔核方龍、雷角岩獸），擴充至 11 隻大型／超大型頭目
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def part(pid, shape, size, pos, color, anim='none', phase=None, glow=False, parent=None, top=None, rot=None, brk=None):
    d = {'id': pid, 'shape': shape, 'size': size, 'pos': pos, 'color': color}
    if top is not None:
        d['top'] = top
    if rot is not None:
        d['rot'] = rot
    if anim != 'none':
        d['anim'] = anim
    if phase is not None:
        d['phase'] = phase
    if glow:
        d['glow'] = True
    if parent is not None:
        d['parent'] = parent
    if brk is not None:
        d['breakable'] = brk
    return d


def boss_model(kind, c1, c2, c3, eye='#ffe600'):
    if kind == 'wyvern':  # 飛龍／翼龍（方配圓）
        return {
            'radius': 1.2, 'height': 3.0,
            'parts': [
                part('body', 'box', [1.2, 0.95, 2.0], [0, 1.5, 0], c1),
                part('chest', 'sphere', [0.85, 0.75, 0.65], [0, 1.45, 0.85], c2, glow=True),
                part('neck', 'cylinder', [0.5, 0.85, 0.5], [0, 2.05, 1.15], c1, top=0.8, rot=[35, 0, 0]),
                part('head', 'box', [0.7, 0.6, 0.9], [0, 2.45, 1.65], c1, anim='headLook'),
                part('hornL', 'cone', [0.2, 0.7, 0.2], [-0.24, 0.45, -0.1], c2, rot=[-30, 0, 16], parent='head', brk='horns'),
                part('hornR', 'cone', [0.2, 0.7, 0.2], [0.24, 0.45, -0.1], c2, rot=[-30, 0, -16], parent='head', brk='horns'),
                part('eyeL', 'sphere', [0.13, 0.13, 0.08], [-0.24, 0.08, 0.42], eye, glow=True, parent='head'),
                part('eyeR', 'sphere', [0.13, 0.13, 0.08], [0.24, 0.08, 0.42], eye, glow=True, parent='head'),
                part('wingL', 'box', [2.1, 0.14, 1.1], [-1.65, 1.95, 0.1], c2, anim='wingFlap', brk='wings'),
                part('wingR', 'box', [2.1, 0.14, 1.1], [1.65, 1.95, 0.1], c2, anim='wingFlap', brk='wings'),
                part('tail', 'cylinder', [0.48, 1.7, 0.48], [0, 1.35, -1.6], c1, top=0.45, rot=[-80, 0, 0], anim='tailWag', brk='tail'),
                part('legL', 'cylinder', [0.4, 1.0, 0.4], [-0.48, 0.5, -0.2], c3, top=0.75, anim='legSwing', phase=0),
                part('legR', 'cylinder', [0.4, 1.0, 0.4], [0.48, 0.5, -0.2], c3, top=0.75, anim='legSwing', phase=0.5),
            ],
        }
    if kind == 'golem':  # 古樹／黑曜魔像（方配圓）
        return {
            'radius': 1.25, 'height': 3.3,
            'parts': [
                part('torso', 'box', [1.6, 1.5, 1.1], [0, 1.85, 0], c1),
                part('core', 'sphere', [0.55, 0.55, 0.3], [0, 1.9, 0.55], c2, glow=True, brk='core'),
                part('head', 'box', [0.95, 0.85, 0.9], [0, 2.95, 0.08], c1, anim='headLook'),
                part('hornL', 'cone', [0.24, 0.65, 0.24], [-0.34, 0.52, 0], c2, rot=[0, 0, 20], parent='head', brk='horns'),
                part('hornR', 'cone', [0.24, 0.65, 0.24], [0.34, 0.52, 0], c2, rot=[0, 0, -20], parent='head', brk='horns'),
                part('eyeL', 'sphere', [0.15, 0.14, 0.08], [-0.24, 0.08, 0.45], eye, glow=True, parent='head'),
                part('eyeR', 'sphere', [0.15, 0.14, 0.08], [0.24, 0.08, 0.45], eye, glow=True, parent='head'),
                part('armL', 'box', [0.52, 1.45, 0.52], [-1.15, 1.65, 0.15], c3, anim='legSwing', phase=0.5),
                part('armR', 'box', [0.52, 1.45, 0.52], [1.15, 1.65, 0.15], c3, anim='legSwing', phase=0),
                part('fistL', 'sphere', [0.62, 0.55, 0.62], [0, -0.78, 0.05], c2, parent='armL'),
                part('fistR', 'sphere', [0.62, 0.55, 0.62], [0, -0.78, 0.05], c2, parent='armR'),
                part('legL', 'cylinder', [0.52, 1.1, 0.52], [-0.46, 0.55, 0], c3, top=0.85, anim='legSwing', phase=0),
                part('legR', 'cylinder', [0.52, 1.1, 0.52], [0.46, 0.55, 0], c3, top=0.85, anim='legSwing', phase=0.5),
            ],
        }
    if kind == 'turtle':  # 巨龜（方配圓）
        return {
            'radius': 1.3, 'height': 2.2,
            'parts': [
                part('shell', 'box', [2.1, 1.1, 2.3], [0, 1.05, 0], c1, brk='shell'),
                part('dome', 'sphere', [1.5, 0.65, 1.6], [0, 1.55, -0.05], c2, glow=True, brk='shell'),
                part('head', 'box', [0.8, 0.68, 0.9], [0, 0.95, 1.45], c3, anim='headLook'),
                part('hornL', 'cone', [0.2, 0.5, 0.2], [-0.24, 0.42, 0.1], c2, rot=[15, 0, 15], parent='head'),
                part('hornR', 'cone', [0.2, 0.5, 0.2], [0.24, 0.42, 0.1], c2, rot=[15, 0, -15], parent='head'),
                part('eyeL', 'sphere', [0.13, 0.13, 0.08], [-0.26, 0.1, 0.44], eye, glow=True, parent='head'),
                part('eyeR', 'sphere', [0.13, 0.13, 0.08], [0.26, 0.1, 0.44], eye, glow=True, parent='head'),
                part('tail', 'cone', [0.35, 1.0, 0.35], [0, 0.8, -1.45], c3, rot=[-80, 0, 0], anim='tailWag'),
                part('legFL', 'cylinder', [0.46, 0.7, 0.46], [-0.75, 0.35, 0.75], c3, anim='legSwing', phase=0),
                part('legFR', 'cylinder', [0.46, 0.7, 0.46], [0.75, 0.35, 0.75], c3, anim='legSwing', phase=0.5),
                part('legBL', 'cylinder', [0.46, 0.7, 0.46], [-0.75, 0.35, -0.75], c3, anim='legSwing', phase=0.5),
                part('legBR', 'cylinder', [0.46, 0.7, 0.46], [0.75, 0.35, -0.75], c3, anim='legSwing', phase=0),
            ],
        }
    # beast：熊／巨獸
    return {
        'radius': 1.15, 'height': 2.6,
        'parts': [
            part('body', 'box', [1.45, 1.15, 2.1], [0, 1.35, 0], c1),
            part('crest', 'cone', [0.35, 0.65, 0.35], [0, 2.1, 0.3], c2, glow=True, brk='crest'),
            part('head', 'box', [0.85, 0.75, 0.9], [0, 1.7, 1.35], c1, anim='headLook'),
            part('snout', 'sphere', [0.48, 0.36, 0.45], [0, -0.08, 0.5], c3, parent='head'),
            part('earL', 'cone', [0.2, 0.45, 0.2], [-0.28, 0.45, -0.1], c2, rot=[0, 0, 18], parent='head'),
            part('earR', 'cone', [0.2, 0.45, 0.2], [0.28, 0.45, -0.1], c2, rot=[0, 0, -18], parent='head'),
            part('eyeL', 'sphere', [0.13, 0.13, 0.08], [-0.26, 0.12, 0.44], eye, glow=True, parent='head'),
            part('eyeR', 'sphere', [0.13, 0.13, 0.08], [0.26, 0.12, 0.44], eye, glow=True, parent='head'),
            part('tail', 'sphere', [0.4, 0.4, 0.4], [0, 1.35, -1.15], c2),
            part('legFL', 'cylinder', [0.42, 0.95, 0.42], [-0.55, 0.48, 0.7], c3, top=0.8, anim='legSwing', phase=0),
            part('legFR', 'cylinder', [0.42, 0.95, 0.42], [0.55, 0.48, 0.7], c3, top=0.8, anim='legSwing', phase=0.5),
            part('legBL', 'cylinder', [0.42, 0.95, 0.42], [-0.55, 0.48, -0.7], c3, top=0.8, anim='legSwing', phase=0.5),
            part('legBR', 'cylinder', [0.42, 0.95, 0.42], [0.55, 0.48, -0.7], c3, top=0.8, anim='legSwing', phase=0),
        ],
    }


EXTRA_BOSSES = [
    {
        'id': 'galerex', 'name': '風冠龍王', 'size': 'large', 'biome': 'grass', 'time': 'day',
        'scale': 2.0, 'hp': 760, 'speed': 3.7, 'aggroRange': 22, 'element': 'none', 'rageColor': '#ff8c33',
        'enrageAt': 0.5, 'fleeAt': 0.15, 'respawnDays': 2, 'nestDistance': [130, 320], 'flying': False,
        'model': boss_model('wyvern', '#3c7a57', '#e6534b', '#b8d9a3', '#ffe047'),
        'breakable': {'horns': {'name': '紅冠', 'hp': 120, 'drop': 'crest_plum'}, 'wings': {'name': '龍翼', 'hp': 140, 'drop': 'wyvern_scale'}, 'tail': {'name': '龍尾', 'hp': 110, 'drop': 'dino_fang'}},
        'attacks': [
            {'type': 'bite', 'name': '疾風啃咬', 'damage': 6, 'range': 3.2, 'angle': 50, 'windup': 0.6, 'cooldown': 2.4, 'maxDist': 4.0, 'recover': 0.8, 'announce': False},
            {'type': 'tailSwipe', 'name': '旋風尾掃', 'damage': 6, 'radius': 6.0, 'windup': 0.8, 'cooldown': 5.5, 'maxDist': 4.5, 'recover': 1.0, 'needPart': 'tail'},
            {'type': 'charge', 'name': '龍王突進', 'damage': 8, 'speed': 14, 'duration': 1.1, 'windup': 0.8, 'cooldown': 6.5, 'minDist': 5, 'maxDist': 22, 'recover': 1.1},
            {'type': 'leap', 'name': '重踏飛撲', 'damage': 8, 'radius': 4.5, 'windup': 0.85, 'cooldown': 6, 'minDist': 5, 'maxDist': 18, 'recover': 1.1},
            {'type': 'summon', 'name': '呼喚龍群', 'creature': 'crestbird', 'count': 2, 'windup': 1.0, 'cooldown': 15, 'maxDist': 22, 'recover': 1.2, 'enragedOnly': True},
        ],
        'carve': [['wyvern_scale', 0.6], ['dino_fang', 0.5], ['crest_plum', 0.5]], 'carveTimes': 3,
        'desc': '草原鳥龍群的霸主，頭頂亮紅羽冠，會召來喙冠龍群助陣。',
    },
    {
        'id': 'oakwarden', 'name': '古樹守衛', 'size': 'large', 'biome': 'grass', 'time': 'any',
        'scale': 2.1, 'hp': 850, 'speed': 2.6, 'aggroRange': 20, 'element': 'rock', 'rageColor': '#8ce055',
        'enrageAt': 0.5, 'fleeAt': 0.15, 'respawnDays': 2, 'nestDistance': [140, 340], 'flying': False,
        'model': boss_model('golem', '#5e432b', '#70ba56', '#3b2919', '#ffe047'),
        'breakable': {'core': {'name': '樹心', 'hp': 140, 'drop': 'oak_heart'}, 'horns': {'name': '樹角', 'hp': 120, 'drop': 'moss_core'}},
        'attacks': [
            {'type': 'bite', 'name': '巨木重拳', 'damage': 7, 'range': 3.4, 'angle': 55, 'windup': 0.7, 'cooldown': 2.8, 'maxDist': 4.2, 'recover': 0.9, 'announce': False},
            {'type': 'slam', 'name': '樹幹砸地', 'damage': 8, 'radius': 4.5, 'offset': 3.0, 'windup': 0.9, 'cooldown': 5.5, 'maxDist': 6, 'recover': 1.1},
            {'type': 'stomp', 'name': '古木震地', 'damage': 8, 'radius': 6.0, 'windup': 0.9, 'cooldown': 6.5, 'maxDist': 6, 'recover': 1.2},
            {'type': 'roar', 'name': '森林怒吼', 'damage': 4, 'radius': 9, 'knock': 15, 'windup': 0.8, 'cooldown': 11, 'maxDist': 8, 'recover': 1.0, 'enragedOnly': True},
            {'type': 'summon', 'name': '喚醒木靈', 'creature': 'oak_imp', 'count': 2, 'windup': 1.0, 'cooldown': 16, 'maxDist': 20, 'recover': 1.2, 'enragedOnly': True},
        ],
        'carve': [['oak_heart', 0.6], ['moss_core', 0.4], ['dino_plate', 0.3]], 'carveTimes': 3,
        'desc': '守護古老草原森林的木石巨人，震地重擊可跳起來閃避。',
    },
    {
        'id': 'jadewyvern', 'name': '翠羽飛龍', 'size': 'giant', 'biome': 'grass', 'time': 'any',
        'scale': 2.4, 'hp': 1900, 'speed': 3.8, 'aggroRange': 26, 'element': 'poison', 'rageColor': '#7eff66',
        'enrageAt': 0.5, 'fleeAt': 0.15, 'respawnDays': 2, 'nestDistance': [180, 420], 'flying': True, 'flyHeight': 5,
        'model': boss_model('wyvern', '#3b7d4e', '#a8ff66', '#265232', '#ffe047'),
        'breakable': {'horns': {'name': '翠角', 'hp': 190, 'drop': 'wyvern_scale'}, 'wings': {'name': '翠翼', 'hp': 240, 'drop': 'dino_plate'}, 'tail': {'name': '毒尾', 'hp': 180, 'drop': 'dino_fang'}},
        'attacks': [
            {'type': 'bite', 'name': '飛龍利咬', 'damage': 8, 'range': 3.5, 'angle': 55, 'windup': 0.65, 'cooldown': 2.6, 'maxDist': 4.5, 'recover': 0.8, 'announce': False},
            {'type': 'tailSwipe', 'name': '翠尾橫掃', 'damage': 7, 'radius': 6.8, 'windup': 0.85, 'cooldown': 6, 'maxDist': 5, 'recover': 1.0, 'needPart': 'tail'},
            {'type': 'charge', 'name': '碧空俯衝', 'damage': 10, 'speed': 15, 'duration': 1.2, 'windup': 0.9, 'cooldown': 7, 'minDist': 6, 'maxDist': 26, 'recover': 1.2, 'needPart': 'wings'},
            {'type': 'projectile', 'name': '翠風彈雨', 'element': 'poison', 'damage': 6, 'count': 3, 'spread': 5, 'radius': 2.0, 'size': 0.85, 'windup': 0.9, 'cooldown': 6.5, 'minDist': 6, 'maxDist': 26, 'recover': 0.9},
            {'type': 'breath', 'name': '翠霧吐息', 'element': 'poison', 'damage': 3, 'range': 11, 'angle': 30, 'duration': 2.2, 'windup': 1.0, 'cooldown': 8.5, 'maxDist': 11, 'recover': 1.2},
            {'type': 'rain', 'name': '翠羽風暴', 'element': 'poison', 'damage': 6, 'count': 7, 'spread': 9, 'radius': 2.3, 'windup': 1.2, 'delay': 0.8, 'cooldown': 11, 'maxDist': 30, 'recover': 1.3, 'enragedOnly': True},
            {'type': 'roar', 'name': '天空龍嘯', 'damage': 4, 'radius': 11, 'knock': 17, 'windup': 0.85, 'cooldown': 12, 'maxDist': 9, 'recover': 1.0, 'enragedOnly': True},
        ],
        'carve': [['wyvern_scale', 0.6], ['dino_plate', 0.5], ['dino_fang', 0.4]], 'carveTimes': 4,
        'desc': '在草原高空翱翔的超大型飛龍，會俯衝與吐出翠綠風霧。',
    },
    {
        'id': 'frostbear', 'name': '冰牙巨熊', 'size': 'large', 'biome': 'snow', 'time': 'any',
        'scale': 2.0, 'hp': 820, 'speed': 3.1, 'aggroRange': 22, 'element': 'ice', 'rageColor': '#66d9ff',
        'enrageAt': 0.5, 'fleeAt': 0.15, 'respawnDays': 2, 'nestDistance': [140, 340], 'flying': False,
        'model': boss_model('beast', '#dcebf7', '#7ce4ff', '#9ec5e8', '#ffeb3b'),
        'breakable': {'crest': {'name': '冰冠', 'hp': 140, 'drop': 'ice_core'}},
        'attacks': [
            {'type': 'bite', 'name': '寒冰爪擊', 'damage': 7, 'range': 3.2, 'angle': 55, 'windup': 0.65, 'cooldown': 2.5, 'maxDist': 4.2, 'recover': 0.8, 'announce': False},
            {'type': 'slam', 'name': '雪掌重拍', 'element': 'ice', 'damage': 8, 'radius': 4.5, 'offset': 2.8, 'windup': 0.85, 'cooldown': 5.5, 'maxDist': 6, 'recover': 1.1},
            {'type': 'charge', 'name': '雪熊衝撞', 'damage': 9, 'speed': 13, 'duration': 1.1, 'windup': 0.85, 'cooldown': 6.5, 'minDist': 5, 'maxDist': 22, 'recover': 1.2},
            {'type': 'rain', 'name': '碎冰落雪', 'element': 'ice', 'damage': 6, 'count': 5, 'spread': 7, 'radius': 2.0, 'windup': 1.0, 'delay': 0.7, 'cooldown': 9, 'maxDist': 25, 'recover': 1.1, 'enragedOnly': True},
        ],
        'carve': [['ice_core', 0.5], ['frost_fur', 0.7], ['ice_crystal', 0.5]], 'carveTimes': 3,
        'desc': '雪原裡力氣極大的白熊霸主，雙掌重拍地面會震出寒氣。',
    },
    {
        'id': 'glacierdragon', 'name': '霜翼冰龍', 'size': 'giant', 'biome': 'snow', 'time': 'any',
        'scale': 2.5, 'hp': 2100, 'speed': 3.7, 'aggroRange': 27, 'element': 'ice', 'rageColor': '#4da6ff',
        'enrageAt': 0.5, 'fleeAt': 0.15, 'respawnDays': 2, 'nestDistance': [180, 440], 'flying': True, 'flyHeight': 5,
        'model': boss_model('wyvern', '#5c8cb8', '#9be2ff', '#d6ecff', '#ffffff'),
        'breakable': {'horns': {'name': '冰角', 'hp': 210, 'drop': 'ice_core'}, 'wings': {'name': '霜翼', 'hp': 240, 'drop': 'frost_wing'}, 'tail': {'name': '冰尾', 'hp': 190, 'drop': 'ice_crystal'}},
        'attacks': [
            {'type': 'bite', 'name': '冰牙啃咬', 'damage': 8, 'range': 3.5, 'angle': 55, 'windup': 0.65, 'cooldown': 2.6, 'maxDist': 4.5, 'recover': 0.8, 'announce': False},
            {'type': 'tailSwipe', 'name': '霜尾橫掃', 'damage': 7, 'radius': 6.8, 'windup': 0.85, 'cooldown': 6, 'maxDist': 5, 'recover': 1.0, 'needPart': 'tail'},
            {'type': 'charge', 'name': '極寒俯衝', 'damage': 10, 'speed': 15, 'duration': 1.2, 'windup': 0.9, 'cooldown': 7, 'minDist': 6, 'maxDist': 26, 'recover': 1.2, 'needPart': 'wings'},
            {'type': 'projectile', 'name': '冰槍連射', 'element': 'ice', 'damage': 6, 'count': 4, 'spread': 5, 'radius': 2.0, 'size': 0.85, 'windup': 0.9, 'cooldown': 6.5, 'minDist': 6, 'maxDist': 26, 'recover': 0.9},
            {'type': 'breath', 'name': '極凍吐息', 'element': 'ice', 'damage': 3, 'range': 12, 'angle': 30, 'duration': 2.4, 'windup': 1.0, 'cooldown': 8.5, 'maxDist': 12, 'recover': 1.2},
            {'type': 'rain', 'name': '極地暴雪', 'element': 'ice', 'damage': 7, 'count': 8, 'spread': 10, 'radius': 2.4, 'windup': 1.2, 'delay': 0.85, 'cooldown': 11, 'maxDist': 32, 'recover': 1.3, 'enragedOnly': True},
            {'type': 'roar', 'name': '冰龍咆哮', 'damage': 4, 'radius': 11, 'knock': 18, 'windup': 0.85, 'cooldown': 12, 'maxDist': 9, 'recover': 1.0, 'enragedOnly': True},
        ],
        'carve': [['ice_core', 0.6], ['frost_wing', 0.6], ['ice_crystal', 0.5]], 'carveTimes': 4,
        'desc': '盤旋雪原上空的超大型冰龍，會吐極凍龍息並降下暴雪冰雹。',
    },
    {
        'id': 'magmaturtle', 'name': '爆岩巨龜', 'size': 'large', 'biome': 'lava', 'time': 'any',
        'scale': 2.1, 'hp': 880, 'speed': 2.2, 'aggroRange': 20, 'element': 'fire', 'rageColor': '#ff551a',
        'enrageAt': 0.5, 'fleeAt': 0.15, 'respawnDays': 2, 'nestDistance': [140, 350], 'flying': False,
        'model': boss_model('turtle', '#423338', '#ff6a2b', '#6b565c', '#ffff55'),
        'breakable': {'shell': {'name': '岩甲', 'hp': 180, 'drop': 'obsidian_chip'}},
        'attacks': [
            {'type': 'bite', 'name': '灼熱重咬', 'damage': 7, 'range': 3.2, 'angle': 55, 'windup': 0.7, 'cooldown': 2.8, 'maxDist': 4.2, 'recover': 0.9, 'announce': False},
            {'type': 'stomp', 'name': '火山震地', 'element': 'fire', 'damage': 8, 'radius': 6.0, 'windup': 0.95, 'cooldown': 6, 'maxDist': 6, 'recover': 1.2},
            {'type': 'projectile', 'name': '熔岩彈幕', 'element': 'fire', 'damage': 6, 'count': 3, 'spread': 4.5, 'radius': 2.0, 'size': 0.85, 'windup': 0.9, 'cooldown': 6.5, 'minDist': 5, 'maxDist': 24, 'recover': 1.0},
            {'type': 'charge', 'name': '旋轉龜衝', 'damage': 9, 'speed': 13, 'duration': 1.2, 'windup': 0.9, 'cooldown': 7.5, 'minDist': 6, 'maxDist': 22, 'recover': 1.3, 'enragedOnly': True},
        ],
        'carve': [['obsidian_chip', 0.6], ['ash_scale', 0.6], ['ember_core', 0.5]], 'carveTimes': 3,
        'desc': '背負熔岩火山背甲的巨大烏龜，防禦驚人且會噴射熔岩彈。',
    },
    {
        'id': 'obsidiangolem', 'name': '黑曜魔像', 'size': 'giant', 'biome': 'lava', 'time': 'any',
        'scale': 2.6, 'hp': 2400, 'speed': 2.7, 'aggroRange': 24, 'element': 'fire', 'rageColor': '#ff3d00',
        'enrageAt': 0.5, 'fleeAt': 0.15, 'respawnDays': 2, 'nestDistance': [180, 440], 'flying': False,
        'model': boss_model('golem', '#2b2630', '#ff5722', '#1a171f', '#ffeb3b'),
        'breakable': {'core': {'name': '熔核', 'hp': 240, 'drop': 'molten_core'}, 'horns': {'name': '黑角', 'hp': 200, 'drop': 'obsidian_chip'}},
        'attacks': [
            {'type': 'bite', 'name': '黑岩鐵拳', 'damage': 9, 'range': 3.6, 'angle': 55, 'windup': 0.75, 'cooldown': 2.8, 'maxDist': 4.5, 'recover': 1.0, 'announce': False},
            {'type': 'slam', 'name': '碎地重擊', 'element': 'fire', 'damage': 11, 'radius': 5.5, 'offset': 3.2, 'windup': 1.0, 'cooldown': 6, 'maxDist': 7, 'recover': 1.3},
            {'type': 'stomp', 'name': '地火震波', 'element': 'fire', 'damage': 10, 'radius': 7.5, 'windup': 1.0, 'cooldown': 7, 'maxDist': 7, 'recover': 1.3},
            {'type': 'projectile', 'name': '岩漿巨石', 'element': 'fire', 'damage': 8, 'count': 3, 'spread': 5, 'radius': 2.4, 'size': 1.0, 'windup': 1.0, 'cooldown': 7, 'minDist': 6, 'maxDist': 26, 'recover': 1.1},
            {'type': 'rain', 'name': '煉獄火雨', 'element': 'fire', 'damage': 7, 'count': 8, 'spread': 10, 'radius': 2.5, 'windup': 1.2, 'delay': 0.9, 'cooldown': 11, 'maxDist': 30, 'recover': 1.4, 'enragedOnly': True},
            {'type': 'summon', 'name': '召喚火苗靈', 'creature': 'flame_imp', 'count': 2, 'windup': 1.0, 'cooldown': 16, 'maxDist': 24, 'recover': 1.2, 'enragedOnly': True},
        ],
        'carve': [['molten_core', 0.6], ['obsidian_chip', 0.7], ['flame_scale', 0.5]], 'carveTimes': 4,
        'desc': '黑曜石打造而成的超大型守護魔像，力大無窮且能喚來火雨。',
    },
    {
        'id': 'shadowwyvern', 'name': '暗影翼龍', 'size': 'large', 'biome': 'grass', 'time': 'night',
        'scale': 2.0, 'hp': 780, 'speed': 3.9, 'aggroRange': 24, 'element': 'thunder', 'rageColor': '#b388ff',
        'enrageAt': 0.5, 'fleeAt': 0.15, 'respawnDays': 2, 'nestDistance': [150, 360], 'flying': True, 'flyHeight': 5,
        'model': boss_model('wyvern', '#322d47', '#947aff', '#1f1c2e', '#66f2ff'),
        'breakable': {'horns': {'name': '紫角', 'hp': 130, 'drop': 'amethyst_bit'}, 'wings': {'name': '暗翼', 'hp': 150, 'drop': 'echo_wing'}, 'tail': {'name': '龍尾', 'hp': 120, 'drop': 'amethyst_bit'}},
        'attacks': [
            {'type': 'bite', 'name': '暗夜突咬', 'damage': 7, 'range': 3.2, 'angle': 50, 'windup': 0.6, 'cooldown': 2.5, 'maxDist': 4.2, 'recover': 0.8, 'announce': False},
            {'type': 'charge', 'name': '黑影俯衝', 'damage': 9, 'speed': 15, 'duration': 1.1, 'windup': 0.8, 'cooldown': 6.5, 'minDist': 5, 'maxDist': 24, 'recover': 1.1, 'needPart': 'wings'},
            {'type': 'projectile', 'name': '紫晶飛彈', 'element': 'thunder', 'damage': 6, 'count': 3, 'spread': 4.5, 'radius': 2.0, 'size': 0.8, 'windup': 0.85, 'cooldown': 6, 'minDist': 6, 'maxDist': 24, 'recover': 0.9},
            {'type': 'summon', 'name': '呼喚迴聲蝠', 'creature': 'echo_bat', 'count': 3, 'windup': 1.0, 'cooldown': 15, 'maxDist': 22, 'recover': 1.2, 'enragedOnly': True},
        ],
        'carve': [['amethyst_bit', 0.6], ['echo_wing', 0.6], ['thunder_crystal', 0.4]], 'carveTimes': 3,
        'desc': '只在夜晚出沒的神秘紫翼飛龍，會從夜空俯衝並召喚蝙蝠群。',
    },
]


def main():
    bpath = os.path.join(ROOT, 'data', 'bosses.json')
    data = json.load(open(bpath, encoding='utf-8'))
    base = data['bosses'][:3]
    seen = {b['id'] for b in base}
    for b in EXTRA_BOSSES:
        if b['id'] not in seen:
            seen.add(b['id'])
            base.append(b)
    data['bosses'] = base
    with open(bpath, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    print(f'bosses.json updated: {len(base)} bosses')


if __name__ == '__main__':
    main()
