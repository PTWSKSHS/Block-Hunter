# 保留既有 3 隻超大型頭目（霜牙雪狼、熔核方龍、雷角岩獸），擴充至 11 隻大型／超大型頭目
# 每隻頭目皆具備 40~80 個部位、方配圓造型、分段四肢／尾巴、翅膀骨架與翼膜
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


def _quad_legs(parts, c_limb, c_joint, c_claw, x=0.58, zf=0.72, zb=-0.72, y_hip=0.95):
    """建立四足分段腿部（大腿＋膝關節＋小腿＋腳掌＋爪，共 20 部位）。"""
    configs = [
        ('FL', -x, zf, 0),
        ('FR', x, zf, 0.5),
        ('BL', -x, zb, 0.5),
        ('BR', x, zb, 0),
    ]
    for tag, lx, lz, ph in configs:
        thigh = f'thigh{tag}'
        parts.append(part(thigh, 'box', [0.38, 0.52, 0.42], [lx, y_hip, lz], c_limb, anim='legSwing', phase=ph))
        parts.append(part(f'knee{tag}', 'sphere', [0.32, 0.28, 0.32], [0, -0.28, 0.04], c_joint, parent=thigh))
        parts.append(part(f'shin{tag}', 'cylinder', [0.28, 0.46, 0.28], [0, -0.54, 0], c_limb, top=0.82, parent=thigh))
        parts.append(part(f'foot{tag}', 'box', [0.36, 0.18, 0.46], [0, -0.82, 0.08], c_joint, parent=thigh))
        parts.append(part(f'claw{tag}', 'cone', [0.14, 0.24, 0.14], [0, -0.84, 0.36], c_claw, rot=[75, 0, 0], parent=thigh))


