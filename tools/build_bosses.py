# 11 隻大型／超大型頭目各自獨立骨架設計（每隻體型比例、頭冠、翅膀、尾巴、足部皆不同）
# 部位數皆為 46~60，採用「方配圓」造型與寬大展開翼膜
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


def _quad_legs(parts, c_limb, c_joint, c_claw, x=0.58, zf=0.72, zb=-0.72, y_hip=0.95, glow_claw=False):
    """四足分段腿部（大腿＋膝關節＋小腿＋腳掌＋爪，共 20 部位）。"""
    for tag, lx, lz, ph in (('FL', -x, zf, 0), ('FR', x, zf, 0.5), ('BL', -x, zb, 0.5), ('BR', x, zb, 0)):
        thigh = f'thigh{tag}'
        parts.append(part(thigh, 'box', [0.38, 0.52, 0.42], [lx, y_hip, lz], c_limb, anim='legSwing', phase=ph))
        parts.append(part(f'knee{tag}', 'sphere', [0.32, 0.28, 0.32], [0, -0.28, 0.04], c_joint, parent=thigh))
        parts.append(part(f'shin{tag}', 'cylinder', [0.28, 0.46, 0.28], [0, -0.54, 0], c_limb, top=0.82, parent=thigh))
        parts.append(part(f'foot{tag}', 'box', [0.36, 0.18, 0.46], [0, -0.82, 0.08], c_joint, parent=thigh))
        parts.append(part(f'claw{tag}', 'cone', [0.14, 0.24, 0.14], [0, -0.84, 0.36], c_claw, glow=glow_claw, rot=[75, 0, 0], parent=thigh))


def _biped_legs(parts, c_limb, c_joint, c_claw, x=0.56, z=0.0, y_hip=1.02, w=0.46, glow_claw=False):
    """雙足強壯腿部（大腿＋膝＋小腿＋腳掌＋爪，共 10 部位）。"""
    for side, sx, ph in (('L', -1, 0), ('R', 1, 0.5)):
        leg = f'thigh{side}'
        parts.append(part(leg, 'box', [w, 0.62, w * 1.15], [sx * x, y_hip, z], c_limb, anim='legSwing', phase=ph))
        parts.append(part(f'knee{side}', 'sphere', [w * 0.85, 0.34, w * 0.85], [0, -0.32, 0.08], c_joint, parent=leg))
        parts.append(part(f'shin{side}', 'cylinder', [w * 0.72, 0.54, w * 0.72], [0, -0.58, -0.04], c_limb, top=0.76, parent=leg))
        parts.append(part(f'foot{side}', 'box', [w * 0.96, 0.2, 0.62], [0, -0.88, 0.14], c_joint, parent=leg))
        parts.append(part(f'claw{side}', 'cone', [0.16, 0.28, 0.16], [0, -0.88, 0.48], c_claw, glow=glow_claw, rot=[75, 0, 0], parent=leg))


def build_moltendragon():
    """熔核方龍：厚重四足重裝龍＋火焰鋸齒寬翼＋球形熔岩錘尾（58 部位）。"""
    c1, c2, c3, eye = '#4a262b', '#ff6a22', '#7a3f44', '#ffee44'
    parts = [
        # 重裝寬闊軀幹與熔岩裂紋（10 部位）
        part('chest', 'box', [1.45, 1.05, 1.35], [0, 1.48, 0.35], c1),
        part('pelvis', 'box', [1.22, 0.88, 0.95], [0, 1.36, -0.68], c1),
        part('belly', 'sphere', [1.08, 0.78, 1.45], [0, 1.18, 0.02], c3),
        part('lavaCore', 'sphere', [0.56, 0.48, 0.34], [0, 1.46, 0.96], c2, glow=True),
        part('lavaStripeL', 'box', [0.14, 0.48, 1.12], [-0.72, 1.52, 0.15], c2, glow=True),
        part('lavaStripeR', 'box', [0.14, 0.48, 1.12], [0.72, 1.52, 0.15], c2, glow=True),
        part('backPlate1', 'box', [0.68, 0.32, 0.62], [0, 2.06, 0.42], c3),
        part('backPlate2', 'box', [0.58, 0.3, 0.56], [0, 1.98, -0.25], c3),
        part('backSpike1', 'cone', [0.22, 0.52, 0.22], [0, 2.38, 0.42], c2, glow=True),
        part('backSpike2', 'cone', [0.2, 0.46, 0.2], [0, 2.28, -0.25], c2, glow=True),
        # 粗短頸與方頭巨角（14 部位）
        part('neck', 'cylinder', [0.64, 0.65, 0.64], [0, 1.82, 1.04], c3, top=0.88, rot=[38, 0, 0]),
        part('head', 'box', [0.92, 0.72, 0.96], [0, 2.15, 1.58], c1, anim='headLook'),
        part('snout', 'box', [0.64, 0.38, 0.52], [0, -0.06, 0.58], c3, parent='head'),
        part('jaw', 'box', [0.58, 0.22, 0.54], [0, -0.3, 0.48], c1, parent='head'),
        part('chinSpike', 'cone', [0.16, 0.34, 0.16], [0, -0.44, 0.62], c2, glow=True, rot=[160, 0, 0], parent='head'),
        part('browL', 'box', [0.28, 0.14, 0.34], [-0.3, 0.24, 0.3], c3, rot=[0, 0, 16], parent='head'),
        part('browR', 'box', [0.28, 0.14, 0.34], [0.3, 0.24, 0.3], c3, rot=[0, 0, -16], parent='head'),
        part('eyeL', 'sphere', [0.15, 0.13, 0.08], [-0.32, 0.08, 0.46], eye, glow=True, parent='head'),
        part('eyeR', 'sphere', [0.15, 0.13, 0.08], [0.32, 0.08, 0.46], eye, glow=True, parent='head'),
        part('hornL1', 'cone', [0.22, 0.72, 0.22], [-0.34, 0.52, -0.05], c2, glow=True, rot=[25, 0, 22], parent='head', brk='horns'),
        part('hornR1', 'cone', [0.22, 0.72, 0.22], [0.34, 0.52, -0.05], c2, glow=True, rot=[25, 0, -22], parent='head', brk='horns'),
        part('hornL2', 'cone', [0.14, 0.45, 0.14], [-0.46, 0.38, -0.25], c3, rot=[-30, 0, 32], parent='head', brk='horns'),
        part('hornR2', 'cone', [0.14, 0.45, 0.14], [0.46, 0.38, -0.25], c3, rot=[-30, 0, -32], parent='head', brk='horns'),
        part('fangL', 'cone', [0.09, 0.24, 0.09], [-0.18, -0.2, 0.74], '#f5f5f5', rot=[180, 0, 0], parent='head'),
        # 火焰寬翼：水平展開（左 6 + 右 6 = 12 部位）
        *sum(([
            part(f'wingRoot{s}', 'box', [0.45, 0.24, 0.28], [sx * 0.85, 1.88, 0.22], c3, anim='wingFlap', brk='wings'),
            part(f'wingBone1{s}', 'box', [1.35, 0.18, 0.22], [sx * 0.75, 0.06, 0.08], c1, rot=[0, 0, -sx * 8], parent=f'wingRoot{s}', brk='wings'),
            part(f'wingBone2{s}', 'box', [1.25, 0.14, 0.18], [sx * 1.95, 0.18, -0.04], c3, rot=[0, sx * 12, -sx * 14], parent=f'wingRoot{s}', brk='wings'),
            part(f'wingMem{s}1', 'box', [1.35, 0.07, 1.35], [sx * 0.75, -0.02, -0.58], c2, glow=True, parent=f'wingRoot{s}', brk='wings'),
            part(f'wingMem{s}2', 'box', [1.3, 0.07, 1.18], [sx * 1.85, 0.08, -0.62], '#ff9b3d', glow=True, rot=[0, sx * 12, -sx * 10], parent=f'wingRoot{s}', brk='wings'),
            part(f'wingMem{s}3', 'box', [0.95, 0.06, 0.92], [sx * 2.68, 0.18, -0.62], c2, glow=True, rot=[0, sx * 22, -sx * 16], parent=f'wingRoot{s}', brk='wings'),
        ] for s, sx in (('L', -1), ('R', 1))), []),
        # 熔岩巨錘尾（6 部位，尾根不旋轉 X 以免子件垂直）
        part('tail1', 'box', [0.52, 0.44, 0.72], [0, 1.28, -1.32], c1, anim='tailWag', brk='tail'),
        part('tail2', 'box', [0.4, 0.36, 0.68], [0, 0.02, -0.62], c3, parent='tail1', brk='tail'),
        part('tail3', 'box', [0.3, 0.28, 0.62], [0, 0.06, -1.18], c1, parent='tail1', brk='tail'),
        part('tailHammer', 'sphere', [0.72, 0.62, 0.72], [0, 0.1, -1.72], c2, glow=True, parent='tail1', brk='tail'),
        part('tailSpL', 'cone', [0.18, 0.42, 0.18], [-0.42, 0.1, -1.72], c3, rot=[0, 0, 90], parent='tail1', brk='tail'),
        part('tailSpR', 'cone', [0.18, 0.42, 0.18], [0.42, 0.1, -1.72], c3, rot=[0, 0, -90], parent='tail1', brk='tail'),
    ]
    _quad_legs(parts, c1, c3, c2, x=0.66, zf=0.68, zb=-0.72, y_hip=0.92, glow_claw=True)
    return {'radius': 1.35, 'height': 2.8, 'parts': parts}