def boss_model(kind, c1, c2, c3, eye='#ffe600'):
    if kind == 'wyvern':  # 飛龍／翼龍（56 部位：翅膀骨架＋寬薄翼膜）
        parts = [
            # 軀幹與背棘（10 部位）
            part('chest', 'box', [1.22, 0.95, 1.35], [0, 1.55, 0.32], c1),
            part('pelvis', 'box', [1.05, 0.82, 0.95], [0, 1.42, -0.68], c1),
            part('belly', 'sphere', [0.92, 0.72, 1.35], [0, 1.25, 0.05], c3),
            part('coreGem', 'sphere', [0.46, 0.42, 0.32], [0, 1.52, 0.96], c2, glow=True),
            part('shoulderL', 'sphere', [0.52, 0.48, 0.52], [-0.66, 1.72, 0.48], c3),
            part('shoulderR', 'sphere', [0.52, 0.48, 0.52], [0.66, 1.72, 0.48], c3),
            part('backSpine1', 'cone', [0.22, 0.52, 0.24], [0, 2.22, 0.55], c2, glow=True, rot=[-15, 0, 0]),
            part('backSpine2', 'cone', [0.22, 0.56, 0.24], [0, 2.18, 0.05], c2, glow=True, rot=[-18, 0, 0]),
            part('backSpine3', 'cone', [0.2, 0.48, 0.22], [0, 2.08, -0.45], c2, glow=True, rot=[-22, 0, 0]),
            part('backSpine4', 'cone', [0.18, 0.42, 0.2], [0, 1.96, -0.88], c2, glow=True, rot=[-25, 0, 0]),
            # 頸部與頭部（16 部位）
            part('neck1', 'cylinder', [0.52, 0.68, 0.52], [0, 1.92, 0.98], c1, top=0.85, rot=[32, 0, 0]),
            part('neck2', 'cylinder', [0.45, 0.62, 0.45], [0, 2.28, 1.32], c3, top=0.82, rot=[25, 0, 0]),
            part('head', 'box', [0.76, 0.58, 0.92], [0, 2.55, 1.72], c1, anim='headLook'),
            part('snout', 'box', [0.52, 0.34, 0.52], [0, -0.04, 0.58], c3, parent='head'),
            part('jaw', 'box', [0.48, 0.2, 0.55], [0, -0.28, 0.45], c1, parent='head'),
            part('fangL', 'cone', [0.09, 0.24, 0.09], [-0.16, -0.18, 0.72], '#f5f5f5', rot=[180, 0, 0], parent='head'),
            part('fangR', 'cone', [0.09, 0.24, 0.09], [0.16, -0.18, 0.72], '#f5f5f5', rot=[180, 0, 0], parent='head'),
            part('browL', 'box', [0.24, 0.12, 0.32], [-0.26, 0.22, 0.28], c3, rot=[0, 0, 15], parent='head'),
            part('browR', 'box', [0.24, 0.12, 0.32], [0.26, 0.22, 0.28], c3, rot=[0, 0, -15], parent='head'),
            part('eyeL', 'sphere', [0.14, 0.13, 0.08], [-0.28, 0.08, 0.44], eye, glow=True, parent='head'),
            part('eyeR', 'sphere', [0.14, 0.13, 0.08], [0.28, 0.08, 0.44], eye, glow=True, parent='head'),
            part('hornL1', 'cone', [0.18, 0.58, 0.18], [-0.26, 0.45, -0.12], c2, glow=True, rot=[-32, 0, 18], parent='head', brk='horns'),
            part('hornR1', 'cone', [0.18, 0.58, 0.18], [0.26, 0.45, -0.12], c2, glow=True, rot=[-32, 0, -18], parent='head', brk='horns'),
            part('hornL2', 'cone', [0.12, 0.42, 0.12], [-0.36, 0.28, -0.28], c2, rot=[-45, 0, 28], parent='head', brk='horns'),
            part('hornR2', 'cone', [0.12, 0.42, 0.12], [0.36, 0.28, -0.28], c2, rot=[-45, 0, -28], parent='head', brk='horns'),
            part('crestBack', 'cone', [0.2, 0.48, 0.22], [0, 0.38, -0.35], c2, glow=True, rot=[-40, 0, 0], parent='head', brk='horns'),
        ]
        # 雙翼骨架＋三片寬薄翼膜（左 8 + 右 8 = 16 部位）
        for side, sx in (('L', -1), ('R', 1)):
            wroot = f'wingArm{side}'
            parts.extend([
                part(wroot, 'cylinder', [0.22, 1.15, 0.22], [sx * 0.72, 1.88, 0.25], c3, rot=[0, 0, sx * 75], anim='wingFlap', brk='wings'),
                part(f'wingFore{side}', 'box', [1.15, 0.18, 0.2], [sx * 0.95, 0.22, -0.05], c3, rot=[0, 0, -sx * 12], parent=wroot, brk='wings'),
                part(f'wingTip{side}', 'cylinder', [0.14, 1.05, 0.14], [sx * 1.85, 0.08, -0.15], c1, top=0.45, rot=[0, 0, sx * 82], parent=wroot, brk='wings'),
                part(f'wingClaw{side}', 'cone', [0.12, 0.34, 0.12], [sx * 1.48, 0.25, 0.16], '#f5f5f5', rot=[70, 0, -sx * 25], parent=wroot, brk='wings'),
                part(f'wingMem{side}1', 'box', [0.95, 0.07, 1.15], [sx * 0.55, -0.02, -0.52], c2, parent=wroot, brk='wings'),
                part(f'wingMem{side}2', 'box', [1.05, 0.06, 1.02], [sx * 1.35, 0.04, -0.55], c2, rot=[0, sx * 10, 0], parent=wroot, brk='wings'),
                part(f'wingMem{side}3', 'box', [0.92, 0.05, 0.78], [sx * 2.05, 0.02, -0.52], c2, rot=[0, sx * 18, 0], parent=wroot, brk='wings'),
                part(f'wingRib{side}', 'box', [0.12, 0.1, 0.95], [sx * 1.25, 0.08, -0.45], c3, rot=[0, sx * 22, 0], parent=wroot, brk='wings'),
            ])
        # 多段尾巴（5 部位）
        parts.extend([
            part('tail1', 'cylinder', [0.46, 0.75, 0.46], [0, 1.38, -1.25], c1, top=0.8, rot=[-82, 0, 0], anim='tailWag', brk='tail'),
            part('tail2', 'cylinder', [0.36, 0.72, 0.36], [0, -0.06, -0.68], c3, top=0.75, rot=[-78, 0, 0], parent='tail1', brk='tail'),
            part('tail3', 'cylinder', [0.28, 0.68, 0.28], [0, -0.14, -1.32], c1, top=0.7, rot=[-74, 0, 0], parent='tail1', brk='tail'),
            part('tail4', 'cylinder', [0.2, 0.62, 0.2], [0, -0.22, -1.92], c3, top=0.55, rot=[-70, 0, 0], parent='tail1', brk='tail'),
            part('tailTip', 'cone', [0.26, 0.56, 0.26], [0, -0.28, -2.48], c2, glow=True, rot=[-85, 0, 0], parent='tail1', brk='tail'),
        ])
        # 分段強壯後足（左 4 + 右 4 = 8 部位）
        for side, sx, ph in (('L', -1, 0), ('R', 1, 0.5)):
            leg = f'thigh{side}'
            parts.extend([
                part(leg, 'box', [0.46, 0.65, 0.52], [sx * 0.55, 0.98, -0.22], c3, anim='legSwing', phase=ph),
                part(f'shin{side}', 'cylinder', [0.32, 0.55, 0.32], [0, -0.52, -0.04], c1, top=0.78, parent=leg),
                part(f'foot{side}', 'box', [0.42, 0.2, 0.56], [0, -0.84, 0.12], c3, parent=leg),
                part(f'claw{side}', 'cone', [0.16, 0.28, 0.16], [0, -0.86, 0.45], '#f5f5f5', rot=[75, 0, 0], parent=leg),
            ])
        return {'radius': 1.25, 'height': 3.1, 'parts': parts}

    if kind == 'golem':  # 古樹／黑曜魔像（48 部位）
        parts = [
            # 軀幹＋能量核＋背晶（14 部位）
            part('torso', 'box', [1.62, 1.35, 1.12], [0, 2.02, 0], c1),
            part('chestPlate', 'box', [1.32, 0.85, 0.36], [0, 2.15, 0.48], c3),
            part('waist', 'cylinder', [0.95, 0.52, 0.85], [0, 1.28, 0], c3, top=1.15),
            part('pelvis', 'box', [1.28, 0.45, 0.92], [0, 0.98, 0], c1),
            part('core', 'sphere', [0.56, 0.56, 0.36], [0, 2.05, 0.58], c2, glow=True, brk='core'),
            part('coreRing', 'box', [0.76, 0.76, 0.18], [0, 2.05, 0.54], c3, rot=[0, 0, 45], brk='core'),
            part('shoulderL', 'sphere', [0.64, 0.62, 0.64], [-1.05, 2.45, 0.05], c3),
            part('shoulderR', 'sphere', [0.64, 0.62, 0.64], [1.05, 2.45, 0.05], c3),
            part('pauldronL', 'box', [0.68, 0.42, 0.72], [-1.08, 2.75, 0.05], c1, rot=[0, 0, 16]),
            part('pauldronR', 'box', [0.68, 0.42, 0.72], [1.08, 2.75, 0.05], c1, rot=[0, 0, -16]),
            part('backCrystal1', 'cone', [0.24, 0.72, 0.24], [-0.42, 2.65, -0.42], c2, glow=True, rot=[-32, 0, 14]),
            part('backCrystal2', 'cone', [0.24, 0.72, 0.24], [0.42, 2.65, -0.42], c2, glow=True, rot=[-32, 0, -14]),
            part('backCrystal3', 'cone', [0.28, 0.85, 0.28], [0, 2.82, -0.48], c2, glow=True, rot=[-28, 0, 0]),
            part('backCrystal4', 'cone', [0.2, 0.55, 0.2], [0, 2.15, -0.58], c2, glow=True, rot=[-55, 0, 0]),
            # 頭部（12 部位）
            part('neck', 'cylinder', [0.55, 0.38, 0.55], [0, 2.76, 0.05], c3),
            part('head', 'box', [0.96, 0.82, 0.88], [0, 3.12, 0.1], c1, anim='headLook'),
            part('jaw', 'box', [0.78, 0.26, 0.72], [0, -0.36, 0.12], c3, parent='head'),
            part('browL', 'box', [0.32, 0.14, 0.25], [-0.26, 0.2, 0.42], c3, rot=[0, 0, 12], parent='head'),
            part('browR', 'box', [0.32, 0.14, 0.25], [0.26, 0.2, 0.42], c3, rot=[0, 0, -12], parent='head'),
            part('eyeL', 'sphere', [0.15, 0.14, 0.08], [-0.24, 0.06, 0.44], eye, glow=True, parent='head'),
            part('eyeR', 'sphere', [0.15, 0.14, 0.08], [0.24, 0.06, 0.44], eye, glow=True, parent='head'),
            part('hornL1', 'cone', [0.22, 0.65, 0.22], [-0.34, 0.54, 0], c2, glow=True, rot=[0, 0, 22], parent='head', brk='horns'),
            part('hornR1', 'cone', [0.22, 0.65, 0.22], [0.34, 0.54, 0], c2, glow=True, rot=[0, 0, -22], parent='head', brk='horns'),
            part('hornL2', 'cone', [0.14, 0.45, 0.14], [-0.46, 0.35, -0.15], c2, rot=[-25, 0, 35], parent='head', brk='horns'),
            part('hornR2', 'cone', [0.14, 0.45, 0.14], [0.46, 0.35, -0.15], c2, rot=[-25, 0, -35], parent='head', brk='horns'),
            part('crownGem', 'cone', [0.18, 0.42, 0.18], [0, 0.52, 0.2], c2, glow=True, parent='head', brk='horns'),
        ]
        # 雙臂分段（左 6 + 右 6 = 12 部位）
        for side, sx, ph in (('L', -1, 0.5), ('R', 1, 0)):
            arm = f'arm{side}'
            parts.extend([
                part(arm, 'box', [0.48, 0.72, 0.48], [sx * 1.18, 2.02, 0.12], c1, anim='legSwing', phase=ph),
                part(f'elbow{side}', 'sphere', [0.44, 0.42, 0.44], [0, -0.42, 0.02], c3, parent=arm),
                part(f'forearm{side}', 'cylinder', [0.44, 0.68, 0.44], [0, -0.82, 0.08], c1, top=0.85, parent=arm),
                part(f'fist{side}', 'box', [0.58, 0.48, 0.58], [0, -1.25, 0.12], c3, parent=arm),
                part(f'knuckle{side}', 'sphere', [0.42, 0.28, 0.42], [0, -1.45, 0.15], c2, glow=True, parent=arm),
                part(f'armSpike{side}', 'cone', [0.18, 0.48, 0.18], [sx * 0.28, -0.8, 0.05], c2, glow=True, rot=[0, 0, -sx * 65], parent=arm),
            ])
        # 雙腿分段（左 5 + 右 5 = 10 部位）
        for side, sx, ph in (('L', -1, 0), ('R', 1, 0.5)):
            leg = f'thigh{side}'
            parts.extend([
                part(leg, 'box', [0.52, 0.52, 0.52], [sx * 0.48, 0.76, 0], c1, anim='legSwing', phase=ph),
                part(f'knee{side}', 'sphere', [0.45, 0.38, 0.45], [0, -0.28, 0.04], c3, parent=leg),
                part(f'shin{side}', 'cylinder', [0.44, 0.46, 0.44], [0, -0.54, 0], c1, top=0.88, parent=leg),
                part(f'foot{side}', 'box', [0.56, 0.22, 0.66], [0, -0.78, 0.1], c3, parent=leg),
                part(f'toe{side}', 'cone', [0.18, 0.28, 0.18], [0, -0.78, 0.45], c2, rot=[75, 0, 0], parent=leg),
            ])
        return {'radius': 1.3, 'height': 3.5, 'parts': parts}

    if kind == 'turtle':  # 巨龜（46 部位）
        parts = [
            # 甲殼與晶刺（14 部位）
            part('shellBase', 'box', [2.15, 0.82, 2.35], [0, 0.98, 0], c1, brk='shell'),
            part('shellMid', 'box', [1.75, 0.48, 1.88], [0, 1.45, -0.04], c3, brk='shell'),
            part('dome', 'sphere', [1.48, 0.62, 1.56], [0, 1.68, -0.05], c2, glow=True, brk='shell'),
            part('belly', 'box', [1.85, 0.32, 2.05], [0, 0.56, 0], c3),
            part('shellRimF', 'box', [1.95, 0.28, 0.26], [0, 0.82, 1.15], c3, brk='shell'),
            part('shellRimB', 'box', [1.88, 0.28, 0.26], [0, 0.82, -1.15], c3, brk='shell'),
            part('shellRimL', 'box', [0.26, 0.28, 2.1], [-1.08, 0.82, 0], c3, brk='shell'),
            part('shellRimR', 'box', [0.26, 0.28, 2.1], [1.08, 0.82, 0], c3, brk='shell'),
            part('shellSpike1', 'cone', [0.24, 0.56, 0.24], [0, 2.05, 0.35], c2, glow=True, brk='shell'),
            part('shellSpike2', 'cone', [0.26, 0.64, 0.26], [0, 2.1, -0.18], c2, glow=True, brk='shell'),
            part('shellSpike3', 'cone', [0.2, 0.48, 0.2], [-0.58, 1.82, 0.22], c2, glow=True, rot=[0, 0, 22], brk='shell'),
            part('shellSpike4', 'cone', [0.2, 0.48, 0.2], [0.58, 1.82, 0.22], c2, glow=True, rot=[0, 0, -22], brk='shell'),
            part('shellSpike5', 'cone', [0.2, 0.48, 0.2], [-0.58, 1.82, -0.42], c2, glow=True, rot=[-15, 0, 22], brk='shell'),
            part('shellSpike6', 'cone', [0.2, 0.48, 0.2], [0.58, 1.82, -0.42], c2, glow=True, rot=[-15, 0, -22], brk='shell'),
            # 頸部與頭部（12 部位）
            part('neck', 'cylinder', [0.56, 0.65, 0.56], [0, 0.92, 1.25], c3, rot=[65, 0, 0]),
            part('head', 'box', [0.84, 0.66, 0.88], [0, 0.98, 1.68], c1, anim='headLook'),
            part('beak', 'cone', [0.32, 0.42, 0.32], [0, -0.05, 0.55], c3, rot=[90, 0, 0], parent='head'),
            part('jaw', 'box', [0.64, 0.22, 0.66], [0, -0.26, 0.16], c3, parent='head'),
            part('browL', 'box', [0.26, 0.12, 0.3], [-0.28, 0.22, 0.28], c3, rot=[0, 0, 12], parent='head'),
            part('browR', 'box', [0.26, 0.12, 0.3], [0.28, 0.22, 0.28], c3, rot=[0, 0, -12], parent='head'),
            part('eyeL', 'sphere', [0.14, 0.13, 0.08], [-0.28, 0.08, 0.44], eye, glow=True, parent='head'),
            part('eyeR', 'sphere', [0.14, 0.13, 0.08], [0.28, 0.08, 0.44], eye, glow=True, parent='head'),
            part('hornL', 'cone', [0.18, 0.5, 0.18], [-0.26, 0.42, -0.05], c2, rot=[-25, 0, 18], parent='head'),
            part('hornR', 'cone', [0.18, 0.5, 0.18], [0.26, 0.42, -0.05], c2, rot=[-25, 0, -18], parent='head'),
            part('cheekL', 'sphere', [0.26, 0.24, 0.26], [-0.42, -0.1, 0.05], c3, parent='head'),
            part('cheekR', 'sphere', [0.26, 0.24, 0.26], [0.42, -0.1, 0.05], c3, parent='head'),
            # 多段尾巴（4 部位）
            part('tail1', 'cylinder', [0.36, 0.55, 0.36], [0, 0.78, -1.35], c3, top=0.75, rot=[-82, 0, 0], anim='tailWag'),
            part('tail2', 'cylinder', [0.26, 0.5, 0.26], [0, -0.04, -0.48], c1, top=0.7, rot=[-78, 0, 0], parent='tail1'),
            part('tail3', 'cylinder', [0.18, 0.42, 0.18], [0, -0.08, -0.88], c3, top=0.6, rot=[-75, 0, 0], parent='tail1'),
            part('tailClub', 'sphere', [0.34, 0.32, 0.34], [0, -0.12, -1.2], c2, glow=True, parent='tail1'),
        ]
        _quad_legs(parts, c1, c3, c2, x=0.82, zf=0.78, zb=-0.78, y_hip=0.82)
        return {'radius': 1.35, 'height': 2.3, 'parts': parts}

    # beast：冰牙巨熊／巨獸（46 部位）
    parts = [
        # 軀幹＋鬃毛＋冰冠（12 部位）
        part('chest', 'box', [1.46, 1.15, 1.25], [0, 1.45, 0.42], c1),
        part('back', 'box', [1.32, 1.02, 1.05], [0, 1.35, -0.55], c1),
        part('belly', 'sphere', [1.18, 0.88, 1.55], [0, 1.15, 0], c3),
        part('hip', 'sphere', [1.12, 0.92, 0.95], [0, 1.32, -0.78], c1),
        part('shoulderL', 'sphere', [0.58, 0.56, 0.58], [-0.72, 1.55, 0.55], c3),
        part('shoulderR', 'sphere', [0.58, 0.56, 0.58], [0.72, 1.55, 0.55], c3),
        part('mane1', 'cone', [0.32, 0.55, 0.32], [-0.45, 2.02, 0.68], c3, rot=[-20, 0, 18]),
        part('mane2', 'cone', [0.32, 0.55, 0.32], [0.45, 2.02, 0.68], c3, rot=[-20, 0, -18]),
        part('mane3', 'cone', [0.28, 0.48, 0.28], [0, 2.02, 0.1], c2, glow=True, rot=[-25, 0, 0]),
        part('mane4', 'cone', [0.24, 0.42, 0.24], [0, 1.92, -0.38], c2, glow=True, rot=[-30, 0, 0]),
        part('crestBase', 'box', [0.48, 0.28, 0.48], [0, 2.1, 0.45], c3, brk='crest'),
        part('crest', 'cone', [0.34, 0.72, 0.34], [0, 2.48, 0.45], c2, glow=True, rot=[-15, 0, 0], brk='crest'),
        # 頭部（14 部位）
        part('neck', 'cylinder', [0.68, 0.55, 0.68], [0, 1.62, 1.05], c3, rot=[52, 0, 0]),
        part('head', 'box', [0.92, 0.78, 0.9], [0, 1.82, 1.48], c1, anim='headLook'),
        part('snout', 'box', [0.54, 0.36, 0.48], [0, -0.06, 0.56], c3, parent='head'),
        part('nose', 'sphere', [0.22, 0.16, 0.18], [0, 0.08, 0.78], '#222222', parent='head'),
        part('jaw', 'box', [0.48, 0.2, 0.48], [0, -0.28, 0.46], c1, parent='head'),
        part('fangL', 'cone', [0.09, 0.22, 0.09], [-0.16, -0.2, 0.68], '#f5f5f5', rot=[180, 0, 0], parent='head'),
        part('fangR', 'cone', [0.09, 0.22, 0.09], [0.16, -0.2, 0.68], '#f5f5f5', rot=[180, 0, 0], parent='head'),
        part('browL', 'box', [0.26, 0.12, 0.28], [-0.26, 0.24, 0.3], c3, rot=[0, 0, 14], parent='head'),
        part('browR', 'box', [0.26, 0.12, 0.28], [0.26, 0.24, 0.3], c3, rot=[0, 0, -14], parent='head'),
        part('eyeL', 'sphere', [0.14, 0.13, 0.08], [-0.28, 0.1, 0.45], eye, glow=True, parent='head'),
        part('eyeR', 'sphere', [0.14, 0.13, 0.08], [0.28, 0.1, 0.45], eye, glow=True, parent='head'),
        part('earL', 'cone', [0.2, 0.42, 0.2], [-0.34, 0.46, -0.1], c3, rot=[0, 0, 22], parent='head'),
        part('earR', 'cone', [0.2, 0.42, 0.2], [0.34, 0.46, -0.1], c3, rot=[0, 0, -22], parent='head'),
        part('foreheadGem', 'cone', [0.16, 0.36, 0.16], [0, 0.42, 0.22], c2, glow=True, parent='head'),
        # 尾巴（4 部位）
        part('tail1', 'cylinder', [0.32, 0.42, 0.32], [0, 1.38, -1.25], c1, top=0.8, rot=[-75, 0, 0], anim='tailWag'),
        part('tail2', 'cylinder', [0.24, 0.38, 0.24], [0, -0.02, -0.35], c3, top=0.75, rot=[-70, 0, 0], parent='tail1'),
        part('tail3', 'cylinder', [0.18, 0.32, 0.18], [0, -0.04, -0.65], c1, top=0.7, rot=[-65, 0, 0], parent='tail1'),
        part('tailTuft', 'sphere', [0.34, 0.34, 0.34], [0, -0.05, -0.88], c2, glow=True, parent='tail1'),
    ]
    _quad_legs(parts, c1, c3, c2, x=0.62, zf=0.7, zb=-0.7, y_hip=0.98)
    return {'radius': 1.2, 'height': 2.6, 'parts': parts}