def build_glacierdragon():
    """霜翼冰龍：修長流線型冰龍＋長頸三叉皇冠＋晶片羽翼＋雙刃冰斧尾＋雙足（54 部位）。"""
    c1, c2, c3, eye = '#5c8cb8', '#9be2ff', '#d6ecff', '#ffffff'
    parts = [
        # 修長流線軀幹（8 部位）
        part('chest', 'box', [1.05, 0.92, 1.38], [0, 1.62, 0.28], c1),
        part('pelvis', 'box', [0.92, 0.78, 0.98], [0, 1.46, -0.72], c1),
        part('belly', 'sphere', [0.85, 0.68, 1.48], [0, 1.32, -0.05], c3),
        part('frostCore', 'sphere', [0.44, 0.44, 0.28], [0, 1.62, 0.94], c2, glow=True),
        part('backCrystal1', 'cone', [0.18, 0.62, 0.18], [0, 2.28, 0.45], c2, glow=True, rot=[-25, 0, 0]),
        part('backCrystal2', 'cone', [0.18, 0.68, 0.18], [0, 2.22, -0.05], c2, glow=True, rot=[-28, 0, 0]),
        part('backCrystal3', 'cone', [0.16, 0.54, 0.16], [0, 2.08, -0.55], c2, glow=True, rot=[-32, 0, 0]),
        part('shoulderGemL', 'sphere', [0.38, 0.38, 0.38], [-0.58, 1.82, 0.42], c2, glow=True),
        # 長頸與三叉皇冠頭（15 部位）
        part('neck1', 'cylinder', [0.44, 0.72, 0.44], [0, 2.05, 0.98], c1, top=0.82, rot=[28, 0, 0]),
        part('neck2', 'cylinder', [0.36, 0.68, 0.36], [0, 2.52, 1.32], c3, top=0.78, rot=[18, 0, 0]),
        part('head', 'box', [0.68, 0.54, 0.94], [0, 2.86, 1.72], c1, anim='headLook'),
        part('snout', 'box', [0.44, 0.3, 0.56], [0, -0.04, 0.62], c3, parent='head'),
        part('jaw', 'box', [0.4, 0.18, 0.54], [0, -0.26, 0.5], c1, parent='head'),
        part('browL', 'box', [0.22, 0.1, 0.3], [-0.22, 0.2, 0.28], c3, rot=[0, 0, 14], parent='head'),
        part('browR', 'box', [0.22, 0.1, 0.3], [0.22, 0.2, 0.28], c3, rot=[0, 0, -14], parent='head'),
        part('eyeL', 'sphere', [0.13, 0.12, 0.08], [-0.24, 0.08, 0.44], eye, glow=True, parent='head'),
        part('eyeR', 'sphere', [0.13, 0.12, 0.08], [0.24, 0.08, 0.44], eye, glow=True, parent='head'),
        part('crownMid', 'cone', [0.18, 0.78, 0.18], [0, 0.56, -0.05], c2, glow=True, rot=[-22, 0, 0], parent='head', brk='horns'),
        part('hornL1', 'cone', [0.15, 0.68, 0.15], [-0.26, 0.46, -0.18], c2, glow=True, rot=[-42, 0, 24], parent='head', brk='horns'),
        part('hornR1', 'cone', [0.15, 0.68, 0.15], [0.26, 0.46, -0.18], c2, glow=True, rot=[-42, 0, -24], parent='head', brk='horns'),
        part('whiskerL', 'cone', [0.08, 0.38, 0.08], [-0.24, -0.14, 0.72], c2, rot=[110, 0, 20], parent='head'),
        part('whiskerR', 'cone', [0.08, 0.38, 0.08], [0.24, -0.14, 0.72], c2, rot=[110, 0, -20], parent='head'),
        part('shoulderGemR', 'sphere', [0.38, 0.38, 0.38], [0.58, 1.82, 0.42], c2, glow=True),
        # 冰晶晶片翼：階梯狀半透明感冰晶羽片往兩側展開（左 7 + 右 7 = 14 部位）
        *sum(([
            part(f'wingRoot{s}', 'box', [0.38, 0.2, 0.24], [sx * 0.62, 1.92, 0.22], c3, anim='wingFlap', brk='wings'),
            part(f'wingBone{s}', 'box', [2.25, 0.14, 0.18], [sx * 1.18, 0.06, 0.04], c1, rot=[0, 0, -sx * 6], parent=f'wingRoot{s}', brk='wings'),
            part(f'wingShard{s}1', 'box', [0.58, 0.06, 1.38], [sx * 0.52, -0.02, -0.62], c2, glow=True, parent=f'wingRoot{s}', brk='wings'),
            part(f'wingShard{s}2', 'box', [0.56, 0.06, 1.48], [sx * 1.12, 0.02, -0.68], c3, parent=f'wingRoot{s}', brk='wings'),
            part(f'wingShard{s}3', 'box', [0.54, 0.06, 1.35], [sx * 1.72, 0.06, -0.64], c2, glow=True, rot=[0, sx * 8, 0], parent=f'wingRoot{s}', brk='wings'),
            part(f'wingShard{s}4', 'box', [0.5, 0.05, 1.12], [sx * 2.28, 0.1, -0.58], c3, rot=[0, sx * 15, 0], parent=f'wingRoot{s}', brk='wings'),
            part(f'wingShard{s}5', 'cone', [0.18, 0.85, 0.18], [sx * 2.68, 0.14, -0.22], c2, glow=True, rot=[0, 0, sx * 85], parent=f'wingRoot{s}', brk='wings'),
        ] for s, sx in (('L', -1), ('R', 1))), []),
        # 雙刃冰斧尾（7 部位）
        part('tail1', 'box', [0.42, 0.36, 0.72], [0, 1.4, -1.35], c1, anim='tailWag', brk='tail'),
        part('tail2', 'box', [0.32, 0.28, 0.68], [0, 0.02, -0.62], c3, parent='tail1', brk='tail'),
        part('tail3', 'box', [0.24, 0.22, 0.65], [0, 0.04, -1.2], c1, parent='tail1', brk='tail'),
        part('tail4', 'box', [0.18, 0.16, 0.58], [0, 0.06, -1.72], c3, parent='tail1', brk='tail'),
        part('tailAxeL', 'box', [0.62, 0.06, 0.55], [-0.34, 0.08, -2.05], c2, glow=True, rot=[0, 22, 0], parent='tail1', brk='tail'),
        part('tailAxeR', 'box', [0.62, 0.06, 0.55], [0.34, 0.08, -2.05], c2, glow=True, rot=[0, -22, 0], parent='tail1', brk='tail'),
        part('tailTip', 'cone', [0.2, 0.55, 0.2], [0, 0.08, -2.35], c2, glow=True, rot=[-90, 0, 0], parent='tail1', brk='tail'),
    ]
    _biped_legs(parts, c1, c3, c2, x=0.52, z=-0.18, y_hip=1.02, w=0.44, glow_claw=True)
    return {'radius': 1.25, 'height': 3.2, 'parts': parts}


def build_jadewyvern():
    """翠羽飛龍：優雅鳥龍體型＋後掠羽冠＋五層翠黃羽翼＋孔雀扇尾＋雙足鳥爪（55 部位）。"""
    c1, c2, c3, eye = '#3b8a52', '#a8ff66', '#265934', '#ffe047'
    parts = [
        # 挺拔鳥龍軀幹（8 部位）
        part('chest', 'box', [1.12, 0.96, 1.22], [0, 1.56, 0.3], c1),
        part('pelvis', 'box', [0.95, 0.78, 0.92], [0, 1.4, -0.65], c1),
        part('belly', 'sphere', [0.88, 0.72, 1.32], [0, 1.32, 0.02], c2),
        part('chestPlume1', 'cone', [0.28, 0.52, 0.24], [0, 1.48, 0.92], c2, glow=True, rot=[65, 0, 0]),
        part('shoulderL', 'sphere', [0.46, 0.44, 0.46], [-0.62, 1.76, 0.38], c3),
        part('shoulderR', 'sphere', [0.46, 0.44, 0.46], [0.62, 1.76, 0.38], c3),
        part('backPlume1', 'box', [0.26, 0.14, 0.65], [0, 2.08, 0.15], c2, glow=True, rot=[18, 0, 0]),
        part('backPlume2', 'box', [0.22, 0.12, 0.62], [0, 1.98, -0.38], c2, glow=True, rot=[22, 0, 0]),
        # S型優雅鳥頸與雙羽冠（13 部位）
        part('neck1', 'cylinder', [0.44, 0.68, 0.44], [0, 1.98, 0.92], c1, top=0.82, rot=[32, 0, 0]),
        part('neck2', 'cylinder', [0.36, 0.64, 0.36], [0, 2.42, 1.24], c3, top=0.8, rot=[18, 0, 0]),
        part('head', 'box', [0.66, 0.52, 0.84], [0, 2.74, 1.62], c1, anim='headLook'),
        part('beak', 'cone', [0.32, 0.58, 0.32], [0, -0.04, 0.62], '#e6d855', rot=[95, 0, 0], parent='head'),
        part('jaw', 'box', [0.36, 0.16, 0.48], [0, -0.22, 0.42], c3, parent='head'),
        part('browL', 'box', [0.22, 0.1, 0.28], [-0.22, 0.2, 0.24], c2, rot=[0, 0, 14], parent='head'),
        part('browR', 'box', [0.22, 0.1, 0.28], [0.22, 0.2, 0.24], c2, rot=[0, 0, -14], parent='head'),
        part('eyeL', 'sphere', [0.13, 0.12, 0.08], [-0.24, 0.08, 0.38], eye, glow=True, parent='head'),
        part('eyeR', 'sphere', [0.13, 0.12, 0.08], [0.24, 0.08, 0.38], eye, glow=True, parent='head'),
        part('plumeL1', 'box', [0.14, 0.12, 0.88], [-0.24, 0.36, -0.28], c2, glow=True, rot=[26, -15, 0], parent='head', brk='horns'),
        part('plumeR1', 'box', [0.14, 0.12, 0.88], [0.24, 0.36, -0.28], c2, glow=True, rot=[26, 15, 0], parent='head', brk='horns'),
        part('plumeL2', 'box', [0.12, 0.1, 0.72], [-0.34, 0.24, -0.32], c3, rot=[18, -24, 0], parent='head', brk='horns'),
        part('plumeR2', 'box', [0.12, 0.1, 0.72], [0.34, 0.24, -0.32], c3, rot=[18, 24, 0], parent='head', brk='horns'),
        # 羽翼：多片展開長羽翼（左 7 + 右 7 = 14 部位）
        *sum(([
            part(f'wingRoot{s}', 'box', [0.38, 0.2, 0.24], [sx * 0.66, 1.85, 0.2], c3, anim='wingFlap', brk='wings'),
            part(f'wingArm{s}', 'box', [2.15, 0.16, 0.2], [sx * 1.12, 0.06, 0.08], c1, rot=[0, 0, -sx * 6], parent=f'wingRoot{s}', brk='wings'),
            part(f'feather{s}1', 'box', [0.55, 0.06, 1.32], [sx * 0.48, -0.02, -0.58], c1, parent=f'wingRoot{s}', brk='wings'),
            part(f'feather{s}2', 'box', [0.55, 0.06, 1.44], [sx * 1.02, 0.02, -0.66], c2, glow=True, parent=f'wingRoot{s}', brk='wings'),
            part(f'feather{s}3', 'box', [0.55, 0.06, 1.36], [sx * 1.56, 0.06, -0.62], c1, rot=[0, sx * 8, 0], parent=f'wingRoot{s}', brk='wings'),
            part(f'feather{s}4', 'box', [0.52, 0.06, 1.18], [sx * 2.08, 0.1, -0.52], c2, glow=True, rot=[0, sx * 16, 0], parent=f'wingRoot{s}', brk='wings'),
            part(f'feather{s}5', 'box', [0.46, 0.05, 0.96], [sx * 2.52, 0.14, -0.38], c1, rot=[0, sx * 24, 0], parent=f'wingRoot{s}', brk='wings'),
        ] for s, sx in (('L', -1), ('R', 1))), []),
        # 孔雀展開扇尾（10 部位）
        part('tail1', 'box', [0.4, 0.34, 0.65], [0, 1.34, -1.25], c1, anim='tailWag', brk='tail'),
        part('tail2', 'box', [0.32, 0.26, 0.62], [0, 0.02, -0.58], c3, parent='tail1', brk='tail'),
        part('tail3', 'box', [0.26, 0.2, 0.56], [0, 0.04, -1.08], c1, parent='tail1', brk='tail'),
        part('tailFanM', 'box', [0.36, 0.06, 0.98], [0, 0.08, -1.72], c2, glow=True, parent='tail1', brk='tail'),
        part('tailFanL1', 'box', [0.32, 0.06, 0.92], [-0.36, 0.08, -1.65], c1, rot=[0, -18, 0], parent='tail1', brk='tail'),
        part('tailFanR1', 'box', [0.32, 0.06, 0.92], [0.36, 0.08, -1.65], c1, rot=[0, 18, 0], parent='tail1', brk='tail'),
        part('tailFanL2', 'box', [0.28, 0.06, 0.82], [-0.68, 0.08, -1.52], c2, glow=True, rot=[0, -34, 0], parent='tail1', brk='tail'),
        part('tailFanR2', 'box', [0.28, 0.06, 0.82], [0.68, 0.08, -1.52], c2, glow=True, rot=[0, 34, 0], parent='tail1', brk='tail'),
        part('tailEyeL', 'sphere', [0.18, 0.08, 0.18], [-0.74, 0.1, -1.85], eye, glow=True, parent='tail1', brk='tail'),
        part('tailEyeR', 'sphere', [0.18, 0.08, 0.18], [0.74, 0.1, -1.85], eye, glow=True, parent='tail1', brk='tail'),
    ]
    _biped_legs(parts, c1, c3, '#e6d855', x=0.52, z=-0.16, y_hip=1.0, w=0.42, glow_claw=False)
    return {'radius': 1.25, 'height': 3.1, 'parts': parts}


def build_galerex():
    """風冠龍王：前傾陸地暴龍猛禽體型＋巨大鮮紅扇形頭冠＋展開疾風翼刃＋雙叉尾＋小前爪（50 部位）。"""
    c1, c2, c3, eye = '#3e855c', '#ff594f', '#b8e0a4', '#ffe047'
    parts = [
        # 前傾敏捷猛禽軀幹＋小前爪（10 部位）
        part('chest', 'box', [1.14, 0.96, 1.28], [0, 1.48, 0.32], c1, rot=[12, 0, 0]),
        part('pelvis', 'box', [0.98, 0.84, 0.94], [0, 1.38, -0.58], c1),
        part('belly', 'sphere', [0.9, 0.72, 1.32], [0, 1.22, -0.02], c3),
        part('armL', 'box', [0.22, 0.45, 0.24], [-0.58, 1.22, 0.76], c3, rot=[35, 0, 15]),
        part('armR', 'box', [0.22, 0.45, 0.24], [0.58, 1.22, 0.76], c3, rot=[35, 0, -15]),
        part('handClawL', 'cone', [0.1, 0.24, 0.1], [-0.62, 1.02, 0.95], '#f5f5f5', rot=[85, 0, 0]),
        part('handClawR', 'cone', [0.1, 0.24, 0.1], [0.62, 1.02, 0.95], '#f5f5f5', rot=[85, 0, 0]),
        part('backStripe1', 'box', [0.24, 0.18, 0.58], [0, 2.02, 0.1], c2, glow=True),
        part('backStripe2', 'box', [0.2, 0.16, 0.52], [0, 1.88, -0.52], c2, glow=True),
        part('hipL', 'sphere', [0.46, 0.46, 0.46], [-0.55, 1.42, -0.22], c3),
        # 粗頸大頭與鮮紅高聳單扇大頭冠（14 部位）
        part('neck', 'cylinder', [0.52, 0.68, 0.52], [0, 1.82, 0.96], c1, top=0.84, rot=[42, 0, 0]),
        part('head', 'box', [0.78, 0.64, 0.98], [0, 2.15, 1.52], c1, anim='headLook'),
        part('snout', 'box', [0.54, 0.36, 0.58], [0, -0.04, 0.62], c3, parent='head'),
        part('jaw', 'box', [0.48, 0.2, 0.56], [0, -0.28, 0.52], c1, parent='head'),
        part('fangL', 'cone', [0.09, 0.24, 0.09], [-0.18, -0.18, 0.78], '#f5f5f5', rot=[180, 0, 0], parent='head'),
        part('fangR', 'cone', [0.09, 0.24, 0.09], [0.18, -0.18, 0.78], '#f5f5f5', rot=[180, 0, 0], parent='head'),
        part('browL', 'box', [0.24, 0.12, 0.3], [-0.26, 0.22, 0.28], c2, rot=[0, 0, 14], parent='head'),
        part('browR', 'box', [0.24, 0.12, 0.3], [0.26, 0.22, 0.28], c2, rot=[0, 0, -14], parent='head'),
        part('eyeL', 'sphere', [0.14, 0.13, 0.08], [-0.28, 0.08, 0.44], eye, glow=True, parent='head'),
        part('eyeR', 'sphere', [0.14, 0.13, 0.08], [0.28, 0.08, 0.44], eye, glow=True, parent='head'),
        part('crestMain', 'box', [0.16, 0.72, 0.88], [0, 0.58, -0.08], c2, glow=True, rot=[-18, 0, 0], parent='head', brk='horns'),
        part('crestTip', 'cone', [0.14, 0.48, 0.18], [0, 0.82, -0.48], c2, glow=True, rot=[-45, 0, 0], parent='head', brk='horns'),
        part('crestSideL', 'box', [0.12, 0.36, 0.58], [-0.28, 0.42, -0.15], c2, rot=[-12, -16, 18], parent='head', brk='horns'),
        part('crestSideR', 'box', [0.12, 0.36, 0.58], [0.28, 0.42, -0.15], c2, rot=[-12, 16, -18], parent='head', brk='horns'),
        # 展開疾風翼刃（左 5 + 右 5 = 10 部位）
        *sum(([
            part(f'wingRoot{s}', 'box', [0.36, 0.2, 0.22], [sx * 0.64, 1.78, 0.22], c3, anim='wingFlap', brk='wings'),
            part(f'wingBladeArm{s}', 'box', [1.45, 0.14, 0.22], [sx * 0.82, 0.06, 0.04], c1, rot=[0, 0, -sx * 8], parent=f'wingRoot{s}', brk='wings'),
            part(f'wingFeather{s}1', 'box', [0.78, 0.06, 0.92], [sx * 0.62, -0.02, -0.42], c2, glow=True, parent=f'wingRoot{s}', brk='wings'),
            part(f'wingFeather{s}2', 'box', [0.72, 0.06, 0.78], [sx * 1.32, 0.04, -0.42], c3, rot=[0, sx * 14, 0], parent=f'wingRoot{s}', brk='wings'),
            part(f'wingTipBlade{s}', 'cone', [0.16, 0.62, 0.16], [sx * 1.78, 0.1, -0.12], c2, glow=True, rot=[0, 0, sx * 85], parent=f'wingRoot{s}', brk='wings'),
        ] for s, sx in (('L', -1), ('R', 1))), []),
        # 分岔雙鉤尾（6 部位）
        part('tail1', 'box', [0.46, 0.38, 0.72], [0, 1.32, -1.25], c1, anim='tailWag', brk='tail'),
        part('tail2', 'box', [0.36, 0.3, 0.68], [0, 0.02, -0.62], c3, parent='tail1', brk='tail'),
        part('tail3', 'box', [0.26, 0.22, 0.62], [0, 0.04, -1.18], c1, parent='tail1', brk='tail'),
        part('tailForkL', 'box', [0.16, 0.12, 0.68], [-0.24, 0.06, -1.72], c2, glow=True, rot=[0, -24, 0], parent='tail1', brk='tail'),
        part('tailForkR', 'box', [0.16, 0.12, 0.68], [0.24, 0.06, -1.72], c2, glow=True, rot=[0, 24, 0], parent='tail1', brk='tail'),
        part('hipR', 'sphere', [0.46, 0.46, 0.46], [0.55, 1.42, -0.22], c3),
    ]
    _biped_legs(parts, c1, c3, '#f5f5f5', x=0.55, z=-0.22, y_hip=1.0, w=0.46, glow_claw=False)
    return {'radius': 1.2, 'height': 2.8, 'parts': parts}


def build_shadowwyvern():
    """暗影翼龍：窄身夜行蝙蝠龍＋蝙蝠大耳＋超寬指骨蝙蝠翼膜＋三叉毒刺尾（54 部位）。"""
    c1, c2, c3, eye = '#4b436b', '#a88eff', '#2e2947', '#66f2ff'
    parts = [
        # 窄長夜行軀幹（8 部位）
        part('chest', 'box', [0.98, 0.88, 1.28], [0, 1.56, 0.28], c1),
        part('pelvis', 'box', [0.84, 0.72, 0.92], [0, 1.42, -0.68], c1),
        part('belly', 'sphere', [0.76, 0.62, 1.32], [0, 1.28, -0.02], c3),
        part('echoCore', 'sphere', [0.4, 0.4, 0.28], [0, 1.54, 0.88], eye, glow=True),
        part('spineGlow1', 'cone', [0.16, 0.44, 0.16], [0, 2.12, 0.35], c2, glow=True, rot=[-25, 0, 0]),
        part('spineGlow2', 'cone', [0.16, 0.44, 0.16], [0, 2.04, -0.25], c2, glow=True, rot=[-28, 0, 0]),
        part('shoulderL', 'sphere', [0.42, 0.42, 0.42], [-0.54, 1.78, 0.38], c3),
        part('shoulderR', 'sphere', [0.42, 0.42, 0.42], [0.54, 1.78, 0.38], c3),
        # 頸與蝙蝠大耳尖角頭（15 部位）
        part('neck', 'cylinder', [0.42, 0.72, 0.42], [0, 1.98, 0.96], c1, top=0.8, rot=[32, 0, 0]),
        part('head', 'box', [0.68, 0.56, 0.84], [0, 2.38, 1.45], c1, anim='headLook'),
        part('snout', 'box', [0.42, 0.28, 0.46], [0, -0.06, 0.52], c3, parent='head'),
        part('jaw', 'box', [0.38, 0.16, 0.44], [0, -0.24, 0.42], c1, parent='head'),
        part('fangL', 'cone', [0.08, 0.22, 0.08], [-0.14, -0.18, 0.64], '#f5f5f5', rot=[180, 0, 0], parent='head'),
        part('fangR', 'cone', [0.08, 0.22, 0.08], [0.14, -0.18, 0.64], '#f5f5f5', rot=[180, 0, 0], parent='head'),
        part('browL', 'box', [0.22, 0.1, 0.26], [-0.22, 0.2, 0.26], c2, rot=[0, 0, 16], parent='head'),
        part('browR', 'box', [0.22, 0.1, 0.26], [0.22, 0.2, 0.26], c2, rot=[0, 0, -16], parent='head'),
        part('eyeL', 'sphere', [0.13, 0.12, 0.08], [-0.22, 0.08, 0.4], eye, glow=True, parent='head'),
        part('eyeR', 'sphere', [0.13, 0.12, 0.08], [0.22, 0.08, 0.4], eye, glow=True, parent='head'),
        part('earBatL', 'box', [0.14, 0.68, 0.34], [-0.42, 0.52, -0.08], c2, glow=True, rot=[-15, 0, 28], parent='head', brk='horns'),
        part('earBatR', 'box', [0.14, 0.68, 0.34], [0.42, 0.52, -0.08], c2, glow=True, rot=[-15, 0, -28], parent='head', brk='horns'),
        part('noseHorn', 'cone', [0.14, 0.44, 0.14], [0, 0.28, 0.48], c2, glow=True, rot=[22, 0, 0], parent='head', brk='horns'),
        # 超寬蝙蝠指骨翼膜（左 7 + 右 7 = 14 部位）
        *sum(([
            part(f'wingRoot{s}', 'box', [0.36, 0.2, 0.22], [sx * 0.58, 1.84, 0.22], c3, anim='wingFlap', brk='wings'),
            part(f'wingArm{s}', 'box', [1.85, 0.14, 0.16], [sx * 0.98, 0.08, 0.14], c1, rot=[0, 0, -sx * 5], parent=f'wingRoot{s}', brk='wings'),
            part(f'wingClaw{s}', 'cone', [0.12, 0.34, 0.12], [sx * 1.92, 0.16, 0.28], '#f5f5f5', rot=[65, 0, -sx * 20], parent=f'wingRoot{s}', brk='wings'),
            part(f'wingFinger{s}1', 'box', [0.1, 0.08, 1.48], [sx * 0.85, 0.02, -0.62], c2, glow=True, rot=[0, sx * 12, 0], parent=f'wingRoot{s}', brk='wings'),
            part(f'wingFinger{s}2', 'box', [0.1, 0.08, 1.38], [sx * 1.65, 0.08, -0.58], c2, glow=True, rot=[0, sx * 26, 0], parent=f'wingRoot{s}', brk='wings'),
            part(f'wingMem{s}1', 'box', [1.28, 0.05, 1.32], [sx * 0.72, -0.02, -0.58], c3, parent=f'wingRoot{s}', brk='wings'),
            part(f'wingMem{s}2', 'box', [1.32, 0.05, 1.24], [sx * 1.78, 0.06, -0.56], c1, rot=[0, sx * 18, 0], parent=f'wingRoot{s}', brk='wings'),
        ] for s, sx in (('L', -1), ('R', 1))), []),
        # 細長三叉紫晶尾（7 部位）
        part('tail1', 'box', [0.34, 0.28, 0.68], [0, 1.36, -1.28], c1, anim='tailWag', brk='tail'),
        part('tail2', 'box', [0.26, 0.22, 0.64], [0, 0.02, -0.6], c3, parent='tail1', brk='tail'),
        part('tail3', 'box', [0.2, 0.16, 0.6], [0, 0.04, -1.16], c1, parent='tail1', brk='tail'),
        part('tail4', 'box', [0.15, 0.12, 0.56], [0, 0.06, -1.68], c3, parent='tail1', brk='tail'),
        part('tailStingM', 'cone', [0.14, 0.52, 0.14], [0, 0.08, -2.18], eye, glow=True, rot=[-90, 0, 0], parent='tail1', brk='tail'),
        part('tailStingL', 'cone', [0.11, 0.42, 0.11], [-0.22, 0.08, -2.05], c2, glow=True, rot=[-90, -25, 0], parent='tail1', brk='tail'),
        part('tailStingR', 'cone', [0.11, 0.42, 0.11], [0.22, 0.08, -2.05], c2, glow=True, rot=[-90, 25, 0], parent='tail1', brk='tail'),
    ]
    _biped_legs(parts, c1, c3, c2, x=0.48, z=-0.18, y_hip=0.98, w=0.38, glow_claw=True)
    return {'radius': 1.2, 'height': 2.8, 'parts': parts}