def base_boss_model(bid):
    """為原本的 3 隻頭目（霜牙雪狼、熔核方龍、雷角岩獸）產生 46~56 部位精細模型。"""
    if bid == 'moltendragon':
        return boss_model('wyvern', '#3b2024', '#ff5a1f', '#5c3438', '#ffe600')

    if bid == 'frostfang':
        # 霜牙雪狼（48 部位，breakable: fangs, tail）
        c1, c2, c3, eye = '#dcecf7', '#7de3ff', '#93b8d9', '#ffee44'
        parts = [
            part('chest', 'box', [1.22, 0.96, 1.25], [0, 1.38, 0.38], c1),
            part('back', 'box', [1.05, 0.85, 1.05], [0, 1.28, -0.58], c1),
            part('belly', 'sphere', [0.95, 0.72, 1.48], [0, 1.1, -0.05], c3),
            part('hip', 'sphere', [0.92, 0.8, 0.88], [0, 1.25, -0.82], c1),
            part('shoulderL', 'sphere', [0.48, 0.48, 0.48], [-0.58, 1.45, 0.48], c3),
            part('shoulderR', 'sphere', [0.48, 0.48, 0.48], [0.58, 1.45, 0.48], c3),
            part('mane1', 'cone', [0.28, 0.56, 0.28], [-0.42, 1.88, 0.62], c2, glow=True, rot=[-25, 0, 20]),
            part('mane2', 'cone', [0.28, 0.56, 0.28], [0.42, 1.88, 0.62], c2, glow=True, rot=[-25, 0, -20]),
            part('mane3', 'cone', [0.26, 0.58, 0.26], [0, 1.92, 0.15], c2, glow=True, rot=[-28, 0, 0]),
            part('mane4', 'cone', [0.22, 0.48, 0.22], [0, 1.82, -0.35], c2, glow=True, rot=[-32, 0, 0]),
            # 頸部與狼頭（14 部位，長冰牙標記 brk='fangs'）
            part('neck', 'cylinder', [0.56, 0.62, 0.56], [0, 1.58, 0.98], c3, top=0.84, rot=[45, 0, 0]),
            part('head', 'box', [0.82, 0.68, 0.92], [0, 1.84, 1.48], c1, anim='headLook'),
            part('snout', 'box', [0.48, 0.32, 0.58], [0, -0.04, 0.62], c3, parent='head'),
            part('nose', 'sphere', [0.18, 0.14, 0.16], [0, 0.08, 0.9], '#1b2838', parent='head'),
            part('jaw', 'box', [0.44, 0.18, 0.55], [0, -0.26, 0.52], c1, parent='head'),
            part('fangL', 'cone', [0.11, 0.36, 0.11], [-0.16, -0.2, 0.78], c2, glow=True, rot=[175, 0, 0], parent='head', brk='fangs'),
            part('fangR', 'cone', [0.11, 0.36, 0.11], [0.16, -0.2, 0.78], c2, glow=True, rot=[175, 0, 0], parent='head', brk='fangs'),
            part('fangSmallL', 'cone', [0.07, 0.22, 0.07], [-0.16, -0.16, 0.62], '#f5f5f5', rot=[180, 0, 0], parent='head', brk='fangs'),
            part('fangSmallR', 'cone', [0.07, 0.22, 0.07], [0.16, -0.16, 0.62], '#f5f5f5', rot=[180, 0, 0], parent='head', brk='fangs'),
            part('browL', 'box', [0.24, 0.11, 0.28], [-0.24, 0.22, 0.3], c3, rot=[0, 0, 15], parent='head'),
            part('browR', 'box', [0.24, 0.11, 0.28], [0.24, 0.22, 0.3], c3, rot=[0, 0, -15], parent='head'),
            part('eyeL', 'sphere', [0.13, 0.12, 0.08], [-0.25, 0.08, 0.44], eye, glow=True, parent='head'),
            part('eyeR', 'sphere', [0.13, 0.12, 0.08], [0.25, 0.08, 0.44], eye, glow=True, parent='head'),
            part('earL', 'cone', [0.18, 0.48, 0.18], [-0.28, 0.48, -0.12], c3, rot=[-12, 0, 18], parent='head'),
            part('earR', 'cone', [0.18, 0.48, 0.18], [0.28, 0.48, -0.12], c3, rot=[-12, 0, -18], parent='head'),
            # 多段狼尾（4 部位，brk='tail'）
            part('tail1', 'cylinder', [0.34, 0.56, 0.34], [0, 1.32, -1.25], c1, top=0.82, rot=[-78, 0, 0], anim='tailWag', brk='tail'),
            part('tail2', 'cylinder', [0.28, 0.54, 0.28], [0, -0.04, -0.5], c3, top=0.78, rot=[-74, 0, 0], parent='tail1', brk='tail'),
            part('tail3', 'cylinder', [0.22, 0.48, 0.22], [0, -0.08, -0.95], c1, top=0.65, rot=[-70, 0, 0], parent='tail1', brk='tail'),
            part('tailTip', 'cone', [0.26, 0.45, 0.26], [0, -0.12, -1.35], c2, glow=True, rot=[-82, 0, 0], parent='tail1', brk='tail'),
        ]
        _quad_legs(parts, c1, c3, c2, x=0.52, zf=0.68, zb=-0.7, y_hip=0.92)
        return {'radius': 1.15, 'height': 2.5, 'parts': parts}

    # thunderbeast：雷角岩獸（48 部位，breakable: horns, shell）
    c1, c2, c3, eye = '#4a4358', '#ffd84d', '#2f293b', '#7ef9ff'
    parts = [
        # 軀幹＋岩甲背殼（12 部位，brk='shell'）
        part('chest', 'box', [1.48, 1.12, 1.32], [0, 1.42, 0.38], c1),
        part('belly', 'sphere', [1.18, 0.85, 1.55], [0, 1.12, -0.05], c3),
        part('shellMain', 'box', [1.62, 0.62, 1.85], [0, 2.02, -0.15], c3, brk='shell'),
        part('shellDome', 'sphere', [1.22, 0.52, 1.35], [0, 2.25, -0.18], c1, brk='shell'),
        part('shellSpike1', 'cone', [0.22, 0.58, 0.22], [0, 2.65, 0.22], c2, glow=True, brk='shell'),
        part('shellSpike2', 'cone', [0.24, 0.65, 0.24], [0, 2.68, -0.25], c2, glow=True, brk='shell'),
        part('shellSpike3', 'cone', [0.2, 0.5, 0.2], [-0.52, 2.45, -0.05], c2, glow=True, rot=[0, 0, 22], brk='shell'),
        part('shellSpike4', 'cone', [0.2, 0.5, 0.2], [0.52, 2.45, -0.05], c2, glow=True, rot=[0, 0, -22], brk='shell'),
        part('thunderOrbL', 'sphere', [0.32, 0.32, 0.32], [-0.72, 2.1, 0.35], c2, glow=True, brk='shell'),
        part('thunderOrbR', 'sphere', [0.32, 0.32, 0.32], [0.72, 2.1, 0.35], c2, glow=True, brk='shell'),
        part('shoulderL', 'sphere', [0.54, 0.52, 0.54], [-0.72, 1.48, 0.48], c3),
        part('shoulderR', 'sphere', [0.54, 0.52, 0.54], [0.72, 1.48, 0.48], c3),
        # 頭部與雙節雷角（12 部位，brk='horns'）
        part('neck', 'cylinder', [0.64, 0.52, 0.64], [0, 1.56, 1.04], c3, rot=[55, 0, 0]),
        part('head', 'box', [0.94, 0.76, 0.92], [0, 1.78, 1.52], c1, anim='headLook'),
        part('snout', 'box', [0.62, 0.38, 0.48], [0, -0.06, 0.54], c3, parent='head'),
        part('jaw', 'box', [0.56, 0.22, 0.48], [0, -0.28, 0.45], c1, parent='head'),
        part('browL', 'box', [0.28, 0.12, 0.3], [-0.28, 0.24, 0.3], c3, rot=[0, 0, 14], parent='head'),
        part('browR', 'box', [0.28, 0.12, 0.3], [0.28, 0.24, 0.3], c3, rot=[0, 0, -14], parent='head'),
        part('eyeL', 'sphere', [0.14, 0.13, 0.08], [-0.3, 0.08, 0.45], eye, glow=True, parent='head'),
        part('eyeR', 'sphere', [0.14, 0.13, 0.08], [0.3, 0.08, 0.45], eye, glow=True, parent='head'),
        part('hornL1', 'cone', [0.22, 0.68, 0.22], [-0.3, 0.52, 0.05], c2, glow=True, rot=[25, 0, 20], parent='head', brk='horns'),
        part('hornR1', 'cone', [0.22, 0.68, 0.22], [0.3, 0.52, 0.05], c2, glow=True, rot=[25, 0, -20], parent='head', brk='horns'),
        part('hornL2', 'cone', [0.14, 0.48, 0.14], [-0.46, 0.78, 0.22], c2, glow=True, rot=[40, 0, 28], parent='head', brk='horns'),
        part('hornR2', 'cone', [0.14, 0.48, 0.14], [0.46, 0.78, 0.22], c2, glow=True, rot=[40, 0, -28], parent='head', brk='horns'),
        # 多段尾巴（4 部位）
        part('tail1', 'cylinder', [0.38, 0.56, 0.38], [0, 1.32, -1.22], c1, top=0.8, rot=[-80, 0, 0], anim='tailWag'),
        part('tail2', 'cylinder', [0.28, 0.52, 0.28], [0, -0.04, -0.5], c3, top=0.75, rot=[-76, 0, 0], parent='tail1'),
        part('tail3', 'cylinder', [0.2, 0.45, 0.2], [0, -0.08, -0.92], c1, top=0.65, rot=[-72, 0, 0], parent='tail1'),
        part('tailClub', 'sphere', [0.36, 0.36, 0.36], [0, -0.12, -1.26], c2, glow=True, parent='tail1'),
    ]
    _quad_legs(parts, c1, c3, c2, x=0.64, zf=0.72, zb=-0.72, y_hip=0.96)
    return {'radius': 1.25, 'height': 2.6, 'parts': parts}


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
    for b in base:
        b['model'] = base_boss_model(b['id'])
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