def build_oakwarden():
    """古樹守衛：圓柱樹幹＋不對稱鹿角枝枒＋左藤盾右木錘＋四根樹根下盤（48 部位）。"""
    c1, c2, c3, eye = '#6e4e32', '#7de05a', '#4a3320', '#ffe047'
    parts = [
        # 樹幹身軀＋翡翠樹心＋苔蘚肩（12 部位）
        part('trunk', 'cylinder', [1.45, 1.55, 1.35], [0, 1.92, 0], c1, top=0.88),
        part('barkChest', 'box', [1.28, 0.92, 0.42], [0, 2.02, 0.52], c3),
        part('core', 'sphere', [0.58, 0.58, 0.36], [0, 2.02, 0.72], c2, glow=True, brk='core'),
        part('coreVine1', 'box', [0.82, 0.16, 0.2], [0, 2.02, 0.68], c2, rot=[0, 0, 38], brk='core'),
        part('coreVine2', 'box', [0.82, 0.16, 0.2], [0, 2.02, 0.68], c2, rot=[0, 0, -38], brk='core'),
        part('mossCapL', 'sphere', [0.76, 0.48, 0.76], [-0.96, 2.68, 0], c2, glow=True),
        part('mossCapR', 'sphere', [0.76, 0.48, 0.76], [0.96, 2.68, 0], c2, glow=True),
        part('shoulderL', 'sphere', [0.58, 0.58, 0.58], [-0.96, 2.38, 0], c3),
        part('shoulderR', 'sphere', [0.58, 0.58, 0.58], [0.96, 2.38, 0], c3),
        part('backBranch1', 'cone', [0.24, 0.78, 0.24], [-0.36, 2.65, -0.45], c3, rot=[-30, 0, 18]),
        part('backBranch2', 'cone', [0.24, 0.78, 0.24], [0.36, 2.65, -0.45], c3, rot=[-30, 0, -18]),
        part('waistBark', 'cylinder', [1.22, 0.48, 1.15], [0, 1.05, 0], c3, top=1.18),
        # 樹精頭與鹿角枝枒（12 部位）
        part('head', 'cylinder', [0.92, 0.84, 0.88], [0, 2.98, 0.1], c1, top=0.92, anim='headLook'),
        part('jaw', 'box', [0.72, 0.24, 0.64], [0, -0.34, 0.14], c3, parent='head'),
        part('browMoss', 'box', [0.84, 0.22, 0.48], [0, 0.34, 0.24], c2, glow=True, parent='head'),
        part('eyeL', 'sphere', [0.15, 0.14, 0.08], [-0.24, 0.06, 0.42], eye, glow=True, parent='head'),
        part('eyeR', 'sphere', [0.15, 0.14, 0.08], [0.24, 0.06, 0.42], eye, glow=True, parent='head'),
        part('antlerL1', 'cylinder', [0.18, 0.78, 0.18], [-0.38, 0.68, 0], c3, top=0.7, rot=[0, 0, 28], parent='head', brk='horns'),
        part('antlerR1', 'cylinder', [0.18, 0.78, 0.18], [0.38, 0.68, 0], c3, top=0.7, rot=[0, 0, -28], parent='head', brk='horns'),
        part('antlerL2', 'cone', [0.14, 0.52, 0.14], [-0.62, 0.96, 0.12], c2, glow=True, rot=[18, 0, 42], parent='head', brk='horns'),
        part('antlerR2', 'cone', [0.14, 0.52, 0.14], [0.62, 0.96, 0.12], c2, glow=True, rot=[18, 0, -42], parent='head', brk='horns'),
        part('antlerLeafL', 'sphere', [0.34, 0.26, 0.34], [-0.72, 1.15, 0.15], c2, parent='head', brk='horns'),
        part('antlerLeafR', 'sphere', [0.34, 0.26, 0.34], [0.72, 1.15, 0.15], c2, parent='head', brk='horns'),
        part('noseBark', 'box', [0.22, 0.28, 0.22], [0, -0.02, 0.48], c3, parent='head'),
        # 不對稱雙臂：左藤盾臂 + 右巨木錘臂（12 部位）
        part('armL', 'cylinder', [0.42, 0.72, 0.42], [-1.14, 1.98, 0.12], c1, anim='legSwing', phase=0.5),
        part('elbowL', 'sphere', [0.42, 0.4, 0.42], [0, -0.42, 0.02], c3, parent='armL'),
        part('forearmL', 'box', [0.48, 0.68, 0.52], [0, -0.82, 0.08], c1, parent='armL'),
        part('shieldL', 'box', [0.28, 0.95, 0.88], [-0.28, -1.02, 0.18], c3, parent='armL'),
        part('shieldGemL', 'sphere', [0.22, 0.42, 0.42], [-0.42, -1.02, 0.18], c2, glow=True, parent='armL'),
        part('fistL', 'sphere', [0.48, 0.44, 0.48], [0, -1.26, 0.12], c3, parent='armL'),
        part('armR', 'cylinder', [0.42, 0.72, 0.42], [1.14, 1.98, 0.12], c1, anim='legSwing', phase=0),
        part('elbowR', 'sphere', [0.42, 0.4, 0.42], [0, -0.42, 0.02], c3, parent='armR'),
        part('forearmR', 'cylinder', [0.46, 0.68, 0.46], [0, -0.82, 0.08], c1, top=1.2, parent='armR'),
        part('hammerR', 'cylinder', [0.58, 0.62, 0.58], [0, -1.28, 0.14], c3, parent='armR'),
        part('hammerMossR', 'sphere', [0.46, 0.3, 0.46], [0, -1.52, 0.14], c2, glow=True, parent='armR'),
        part('hammerSpikeR', 'cone', [0.16, 0.42, 0.16], [0.36, -1.28, 0.14], c2, rot=[0, 0, -90], parent='armR'),
        # 粗壯樹根四向支撐（12 部位）
        *sum(([
            part(f'root{s}', 'box', [0.48, 0.56, 0.48], [sx * 0.56, 0.68, sz * 0.42], c1, anim='legSwing', phase=ph),
            part(f'rootPad{s}', 'box', [0.58, 0.22, 0.68], [0, -0.52, sz * 0.14], c3, parent=f'root{s}'),
            part(f'rootMoss{s}', 'sphere', [0.38, 0.24, 0.38], [0, -0.35, 0], c2, parent=f'root{s}'),
        ] for s, sx, sz, ph in (('FL', -1, 1, 0), ('FR', 1, 1, 0.5), ('BL', -1, -1, 0.5), ('BR', 1, -1, 0))), []),
    ]
    return {'radius': 1.3, 'height': 3.5, 'parts': parts}


def build_obsidiangolem():
    """黑曜魔像：調亮紫灰黑曜石＋大量熔岩發光花紋＋倒三角重裝肩＋雙錘兩足（52 部位）。"""
    c1, c2, c3, eye = '#574b68', '#ff6a2b', '#7a6b8f', '#ffeb3b'
    parts = [
        # 倒三角重裝胸甲＋熔岩裂紋花紋（16 部位）
        part('torso', 'box', [1.76, 1.38, 1.18], [0, 2.04, 0], c1),
        part('chestPlate', 'box', [1.46, 0.88, 0.38], [0, 2.18, 0.52], c3),
        part('waist', 'box', [1.02, 0.46, 0.86], [0, 1.24, 0], c3),
        part('pelvis', 'box', [1.34, 0.44, 0.96], [0, 0.94, 0], c1),
        part('core', 'sphere', [0.6, 0.6, 0.38], [0, 2.08, 0.66], c2, glow=True, brk='core'),
        part('coreRing', 'box', [0.82, 0.82, 0.18], [0, 2.08, 0.6], '#ffaa33', glow=True, rot=[0, 0, 45], brk='core'),
        part('runeChestL', 'box', [0.42, 0.12, 0.16], [-0.52, 2.38, 0.62], c2, glow=True, rot=[0, 0, 22]),
        part('runeChestR', 'box', [0.42, 0.12, 0.16], [0.52, 2.38, 0.62], c2, glow=True, rot=[0, 0, -22]),
        part('shoulderL', 'box', [0.76, 0.72, 0.76], [-1.18, 2.48, 0.04], c3, rot=[0, 0, 14]),
        part('shoulderR', 'box', [0.76, 0.72, 0.76], [1.18, 2.48, 0.04], c3, rot=[0, 0, -14]),
        part('shGlowL', 'box', [0.52, 0.14, 0.82], [-1.18, 2.55, 0.04], c2, glow=True, rot=[0, 0, 14]),
        part('shGlowR', 'box', [0.52, 0.14, 0.82], [1.18, 2.55, 0.04], c2, glow=True, rot=[0, 0, -14]),
        part('backCrystal1', 'cone', [0.26, 0.78, 0.26], [-0.46, 2.72, -0.44], c2, glow=True, rot=[-32, 0, 16]),
        part('backCrystal2', 'cone', [0.26, 0.78, 0.26], [0.46, 2.72, -0.44], c2, glow=True, rot=[-32, 0, -16]),
        part('backCrystal3', 'cone', [0.3, 0.92, 0.3], [0, 2.88, -0.5], '#ffaa33', glow=True, rot=[-26, 0, 0]),
        part('backRune', 'box', [0.85, 0.18, 0.18], [0, 1.95, -0.58], c2, glow=True),
        # 嵌頭火山冠（12 部位）
        part('head', 'box', [1.02, 0.84, 0.92], [0, 2.98, 0.14], c1, anim='headLook'),
        part('jaw', 'box', [0.84, 0.28, 0.78], [0, -0.34, 0.14], c3, parent='head'),
        part('browL', 'box', [0.34, 0.14, 0.28], [-0.28, 0.2, 0.44], c3, rot=[0, 0, 12], parent='head'),
        part('browR', 'box', [0.34, 0.14, 0.28], [0.28, 0.2, 0.44], c3, rot=[0, 0, -12], parent='head'),
        part('eyeL', 'sphere', [0.16, 0.14, 0.08], [-0.26, 0.06, 0.46], eye, glow=True, parent='head'),
        part('eyeR', 'sphere', [0.16, 0.14, 0.08], [0.26, 0.06, 0.46], eye, glow=True, parent='head'),
        part('hornL1', 'cone', [0.24, 0.72, 0.24], [-0.36, 0.56, 0], c2, glow=True, rot=[0, 0, 24], parent='head', brk='horns'),
        part('hornR1', 'cone', [0.24, 0.72, 0.24], [0.36, 0.56, 0], c2, glow=True, rot=[0, 0, -24], parent='head', brk='horns'),
        part('hornL2', 'cone', [0.16, 0.48, 0.16], [-0.48, 0.38, -0.18], '#ffaa33', glow=True, rot=[-25, 0, 38], parent='head', brk='horns'),
        part('hornR2', 'cone', [0.16, 0.48, 0.16], [0.48, 0.38, -0.18], '#ffaa33', glow=True, rot=[-25, 0, -38], parent='head', brk='horns'),
        part('crownRim', 'box', [0.68, 0.18, 0.68], [0, 0.48, 0], c2, glow=True, parent='head', brk='horns'),
        part('chinGlow', 'box', [0.38, 0.12, 0.16], [0, -0.34, 0.52], c2, glow=True, parent='head'),
        # 雙臂熔岩重拳（左 6 + 右 6 = 12 部位）
        *sum(([
            part(f'arm{s}', 'box', [0.54, 0.74, 0.54], [sx * 1.24, 1.98, 0.12], c1, anim='legSwing', phase=ph),
            part(f'elbow{s}', 'sphere', [0.48, 0.44, 0.48], [0, -0.42, 0.02], c3, parent=f'arm{s}'),
            part(f'forearm{s}', 'box', [0.58, 0.72, 0.58], [0, -0.84, 0.08], c1, parent=f'arm{s}'),
            part(f'armRune{s}', 'box', [0.64, 0.18, 0.64], [0, -0.84, 0.08], c2, glow=True, parent=f'arm{s}'),
            part(f'fist{s}', 'box', [0.68, 0.54, 0.68], [0, -1.28, 0.12], c3, parent=f'arm{s}'),
            part(f'knuckle{s}', 'sphere', [0.48, 0.32, 0.48], [0, -1.48, 0.16], c2, glow=True, parent=f'arm{s}'),
        ] for s, sx, ph in (('L', -1, 0.5), ('R', 1, 0))), []),
        # 兩足方柱重腿（左 6 + 右 6 = 12 部位）
        *sum(([
            part(f'thigh{s}', 'box', [0.56, 0.52, 0.56], [sx * 0.52, 0.76, 0], c1, anim='legSwing', phase=ph),
            part(f'knee{s}', 'box', [0.52, 0.24, 0.6], [0, -0.26, 0.06], c2, glow=True, parent=f'thigh{s}'),
            part(f'shin{s}', 'box', [0.52, 0.46, 0.52], [0, -0.52, 0], c3, parent=f'thigh{s}'),
            part(f'foot{s}', 'box', [0.62, 0.22, 0.7], [0, -0.78, 0.1], c1, parent=f'thigh{s}'),
            part(f'toeL{s}', 'cone', [0.16, 0.28, 0.16], [-0.16, -0.78, 0.48], c2, glow=True, rot=[75, 0, 0], parent=f'thigh{s}'),
            part(f'toeR{s}', 'cone', [0.16, 0.28, 0.16], [0.16, -0.78, 0.48], c2, glow=True, rot=[75, 0, 0], parent=f'thigh{s}'),
        ] for s, sx, ph in (('L', -1, 0), ('R', 1, 0.5))), []),
    ]
    return {'radius': 1.35, 'height': 3.5, 'parts': parts}


def build_thunderbeast():
    """雷角岩獸：調亮藍紫岩甲＋金黃／電青發光閃電花紋＋雙節雷角＋電球尾（50 部位）。"""
    c1, c2, c3, eye = '#6d638a', '#ffe047', '#8e83b0', '#66f2ff'
    parts = [
        # 亮岩軀幹＋發光閃電花紋＋岩甲背殼（14 部位）
        part('chest', 'box', [1.48, 1.12, 1.32], [0, 1.42, 0.38], c1),
        part('belly', 'sphere', [1.18, 0.85, 1.55], [0, 1.12, -0.05], c3),
        part('flankGlowL', 'box', [0.14, 0.24, 1.18], [-0.74, 1.42, 0.15], c2, glow=True),
        part('flankGlowR', 'box', [0.14, 0.24, 1.18], [0.74, 1.42, 0.15], c2, glow=True),
        part('shellMain', 'box', [1.62, 0.62, 1.85], [0, 2.02, -0.15], c3, brk='shell'),
        part('shellDome', 'sphere', [1.22, 0.52, 1.35], [0, 2.25, -0.18], c1, brk='shell'),
        part('shellStripe', 'box', [1.68, 0.14, 0.28], [0, 2.05, -0.15], eye, glow=True, brk='shell'),
        part('shellSpike1', 'cone', [0.22, 0.58, 0.22], [0, 2.65, 0.22], c2, glow=True, brk='shell'),
        part('shellSpike2', 'cone', [0.24, 0.65, 0.24], [0, 2.68, -0.25], c2, glow=True, brk='shell'),
        part('shellSpike3', 'cone', [0.2, 0.5, 0.2], [-0.52, 2.45, -0.05], c2, glow=True, rot=[0, 0, 22], brk='shell'),
        part('shellSpike4', 'cone', [0.2, 0.5, 0.2], [0.52, 2.45, -0.05], c2, glow=True, rot=[0, 0, -22], brk='shell'),
        part('thunderOrbL', 'sphere', [0.34, 0.34, 0.34], [-0.74, 2.1, 0.35], eye, glow=True, brk='shell'),
        part('thunderOrbR', 'sphere', [0.34, 0.34, 0.34], [0.74, 2.1, 0.35], eye, glow=True, brk='shell'),
        part('chestGem', 'sphere', [0.42, 0.42, 0.28], [0, 1.45, 1.02], eye, glow=True),
        # 頭部與雙節雷角（12 部位）
        part('neck', 'cylinder', [0.64, 0.52, 0.64], [0, 1.56, 1.04], c3, rot=[55, 0, 0]),
        part('head', 'box', [0.94, 0.76, 0.92], [0, 1.78, 1.52], c1, anim='headLook'),
        part('snout', 'box', [0.62, 0.38, 0.48], [0, -0.06, 0.54], c3, parent='head'),
        part('jaw', 'box', [0.56, 0.22, 0.48], [0, -0.28, 0.45], c1, parent='head'),
        part('browL', 'box', [0.28, 0.12, 0.3], [-0.28, 0.24, 0.3], c3, rot=[0, 0, 14], parent='head'),
        part('browR', 'box', [0.28, 0.12, 0.3], [0.28, 0.24, 0.3], c3, rot=[0, 0, -14], parent='head'),
        part('eyeL', 'sphere', [0.15, 0.14, 0.08], [-0.3, 0.08, 0.45], eye, glow=True, parent='head'),
        part('eyeR', 'sphere', [0.15, 0.14, 0.08], [0.3, 0.08, 0.45], eye, glow=True, parent='head'),
        part('hornL1', 'cone', [0.22, 0.68, 0.22], [-0.3, 0.52, 0.05], c2, glow=True, rot=[25, 0, 20], parent='head', brk='horns'),
        part('hornR1', 'cone', [0.22, 0.68, 0.22], [0.3, 0.52, 0.05], c2, glow=True, rot=[25, 0, -20], parent='head', brk='horns'),
        part('hornL2', 'cone', [0.14, 0.48, 0.14], [-0.46, 0.78, 0.22], eye, glow=True, rot=[40, 0, 28], parent='head', brk='horns'),
        part('hornR2', 'cone', [0.14, 0.48, 0.14], [0.46, 0.78, 0.22], eye, glow=True, rot=[40, 0, -28], parent='head', brk='horns'),
        # 多段電球尾（4 部位）
        part('tail1', 'box', [0.38, 0.34, 0.56], [0, 1.32, -1.22], c1, anim='tailWag'),
        part('tail2', 'box', [0.28, 0.26, 0.52], [0, 0.02, -0.5], c3, parent='tail1'),
        part('tail3', 'box', [0.2, 0.2, 0.45], [0, 0.04, -0.92], c1, parent='tail1'),
        part('tailClub', 'sphere', [0.38, 0.38, 0.38], [0, 0.06, -1.26], c2, glow=True, parent='tail1'),
    ]
    _quad_legs(parts, c1, c3, c2, x=0.64, zf=0.72, zb=-0.72, y_hip=0.96, glow_claw=True)
    return {'radius': 1.25, 'height': 2.6, 'parts': parts}


def build_frostfang():
    """霜牙雪狼：修長銀白冰狼＋發光雙長冰牙＋多段冰晶狼尾（49 部位）。"""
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
        part('neck', 'cylinder', [0.56, 0.62, 0.56], [0, 1.58, 0.98], c3, top=0.84, rot=[45, 0, 0]),
        part('head', 'box', [0.82, 0.68, 0.92], [0, 1.84, 1.48], c1, anim='headLook'),
        part('snout', 'box', [0.48, 0.32, 0.58], [0, -0.04, 0.62], c3, parent='head'),
        part('nose', 'sphere', [0.18, 0.14, 0.16], [0, 0.08, 0.9], '#1b2838', parent='head'),
        part('jaw', 'box', [0.44, 0.18, 0.55], [0, -0.26, 0.52], c1, parent='head'),
        part('fangL', 'cone', [0.11, 0.38, 0.11], [-0.16, -0.2, 0.78], c2, glow=True, rot=[175, 0, 0], parent='head', brk='fangs'),
        part('fangR', 'cone', [0.11, 0.38, 0.11], [0.16, -0.2, 0.78], c2, glow=True, rot=[175, 0, 0], parent='head', brk='fangs'),
        part('fangSmallL', 'cone', [0.07, 0.22, 0.07], [-0.16, -0.16, 0.62], '#f5f5f5', rot=[180, 0, 0], parent='head', brk='fangs'),
        part('fangSmallR', 'cone', [0.07, 0.22, 0.07], [0.16, -0.16, 0.62], '#f5f5f5', rot=[180, 0, 0], parent='head', brk='fangs'),
        part('browL', 'box', [0.24, 0.11, 0.28], [-0.24, 0.22, 0.3], c3, rot=[0, 0, 15], parent='head'),
        part('browR', 'box', [0.24, 0.11, 0.28], [0.24, 0.22, 0.3], c3, rot=[0, 0, -15], parent='head'),
        part('eyeL', 'sphere', [0.13, 0.12, 0.08], [-0.25, 0.08, 0.44], eye, glow=True, parent='head'),
        part('eyeR', 'sphere', [0.13, 0.12, 0.08], [0.25, 0.08, 0.44], eye, glow=True, parent='head'),
        part('earL', 'cone', [0.18, 0.48, 0.18], [-0.28, 0.48, -0.12], c3, rot=[-12, 0, 18], parent='head'),
        part('earR', 'cone', [0.18, 0.48, 0.18], [0.28, 0.48, -0.12], c3, rot=[-12, 0, -18], parent='head'),
        part('tail1', 'box', [0.34, 0.32, 0.56], [0, 1.32, -1.25], c1, anim='tailWag', brk='tail'),
        part('tail2', 'box', [0.28, 0.26, 0.54], [0, 0.02, -0.5], c3, parent='tail1', brk='tail'),
        part('tail3', 'box', [0.22, 0.2, 0.48], [0, 0.04, -0.95], c1, parent='tail1', brk='tail'),
        part('tailTip', 'cone', [0.26, 0.48, 0.26], [0, 0.06, -1.35], c2, glow=True, rot=[-85, 0, 0], parent='tail1', brk='tail'),
    ]
    _quad_legs(parts, c1, c3, c2, x=0.52, zf=0.68, zb=-0.7, y_hip=0.92, glow_claw=True)
    return {'radius': 1.15, 'height': 2.5, 'parts': parts}


def build_frostbear():
    """冰牙巨熊：厚實白熊＋頭頂冰冠＋發光冰爪（50 部位）。"""
    c1, c2, c3, eye = '#dcebf7', '#7ce4ff', '#9ec5e8', '#ffeb3b'
    parts = [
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
        part('tail1', 'box', [0.32, 0.3, 0.42], [0, 1.38, -1.25], c1, anim='tailWag'),
        part('tail2', 'box', [0.24, 0.22, 0.38], [0, 0.02, -0.35], c3, parent='tail1'),
        part('tail3', 'box', [0.18, 0.16, 0.32], [0, 0.04, -0.65], c1, parent='tail1'),
        part('tailTuft', 'sphere', [0.34, 0.34, 0.34], [0, 0.05, -0.88], c2, glow=True, parent='tail1'),
    ]
    _quad_legs(parts, c1, c3, c2, x=0.62, zf=0.7, zb=-0.7, y_hip=0.98, glow_claw=True)
    return {'radius': 1.2, 'height': 2.6, 'parts': parts}


def build_magmaturtle():
    """爆岩巨龜：火山巨甲＋6根熔岩甲刺＋球錘尾（50 部位）。"""
    c1, c2, c3, eye = '#574248', '#ff6a2b', '#7d636a', '#ffff55'
    parts = [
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
        part('tail1', 'box', [0.36, 0.32, 0.55], [0, 0.78, -1.35], c3, anim='tailWag'),
        part('tail2', 'box', [0.26, 0.24, 0.5], [0, 0.02, -0.48], c1, parent='tail1'),
        part('tail3', 'box', [0.18, 0.18, 0.42], [0, 0.04, -0.88], c3, parent='tail1'),
        part('tailClub', 'sphere', [0.34, 0.32, 0.34], [0, 0.06, -1.2], c2, glow=True, parent='tail1'),
    ]
    _quad_legs(parts, c1, c3, c2, x=0.82, zf=0.78, zb=-0.78, y_hip=0.82, glow_claw=True)
    return {'radius': 1.35, 'height': 2.3, 'parts': parts}


def build_crystalguardian():
    """晶核守衛：原創五色水晶石像（紅國語、藍數學、綠自然、黃社會、紫英語嵌於身軀，52 部位）。"""
    c1, c3, eye = '#b8c7dc', '#8295b3', '#ffffff'
    c_red, c_blue, c_green, c_yellow, c_purple = '#ff4d5e', '#4da6ff', '#5ce67e', '#ffe047', '#c27dff'
    parts = [
        # 白銀聖殿石像軀幹＋五色晶核＋背部光環（14 部位）
        part('torso', 'box', [1.58, 1.38, 1.08], [0, 2.02, 0], c1),
        part('chestArmor', 'box', [1.34, 0.88, 0.36], [0, 2.15, 0.48], c3),
        part('waist', 'cylinder', [0.88, 0.46, 0.82], [0, 1.24, 0], c3, top=1.15),
        part('pelvis', 'box', [1.22, 0.44, 0.9], [0, 0.94, 0], c1),
        part('coreRed', 'sphere', [0.52, 0.52, 0.36], [0, 2.12, 0.64], c_red, glow=True),
        part('coreRing', 'box', [0.76, 0.76, 0.16], [0, 2.12, 0.58], c_yellow, glow=True, rot=[0, 0, 45]),
        part('haloTop', 'cone', [0.22, 0.72, 0.22], [0, 3.05, -0.52], c_purple, glow=True, rot=[-18, 0, 0]),
        part('haloL', 'cone', [0.2, 0.64, 0.2], [-0.58, 2.76, -0.48], c_green, glow=True, rot=[-22, 0, 28]),
        part('haloR', 'cone', [0.2, 0.64, 0.2], [0.58, 2.76, -0.48], c_blue, glow=True, rot=[-22, 0, -28]),
        part('backCore', 'sphere', [0.46, 0.46, 0.32], [0, 2.15, -0.58], c_purple, glow=True),
        part('shoulderL', 'sphere', [0.62, 0.6, 0.62], [-1.04, 2.48, 0.04], c3),
        part('shoulderR', 'sphere', [0.62, 0.6, 0.62], [1.04, 2.48, 0.04], c3),
        part('pauldronL', 'box', [0.66, 0.34, 0.7], [-1.08, 2.76, 0.04], c_green, glow=True, rot=[0, 0, 18]),
        part('pauldronR', 'box', [0.66, 0.34, 0.7], [1.08, 2.76, 0.04], c_blue, glow=True, rot=[0, 0, -18]),
        # 石像頭與黃色晶核皇冠（12 部位，crown 為可破壞部位）
        part('neck', 'cylinder', [0.5, 0.36, 0.5], [0, 2.76, 0.06], c3),
        part('head', 'box', [0.92, 0.84, 0.86], [0, 3.12, 0.12], c1, anim='headLook'),
        part('visor', 'box', [0.76, 0.28, 0.2], [0, 0.08, 0.42], c3, parent='head'),
        part('jaw', 'box', [0.68, 0.24, 0.68], [0, -0.34, 0.12], c3, parent='head'),
        part('eyeL', 'sphere', [0.14, 0.14, 0.08], [-0.22, 0.08, 0.5], eye, glow=True, parent='head'),
        part('eyeR', 'sphere', [0.14, 0.14, 0.08], [0.22, 0.08, 0.5], eye, glow=True, parent='head'),
        part('crownBase', 'box', [0.78, 0.2, 0.74], [0, 0.46, 0], c_yellow, glow=True, parent='head', brk='crown'),
        part('crownMid', 'cone', [0.24, 0.74, 0.24], [0, 0.78, 0.06], c_yellow, glow=True, parent='head', brk='crown'),
        part('crownL', 'cone', [0.18, 0.58, 0.18], [-0.34, 0.66, 0], c_red, glow=True, rot=[0, 0, 20], parent='head', brk='crown'),
        part('crownR', 'cone', [0.18, 0.58, 0.18], [0.34, 0.66, 0], c_blue, glow=True, rot=[0, 0, -20], parent='head', brk='crown'),
        part('crownB', 'cone', [0.18, 0.52, 0.18], [0, 0.64, -0.3], c_purple, glow=True, rot=[-20, 0, 0], parent='head', brk='crown'),
        part('browGem', 'sphere', [0.18, 0.18, 0.14], [0, 0.26, 0.44], c_red, glow=True, parent='head'),
        # 左臂綠晶臂（7 部位，brk='armL'）
        part('armL', 'box', [0.48, 0.72, 0.48], [-1.18, 2.02, 0.1], c1, anim='legSwing', phase=0.5, brk='armL'),
        part('elbowL', 'sphere', [0.44, 0.4, 0.44], [0, -0.42, 0.02], c3, parent='armL', brk='armL'),
        part('forearmL', 'cylinder', [0.44, 0.68, 0.44], [0, -0.82, 0.06], c1, top=0.86, parent='armL', brk='armL'),
        part('armCryL1', 'cone', [0.2, 0.58, 0.2], [-0.28, -0.78, 0.04], c_green, glow=True, rot=[0, 0, 68], parent='armL', brk='armL'),
        part('armCryL2', 'cone', [0.16, 0.44, 0.16], [-0.26, -1.04, 0.12], c_green, glow=True, rot=[15, 0, 52], parent='armL', brk='armL'),
        part('fistL', 'box', [0.56, 0.46, 0.56], [0, -1.25, 0.1], c3, parent='armL', brk='armL'),
        part('knuckleL', 'sphere', [0.38, 0.28, 0.38], [0, -1.44, 0.14], c_green, glow=True, parent='armL', brk='armL'),
        # 右臂藍晶臂（7 部位，brk='armR'）
        part('armR', 'box', [0.48, 0.72, 0.48], [1.18, 2.02, 0.1], c1, anim='legSwing', phase=0, brk='armR'),
        part('elbowR', 'sphere', [0.44, 0.4, 0.44], [0, -0.42, 0.02], c3, parent='armR', brk='armR'),
        part('forearmR', 'cylinder', [0.44, 0.68, 0.44], [0, -0.82, 0.06], c1, top=0.86, parent='armR', brk='armR'),
        part('armCryR1', 'cone', [0.2, 0.58, 0.2], [0.28, -0.78, 0.04], c_blue, glow=True, rot=[0, 0, -68], parent='armR', brk='armR'),
        part('armCryR2', 'cone', [0.16, 0.44, 0.16], [0.26, -1.04, 0.12], c_blue, glow=True, rot=[15, 0, -52], parent='armR', brk='armR'),
        part('fistR', 'box', [0.56, 0.46, 0.56], [0, -1.25, 0.1], c3, parent='armR', brk='armR'),
        part('knuckleR', 'sphere', [0.38, 0.28, 0.38], [0, -1.44, 0.14], c_blue, glow=True, parent='armR', brk='armR'),
        # 雙腿聖殿石柱＋紫晶膝甲（12 部位）
        *sum(([
            part(f'thigh{s}', 'box', [0.52, 0.52, 0.52], [sx * 0.5, 0.76, 0], c1, anim='legSwing', phase=ph),
            part(f'knee{s}', 'sphere', [0.42, 0.34, 0.44], [0, -0.26, 0.08], c_purple, glow=True, parent=f'thigh{s}'),
            part(f'shin{s}', 'cylinder', [0.44, 0.46, 0.44], [0, -0.54, 0], c3, top=0.88, parent=f'thigh{s}'),
            part(f'foot{s}', 'box', [0.56, 0.22, 0.66], [0, -0.78, 0.1], c1, parent=f'thigh{s}'),
            part(f'toeL{s}', 'cone', [0.14, 0.26, 0.14], [-0.14, -0.78, 0.44], c_yellow, glow=True, rot=[75, 0, 0], parent=f'thigh{s}'),
            part(f'toeR{s}', 'cone', [0.14, 0.26, 0.14], [0.14, -0.78, 0.44], c_yellow, glow=True, rot=[75, 0, 0], parent=f'thigh{s}'),
        ] for s, sx, ph in (('L', -1, 0), ('R', 1, 0.5))), []),
    ]
    return {'radius': 1.35, 'height': 3.6, 'parts': parts}


def build_tidalserpent():
    """潮汐海龍：水屬性大型海龍（深藍水鱗＋透明感水藍背鰭＋水翼鰭＋三叉水冠＋魚尾鰭，50 部位）。"""
    c1, c2, c3, eye = '#2e6b9e', '#5ce1ff', '#1e4a73', '#ffe84d'
    parts = [
        # 修長海龍軀幹與水藍發光背鰭（10 部位）
        part('chest', 'box', [1.18, 0.92, 1.38], [0, 1.42, 0.36], c1),
        part('pelvis', 'box', [1.02, 0.8, 0.98], [0, 1.3, -0.68], c1),
        part('belly', 'sphere', [0.95, 0.72, 1.48], [0, 1.15, -0.05], c2),
        part('aquaCore', 'sphere', [0.48, 0.44, 0.32], [0, 1.4, 0.96], c2, glow=True),
        part('finSpine1', 'box', [0.12, 0.52, 0.48], [0, 2.08, 0.48], c2, glow=True, rot=[-15, 0, 0]),
        part('finSpine2', 'box', [0.12, 0.58, 0.52], [0, 2.05, -0.02], c2, glow=True, rot=[-18, 0, 0]),
        part('finSpine3', 'box', [0.1, 0.48, 0.46], [0, 1.92, -0.54], c2, glow=True, rot=[-22, 0, 0]),
        part('shoulderL', 'sphere', [0.48, 0.46, 0.48], [-0.62, 1.56, 0.48], c3),
        part('shoulderR', 'sphere', [0.48, 0.46, 0.48], [0.62, 1.56, 0.48], c3),
        part('cheekOrb', 'sphere', [0.28, 0.28, 0.28], [0, 1.72, 0.88], c2, glow=True),
        # 雙水翼鰭（展開於身體兩側，6 部位）
        part('wingFinL1', 'box', [0.98, 0.08, 0.72], [-0.98, 1.62, 0.22], c2, glow=True, rot=[0, 12, 10]),
        part('wingFinL2', 'box', [0.76, 0.07, 0.56], [-1.52, 1.68, 0.05], c1, rot=[0, 24, 16]),
        part('wingFinR1', 'box', [0.98, 0.08, 0.72], [0.98, 1.62, 0.22], c2, glow=True, rot=[0, -12, -10]),
        part('wingFinR2', 'box', [0.76, 0.07, 0.56], [1.52, 1.68, 0.05], c1, rot=[0, -24, -16]),
        part('wingBoneL', 'box', [1.15, 0.14, 0.18], [-1.05, 1.66, 0.42], c3, rot=[0, 8, 12]),
        part('wingBoneR', 'box', [1.15, 0.14, 0.18], [1.05, 1.66, 0.42], c3, rot=[0, -8, -12]),
        # 頸部與三叉水冠頭（10 部位，brk='horns'）
        part('neck', 'cylinder', [0.5, 0.68, 0.5], [0, 1.78, 1.02], c3, top=0.84, rot=[38, 0, 0]),
        part('head', 'box', [0.78, 0.62, 0.92], [0, 2.12, 1.54], c1, anim='headLook'),
        part('snout', 'box', [0.52, 0.32, 0.52], [0, -0.05, 0.58], c3, parent='head'),
        part('jaw', 'box', [0.46, 0.18, 0.5], [0, -0.28, 0.46], c1, parent='head'),
        part('eyeL', 'sphere', [0.14, 0.13, 0.08], [-0.26, 0.08, 0.44], eye, glow=True, parent='head'),
        part('eyeR', 'sphere', [0.14, 0.13, 0.08], [0.26, 0.08, 0.44], eye, glow=True, parent='head'),
        part('crestMid', 'cone', [0.18, 0.68, 0.18], [0, 0.52, -0.06], c2, glow=True, rot=[-20, 0, 0], parent='head', brk='horns'),
        part('hornL', 'cone', [0.16, 0.62, 0.16], [-0.28, 0.44, -0.14], c2, glow=True, rot=[-32, 0, 22], parent='head', brk='horns'),
        part('hornR', 'cone', [0.16, 0.62, 0.16], [0.28, 0.44, -0.14], c2, glow=True, rot=[-32, 0, -22], parent='head', brk='horns'),
        part('gillL', 'box', [0.12, 0.28, 0.44], [-0.44, 0.02, -0.05], c2, glow=True, rot=[0, -18, 0], parent='head'),
        part('gillR', 'box', [0.12, 0.28, 0.44], [0.44, 0.02, -0.05], c2, glow=True, rot=[0, 18, 0], parent='head'),
        # 多段魚尾鰭（6 部位，brk='tail'）
        part('tail1', 'box', [0.48, 0.4, 0.72], [0, 1.24, -1.28], c1, anim='tailWag', brk='tail'),
        part('tail2', 'box', [0.36, 0.3, 0.68], [0, 0.02, -0.62], c3, parent='tail1', brk='tail'),
        part('tail3', 'box', [0.24, 0.22, 0.62], [0, 0.04, -1.16], c1, parent='tail1', brk='tail'),
        part('tailFinL', 'box', [0.44, 0.07, 0.64], [-0.24, 0.06, -1.68], c2, glow=True, rot=[0, -26, 0], parent='tail1', brk='tail'),
        part('tailFinR', 'box', [0.44, 0.07, 0.64], [0.24, 0.06, -1.68], c2, glow=True, rot=[0, 26, 0], parent='tail1', brk='tail'),
        part('tailOrb', 'sphere', [0.26, 0.26, 0.26], [0, 0.08, -1.52], c2, glow=True, parent='tail1', brk='tail'),
    ]
    _quad_legs(parts, c1, c3, c2, x=0.58, zf=0.68, zb=-0.7, y_hip=0.92, glow_claw=True)
    return {'radius': 1.25, 'height': 2.6, 'parts': parts}


BUILDERS = {
    'frostfang': build_frostfang,
    'moltendragon': build_moltendragon,
    'thunderbeast': build_thunderbeast,
    'galerex': build_galerex,
    'oakwarden': build_oakwarden,
    'jadewyvern': build_jadewyvern,
    'frostbear': build_frostbear,
    'glacierdragon': build_glacierdragon,
    'magmaturtle': build_magmaturtle,
    'obsidiangolem': build_obsidiangolem,
    'shadowwyvern': build_shadowwyvern,
}


EXTRA_BOSSES = [
    {
        'id': 'galerex', 'name': '風冠龍王', 'size': 'large', 'biome': 'grass', 'time': 'day',
        'scale': 2.0, 'hp': 760, 'speed': 3.7, 'aggroRange': 22, 'element': 'wind', 'rageColor': '#ff8c33',
        'enrageAt': 0.5, 'fleeAt': 0.15, 'respawnDays': 2, 'nestDistance': [130, 320], 'flying': False,
        'model': build_galerex(),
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
        'scale': 2.1, 'hp': 850, 'speed': 2.6, 'aggroRange': 20, 'element': 'wood', 'rageColor': '#8ce055',
        'enrageAt': 0.5, 'fleeAt': 0.15, 'respawnDays': 2, 'nestDistance': [140, 340], 'flying': False,
        'model': build_oakwarden(),
        'breakable': {'core': {'name': '樹心', 'hp': 140, 'drop': 'oak_heart'}, 'horns': {'name': '樹角', 'hp': 120, 'drop': 'moss_core'}},
        'attacks': [
            {'type': 'bite', 'name': '巨木重拳', 'damage': 7, 'range': 3.4, 'angle': 55, 'windup': 0.7, 'cooldown': 2.8, 'maxDist': 4.2, 'recover': 0.9, 'announce': False},
            {'type': 'slam', 'name': '樹幹砸地', 'damage': 8, 'radius': 4.5, 'offset': 3.0, 'windup': 0.9, 'cooldown': 5.5, 'maxDist': 6, 'recover': 1.1},
            {'type': 'stomp', 'name': '古木震地', 'damage': 8, 'radius': 6.0, 'windup': 0.9, 'cooldown': 6.5, 'maxDist': 6, 'recover': 1.2},
            {'type': 'roar', 'name': '森林怒吼', 'damage': 4, 'radius': 9, 'knock': 15, 'windup': 0.8, 'cooldown': 11, 'maxDist': 8, 'recover': 1.0, 'enragedOnly': True},
            {'type': 'summon', 'name': '喚醒木靈', 'creature': 'oak_imp', 'count': 2, 'windup': 1.0, 'cooldown': 16, 'maxDist': 20, 'recover': 1.2, 'enragedOnly': True},
        ],
        'carve': [['oak_heart', 0.6], ['moss_core', 0.4], ['dino_plate', 0.3]], 'carveTimes': 3,
        'desc': '守護茂密森林的木石巨人，震地重擊可跳起來閃避。',
    },
    {
        'id': 'jadewyvern', 'name': '翠羽飛龍', 'size': 'giant', 'biome': 'grass', 'time': 'any',
        'scale': 2.4, 'hp': 1900, 'speed': 3.8, 'aggroRange': 26, 'element': 'wood', 'rageColor': '#7eff66',
        'enrageAt': 0.5, 'fleeAt': 0.15, 'respawnDays': 2, 'nestDistance': [180, 420], 'flying': True, 'flyHeight': 5,
        'model': build_jadewyvern(),
        'breakable': {'horns': {'name': '翠角', 'hp': 190, 'drop': 'wyvern_scale'}, 'wings': {'name': '翠翼', 'hp': 240, 'drop': 'dino_plate'}, 'tail': {'name': '毒尾', 'hp': 180, 'drop': 'dino_fang'}},
        'attacks': [
            {'type': 'bite', 'name': '飛龍利咬', 'damage': 8, 'range': 3.5, 'angle': 55, 'windup': 0.65, 'cooldown': 2.6, 'maxDist': 4.5, 'recover': 0.8, 'announce': False},
            {'type': 'tailSwipe', 'name': '翠尾橫掃', 'damage': 7, 'radius': 6.8, 'windup': 0.85, 'cooldown': 6, 'maxDist': 5, 'recover': 1.0, 'needPart': 'tail'},
            {'type': 'charge', 'name': '碧空俯衝', 'damage': 10, 'speed': 15, 'duration': 1.2, 'windup': 0.9, 'cooldown': 7, 'minDist': 6, 'maxDist': 26, 'recover': 1.2, 'needPart': 'wings'},
            {'type': 'projectile', 'name': '翠風彈雨', 'element': 'wood', 'damage': 6, 'count': 3, 'spread': 5, 'radius': 2.0, 'size': 0.85, 'windup': 0.9, 'cooldown': 6.5, 'minDist': 6, 'maxDist': 26, 'recover': 0.9},
            {'type': 'breath', 'name': '翠霧吐息', 'element': 'wood', 'damage': 3, 'range': 11, 'angle': 30, 'duration': 2.2, 'windup': 1.0, 'cooldown': 8.5, 'maxDist': 11, 'recover': 1.2},
            {'type': 'rain', 'name': '翠羽風暴', 'element': 'wood', 'damage': 6, 'count': 7, 'spread': 9, 'radius': 2.3, 'windup': 1.2, 'delay': 0.8, 'cooldown': 11, 'maxDist': 30, 'recover': 1.3, 'enragedOnly': True},
            {'type': 'roar', 'name': '天空龍嘯', 'damage': 4, 'radius': 11, 'knock': 17, 'windup': 0.85, 'cooldown': 12, 'maxDist': 9, 'recover': 1.0, 'enragedOnly': True},
        ],
        'carve': [['wyvern_scale', 0.6], ['dino_plate', 0.5], ['dino_fang', 0.4]], 'carveTimes': 4,
        'desc': '在茂密森林高空翱翔的超大型飛龍，會俯衝與吐出翠綠風霧。',
    },
    {
        'id': 'frostbear', 'name': '冰牙巨熊', 'size': 'large', 'biome': 'snow', 'time': 'any',
        'scale': 2.0, 'hp': 820, 'speed': 3.1, 'aggroRange': 22, 'element': 'ice', 'rageColor': '#66d9ff',
        'enrageAt': 0.5, 'fleeAt': 0.15, 'respawnDays': 2, 'nestDistance': [140, 340], 'flying': False,
        'model': build_frostbear(),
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
        'model': build_glacierdragon(),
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
        'model': build_magmaturtle(),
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
        'scale': 2.6, 'hp': 2400, 'speed': 2.7, 'aggroRange': 24, 'element': 'earth', 'rageColor': '#ff3d00',
        'enrageAt': 0.5, 'fleeAt': 0.15, 'respawnDays': 2, 'nestDistance': [180, 440], 'flying': False,
        'model': build_obsidiangolem(),
        'breakable': {'core': {'name': '熔核', 'hp': 240, 'drop': 'molten_core'}, 'horns': {'name': '黑角', 'hp': 200, 'drop': 'obsidian_chip'}},
        'attacks': [
            {'type': 'bite', 'name': '黑岩鐵拳', 'damage': 9, 'range': 3.6, 'angle': 55, 'windup': 0.75, 'cooldown': 2.8, 'maxDist': 4.5, 'recover': 1.0, 'announce': False},
            {'type': 'slam', 'name': '碎地重擊', 'element': 'earth', 'damage': 11, 'radius': 5.5, 'offset': 3.2, 'windup': 1.0, 'cooldown': 6, 'maxDist': 7, 'recover': 1.3},
            {'type': 'stomp', 'name': '地火震波', 'element': 'earth', 'damage': 10, 'radius': 7.5, 'windup': 1.0, 'cooldown': 7, 'maxDist': 7, 'recover': 1.3},
            {'type': 'projectile', 'name': '岩漿巨石', 'element': 'fire', 'damage': 8, 'count': 3, 'spread': 5, 'radius': 2.4, 'size': 1.0, 'windup': 1.0, 'cooldown': 7, 'minDist': 6, 'maxDist': 26, 'recover': 1.1},
            {'type': 'rain', 'name': '煉獄火雨', 'element': 'fire', 'damage': 7, 'count': 8, 'spread': 10, 'radius': 2.5, 'windup': 1.2, 'delay': 0.9, 'cooldown': 11, 'maxDist': 30, 'recover': 1.4, 'enragedOnly': True},
            {'type': 'summon', 'name': '召喚火苗靈', 'creature': 'flame_imp', 'count': 2, 'windup': 1.0, 'cooldown': 16, 'maxDist': 24, 'recover': 1.2, 'enragedOnly': True},
        ],
        'carve': [['molten_core', 0.6], ['obsidian_chip', 0.7], ['flame_scale', 0.5]], 'carveTimes': 4,
        'desc': '黑曜石打造而成的超大型守護魔像，力大無窮且能喚來火雨。',
    },
    {
        'id': 'shadowwyvern', 'name': '暗影翼龍', 'size': 'large', 'biome': 'grass', 'time': 'night',
        'scale': 2.0, 'hp': 780, 'speed': 3.9, 'aggroRange': 24, 'element': 'dark', 'rageColor': '#b388ff',
        'enrageAt': 0.5, 'fleeAt': 0.15, 'respawnDays': 2, 'nestDistance': [150, 360], 'flying': True, 'flyHeight': 5,
        'model': build_shadowwyvern(),
        'breakable': {'horns': {'name': '紫角', 'hp': 130, 'drop': 'amethyst_bit'}, 'wings': {'name': '暗翼', 'hp': 150, 'drop': 'echo_wing'}, 'tail': {'name': '龍尾', 'hp': 120, 'drop': 'amethyst_bit'}},
        'attacks': [
            {'type': 'bite', 'name': '暗夜突咬', 'damage': 7, 'range': 3.2, 'angle': 50, 'windup': 0.6, 'cooldown': 2.5, 'maxDist': 4.2, 'recover': 0.8, 'announce': False},
            {'type': 'charge', 'name': '黑影俯衝', 'damage': 9, 'speed': 15, 'duration': 1.1, 'windup': 0.8, 'cooldown': 6.5, 'minDist': 5, 'maxDist': 24, 'recover': 1.1, 'needPart': 'wings'},
            {'type': 'projectile', 'name': '紫晶飛彈', 'element': 'dark', 'damage': 6, 'count': 3, 'spread': 4.5, 'radius': 2.0, 'size': 0.8, 'windup': 0.85, 'cooldown': 6, 'minDist': 6, 'maxDist': 24, 'recover': 0.9},
            {'type': 'summon', 'name': '呼喚迴聲蝠', 'creature': 'echo_bat', 'count': 3, 'windup': 1.0, 'cooldown': 15, 'maxDist': 22, 'recover': 1.2, 'enragedOnly': True},
        ],
        'carve': [['amethyst_bit', 0.6], ['echo_wing', 0.6], ['thunder_crystal', 0.4]], 'carveTimes': 3,
        'desc': '只在夜晚出沒的神秘紫翼飛龍，會從夜空俯衝並召喚蝙蝠群。',
    },
    {
        'id': 'tidalserpent', 'name': '潮汐海龍', 'size': 'large', 'biome': 'grass', 'time': 'any',
        'swim': True, 'water': 'sea',
        'scale': 2.1, 'hp': 860, 'speed': 3.5, 'aggroRange': 22, 'element': 'water', 'rageColor': '#33b5ff',
        'enrageAt': 0.5, 'fleeAt': 0.15, 'respawnDays': 2, 'nestDistance': [130, 320], 'flying': False,
        'model': build_tidalserpent(),
        'breakable': {
            'horns': {'name': '潮汐角', 'hp': 130, 'drop': 'tidal_fin'},
            'tail': {'name': '海龍尾', 'hp': 120, 'drop': 'tidal_pearl'},
        },
        'attacks': [
            {'type': 'bite', 'name': '水牙啃咬', 'damage': 7, 'range': 3.2, 'angle': 55, 'windup': 0.65, 'cooldown': 2.5, 'maxDist': 4.2, 'recover': 0.8, 'announce': False},
            {'type': 'tailSwipe', 'name': '浪濤尾掃', 'element': 'water', 'damage': 7, 'radius': 6.0, 'windup': 0.8, 'cooldown': 5.5, 'maxDist': 4.5, 'recover': 1.0, 'needPart': 'tail'},
            {'type': 'charge', 'name': '海龍衝浪', 'element': 'water', 'damage': 9, 'speed': 14, 'duration': 1.1, 'windup': 0.85, 'cooldown': 6.5, 'minDist': 5, 'maxDist': 22, 'recover': 1.1},
            {'type': 'breath', 'name': '水柱吐息', 'element': 'water', 'damage': 3, 'range': 10, 'angle': 30, 'duration': 2.0, 'windup': 0.95, 'cooldown': 8, 'maxDist': 10, 'recover': 1.2},
            {'type': 'rain', 'name': '暴雨水彈', 'element': 'water', 'damage': 6, 'count': 6, 'spread': 8, 'radius': 2.2, 'windup': 1.1, 'delay': 0.75, 'cooldown': 10, 'maxDist': 26, 'recover': 1.2, 'enragedOnly': True},
        ],
        'carve': [['tidal_fin', 0.6], ['tidal_pearl', 0.5], ['dew_drop', 0.5]], 'carveTimes': 3,
        'desc': '棲息在廣闊大海的藍色水龍，能衝上岸撲擊並噴吐高壓水柱。',
    },
    {
        'id': 'crystalguardian', 'name': '晶核守衛', 'size': 'large', 'biome': 'grass', 'time': 'any', 'special': 'temple',
        'scale': 2.3, 'hp': 3200, 'speed': 3.2, 'aggroRange': 26, 'element': 'light', 'rageColor': '#ff66e6',
        'enrageAt': 0.5, 'fleeAt': 0, 'respawnDays': 1, 'nestDistance': [140, 320], 'flying': False,
        'model': build_crystalguardian(),
        'breakable': {
            'crown': {'name': '晶核冠', 'hp': 260, 'drop': 'wisdom_gem'},
            'armL': {'name': '左臂晶', 'hp': 240, 'drop': 'diamond'},
            'armR': {'name': '右臂晶', 'hp': 240, 'drop': 'diamond'},
        },
        'attacks': [
            {'type': 'bite', 'name': '晶刃重拳', 'damage': 10, 'range': 3.6, 'angle': 60, 'windup': 0.7, 'cooldown': 2.6, 'maxDist': 4.5, 'recover': 0.9, 'announce': False},
            {'type': 'slam', 'name': '五色晶震', 'element': 'light', 'damage': 12, 'radius': 5.8, 'offset': 3.2, 'windup': 0.95, 'cooldown': 5.5, 'maxDist': 7, 'recover': 1.2},
            {'type': 'charge', 'name': '晶核突進', 'damage': 11, 'speed': 15, 'duration': 1.15, 'windup': 0.85, 'cooldown': 6.5, 'minDist': 5, 'maxDist': 24, 'recover': 1.1},
            {'type': 'breath', 'name': '光輝吐息', 'element': 'light', 'damage': 4, 'range': 11, 'angle': 32, 'duration': 2.2, 'windup': 1.0, 'cooldown': 8.5, 'maxDist': 11, 'recover': 1.2},
            {'type': 'rain', 'name': '五色晶雨', 'element': 'light', 'damage': 8, 'count': 8, 'spread': 10, 'radius': 2.5, 'windup': 1.15, 'delay': 0.85, 'cooldown': 10, 'maxDist': 28, 'recover': 1.3, 'enragedOnly': True},
            {'type': 'roar', 'name': '神殿怒吼', 'damage': 5, 'radius': 11, 'knock': 18, 'windup': 0.85, 'cooldown': 11, 'maxDist': 10, 'recover': 1.0, 'enragedOnly': True},
        ],
        'carve': [['wisdom_gem', 0.8], ['diamond', 0.7], ['gold_coin', 0.9]], 'carveTimes': 4,
        'desc': '守護知識晶核的古代五色水晶石像，身上嵌著五科發光晶核。',
    },
]


def main():
    bpath = os.path.join(ROOT, 'data', 'bosses.json')
    data = json.load(open(bpath, encoding='utf-8'))
    base = data['bosses'][:3]
    for b in base:
        b['model'] = BUILDERS[b['id']]()
    seen = {b['id'] for b in base}
    import sys
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from build_a35_bosses import A35_BOSSES
    for b in EXTRA_BOSSES + A35_BOSSES:
        if b['id'] not in seen:
            seen.add(b['id'])
            base.append(b)
    data['bosses'] = base
    with open(bpath, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    print(f'bosses.json updated: {len(base)} bosses')


if __name__ == '__main__':
    main()
