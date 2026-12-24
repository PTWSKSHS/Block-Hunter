# 產生 100 種原創小型生物（保留既有 20 種，每區各再新增 20 種）與衍生素材／裝備／配方／料理
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_weapons import build_weapons_bundle
from build_gear import build_gear_bundle

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def part(pid, size, pos, color, anim='none', phase=None, glow=False, parent=None, shape='box', top=None, rot=None):
    d = {'id': pid, 'size': size, 'pos': pos, 'color': color}
    if shape != 'box':
        d['shape'] = shape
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
    return d


def build_model(archetype, c1, c2, c3, eye='#ffe066', glow_body=False):
    """依 9 種原創體型產生「方配圓」多重組合 3D 模型（方塊主體搭配圓球／圓柱／圓錐細節，臉朝 +z，parts <= 32）"""
    if archetype == 'dino':  # 雙足恐龍／迷你哥吉拉（方塊軀幹頭顎＋圓柱腿尾＋圓錐背鰭利角）
        return {
            'radius': 0.62, 'height': 1.85,
            'parts': [
                part('body', [0.74, 0.92, 0.82], [0, 0.92, -0.04], c1, shape='box', rot=[20, 0, 0]),
                part('belly', [0.54, 0.68, 0.36], [0, 0.88, 0.24], c3, shape='box', rot=[20, 0, 0]),
                part('fin1', [0.16, 0.34, 0.2], [0, 1.38, -0.18], c2, shape='cone', rot=[-35, 0, 0], glow=glow_body),
                part('fin2', [0.14, 0.3, 0.18], [0, 1.14, -0.34], c2, shape='cone', rot=[-45, 0, 0], glow=glow_body),
                part('fin3', [0.12, 0.24, 0.16], [0, 0.88, -0.44], c2, shape='cone', rot=[-55, 0, 0], glow=glow_body),
                part('tail', [0.34, 0.34, 0.76], [0, 0.54, -0.68], c1, shape='cylinder', top=0.5, rot=[-75, 0, 0], anim='tailWag'),
                part('tailTip', [0.18, 0.42, 0.18], [0, -0.08, -0.46], c2, shape='cone', rot=[-95, 0, 0], glow=glow_body, parent='tail'),
                part('neck', [0.42, 0.38, 0.38], [0, 1.36, 0.24], c1, shape='box', rot=[16, 0, 0]),
                part('head', [0.5, 0.42, 0.58], [0, 1.64, 0.46], c1, shape='box', anim='headLook'),
                part('snout', [0.34, 0.24, 0.38], [0, -0.03, 0.36], c1, shape='box', parent='head'),
                part('jaw', [0.3, 0.12, 0.34], [0, -0.16, 0.32], c3, shape='box', rot=[10, 0, 0], parent='head'),
                part('hornL', [0.1, 0.24, 0.1], [-0.16, 0.22, -0.06], c2, shape='cone', rot=[-25, 0, 15], parent='head'),
                part('hornR', [0.1, 0.24, 0.1], [0.16, 0.22, -0.06], c2, shape='cone', rot=[-25, 0, -15], parent='head'),
                part('eyeL', [0.09, 0.09, 0.06], [-0.19, 0.07, 0.22], eye, shape='sphere', glow=True, parent='head'),
                part('eyeR', [0.09, 0.09, 0.06], [0.19, 0.07, 0.22], eye, shape='sphere', glow=True, parent='head'),
                part('armL', [0.14, 0.28, 0.14], [-0.36, 1.08, 0.32], c3, shape='box', rot=[40, 0, 12]),
                part('armR', [0.14, 0.28, 0.14], [0.36, 1.08, 0.32], c3, shape='box', rot=[40, 0, -12]),
                part('legL', [0.26, 0.56, 0.26], [-0.28, 0.28, 0.02], c1, shape='cylinder', top=0.72, anim='legSwing', phase=0),
                part('legR', [0.26, 0.56, 0.26], [0.28, 0.28, 0.02], c1, shape='cylinder', top=0.72, anim='legSwing', phase=0.5),
                part('footL', [0.28, 0.12, 0.36], [0, -0.24, 0.08], c3, shape='box', parent='legL'),
                part('footR', [0.28, 0.12, 0.36], [0, -0.24, 0.08], c3, shape='box', parent='legR'),
            ],
        }
    if archetype == 'quadruped':  # 四足走獸（方塊身頭腿＋圓球吻鼻眼＋圓錐耳＋圓柱尾）
        return {
            'radius': 0.44, 'height': 0.95,
            'parts': [
                part('body', [0.48, 0.42, 0.82], [0, 0.46, 0], c1, shape='box'),
                part('chest', [0.46, 0.36, 0.32], [0, 0.48, 0.26], c2, shape='box'),
                part('belly', [0.36, 0.12, 0.56], [0, 0.26, 0.02], c3, shape='box'),
                part('ridge', [0.12, 0.14, 0.44], [0, 0.7, -0.02], c2, shape='box', glow=glow_body),
                part('tail', [0.12, 0.12, 0.3], [0, 0.52, -0.48], c2, shape='cylinder', top=0.6, rot=[65, 0, 0], anim='tailWag'),
                part('tailTip', [0.11, 0.18, 0.11], [0, 0.06, -0.18], c3, shape='cone', rot=[-55, 0, 0], glow=glow_body, parent='tail'),
                part('neck', [0.28, 0.26, 0.24], [0, 0.58, 0.38], c2, shape='box', rot=[20, 0, 0]),
                part('head', [0.36, 0.34, 0.36], [0, 0.68, 0.52], c1, shape='box', anim='headLook'),
                part('snout', [0.2, 0.15, 0.2], [0, -0.05, 0.2], c3, shape='sphere', parent='head'),
                part('nose', [0.09, 0.07, 0.06], [0, -0.02, 0.31], c2, shape='sphere', parent='head'),
                part('earL', [0.1, 0.22, 0.08], [-0.14, 0.21, -0.03], c2, shape='cone', rot=[-10, 0, 18], parent='head'),
                part('earR', [0.1, 0.22, 0.08], [0.14, 0.21, -0.03], c2, shape='cone', rot=[-10, 0, -18], parent='head'),
                part('eyeL', [0.07, 0.07, 0.04], [-0.12, 0.06, 0.18], eye, shape='sphere', glow=True, parent='head'),
                part('eyeR', [0.07, 0.07, 0.04], [0.12, 0.06, 0.18], eye, shape='sphere', glow=True, parent='head'),
                part('legFL', [0.13, 0.3, 0.13], [-0.15, 0.15, 0.25], c3, shape='box', anim='legSwing', phase=0),
                part('legFR', [0.13, 0.3, 0.13], [0.15, 0.15, 0.25], c3, shape='box', anim='legSwing', phase=0.5),
                part('legBL', [0.13, 0.3, 0.13], [-0.15, 0.15, -0.25], c3, shape='box', anim='legSwing', phase=0.5),
                part('legBR', [0.13, 0.3, 0.13], [0.15, 0.15, -0.25], c3, shape='box', anim='legSwing', phase=0),
            ],
        }
    if archetype == 'bird':  # 雙足飛鳥／企鵝（方塊身頭翅尾＋圓錐喙冠＋圓球眼頰＋圓柱腳）
        return {
            'radius': 0.4, 'height': 0.9,
            'parts': [
                part('body', [0.38, 0.34, 0.56], [0, 0.48, 0], c1, shape='box', anim='bob'),
                part('chest', [0.3, 0.24, 0.28], [0, -0.04, 0.16], c3, shape='box', parent='body'),
                part('head', [0.28, 0.26, 0.28], [0, 0.2, 0.3], c1, shape='box', parent='body'),
                part('crest', [0.1, 0.2, 0.12], [0, 0.18, -0.04], c2, shape='cone', rot=[-30, 0, 0], glow=glow_body, parent='head'),
                part('beak', [0.12, 0.1, 0.2], [0, -0.01, 0.2], c3, shape='cone', rot=[90, 0, 0], parent='head'),
                part('cheekL', [0.06, 0.08, 0.08], [-0.14, -0.02, 0.05], c2, shape='sphere', parent='head'),
                part('cheekR', [0.06, 0.08, 0.08], [0.14, -0.02, 0.05], c2, shape='sphere', parent='head'),
                part('eyeL', [0.06, 0.06, 0.04], [-0.1, 0.04, 0.14], eye, shape='sphere', glow=True, parent='head'),
                part('eyeR', [0.06, 0.06, 0.04], [0.1, 0.04, 0.14], eye, shape='sphere', glow=True, parent='head'),
                part('wingL', [0.46, 0.06, 0.34], [-0.36, 0.06, 0], c2, shape='box', rot=[0, 0, 8], anim='wingFlap', parent='body'),
                part('wingR', [0.46, 0.06, 0.34], [0.36, 0.06, 0], c2, shape='box', rot=[0, 0, -8], anim='wingFlap', parent='body'),
                part('tail', [0.22, 0.06, 0.3], [0, 0.04, -0.38], c2, shape='box', rot=[-15, 0, 0], parent='body'),
                part('legL', [0.07, 0.22, 0.07], [-0.1, 0.11, 0.02], c3, shape='cylinder', top=0.65, anim='legSwing', phase=0),
                part('legR', [0.07, 0.22, 0.07], [0.1, 0.11, 0.02], c3, shape='cylinder', top=0.65, anim='legSwing', phase=0.5),
            ],
        }
    if archetype == 'crab':  # 甲殼蟹／甲蟲（方塊甲殼與四足＋圓球大鉗／眼＋圓錐鉗尖）
        return {
            'radius': 0.46, 'height': 0.72,
            'parts': [
                part('shell', [0.7, 0.32, 0.62], [0, 0.32, 0], c1, shape='box', anim='bob'),
                part('plate', [0.48, 0.14, 0.44], [0, 0.18, -0.02], c2, shape='box', glow=glow_body, parent='shell'),
                part('rim', [0.76, 0.08, 0.68], [0, -0.06, 0], c3, shape='box', parent='shell'),
                part('eyeStalkL', [0.05, 0.12, 0.05], [-0.15, 0.16, 0.24], c3, shape='cylinder', top=0.8, rot=[15, 0, -10], parent='shell'),
                part('eyeStalkR', [0.05, 0.12, 0.05], [0.15, 0.16, 0.24], c3, shape='cylinder', top=0.8, rot=[15, 0, 10], parent='shell'),
                part('eyeL', [0.08, 0.08, 0.08], [-0.16, 0.23, 0.26], eye, shape='sphere', glow=True, parent='shell'),
                part('eyeR', [0.08, 0.08, 0.08], [0.16, 0.23, 0.26], eye, shape='sphere', glow=True, parent='shell'),
                part('armL', [0.12, 0.12, 0.22], [-0.38, -0.01, 0.2], c3, shape='box', rot=[0, 20, 0], parent='shell'),
                part('armR', [0.12, 0.12, 0.22], [0.38, -0.01, 0.2], c3, shape='box', rot=[0, -20, 0], parent='shell'),
                part('clawL', [0.22, 0.18, 0.26], [-0.44, 0.02, 0.35], c2, shape='sphere', parent='shell'),
                part('clawR', [0.22, 0.18, 0.26], [0.44, 0.02, 0.35], c2, shape='sphere', parent='shell'),
                part('pincerL', [0.1, 0.16, 0.1], [-0.4, 0.04, 0.48], c3, shape='cone', rot=[85, 15, 0], parent='shell'),
                part('pincerR', [0.1, 0.16, 0.1], [0.4, 0.04, 0.48], c3, shape='cone', rot=[85, -15, 0], parent='shell'),
                part('legL1', [0.1, 0.22, 0.1], [-0.34, 0.11, 0.12], c3, shape='box', anim='legSwing', phase=0),
                part('legL2', [0.1, 0.22, 0.1], [-0.34, 0.11, -0.14], c3, shape='box', anim='legSwing', phase=0.5),
                part('legR1', [0.1, 0.22, 0.1], [0.34, 0.11, 0.12], c3, shape='box', anim='legSwing', phase=0.5),
                part('legR2', [0.1, 0.22, 0.1], [0.34, 0.11, -0.14], c3, shape='box', anim='legSwing', phase=0),
            ],
        }
    if archetype == 'golem':  # 直立石兵／精靈／樹人（方塊身頭手腿＋圓球核心／肩／拳／眼＋圓錐角）
        return {
            'radius': 0.42, 'height': 1.15,
            'parts': [
                part('torso', [0.54, 0.5, 0.38], [0, 0.64, 0], c1, shape='box'),
                part('core', [0.2, 0.2, 0.12], [0, 0.7, 0.19], c2, shape='sphere', glow=True),
                part('waist', [0.38, 0.16, 0.3], [0, 0.38, 0], c3, shape='box'),
                part('shoulderL', [0.24, 0.22, 0.24], [-0.36, 0.8, 0], c2, shape='sphere'),
                part('shoulderR', [0.24, 0.22, 0.24], [0.36, 0.8, 0], c2, shape='sphere'),
                part('head', [0.38, 0.34, 0.36], [0, 1.06, 0], c1, shape='box', anim='headLook'),
                part('hornL', [0.1, 0.2, 0.1], [-0.14, 0.2, 0], c2, shape='cone', rot=[0, 0, 20], glow=glow_body, parent='head'),
                part('hornR', [0.1, 0.2, 0.1], [0.14, 0.2, 0], c2, shape='cone', rot=[0, 0, -20], glow=glow_body, parent='head'),
                part('eyeL', [0.08, 0.07, 0.04], [-0.09, 0.03, 0.18], eye, shape='sphere', glow=True, parent='head'),
                part('eyeR', [0.08, 0.07, 0.04], [0.09, 0.03, 0.18], eye, shape='sphere', glow=True, parent='head'),
                part('armL', [0.16, 0.38, 0.16], [-0.38, 0.56, 0.04], c3, shape='box', anim='legSwing', phase=0.5),
                part('armR', [0.16, 0.38, 0.16], [0.38, 0.56, 0.04], c3, shape='box', anim='legSwing', phase=0),
                part('fistL', [0.2, 0.18, 0.2], [0, -0.2, 0.02], c2, shape='sphere', parent='armL'),
                part('fistR', [0.2, 0.18, 0.2], [0, -0.2, 0.02], c2, shape='sphere', parent='armR'),
                part('legL', [0.18, 0.34, 0.18], [-0.15, 0.17, 0], c3, shape='box', anim='legSwing', phase=0),
                part('legR', [0.18, 0.34, 0.18], [0.15, 0.17, 0], c3, shape='box', anim='legSwing', phase=0.5),
            ],
        }
    if archetype == 'lizard':  # 爬行蜥蜴／蠑螈（方塊身頭腿＋圓錐背晶與尾尖＋圓柱尾＋圓球吻眼）
        return {
            'radius': 0.4, 'height': 0.72,
            'parts': [
                part('body', [0.38, 0.26, 0.72], [0, 0.24, 0], c1, shape='box'),
                part('belly', [0.28, 0.08, 0.56], [0, 0.12, 0], c3, shape='box'),
                part('gem1', [0.12, 0.2, 0.12], [0, 0.42, 0.12], c2, shape='cone', rot=[-15, 0, 0], glow=glow_body),
                part('gem2', [0.1, 0.17, 0.1], [0, 0.4, -0.08], c2, shape='cone', rot=[-20, 0, 0], glow=glow_body),
                part('gem3', [0.08, 0.14, 0.08], [0, 0.37, -0.26], c3, shape='cone', rot=[-25, 0, 0], glow=glow_body),
                part('tail', [0.14, 0.14, 0.38], [0, 0.22, -0.48], c1, shape='cylinder', top=0.5, rot=[85, 0, 0], anim='tailWag'),
                part('tailTip', [0.1, 0.26, 0.1], [0, 0.0, -0.28], c2, shape='cone', rot=[-85, 0, 0], glow=glow_body, parent='tail'),
                part('head', [0.32, 0.24, 0.34], [0, 0.29, 0.46], c1, shape='box', anim='headLook'),
                part('snout', [0.2, 0.14, 0.18], [0, -0.02, 0.18], c2, shape='sphere', parent='head'),
                part('crest', [0.08, 0.16, 0.1], [0, 0.15, -0.04], c2, shape='cone', rot=[-30, 0, 0], parent='head'),
                part('eyeL', [0.07, 0.07, 0.04], [-0.11, 0.05, 0.16], eye, shape='sphere', glow=True, parent='head'),
                part('eyeR', [0.07, 0.07, 0.04], [0.11, 0.05, 0.16], eye, shape='sphere', glow=True, parent='head'),
                part('legFL', [0.11, 0.16, 0.11], [-0.21, 0.08, 0.22], c3, shape='box', anim='legSwing', phase=0),
                part('legFR', [0.11, 0.16, 0.11], [0.21, 0.08, 0.22], c3, shape='box', anim='legSwing', phase=0.5),
                part('legBL', [0.11, 0.16, 0.11], [-0.21, 0.08, -0.22], c3, shape='box', anim='legSwing', phase=0.5),
                part('legBR', [0.11, 0.16, 0.11], [0.21, 0.08, -0.22], c3, shape='box', anim='legSwing', phase=0),
            ],
        }
    if archetype == 'slime':  # 彈跳史萊姆／花苞／蘑菇怪（方塊果凍體與帽蓋＋圓球核心斑點與眼）
        return {
            'radius': 0.42, 'height': 0.85,
            'parts': [
                part('body', [0.6, 0.48, 0.6], [0, 0.28, 0], c1, shape='box', anim='bob'),
                part('base', [0.66, 0.12, 0.66], [0, -0.18, 0], c3, shape='box', parent='body'),
                part('core', [0.28, 0.24, 0.28], [0, -0.02, 0], c2, shape='sphere', glow=glow_body, parent='body'),
                part('cap', [0.74, 0.2, 0.74], [0, 0.26, 0], c2, shape='box', glow=glow_body, parent='body'),
                part('spot1', [0.14, 0.08, 0.14], [-0.18, 0.1, 0.14], c3, shape='sphere', parent='cap'),
                part('spot2', [0.14, 0.08, 0.14], [0.18, 0.1, -0.12], c3, shape='sphere', parent='cap'),
                part('spot3', [0.1, 0.07, 0.1], [-0.16, 0.1, -0.18], c3, shape='sphere', parent='cap'),
                part('spot4', [0.1, 0.07, 0.1], [0.16, 0.1, 0.18], c3, shape='sphere', parent='cap'),
                part('cheekL', [0.09, 0.06, 0.04], [-0.19, -0.04, 0.3], c2, shape='sphere', parent='body'),
                part('cheekR', [0.09, 0.06, 0.04], [0.19, -0.04, 0.3], c2, shape='sphere', parent='body'),
                part('eyeL', [0.09, 0.11, 0.05], [-0.13, 0.05, 0.3], eye, shape='sphere', glow=True, parent='body'),
                part('eyeR', [0.09, 0.11, 0.05], [0.13, 0.05, 0.3], eye, shape='sphere', glow=True, parent='body'),
                part('pupilL', [0.04, 0.05, 0.03], [-0.13, 0.04, 0.33], '#1a1a1a', shape='sphere', parent='body'),
                part('pupilR', [0.04, 0.05, 0.03], [0.13, 0.04, 0.33], '#1a1a1a', shape='sphere', parent='body'),
            ],
        }
    if archetype == 'moth':  # 飛蛾／蜜蜂／浮空靈（方塊腹胸翅＋圓球頭眼＋圓錐觸角尾針）
        return {
            'radius': 0.4, 'height': 0.68,
            'parts': [
                part('body', [0.28, 0.26, 0.56], [0, 0.36, 0], c1, shape='box', anim='bob'),
                part('thorax', [0.3, 0.26, 0.22], [0, 0.02, 0.12], c2, shape='box', parent='body'),
                part('stripe', [0.3, 0.27, 0.16], [0, 0, -0.1], c2, shape='box', glow=glow_body, parent='body'),
                part('tailTip', [0.14, 0.2, 0.14], [0, -0.02, -0.32], c3, shape='cone', rot=[-90, 0, 0], glow=glow_body, parent='body'),
                part('head', [0.22, 0.2, 0.2], [0, 0.04, 0.34], c1, shape='sphere', parent='body'),
                part('antL', [0.04, 0.16, 0.04], [-0.07, 0.15, 0.04], c2, shape='cone', rot=[20, 0, 18], parent='head'),
                part('antR', [0.04, 0.16, 0.04], [0.07, 0.15, 0.04], c2, shape='cone', rot=[20, 0, -18], parent='head'),
                part('eyeL', [0.07, 0.07, 0.04], [-0.08, 0.03, 0.1], eye, shape='sphere', glow=True, parent='head'),
                part('eyeR', [0.07, 0.07, 0.04], [0.08, 0.03, 0.1], eye, shape='sphere', glow=True, parent='head'),
                part('wingL', [0.44, 0.04, 0.32], [-0.36, 0.08, 0.04], c3, shape='box', glow=glow_body, anim='wingFlap', parent='body'),
                part('wingR', [0.44, 0.04, 0.32], [0.36, 0.08, 0.04], c3, shape='box', glow=glow_body, anim='wingFlap', parent='body'),
                part('wingSubL', [0.26, 0.03, 0.22], [-0.14, -0.01, -0.16], c2, shape='box', parent='wingL'),
                part('wingSubR', [0.26, 0.03, 0.22], [0.14, -0.01, -0.16], c2, shape='box', parent='wingR'),
            ],
        }
    # hopper：青蛙／兔子／跳跳怪（方塊身體與前後腿＋圓球尾與吻眼＋圓錐長耳）
    return {
        'radius': 0.36, 'height': 0.78,
        'parts': [
            part('body', [0.44, 0.34, 0.48], [0, 0.28, 0], c1, shape='box', anim='bob'),
            part('belly', [0.32, 0.12, 0.36], [0, -0.1, 0.04], c3, shape='box', parent='body'),
            part('tail', [0.14, 0.14, 0.14], [0, 0.02, -0.26], c2, shape='sphere', glow=glow_body, parent='body'),
            part('head', [0.34, 0.28, 0.32], [0, 0.15, 0.24], c1, shape='box', parent='body'),
            part('snout', [0.2, 0.13, 0.14], [0, -0.04, 0.16], c3, shape='sphere', parent='head'),
            part('nose', [0.08, 0.06, 0.05], [0, -0.01, 0.23], c2, shape='sphere', parent='head'),
            part('earL', [0.09, 0.24, 0.09], [-0.11, 0.21, -0.02], c2, shape='cone', rot=[-10, 0, 15], parent='head'),
            part('earR', [0.09, 0.24, 0.09], [0.11, 0.21, -0.02], c2, shape='cone', rot=[-10, 0, -15], parent='head'),
            part('eyeL', [0.09, 0.09, 0.05], [-0.11, 0.06, 0.15], eye, shape='sphere', glow=True, parent='head'),
            part('eyeR', [0.09, 0.09, 0.05], [0.11, 0.06, 0.15], eye, shape='sphere', glow=True, parent='head'),
            part('armL', [0.08, 0.16, 0.08], [-0.2, -0.08, 0.18], c3, shape='box', parent='body'),
            part('armR', [0.08, 0.16, 0.08], [0.2, -0.08, 0.18], c3, shape='box', parent='body'),
            part('legL', [0.13, 0.16, 0.24], [-0.2, 0.08, -0.08], c3, shape='box', anim='legSwing', phase=0),
            part('legR', [0.13, 0.16, 0.24], [0.2, 0.08, -0.08], c3, shape='box', anim='legSwing', phase=0.5),
        ],
    }


def build_medium_model(archetype, c1, c2, c3, eye='#ffe066', glow_body=False):
    """中型魔物精緻模型（22～34 個部位：胸腹肩、大腿小腿爪、多節尾、翼骨＋翼膜）"""
    if archetype in ('bird', 'moth'):  # 中型飛龍／巨蜂／巨蛾（26 部位：含翼骨＋雙片翼膜＋3節尾）
        return {
            'radius': 0.78, 'height': 1.85,
            'parts': [
                part('body', [0.72, 0.62, 1.1], [0, 0.92, 0], c1, shape='box', anim='bob'),
                part('chest', [0.64, 0.48, 0.56], [0, -0.08, 0.3], c3, shape='sphere', parent='body'),
                part('shL', [0.34, 0.32, 0.36], [-0.42, 0.16, 0.28], c2, shape='sphere', parent='body'),
                part('shR', [0.34, 0.32, 0.36], [0.42, 0.16, 0.28], c2, shape='sphere', parent='body'),
                part('spine1', [0.12, 0.22, 0.14], [0, 0.42, 0.1], c2, shape='cone', rot=[-20, 0, 0], glow=glow_body, parent='body'),
                part('spine2', [0.1, 0.2, 0.12], [0, 0.4, -0.22], c2, shape='cone', rot=[-25, 0, 0], glow=glow_body, parent='body'),
                part('neck', [0.32, 0.42, 0.32], [0, 0.36, 0.56], c1, shape='cylinder', top=0.8, rot=[32, 0, 0], parent='body'),
                part('head', [0.46, 0.38, 0.54], [0, 0.58, 0.84], c1, shape='box', parent='body'),
                part('jaw', [0.34, 0.14, 0.42], [0, -0.16, 0.14], c3, shape='box', rot=[8, 0, 0], parent='head'),
                part('brow', [0.5, 0.1, 0.16], [0, 0.16, 0.2], c2, shape='box', parent='head'),
                part('hornL', [0.1, 0.34, 0.1], [-0.16, 0.28, -0.06], c2, shape='cone', rot=[-32, 0, 15], glow=glow_body, parent='head'),
                part('hornR', [0.1, 0.34, 0.1], [0.16, 0.28, -0.06], c2, shape='cone', rot=[-32, 0, -15], glow=glow_body, parent='head'),
                part('beak', [0.22, 0.16, 0.34], [0, -0.02, 0.36], c3, shape='cone', rot=[90, 0, 0], parent='head'),
                part('eyeL', [0.09, 0.09, 0.05], [-0.18, 0.06, 0.24], eye, shape='sphere', glow=True, parent='head'),
                part('eyeR', [0.09, 0.09, 0.05], [0.18, 0.06, 0.24], eye, shape='sphere', glow=True, parent='head'),
                # 翅膀：骨架＋雙片寬薄翼膜
                part('wBoneL', [0.9, 0.1, 0.12], [-0.68, 0.18, 0.18], c3, shape='box', anim='wingFlap', parent='body'),
                part('wMem1L', [0.52, 0.04, 0.62], [-0.26, -0.02, -0.32], c2, shape='box', glow=glow_body, parent='wBoneL'),
                part('wMem2L', [0.56, 0.04, 0.48], [-0.66, -0.02, -0.24], c2, shape='box', glow=glow_body, parent='wBoneL'),
                part('wBoneR', [0.9, 0.1, 0.12], [0.68, 0.18, 0.18], c3, shape='box', anim='wingFlap', parent='body'),
                part('wMem1R', [0.52, 0.04, 0.62], [0.26, -0.02, -0.32], c2, shape='box', glow=glow_body, parent='wBoneR'),
                part('wMem2R', [0.56, 0.04, 0.48], [0.66, -0.02, -0.24], c2, shape='box', glow=glow_body, parent='wBoneR'),
                # 3 節漸細尾巴
                part('tail1', [0.3, 0.26, 0.42], [0, 0.06, -0.72], c1, shape='cylinder', top=0.75, rot=[82, 0, 0], parent='body'),
                part('tail2', [0.2, 0.2, 0.4], [0, -0.36, 0], c2, shape='cylinder', top=0.65, parent='tail1'),
                part('tail3', [0.14, 0.34, 0.14], [0, -0.34, 0], c3, shape='cone', rot=[180, 0, 0], glow=glow_body, parent='tail2'),
                part('legL', [0.2, 0.56, 0.2], [-0.22, 0.28, 0.0], c3, shape='cylinder', top=0.7, anim='legSwing', phase=0),
                part('legR', [0.2, 0.56, 0.2], [0.22, 0.28, 0.0], c3, shape='cylinder', top=0.7, anim='legSwing', phase=0.5),
            ],
        }
    if archetype in ('quadruped', 'lizard'):  # 中型走獸／大蜥蜴（28 部位：胸腹肩、頭顎角牙、四腿＋爪、3節尾）
        return {
            'radius': 0.82, 'height': 1.75,
            'parts': [
                part('body', [0.88, 0.72, 1.48], [0, 0.86, 0], c1, shape='box'),
                part('chest', [0.84, 0.64, 0.6], [0, 0.9, 0.48], c2, shape='sphere'),
                part('belly', [0.68, 0.24, 1.05], [0, 0.52, 0.04], c3, shape='box'),
                part('shL', [0.38, 0.4, 0.44], [-0.46, 1.0, 0.42], c2, shape='sphere'),
                part('shR', [0.38, 0.4, 0.44], [0.46, 1.0, 0.42], c2, shape='sphere'),
                part('sp1', [0.16, 0.32, 0.18], [0, 1.32, 0.3], c2, shape='cone', rot=[-18, 0, 0], glow=glow_body),
                part('sp2', [0.14, 0.28, 0.16], [0, 1.3, -0.08], c2, shape='cone', rot=[-22, 0, 0], glow=glow_body),
                part('sp3', [0.12, 0.24, 0.14], [0, 1.26, -0.44], c3, shape='cone', rot=[-26, 0, 0], glow=glow_body),
                part('neck', [0.5, 0.46, 0.46], [0, 1.08, 0.72], c2, shape='cylinder', top=0.85, rot=[25, 0, 0]),
                part('head', [0.64, 0.56, 0.66], [0, 1.26, 1.04], c1, shape='box', anim='headLook'),
                part('snout', [0.38, 0.26, 0.36], [0, -0.06, 0.4], c3, shape='box', parent='head'),
                part('jaw', [0.34, 0.14, 0.34], [0, -0.22, 0.34], c2, shape='box', rot=[8, 0, 0], parent='head'),
                part('brow', [0.68, 0.12, 0.22], [0, 0.22, 0.26], c2, shape='box', parent='head'),
                part('hornL', [0.14, 0.4, 0.14], [-0.24, 0.38, -0.04], c2, shape='cone', rot=[-22, 0, 20], glow=glow_body, parent='head'),
                part('hornR', [0.14, 0.4, 0.14], [0.24, 0.38, -0.04], c2, shape='cone', rot=[-22, 0, -20], glow=glow_body, parent='head'),
                part('tuskL', [0.08, 0.2, 0.08], [-0.14, -0.14, 0.52], '#f2e8cf', shape='cone', rot=[-20, 0, 0], parent='head'),
                part('tuskR', [0.08, 0.2, 0.08], [0.14, -0.14, 0.52], '#f2e8cf', shape='cone', rot=[-20, 0, 0], parent='head'),
                part('eyeL', [0.1, 0.1, 0.06], [-0.24, 0.08, 0.32], eye, shape='sphere', glow=True, parent='head'),
                part('eyeR', [0.1, 0.1, 0.06], [0.24, 0.08, 0.32], eye, shape='sphere', glow=True, parent='head'),
                part('tail1', [0.26, 0.26, 0.5], [0, 0.96, -0.88], c2, shape='cylinder', top=0.72, rot=[78, 0, 0], anim='tailWag'),
                part('tail2', [0.18, 0.4, 0.18], [0, 0.38, 0], c3, shape='cone', glow=glow_body, parent='tail1'),
                part('legFL', [0.24, 0.56, 0.24], [-0.3, 0.28, 0.48], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0),
                part('clawFL', [0.26, 0.12, 0.3], [0, -0.24, 0.06], c2, shape='box', parent='legFL'),
                part('legFR', [0.24, 0.56, 0.24], [0.3, 0.28, 0.48], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0.5),
                part('clawFR', [0.26, 0.12, 0.3], [0, -0.24, 0.06], c2, shape='box', parent='legFR'),
                part('legBL', [0.24, 0.56, 0.24], [-0.3, 0.28, -0.48], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0.5),
                part('legBR', [0.24, 0.56, 0.24], [0.3, 0.28, -0.48], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0),
            ],
        }
    if archetype == 'crab':  # 中型巨蟹／鐮蟲（24 部位）
        return {
            'radius': 0.88, 'height': 1.38,
            'parts': [
                part('shell', [1.34, 0.62, 1.18], [0, 0.62, 0], c1, shape='box', anim='bob'),
                part('dome', [0.96, 0.32, 0.86], [0, 0.38, -0.04], c2, shape='sphere', glow=glow_body, parent='shell'),
                part('rim', [1.44, 0.16, 1.28], [0, -0.1, 0], c3, shape='box', parent='shell'),
                part('spL', [0.16, 0.36, 0.16], [-0.45, 0.42, -0.2], c2, shape='cone', rot=[0, 0, 22], parent='shell'),
                part('spR', [0.16, 0.36, 0.16], [0.45, 0.42, -0.2], c2, shape='cone', rot=[0, 0, -22], parent='shell'),
                part('stL', [0.09, 0.22, 0.09], [-0.28, 0.3, 0.46], c3, shape='cylinder', rot=[15, 0, -10], parent='shell'),
                part('stR', [0.09, 0.22, 0.09], [0.28, 0.3, 0.46], c3, shape='cylinder', rot=[15, 0, 10], parent='shell'),
                part('eyeL', [0.14, 0.14, 0.14], [-0.3, 0.44, 0.5], eye, shape='sphere', glow=True, parent='shell'),
                part('eyeR', [0.14, 0.14, 0.14], [0.3, 0.44, 0.5], eye, shape='sphere', glow=True, parent='shell'),
                part('armL', [0.22, 0.22, 0.44], [-0.72, -0.02, 0.36], c3, shape='box', rot=[0, 22, 0], parent='shell'),
                part('clawL', [0.42, 0.34, 0.48], [-0.84, 0.04, 0.66], c2, shape='sphere', parent='shell'),
                part('pinL1', [0.14, 0.32, 0.14], [-0.74, 0.08, 0.92], c3, shape='cone', rot=[85, 15, 0], parent='shell'),
                part('pinL2', [0.12, 0.26, 0.12], [-0.94, 0.04, 0.88], c3, shape='cone', rot=[85, 25, 0], parent='shell'),
                part('armR', [0.22, 0.22, 0.44], [0.72, -0.02, 0.36], c3, shape='box', rot=[0, -22, 0], parent='shell'),
                part('clawR', [0.42, 0.34, 0.48], [0.84, 0.04, 0.66], c2, shape='sphere', parent='shell'),
                part('pinR1', [0.14, 0.32, 0.14], [0.74, 0.08, 0.92], c3, shape='cone', rot=[85, -15, 0], parent='shell'),
                part('pinR2', [0.12, 0.26, 0.12], [0.94, 0.04, 0.88], c3, shape='cone', rot=[85, -25, 0], parent='shell'),
                part('legL1', [0.18, 0.42, 0.18], [-0.66, 0.21, 0.24], c3, shape='box', anim='legSwing', phase=0),
                part('legL2', [0.18, 0.42, 0.18], [-0.66, 0.21, -0.24], c3, shape='box', anim='legSwing', phase=0.5),
                part('legR1', [0.18, 0.42, 0.18], [0.66, 0.21, 0.24], c3, shape='box', anim='legSwing', phase=0.5),
                part('legR2', [0.18, 0.42, 0.18], [0.66, 0.21, -0.24], c3, shape='box', anim='legSwing', phase=0),
            ],
        }
    if archetype == 'golem':  # 中型石兵／木兵／重裝獸（24 部位）
        return {
            'radius': 0.8, 'height': 2.2,
            'parts': [
                part('torso', [1.04, 0.96, 0.72], [0, 1.24, 0], c1, shape='box'),
                part('chest', [0.88, 0.5, 0.44], [0, 1.38, 0.24], c2, shape='sphere'),
                part('core', [0.36, 0.36, 0.2], [0, 1.34, 0.42], c2, shape='sphere', glow=True),
                part('waist', [0.74, 0.3, 0.56], [0, 0.72, 0], c3, shape='box'),
                part('shL', [0.46, 0.42, 0.46], [-0.72, 1.54, 0], c2, shape='sphere'),
                part('shR', [0.46, 0.42, 0.46], [0.72, 1.54, 0], c2, shape='sphere'),
                part('head', [0.72, 0.64, 0.68], [0, 2.02, 0.04], c1, shape='box', anim='headLook'),
                part('brow', [0.78, 0.14, 0.22], [0, 0.2, 0.3], c3, shape='box', parent='head'),
                part('hornL', [0.18, 0.38, 0.18], [-0.26, 0.4, 0], c2, shape='cone', rot=[0, 0, 20], glow=glow_body, parent='head'),
                part('hornR', [0.18, 0.38, 0.18], [0.26, 0.4, 0], c2, shape='cone', rot=[0, 0, -20], glow=glow_body, parent='head'),
                part('eyeL', [0.14, 0.12, 0.06], [-0.18, 0.06, 0.34], eye, shape='sphere', glow=True, parent='head'),
                part('eyeR', [0.14, 0.12, 0.06], [0.18, 0.06, 0.34], eye, shape='sphere', glow=True, parent='head'),
                part('armL', [0.3, 0.74, 0.3], [-0.74, 1.08, 0.08], c3, shape='box', anim='legSwing', phase=0.5),
                part('fistL', [0.38, 0.34, 0.38], [0, -0.4, 0.04], c2, shape='sphere', parent='armL'),
                part('clawL1', [0.1, 0.22, 0.1], [-0.1, -0.22, 0.12], c3, shape='cone', rot=[180, 0, 0], parent='fistL'),
                part('clawL2', [0.1, 0.22, 0.1], [0.1, -0.22, 0.12], c3, shape='cone', rot=[180, 0, 0], parent='fistL'),
                part('armR', [0.3, 0.74, 0.3], [0.74, 1.08, 0.08], c3, shape='box', anim='legSwing', phase=0),
                part('fistR', [0.38, 0.34, 0.38], [0, -0.4, 0.04], c2, shape='sphere', parent='armR'),
                part('clawR1', [0.1, 0.22, 0.1], [-0.1, -0.22, 0.12], c3, shape='cone', rot=[180, 0, 0], parent='fistR'),
                part('clawR2', [0.1, 0.22, 0.1], [0.1, -0.22, 0.12], c3, shape='cone', rot=[180, 0, 0], parent='fistR'),
                part('legL', [0.34, 0.66, 0.34], [-0.3, 0.33, 0], c3, shape='cylinder', top=0.82, anim='legSwing', phase=0),
                part('footL', [0.38, 0.16, 0.44], [0, -0.28, 0.06], c2, shape='box', parent='legL'),
                part('legR', [0.34, 0.66, 0.34], [0.3, 0.33, 0], c3, shape='cylinder', top=0.82, anim='legSwing', phase=0.5),
                part('footR', [0.38, 0.16, 0.44], [0, -0.28, 0.06], c2, shape='box', parent='legR'),
            ],
        }
    if archetype == 'slime':  # 中型巨史萊姆（20 部位）
        return {
            'radius': 0.8, 'height': 1.65,
            'parts': [
                part('body', [1.14, 0.92, 1.14], [0, 0.54, 0], c1, shape='box', anim='bob'),
                part('base', [1.26, 0.24, 1.26], [0, -0.34, 0], c3, shape='box', parent='body'),
                part('core', [0.54, 0.48, 0.54], [0, -0.04, 0], c2, shape='sphere', glow=True, parent='body'),
                part('cap', [1.4, 0.36, 1.4], [0, 0.5, 0], c2, shape='box', glow=glow_body, parent='body'),
                part('sp1', [0.22, 0.36, 0.22], [-0.36, 0.3, 0.3], c3, shape='cone', parent='cap'),
                part('sp2', [0.22, 0.36, 0.22], [0.36, 0.3, -0.26], c3, shape='cone', parent='cap'),
                part('sp3', [0.18, 0.3, 0.18], [-0.3, 0.28, -0.32], c3, shape='cone', parent='cap'),
                part('sp4', [0.18, 0.3, 0.18], [0.3, 0.28, 0.32], c3, shape='cone', parent='cap'),
                part('cr1', [0.22, 0.14, 0.22], [0, 0.26, 0], eye, shape='sphere', glow=True, parent='cap'),
                part('cr2', [0.16, 0.12, 0.16], [0.24, 0.2, 0.1], eye, shape='sphere', glow=True, parent='cap'),
                part('cheekL', [0.16, 0.1, 0.08], [-0.36, -0.08, 0.56], c2, shape='sphere', parent='body'),
                part('cheekR', [0.16, 0.1, 0.08], [0.36, -0.08, 0.56], c2, shape='sphere', parent='body'),
                part('eyeL', [0.18, 0.2, 0.08], [-0.24, 0.1, 0.56], eye, shape='sphere', glow=True, parent='body'),
                part('eyeR', [0.18, 0.2, 0.08], [0.24, 0.1, 0.56], eye, shape='sphere', glow=True, parent='body'),
                part('pupL', [0.08, 0.1, 0.05], [-0.24, 0.08, 0.61], '#1a1a1a', shape='sphere', parent='body'),
                part('pupR', [0.08, 0.1, 0.05], [0.24, 0.08, 0.61], '#1a1a1a', shape='sphere', parent='body'),
                part('podL', [0.22, 0.22, 0.28], [-0.56, -0.36, 0.22], c3, shape='sphere', parent='body'),
                part('podR', [0.22, 0.22, 0.28], [0.56, -0.36, 0.22], c3, shape='sphere', parent='body'),
                part('podBL', [0.22, 0.22, 0.28], [-0.56, -0.36, -0.22], c3, shape='sphere', parent='body'),
                part('podBR', [0.22, 0.22, 0.28], [0.56, -0.36, -0.22], c3, shape='sphere', parent='body'),
            ],
        }
    # dino：中型暴龍／迅猛龍（25 部位）
    return {
        'radius': 0.86, 'height': 2.55,
        'parts': [
            part('body', [1.02, 1.24, 1.12], [0, 1.26, -0.04], c1, shape='box', rot=[20, 0, 0]),
            part('belly', [0.74, 0.92, 0.48], [0, 1.2, 0.34], c3, shape='box', rot=[20, 0, 0]),
            part('fin1', [0.2, 0.46, 0.26], [0, 1.9, -0.24], c2, shape='cone', rot=[-35, 0, 0], glow=glow_body),
            part('fin2', [0.18, 0.4, 0.24], [0, 1.56, -0.46], c2, shape='cone', rot=[-45, 0, 0], glow=glow_body),
            part('fin3', [0.16, 0.32, 0.2], [0, 1.2, -0.6], c2, shape='cone', rot=[-55, 0, 0], glow=glow_body),
            part('tail1', [0.44, 0.44, 0.96], [0, 0.74, -0.92], c1, shape='cylinder', top=0.65, rot=[-75, 0, 0], anim='tailWag'),
            part('tail2', [0.3, 0.3, 0.6], [0, -0.56, 0], c2, shape='cylinder', top=0.5, parent='tail1'),
            part('tailTip', [0.22, 0.5, 0.22], [0, -0.52, 0], c3, shape='cone', rot=[180, 0, 0], glow=glow_body, parent='tail2'),
            part('neck', [0.56, 0.52, 0.52], [0, 1.86, 0.32], c1, shape='box', rot=[16, 0, 0]),
            part('head', [0.68, 0.56, 0.78], [0, 2.26, 0.64], c1, shape='box', anim='headLook'),
            part('snout', [0.46, 0.32, 0.5], [0, -0.04, 0.48], c1, shape='box', parent='head'),
            part('jaw', [0.42, 0.16, 0.46], [0, -0.22, 0.44], c3, shape='box', rot=[10, 0, 0], parent='head'),
            part('brow', [0.72, 0.12, 0.26], [0, 0.24, 0.24], c2, shape='box', parent='head'),
            part('hornL', [0.14, 0.34, 0.14], [-0.22, 0.32, -0.08], c2, shape='cone', rot=[-25, 0, 15], parent='head'),
            part('hornR', [0.14, 0.34, 0.14], [0.22, 0.32, -0.08], c2, shape='cone', rot=[-25, 0, -15], parent='head'),
            part('tuskL', [0.08, 0.18, 0.08], [-0.14, -0.14, 0.66], '#f2e8cf', shape='cone', rot=[-15, 0, 0], parent='head'),
            part('tuskR', [0.08, 0.18, 0.08], [0.14, -0.14, 0.66], '#f2e8cf', shape='cone', rot=[-15, 0, 0], parent='head'),
            part('eyeL', [0.12, 0.12, 0.08], [-0.26, 0.1, 0.3], eye, shape='sphere', glow=True, parent='head'),
            part('eyeR', [0.12, 0.12, 0.08], [0.26, 0.1, 0.3], eye, shape='sphere', glow=True, parent='head'),
            part('armL', [0.2, 0.38, 0.2], [-0.5, 1.48, 0.44], c3, shape='box', rot=[40, 0, 12]),
            part('armR', [0.2, 0.38, 0.2], [0.5, 1.48, 0.44], c3, shape='box', rot=[40, 0, -12]),
            part('legL', [0.36, 0.76, 0.36], [-0.38, 0.38, 0.04], c1, shape='cylinder', top=0.72, anim='legSwing', phase=0),
            part('footL', [0.4, 0.16, 0.5], [0, -0.32, 0.1], c3, shape='box', parent='legL'),
            part('legR', [0.36, 0.76, 0.36], [0.38, 0.38, 0.04], c1, shape='cylinder', top=0.72, anim='legSwing', phase=0.5),
            part('footR', [0.4, 0.16, 0.5], [0, -0.32, 0.1], c3, shape='box', parent='legR'),
        ],
    }


# 新增 80 種原創小型生物（每區各 20 種，參考魔物獵人與艾爾登法環生態類型）
# 格式：(id, name, biome, temper, hp, dmg, speed, time, flying, arch, colors(c1,c2,c3,eye,glow), drop_id, desc)
EXTRA_SPECS = [
    # ==================== 草原 grass（+20，合計 25） ====================
    ('moss_shroom', '苔傘菇', 'grass', 'retaliate', 14, 2, 2.1, 'any', False, 'slime', ('#d9cdb8', '#5fa352', '#f0e8d0', '#ffe066', False), 'spore_cap', '頭頂青翠傘蓋的慢吞吞菇怪，被打時會撞人反擊。'),
    ('petal_bud', '花苞妖', 'grass', 'hostile', 15, 2, 2.5, 'day', False, 'slime', ('#4e8c45', '#e86f8c', '#ffe26a', '#ff5252', False), 'petal_leaf', '偽裝成草叢花朵的小妖，靠近時會彈跳衝撞獵人。'),
    ('meadow_bee', '草蜜蜂', 'grass', 'pack', 11, 2, 3.8, 'day', True, 'moth', ('#f0c43c', '#3b2d1f', '#e6f2ff', '#ff7043', False), 'bee_wax', '在草原花叢採蜜的圓滾大蜜蜂，被打時會群起圍攻。'),
    ('reed_bird', '蘆葦雀', 'grass', 'flee', 9, 0, 3.9, 'day', True, 'bird', ('#8c7853', '#d9c296', '#e09a48', '#222222', False), 'soft_down', '靈巧穿梭在草叢間的小雀鳥，受驚嚇會立刻飛走。'),
    ('bark_beetle', '樹皮蟲', 'grass', 'retaliate', 19, 2, 2.2, 'any', False, 'crab', ('#6e4d32', '#9c734e', '#402c1b', '#ffdd55', False), 'hard_bark', '外殼像樹皮的草原大甲蟲，被打才會舉起大顎反擊。'),
    ('leaf_fox', '葉尾狐', 'grass', 'flee', 12, 0, 4.1, 'any', False, 'quadruped', ('#d97736', '#67ad4d', '#f5e6d0', '#ffe066', False), 'fox_tail', '尾巴像大綠葉的聰明小狐狸，一被打就飛快逃走。'),
    ('hay_ram', '草原羊', 'grass', 'pack', 18, 2, 2.8, 'day', False, 'quadruped', ('#e6dec8', '#b89567', '#5c4b3b', '#ffffff', False), 'soft_wool', '頭長彎角的群居綿羊，平時吃草，被打同伴會一起衝撞。'),
    ('dew_toad', '晨露蛙', 'grass', 'flee', 10, 0, 3.3, 'any', False, 'hopper', ('#5ea858', '#8ce082', '#3c7337', '#ffeb3b', False), 'dew_drop', '身上晶瑩濕潤的草原小青蛙，受到驚嚇就連跳逃開。'),
    ('thorn_hound', '荊棘犬', 'grass', 'pack', 16, 2, 3.6, 'night', False, 'quadruped', ('#4e6138', '#8f6b47', '#323d24', '#ff6b4a', False), 'boar_spine', '夜晚成群巡邏的野犬，打一隻附近同伴都會一起撲咬。'),
    ('mud_turtle', '泥殼龜', 'grass', 'retaliate', 22, 2, 1.8, 'any', False, 'crab', ('#5e5343', '#7a8a52', '#3b342a', '#ffd54f', False), 'mud_shell', '背上長滿泥巴與水草的小烏龜，被打才會撞過來。'),
    ('seed_finch', '果實鳥', 'grass', 'flee', 10, 0, 3.7, 'day', True, 'bird', ('#d65a47', '#f0a85b', '#e6c84f', '#222222', False), 'berry_seed', '愛吃樹果的鮮紅小鳥，被打時會拍翅急飛逃離。'),
    ('clover_hare', '草靈兔', 'grass', 'flee', 10, 0, 4.0, 'day', False, 'hopper', ('#74b362', '#a8e079', '#4f8241', '#fff176', False), 'clover_leaf', '毛色像青草的小兔子，藏在草地裡，被打就飛奔。'),
    ('oak_imp', '橡木靈', 'grass', 'hostile', 17, 2, 2.7, 'night', False, 'golem', ('#6b4b32', '#70ba56', '#4a3321', '#ffe047', True), 'oak_heart', '夜間出沒的木頭小精靈，會揮舞樹枝手臂追擊旅人。'),
    ('wind_moth', '風紋蛾', 'grass', 'flee', 11, 0, 3.5, 'night', True, 'moth', ('#7fb88b', '#d9f0c2', '#b3dec0', '#fff59d', True), 'moth_dust', '翅膀帶有風紋的夜行小蛾，受到攻擊會立刻飛高逃開。'),
    ('grass_drake', '草冠龍', 'grass', 'hostile', 18, 2, 3.5, 'any', False, 'lizard', ('#4e8c4d', '#92cf67', '#356134', '#ffca28', False), 'scale_chip', '頭頂翠綠小冠的迷你草龍，性格好鬥會主動追擊。'),
    ('honey_bear', '蜜糖熊', 'grass', 'retaliate', 24, 2, 2.4, 'day', False, 'quadruped', ('#8c5c38', '#f0b843', '#5c3b24', '#222222', False), 'honey_comb', '愛吃蜂蜜的圓胖小熊，平常悠閒散步，被打才揮掌。'),
    ('sun_sprite', '日光靈', 'grass', 'flee', 12, 0, 3.6, 'day', True, 'moth', ('#ffd84d', '#fff59d', '#ffeb80', '#ffffff', True), 'sun_pollen', '在陽光下閃閃發光的小精靈，被打會化成光點飛逃。'),
    ('brier_crab', '刺藤蟹', 'grass', 'hostile', 17, 2, 2.6, 'any', False, 'crab', ('#4b7345', '#87573c', '#314a2d', '#ff7043', False), 'crab_shell', '背殼纏著硬刺藤蔓的暴躁螃蟹，會主動夾擊獵人。'),
    ('vine_gecko', '藤蔓蜥', 'grass', 'flee', 11, 0, 3.8, 'any', False, 'lizard', ('#63a655', '#427837', '#8cd17d', '#ffe066', False), 'vine_rope', '細長靈活的綠色小蜥蜴，受驚嚇會迅速鑽進草叢。'),
    ('meadow_guard', '草石兵', 'grass', 'retaliate', 22, 2, 2.1, 'any', False, 'golem', ('#7d8a72', '#82d46a', '#5b6652', '#fff176', False), 'moss_brick', '長滿青草的古代小石兵，平時站崗，被打才會反擊。'),

    # ==================== 雪原 snow（+20，合計 25） ====================
    ('ice_crab', '冰甲蟹', 'snow', 'retaliate', 20, 3, 2.2, 'any', False, 'crab', ('#6aa6d9', '#bce3ff', '#41739e', '#ffffff', True), 'ice_carapace', '甲殼覆著厚冰的雪地螃蟹，被打才會舉起冰鉗反擊。'),
    ('snow_owl', '雪羽鴞', 'snow', 'flee', 12, 0, 3.9, 'night', True, 'bird', ('#f0f6ff', '#b5cde6', '#7a98b8', '#ffe066', True), 'owl_feather', '夜間無聲飛行的白貓頭鷹，受到驚嚇會拍翅遠飛。'),
    ('frost_boar', '冰牙豬', 'snow', 'pack', 22, 3, 3.1, 'any', False, 'quadruped', ('#6e8299', '#cceeff', '#465566', '#80e5ff', True), 'frost_tusk', '嘴邊長著小冰牙的雪原群居野豬，被打會呼叫同伴衝撞。'),
    ('glacier_bug', '冰晶蟲', 'snow', 'flee', 12, 0, 3.6, 'any', False, 'crab', ('#96d8ff', '#e0f7ff', '#5399c9', '#ffffff', True), 'ice_shard', '全身半透明像冰塊的甲蟲，一被打就飛快滑走。'),
    ('hail_slime', '冰雹怪', 'snow', 'hostile', 18, 3, 2.6, 'any', False, 'slime', ('#82c4f5', '#dcf2ff', '#498ec4', '#ffffff', True), 'chill_gel', '像大冰塊一樣彈跳前進的小怪，會主動撞擊旅人。'),
    ('polar_cub', '雪白熊', 'snow', 'retaliate', 26, 3, 2.5, 'day', False, 'quadruped', ('#f5f9ff', '#cfe2f7', '#b8cfe8', '#222222', False), 'frost_fur', '雪白厚毛的小熊，平常在雪地打滾，被打才會反擊。'),
    ('frost_moth', '霜花蛾', 'snow', 'flee', 11, 0, 3.5, 'night', True, 'moth', ('#d9f0ff', '#7ce4ff', '#ffffff', '#b3ecff', True), 'frost_dust', '翅膀像雪花結晶的小蛾，受到攻擊會飄然飛高逃離。'),
    ('sleet_lizard', '寒風蜥', 'snow', 'hostile', 19, 3, 3.5, 'any', False, 'lizard', ('#5c8cb8', '#9be2ff', '#3a6185', '#e0f7ff', True), 'chill_scale', '在暴風雪中依然敏捷的冰蜥蜴，會主動追咬獵人。'),
    ('ice_golem', '冰岩兵', 'snow', 'retaliate', 28, 3, 2.0, 'any', False, 'golem', ('#8bb8de', '#5ce1e6', '#5c84a8', '#ffffff', True), 'ice_core', '由凍石和冰晶組成的雪原小兵，被打才會揮拳反擊。'),
    ('snow_fox', '雪尾狐', 'snow', 'flee', 12, 0, 4.2, 'day', False, 'quadruped', ('#ffffff', '#cce8ff', '#a8cce8', '#4fc3f7', False), 'snow_tail', '蓬鬆大尾巴的白狐狸，警覺心很強，被打立刻逃走。'),
    ('tundra_ram', '凍角羊', 'snow', 'pack', 22, 3, 2.7, 'day', False, 'quadruped', ('#d2e0ed', '#7cb8e8', '#4e6378', '#ffffff', False), 'frost_horn', '頭頂冰藍大角的雪羊，平時溫馴，被打全群都會頂回來。'),
    ('aurora_wisp', '極光靈', 'snow', 'flee', 14, 0, 3.7, 'night', True, 'moth', ('#7ef2d4', '#a88cff', '#99f7ff', '#ffffff', True), 'aurora_dust', '夜晚飄浮在雪原的極光小精靈，被打會閃光逃開。'),
    ('rime_drake', '霜冠龍', 'snow', 'pack', 21, 3, 3.6, 'any', False, 'bird', ('#5a82a8', '#99e6ff', '#3a5773', '#ffffff', True), 'frost_wing', '冰原成群活動的小飛龍，打中一隻整群都會俯衝圍攻。'),
    ('snow_toad', '雪泡蛙', 'snow', 'flee', 13, 0, 3.1, 'day', False, 'hopper', ('#cce0f5', '#8cc8ff', '#7aa1c7', '#ffeb3b', False), 'snow_pearl', '圓滾滾的耐寒小雪蛙，受驚嚇會跳入雪堆躲藏。'),
    ('frost_sprite', '冰晶靈', 'snow', 'hostile', 16, 3, 2.9, 'night', False, 'golem', ('#a6dcff', '#ffffff', '#63a8d9', '#66f2ff', True), 'ice_shard', '夜晚聚集冷氣的小精靈，會主動衝撞靠近的冒險者。'),
    ('drift_crab', '雪堆蟹', 'snow', 'retaliate', 20, 3, 2.1, 'any', False, 'crab', ('#dcebf7', '#7aa6cc', '#507291', '#ffe066', False), 'ice_carapace', '躲在雪堆裡偽裝的小螃蟹，被打到才會現身反擊。'),
    ('chill_bird', '寒風雀', 'snow', 'flee', 10, 0, 4.0, 'day', True, 'bird', ('#b8dcff', '#ffffff', '#6ba0d4', '#222222', False), 'owl_feather', '圓胖可愛的雪地小雀，只要受到攻擊就會飛快逃走。'),
    ('ice_urchin', '冰針獸', 'snow', 'retaliate', 19, 3, 2.3, 'any', False, 'slime', ('#75b3e6', '#d4f2ff', '#4b82b0', '#ffffff', True), 'frost_tusk', '身上長滿尖冰的圓球小怪，被打會滾動撞擊反擊。'),
    ('glacier_elk', '冰枝鹿', 'snow', 'flee', 15, 0, 3.8, 'day', False, 'quadruped', ('#c2d6eb', '#7ce4ff', '#6a8299', '#e0f7ff', True), 'frost_horn', '鹿角如同晶瑩冰枝的雪鹿，非常溫和，被打就逃。'),
    ('blizzard_bat', '冰翼蝠', 'snow', 'hostile', 15, 3, 3.9, 'night', True, 'bird', ('#4e6885', '#9be2ff', '#314459', '#ff80ab', True), 'frost_wing', '暴雪夜裡飛翔的冰藍蝙蝠，會主動俯衝騷擾旅人。'),

    # ==================== 熔岩 lava（+20，合計 25） ====================
    ('lava_slime', '熔漿怪', 'lava', 'hostile', 22, 4, 2.6, 'any', False, 'slime', ('#ff551a', '#ffaa33', '#b82500', '#ffff88', True), 'magma_drop', '滾燙橘紅色的跳躍泥團，會主動朝著獵人彈跳過來。'),
    ('coal_crab', '焦炭蟹', 'lava', 'retaliate', 26, 3, 2.1, 'any', False, 'crab', ('#332d2d', '#ff6d2e', '#1f1b1b', '#ffcc33', True), 'ash_scale', '黑如木炭的火山螃蟹，平常不動如石，被打才反擊。'),
    ('spark_bird', '火花雀', 'lava', 'flee', 12, 0, 4.0, 'any', True, 'bird', ('#ff7b33', '#ffe047', '#b83c14', '#ffffff', True), 'ember_plume', '帶著火星尾巴的迷你小雀，一被打就飛向高空逃走。'),
    ('basalt_ram', '玄岩羊', 'lava', 'retaliate', 28, 4, 2.5, 'any', False, 'quadruped', ('#4d474a', '#ff7733', '#2b2729', '#ffdd55', True), 'basalt_horn', '頭頂黑曜角的耐火野羊，平常吃灰苔，被打才猛撞。'),
    ('flame_imp', '火苗靈', 'lava', 'hostile', 20, 4, 3.2, 'any', False, 'golem', ('#cc3b14', '#ffdd44', '#852208', '#ffffff', True), 'ember_core', '頭頂燃著火苗的調皮小精靈，看到人會衝上來撞擊。'),
    ('ash_fox', '灰燼狐', 'lava', 'flee', 14, 0, 4.1, 'any', False, 'quadruped', ('#635a5a', '#ff8533', '#383232', '#ffe066', True), 'ash_fur', '毛尖帶著紅熱微光的火山狐狸，受到攻擊會立刻逃跑。'),
    ('cinder_bug', '火炭蟲', 'lava', 'retaliate', 22, 3, 2.4, 'any', False, 'crab', ('#4a2822', '#ff5e1a', '#2b1512', '#ffcc33', True), 'ember_dust', '背殼像燒紅木炭的甲蟲，被打時會衝撞反擊。'),
    ('pyro_toad', '炎泡蛙', 'lava', 'flee', 15, 0, 3.2, 'any', False, 'hopper', ('#b8421f', '#ff9d3b', '#752710', '#ffff66', True), 'magma_drop', '鼓起亮橘喉囊的耐火小蛙，被打就會連跳逃離。'),
    ('smoke_bat', '煙翼蝠', 'lava', 'hostile', 18, 3, 3.9, 'any', True, 'bird', ('#3b3538', '#ff6e30', '#242022', '#ffeb3b', True), 'ember_plume', '在火山煙霧中盤旋的小蝙蝠，看到人會主動俯衝。'),
    ('sulfur_beetle', '硫磺蟲', 'lava', 'retaliate', 24, 3, 2.3, 'any', False, 'crab', ('#d9b836', '#8c6919', '#4a3a10', '#ff5722', False), 'sulfur_powder', '亮黃色外殼的火山甲蟲，被打才會用大顎反擊。'),
    ('magma_boar', '熔岩豬', 'lava', 'hostile', 26, 4, 3.2, 'any', False, 'quadruped', ('#592c22', '#ff6a1a', '#361912', '#ffee58', True), 'basalt_horn', '渾身炙熱的火山野豬，性格暴躁，看到獵人會直衝。'),
    ('obsidian_golem', '黑岩兵', 'lava', 'retaliate', 32, 4, 1.9, 'any', False, 'golem', ('#2d2933', '#ff5722', '#1b181f', '#ffab40', True), 'obsidian_chip', '黑色火山岩組成的小衛兵，平常靜止，被打才反擊。'),
    ('blaze_moth', '焰羽蛾', 'lava', 'flee', 13, 0, 3.7, 'any', True, 'moth', ('#ff4d1a', '#ffd54f', '#ff8c33', '#ffffff', True), 'ember_dust', '比火羽蛾更鮮紅的小蛾，一被打就朝天空振翅飛逃。'),
    ('lava_hare', '火晶兔', 'lava', 'flee', 12, 0, 4.0, 'any', False, 'hopper', ('#8c3f2b', '#ff8c3b', '#522216', '#ffee58', True), 'ash_fur', '在玄武岩間跳躍的小兔，膽子很小，被打就會飛奔逃走。'),
    ('ember_drake', '炎冠龍', 'lava', 'pack', 24, 4, 3.6, 'any', False, 'bird', ('#992e18', '#ff9100', '#5e1a0c', '#ffff8d', True), 'ember_plume', '火山地帶成群活動的小型飛龍，打一隻同伴會一起俯衝。'),
    ('ash_ram', '炭角羊', 'lava', 'pack', 25, 3, 2.6, 'any', False, 'quadruped', ('#454042', '#ff8a3d', '#292627', '#ffd54f', True), 'basalt_horn', '火山邊緣成群生活的野羊，被打時整群會一起撞回來。'),
    ('scorch_gecko', '焦岩蜥', 'lava', 'flee', 14, 0, 3.9, 'any', False, 'lizard', ('#5e3429', '#ff6e40', '#381e17', '#ffeb3b', True), 'ash_scale', '背上發著紅光的細小火蜥蜴，受到攻擊立刻鑽岩縫。'),
    ('flare_wisp', '烈焰靈', 'lava', 'hostile', 18, 4, 3.4, 'any', True, 'moth', ('#ff6d00', '#ffff52', '#ff9e40', '#ffffff', True), 'ember_core', '飄在岩漿池上方的火球精靈，會主動衝撞靠近的人。'),
    ('crag_turtle', '火甲龜', 'lava', 'retaliate', 30, 3, 1.7, 'any', False, 'crab', ('#593832', '#ff5222', '#331f1b', '#ffea00', True), 'obsidian_chip', '背甲鑲著火山礦石的小烏龜，被打時才會猛力頂撞。'),
    ('spark_hound', '火星犬', 'lava', 'pack', 23, 4, 3.7, 'any', False, 'quadruped', ('#662418', '#ff9100', '#3d140d', '#ffff00', True), 'magma_wax', '身上冒著金色火星的群居獵犬，被打同伴都會衝來圍攻。'),

    # ==================== 洞窟 cave（+20，合計 25） ====================
    ('cave_slime', '礦泥怪', 'cave', 'hostile', 20, 3, 2.5, 'dark', False, 'slime', ('#4a5c6b', '#7be3f5', '#2c3842', '#e0f7fa', True), 'glow_gel', '地底水窪裡發微光的史萊姆，會主動彈跳撞擊冒險者。'),
    ('ore_crab', '礦石蟹', 'cave', 'retaliate', 24, 3, 2.1, 'dark', False, 'crab', ('#616770', '#f0b843', '#3d4147', '#ffe066', True), 'ore_scrap', '背殼嵌著金礦碎片的洞窟螃蟹，被打才舉鉗反擊。'),
    ('echo_bat', '迴聲蝠', 'cave', 'flee', 11, 0, 4.0, 'dark', True, 'bird', ('#453e59', '#9a86d4', '#2b2638', '#ff80ab', True), 'echo_wing', '靠聲音辨位的小紫蝙蝠，受到攻擊會立刻振翅飛逃。'),
    ('crystal_bug', '晶背蟲', 'cave', 'flee', 12, 0, 3.7, 'dark', False, 'crab', ('#354f69', '#5ce1e6', '#213345', '#ffffff', True), 'prism_gem', '背上長著天藍結晶的小甲蟲，膽小怕生，被打就快跑。'),
    ('thunder_mite', '雷電蟲', 'cave', 'hostile', 20, 3, 3.4, 'dark', False, 'crab', ('#384454', '#ffea00', '#202833', '#ffffff', True), 'thunder_dust', '觸角閃著電火花的洞窟甲蟲，看到火把光會衝撞。'),
    ('glow_moth', '螢光蛾', 'cave', 'flee', 11, 0, 3.6, 'dark', True, 'moth', ('#2f5259', '#66ffdb', '#88ffea', '#ffffff', True), 'glow_powder', '在地底發著藍綠螢光的小蛾，受到驚嚇就飛向洞頂。'),
    ('iron_rat', '鐵齒鼠', 'cave', 'pack', 19, 3, 3.0, 'dark', False, 'quadruped', ('#6e737a', '#b8c0cc', '#42454a', '#ff7043', False), 'ore_scrap', '門牙像鐵塊一樣堅硬的群居小鼠，被打會召喚鼠群反咬。'),
    ('amethyst_lizard', '紫晶蜥', 'cave', 'flee', 13, 0, 4.1, 'dark', False, 'lizard', ('#4c3d69', '#c27dff', '#2f2542', '#ffe066', True), 'amethyst_bit', '背脊嵌著亮紫晶體的稀有小蜥蜴，一被打就飛奔逃走。'),
    ('cobble_imp', '碎石靈', 'cave', 'hostile', 21, 3, 2.8, 'dark', False, 'golem', ('#666b73', '#ffab40', '#44484d', '#ffd54f', True), 'stone_core', '由碎石聚成的小地精，在黑暗中會主動丟身撞擊。'),
    ('deep_toad', '深窟蛙', 'cave', 'retaliate', 22, 3, 2.4, 'dark', False, 'hopper', ('#3c4f4d', '#7dffb3', '#232e2d', '#ffe047', True), 'glow_gel', '眼睛大大的洞窟大蛙，平常安靜蹲著，被打才跳撞。'),
    ('quartz_hare', '石英兔', 'cave', 'flee', 11, 0, 4.1, 'dark', False, 'hopper', ('#d9dce6', '#a8b8ff', '#9298ab', '#66e3ff', True), 'quartz_chip', '耳朵像透明白水晶的洞窟小兔，受驚嚇會急速逃跑。'),
    ('slate_boar', '石皮豬', 'cave', 'pack', 24, 3, 3.1, 'dark', False, 'quadruped', ('#595d63', '#8c929c', '#36383d', '#ff9100', True), 'stone_hide', '皮膚像硬岩石的洞窟野豬，被打時附近同伴會一起衝撞。'),
    ('spark_wisp', '雷光靈', 'cave', 'hostile', 18, 3, 3.5, 'dark', True, 'moth', ('#3b4f73', '#ffe600', '#73c2ff', '#ffffff', True), 'thunder_dust', '飄在洞窟半空的電光小精靈，會主動靠近電人。'),
    ('moss_mole', '苔石鼴', 'cave', 'retaliate', 23, 3, 2.5, 'dark', False, 'quadruped', ('#586357', '#78ba68', '#394038', '#ffe066', False), 'stone_hide', '背上長著洞窟苔蘚的小鼴鼠，被打才會揮爪反擊。'),
    ('prism_crab', '晶甲蟹', 'cave', 'retaliate', 26, 3, 2.1, 'dark', False, 'crab', ('#405b73', '#6ef5ff', '#273a4a', '#ffeb3b', True), 'quartz_chip', '甲殼上長出晶柱的洞窟螃蟹，平常不動，被打才夾人。'),
    ('shadow_fox', '暗影狐', 'cave', 'flee', 14, 0, 4.2, 'dark', False, 'quadruped', ('#353242', '#947aff', '#1e1c26', '#7ce4ff', True), 'echo_wing', '尾巴尖端發著微紫光的地底小狐，被打就會迅速消失。'),
    ('basalt_imp', '玄石兵', 'cave', 'retaliate', 28, 4, 2.0, 'dark', False, 'golem', ('#42464f', '#66e3ff', '#282b30', '#ffe066', True), 'stone_core', '深層礦脈旁巡邏的小石兵，被打時會踏步揮拳反擊。'),
    ('fungus_blob', '螢光菇', 'cave', 'flee', 13, 0, 2.6, 'dark', False, 'slime', ('#3c545e', '#64ffda', '#22333b', '#ffffff', True), 'glow_powder', '像小燈籠般發亮的洞窟蘑菇怪，被打就彈跳逃走。'),
    ('volt_bird', '電羽鴉', 'cave', 'pack', 18, 3, 3.8, 'dark', True, 'bird', ('#333f54', '#ffe600', '#202836', '#80e5ff', True), 'thunder_dust', '翅膀帶靜電的洞窟暗鴉，打中一隻整群都會俯衝電擊。'),
    ('gem_drake', '晶冠龍', 'cave', 'retaliate', 25, 4, 3.0, 'dark', False, 'lizard', ('#3e546e', '#74e8ff', '#263547', '#ffeb3b', True), 'amethyst_bit', '頭頂閃耀礦石結晶的洞窟小龍，被打才會撲咬反擊。'),

    # ==================== 恐龍生態與雪原企鵝（+12，合計 112） ====================
    ('leaf_rex', '葉棘龍', 'grass', 'hostile', 32, 2, 3.2, 'any', False, 'dino', ('#3f7a44', '#8cd966', '#d8e6b3', '#ffe047', False), 'dino_fang', '草原雙足行走的霸氣小暴龍，背上長滿鮮綠葉片狀背鰭。'),
    ('horn_dino', '草角龍', 'grass', 'retaliate', 34, 2, 2.8, 'day', False, 'dino', ('#6e8243', '#d9b566', '#b8ab8a', '#ffca28', False), 'dino_plate', '頭頂長著雙角的小型草食恐龍，平常溫馴，被打會猛撞。'),
    ('moss_raptor', '苔迅龍', 'grass', 'pack', 24, 2, 4.0, 'any', False, 'dino', ('#4c7352', '#a6d95b', '#87a37e', '#ff7043', False), 'dino_fang', '成群出沒的敏捷草原迅猛龍，打一隻同伴會一起衝過來。'),
    ('snow_penguin', '冰羽企', 'snow', 'flee', 10, 0, 3.5, 'day', False, 'bird', ('#2a3545', '#ffffff', '#f5a623', '#ffffff', False), 'owl_feather', '圓滾滾的黑白雪原小企鵝，受驚嚇會搖搖晃晃飛快逃走。'),
    ('glacier_rex', '冰棘龍', 'snow', 'hostile', 36, 4, 3.1, 'any', False, 'dino', ('#4d7396', '#7ce8ff', '#dceeff', '#ffffff', True), 'dino_fang', '背脊閃耀冰藍背鰭的雪原恐龍，氣勢威猛且會主動追擊。'),
    ('frost_raptor', '霜迅龍', 'snow', 'pack', 28, 3, 4.0, 'any', False, 'dino', ('#6b8fb3', '#ccf5ff', '#b5cfe8', '#66f2ff', True), 'dino_plate', '成群狩獵的冰原迅猛龍，同伴受傷時整群都會包抄圍攻。'),
    ('magma_godz', '熔背龍', 'lava', 'hostile', 40, 4, 2.9, 'any', False, 'dino', ('#38282b', '#ff5722', '#ffaa33', '#ffff66', True), 'dino_plate', '宛如迷你哥吉拉的熔岩巨蜥龍，背鰭散發熾熱橘紅強光。'),
    ('pyro_raptor', '炎迅龍', 'lava', 'pack', 30, 4, 4.1, 'any', False, 'dino', ('#8c2918', '#ff9100', '#e66e45', '#ffff88', True), 'dino_fang', '火山地帶成群獵食的火紅小恐龍，被打會召喚同伴圍毆。'),
    ('cinder_rex', '燼角龍', 'lava', 'retaliate', 38, 4, 2.7, 'any', False, 'dino', ('#453c40', '#ff6d00', '#78686e', '#ffea00', True), 'dino_plate', '身披黑曜岩甲的強壯熔岩恐龍，平時沉穩，被打才反擊。'),
    ('crystal_rex', '晶背龍', 'cave', 'hostile', 38, 4, 3.0, 'dark', False, 'dino', ('#413659', '#c27dff', '#7a68a6', '#ffe066', True), 'dino_plate', '背上長滿發光紫晶背鰭的地底恐龍，在黑暗洞穴裡巡邏。'),
    ('echo_raptor', '影迅龍', 'cave', 'pack', 28, 3, 4.1, 'dark', False, 'dino', ('#2d3347', '#66e3ff', '#5c6685', '#ff80ab', True), 'dino_fang', '地底成群活動的藍紫小恐龍，打一隻附近同伴都會衝來。'),
    ('ore_ankylo', '礦甲龍', 'cave', 'retaliate', 40, 4, 2.4, 'dark', False, 'dino', ('#545961', '#f0b843', '#8c94a1', '#ffe066', True), 'dino_plate', '背甲鑲滿閃亮金礦的洞窟恐龍，防高血厚，被打才反擊。'),

    # ==================== 參考動物外觀改編的原創奇幻生物（+12，合計 124） ====================
    ('thorn_lynx', '棘紋獸', 'grass', 'hostile', 26, 2, 3.8, 'any', False, 'quadruped', ('#e07b28', '#2e5c31', '#f5e6d0', '#ffe047', False), 'fox_tail', '身形像大貓卻長滿翠綠背刺的原創獵手，動作十分敏捷。'),
    ('breeze_fang', '風尾牙', 'grass', 'pack', 20, 2, 3.9, 'any', False, 'quadruped', ('#768a78', '#a8e09b', '#dce8d5', '#ffe066', True), 'fox_tail', '灰綠毛皮搭配發光風葉尾的群居獸，被打時整群會一起圍攻。'),
    ('gilded_horn', '金角獸', 'grass', 'pack', 30, 2, 2.8, 'day', False, 'quadruped', ('#5c3d28', '#d9b566', '#3d281a', '#ffca28', False), 'hard_bark', '身披厚毛與金色雙角的群居巨角獸，同伴受傷時會集體衝撞。'),
    ('frost_stalker', '霜紋獸', 'snow', 'hostile', 30, 4, 3.8, 'any', False, 'quadruped', ('#f0f7ff', '#4fc3f7', '#cce6ff', '#80e5ff', True), 'frost_fur', '雪白身軀帶著冰藍發光紋路的雪原異獸，氣勢十足且主動出擊。'),
    ('rime_pelt', '冰斑靈', 'snow', 'retaliate', 24, 3, 4.2, 'any', False, 'quadruped', ('#dbe8f5', '#66d9ff', '#ffffff', '#ffe066', True), 'frost_fur', '銀白身軀鑲著冰晶微光的雪原異獸，身手極快，被打才會反擊。'),
    ('glacier_roc', '霜冠鵬', 'snow', 'hostile', 20, 3, 4.1, 'day', True, 'bird', ('#d9e6f2', '#4da6ff', '#f5b041', '#ffe066', True), 'owl_feather', '頭頂冰藍羽冠的雪原大鵬鳥，會在高空盤旋並俯衝追擊獵人。'),
    ('ember_claw', '焰紋獸', 'lava', 'hostile', 32, 4, 3.9, 'any', False, 'quadruped', ('#8c2d19', '#ff9100', '#381a14', '#ffff66', True), 'ash_fur', '暗紅身軀帶著熾熱橘金紋路的火山異獸，看到人會主動撲擊。'),
    ('cinder_howl', '燼毛牙', 'lava', 'pack', 24, 4, 4.0, 'any', False, 'quadruped', ('#4f4646', '#ff6d2e', '#2e2929', '#ffeb3b', True), 'ash_fur', '灰黑毛皮與火紅發光鬃毛的群居獸，被打會呼叫同伴圍攻。'),
    ('magma_bruiser', '熔岩獸', 'lava', 'retaliate', 36, 4, 2.6, 'any', False, 'quadruped', ('#362c2c', '#ff5722', '#ffaa33', '#ffe047', True), 'basalt_horn', '黑曜厚實身軀搭配熾熱橘爪的火山巨獸，平時緩步，被打才揮掌。'),
    ('crystal_brute', '晶背獸', 'cave', 'retaliate', 36, 4, 2.5, 'dark', False, 'quadruped', ('#4c5666', '#66e3ff', '#2e3440', '#ffe066', True), 'stone_hide', '深灰厚實身軀背上長出藍晶礦柱的洞窟巨獸，被打才會猛撞反擊。'),
    ('umbra_howl', '幽影牙', 'cave', 'pack', 25, 3, 4.0, 'dark', False, 'quadruped', ('#363047', '#947aff', '#1f1b29', '#66f2ff', True), 'stone_hide', '暗紫毛皮與雙眼發青光的地底群居獸，成群出沒，被打全群圍毆。'),
    ('amethyst_prowler', '暗晶獸', 'cave', 'hostile', 26, 4, 4.2, 'dark', False, 'quadruped', ('#24242e', '#c27dff', '#3d364f', '#ff80ab', True), 'amethyst_bit', '漆黑身軀帶著紫晶微光的地底異獸，在黑暗中會敏捷伏擊。'),
]

# 新增 32 種中型魔物（size: "medium"，四區各 8 種，參考魔物獵人中型體型與出招節奏）
MEDIUM_SPECS = [
    # 草原（8 種）
    ('gale_wyvern', '蒼翼龍', 'grass', 'hostile', 85, 4, 3.4, 'any', False, 'bird', ('#3f7359', '#7ee081', '#d9e8b5', '#ffdd44', True), 'wyvern_scale', '草原上展開寬大雙翼的中型飛龍，出手前會先展翅蓄力。'),
    ('moss_tusker', '巨牙豬', 'grass', 'retaliate', 100, 5, 2.8, 'any', False, 'quadruped', ('#5c432d', '#88b85a', '#e6d8b8', '#ff9100', False), 'dino_fang', '長著一對巨型彎牙的中型野豬，平常吃草，被打會猛烈衝撞。'),
    ('emerald_raptor', '翠冠龍', 'grass', 'hostile', 80, 4, 3.9, 'day', False, 'dino', ('#387a47', '#f0c43c', '#b5d99c', '#ff5252', False), 'wyvern_scale', '頭頂鮮豔羽冠的中型迅猛龍，擅長快速突進與跳撲。'),
    ('oak_guardian', '古木兵', 'grass', 'retaliate', 125, 5, 2.2, 'any', False, 'golem', ('#5e432b', '#6bbf59', '#3b2919', '#ffe047', True), 'oak_heart', '守護草原林地的木石巨兵，雙拳沉重，被打才會反擊。'),
    ('amber_crab', '琥珀蟹', 'grass', 'retaliate', 110, 4, 2.4, 'any', False, 'crab', ('#b86b2b', '#ffd257', '#734018', '#ffffff', True), 'crab_shell', '背殼像金色琥珀一樣厚實的巨蟹，受攻擊會用雙鉗夾擊。'),
    ('thorn_wyrm', '荊棘龍', 'grass', 'hostile', 95, 5, 3.5, 'night', False, 'lizard', ('#486939', '#b58450', '#2b4022', '#ff7043', False), 'boar_spine', '夜晚出沒草原的帶刺巨蜥龍，尾巴擺動威力十足。'),
    ('meadow_stag', '翠角鹿', 'grass', 'retaliate', 90, 4, 3.3, 'day', False, 'quadruped', ('#8c6642', '#70d669', '#e6dec8', '#ffe066', False), 'dew_horn', '身形高大的草原公鹿，平常悠閒散步，被打才會頂角反擊。'),
    ('jade_hornet', '翡翠蜂', 'grass', 'hostile', 75, 4, 4.0, 'day', True, 'moth', ('#4ca649', '#ffe047', '#d8f5d5', '#ff5252', True), 'honey_comb', '在草原上空盤旋的中型巨蜂，看到獵人會俯衝刺擊。'),

    # 雪原（8 種）
    ('frost_stag', '雪原鹿', 'snow', 'retaliate', 95, 4, 3.2, 'day', False, 'quadruped', ('#c7d9eb', '#6ee7ff', '#7590ab', '#ffffff', True), 'ice_core', '頭頂閃耀冰晶巨角的高大雪鹿，氣質優雅，受攻擊才會反擊。'),
    ('ice_goliath', '冰甲獸', 'snow', 'hostile', 120, 5, 2.6, 'any', False, 'golem', ('#5882a8', '#9be2ff', '#d6ecff', '#66f2ff', True), 'ice_core', '身披厚實冰甲的中型重裝獸，雙拳沉重，看見紅圈預兆要記得閃。'),
    ('glacier_drake', '冰翼龍', 'snow', 'hostile', 110, 5, 3.6, 'any', True, 'bird', ('#6292bf', '#cceeff', '#eef7ff', '#66f2ff', True), 'frost_wing', '在雪原山峰滑翔的中型冰龍，俯衝氣勢驚人。'),
    ('tundra_boar', '雪牙豬', 'snow', 'retaliate', 115, 5, 2.9, 'any', False, 'quadruped', ('#7a8a99', '#e6f5ff', '#4d5863', '#80e5ff', True), 'frost_tusk', '披著厚實白毛的雪地大野豬，被打時會發動連續衝撞。'),
    ('crystal_rex_m', '霜晶龍', 'snow', 'hostile', 130, 6, 3.1, 'any', False, 'dino', ('#476f96', '#7ce8ff', '#cceeff', '#ffffff', True), 'dino_plate', '背脊長滿冰柱的雪原暴龍，是雪地裡強悍的中型掠食者。'),
    ('snow_crab', '凍殼蟹', 'snow', 'retaliate', 120, 5, 2.2, 'any', False, 'crab', ('#5c8cb8', '#dcf2ff', '#3a5d7d', '#ffe066', True), 'ice_carapace', '甲殼結滿寒冰的巨大雪蟹，防禦極高，被打才會反擊。'),
    ('rime_wyrm', '霜尾蜥', 'snow', 'hostile', 100, 5, 3.4, 'night', False, 'lizard', ('#5078a0', '#9be2ff', '#d9f0ff', '#66f2ff', True), 'chill_scale', '夜晚在雪原爬行的中型冰蜥蜴，尾尖帶著凍傷寒氣。'),
    ('aurora_stag', '極光鹿', 'snow', 'retaliate', 105, 4, 3.4, 'night', False, 'quadruped', ('#dbe8f5', '#7ef2d4', '#a88cff', '#ffffff', True), 'aurora_dust', '角上流轉極光色彩的夢幻巨鹿，平常溫和，被打才會反擊。'),

    # 熔岩（8 種）
    ('magma_wyvern', '炎翼龍', 'lava', 'hostile', 115, 6, 3.4, 'any', False, 'bird', ('#6e2318', '#ff6a2b', '#ffbb55', '#ffff66', True), 'ember_core', '翼膜流轉火光的中型火山飛龍，會以強風與利爪追擊獵人。'),
    ('basalt_rammer', '熔岩牛', 'lava', 'retaliate', 135, 6, 2.5, 'any', False, 'quadruped', ('#383336', '#ff5722', '#1f1c1e', '#ffea00', True), 'obsidian_chip', '頭頂黑曜石巨角的中型蠻牛，防禦極高，被打後會憤怒頂撞。'),
    ('cinder_rex_m', '火棘龍', 'lava', 'hostile', 140, 7, 3.1, 'any', False, 'dino', ('#592319', '#ff7722', '#ffbb33', '#ffff66', True), 'flame_scale', '熔岩荒地的中型雙足火龍，背鰭熾熱發亮，攻擊力極高。'),
    ('lava_golem', '熔岩兵', 'lava', 'retaliate', 145, 6, 2.1, 'any', False, 'golem', ('#3b2a29', '#ff551a', '#1f1616', '#ffea00', True), 'ember_core', '胸口閃著滾燙熔核的石巨人，平時靜立，被打會重拳砸地。'),
    ('slag_crab', '火殼蟹', 'lava', 'retaliate', 130, 5, 2.3, 'any', False, 'crab', ('#4f2d27', '#ff8c33', '#2e1916', '#ffff55', True), 'ash_scale', '背負火山岩甲的巨型火蟹，雙鉗高溫驚人，被打才會夾人。'),
    ('blaze_wyrm', '焰尾蜥', 'lava', 'hostile', 110, 6, 3.5, 'any', False, 'lizard', ('#7a2b1c', '#ffaa33', '#3b140d', '#ffffff', True), 'flame_scale', '噴吐火星的火山大蜥蜴，動作迅速且會主動追擊旅人。'),
    ('ash_moth', '灰燼蛾', 'lava', 'hostile', 90, 5, 3.8, 'any', True, 'moth', ('#4a3230', '#ff6d00', '#ffab40', '#ffff88', True), 'ember_dust', '在火山口盤旋的中型巨蛾，翅膀拍動會灑下灼熱鱗粉。'),
    ('pyro_hound', '爆炎犬', 'lava', 'hostile', 120, 6, 3.7, 'any', False, 'quadruped', ('#4d1c14', '#ff5222', '#290e0a', '#ffff00', True), 'magma_drop', '體型碩大的火山獵犬，速度極快，會主動撲咬入侵者。'),

    # 洞窟（8 種）
    ('thunder_mantis', '雷鐮蟲', 'cave', 'hostile', 110, 5, 3.3, 'dark', False, 'crab', ('#2b3d4f', '#ffe600', '#1c2733', '#80e5ff', True), 'amethyst_bit', '舉著發光電光雙鐮的中型洞窟巨蟲，在暗處會主動揮鐮突襲。'),
    ('ruin_warden', '巨石兵', 'cave', 'retaliate', 140, 6, 2.2, 'dark', False, 'golem', ('#5e636b', '#5ce1e6', '#3e4247', '#ffe066', True), 'stone_core', '胸口鑲著發光晶核的高大遺跡守衛，出手緩慢但威力驚人。'),
    ('prism_rex', '晶甲龍', 'cave', 'hostile', 135, 6, 3.0, 'dark', False, 'dino', ('#33465e', '#5ce1e6', '#88f2ff', '#ffe066', True), 'prism_gem', '地底深處的結晶暴龍，背上晶體在黑暗中閃閃發光。'),
    ('volt_wyvern', '雷翼龍', 'cave', 'hostile', 115, 6, 3.6, 'dark', True, 'bird', ('#2b374d', '#ffe600', '#73c2ff', '#ffffff', True), 'thunder_dust', '在巨大地穴飛翔的帶電飛龍，雙翼拍動時會發出電弧聲。'),
    ('amethyst_crab', '紫晶蟹', 'cave', 'retaliate', 125, 5, 2.2, 'dark', False, 'crab', ('#42355c', '#c27dff', '#261e36', '#ffe066', True), 'amethyst_bit', '背甲長滿紫水晶柱的洞窟巨蟹，被打才會舉起水晶大鉗。'),
    ('gloom_drake', '暗窟蜥', 'cave', 'hostile', 110, 5, 3.4, 'dark', False, 'lizard', ('#2d3142', '#947aff', '#1b1e29', '#66f2ff', True), 'echo_wing', '擅長在洞穴岩壁間伏擊的中型暗色巨蜥，雙眼發著青光。'),
    ('deep_boar', '岩牙豬', 'cave', 'retaliate', 120, 5, 2.9, 'dark', False, 'quadruped', ('#4a4e57', '#8c94a3', '#2d3036', '#ffab40', True), 'stone_hide', '皮膚如花崗岩般堅硬的地底大野豬，被打後會憤怒衝撞。'),
    ('crystal_slime', '晶核怪', 'cave', 'retaliate', 130, 5, 2.4, 'dark', False, 'slime', ('#2b4a5e', '#64ffda', '#192c38', '#ffffff', True), 'quartz_chip', '體內包著發光礦石的巨大果凍怪，平時緩慢彈跳，被打才撞人。'),
]

# 新增素材與衍生裝備（素材名稱一律 3 個字）
NEW_MATERIALS = [
    ('crest_plum', '紅冠羽', 'material', 2, 'stick', '#e6534b', '喙冠龍頭頂的亮紅羽毛，適合製成疾風護符。', False, None),
    ('clay_shard', '古陶片', 'material', 1, 'scale', '#b86b4b', '陶罐靈掉落的堅硬陶片，四個可以合成紅磚。', False, None),
    ('frost_wing', '霜翼羽', 'material', 2, 'stick', '#8cb7de', '霜羽鴉輕盈的藍白色翅膀羽毛，可用來強化霜毛護靴。', False, None),
    ('magma_wax', '熔岩蠟', 'material', 2, 'lump', '#ff7033', '炎殼蝸分泌的耐燒蠟質，可熔煉成煤炭或做長效火把。', False, None),
    ('stone_core', '石像核', 'material', 3, 'gem', '#5ce1e6', '驅動石像兵的古代核心，可在鍛造台製作堅守護符。', False, None),
    ('glow_gel', '微光膠', 'material', 2, 'lump', '#88d9ff', '霧氣蛙身上帶微光的凝膠，可做成發光火把或黏液球。', False, None),
    ('spore_cap', '青苔傘', 'material', 1, 'lump', '#5fa352', '苔傘菇掉落的菌蓋，可在鍋子或營火煮成料理。', True, 2),
    ('petal_leaf', '粉花瓣', 'material', 1, 'lump', '#e86f8c', '花苞妖掉落的花瓣，可合成染色玻璃或泡茶。', False, None),
    ('bee_wax', '草蜜蠟', 'material', 1, 'lump', '#f0c43c', '草蜜蜂的天然蜂蠟，搭配木棍可製作多支火把。', False, None),
    ('soft_down', '蓬鬆羽', 'material', 1, 'stick', '#d9c296', '輕柔的小鳥羽毛，可合成羊毛或做輕便披肩。', False, None),
    ('hard_bark', '硬樹皮', 'material', 1, 'scale', '#6e4d32', '樹皮蟲的堅硬外殼，可鍛造樹皮護盾與木質裝備。', False, None),
    ('fox_tail', '葉尾毛', 'material', 2, 'stick', '#d97736', '葉尾狐蓬鬆的毛皮，可鍛造疾風護符或輕甲。', False, None),
    ('soft_wool', '柔羊毛', 'material', 1, 'lump', '#e6dec8', '草原羊柔軟的羊毛，可合成休息床。', False, None),
    ('dew_drop', '晨露珠', 'material', 1, 'gem', '#8ce082', '晨露蛙身上的清澈露水，可做回復藥水或清涼料理。', True, 1),
    ('mud_shell', '泥岩殼', 'material', 2, 'scale', '#5e5343', '泥殼龜厚實的殼片，可鍛造蟹殼頭盔或合成圓石。', False, None),
    ('berry_seed', '甜果籽', 'food', 1, 'apple', '#d65a47', '香甜可食用的小樹果實，直接吃或當料理食材都不錯。', True, 2),
    ('clover_leaf', '幸運草', 'material', 2, 'lump', '#74b362', '四葉草靈的葉片，可鍛造回春護符或提升經驗料理。', False, None),
    ('oak_heart', '橡木心', 'material', 2, 'lump', '#70ba56', '橡木靈體內的堅硬木芯，可合成大量木板或木劍。', False, None),
    ('moth_dust', '風紋粉', 'material', 1, 'lump', '#b3dec0', '風紋蛾翅膀上的細粉，可做成發光火把。', False, None),
    ('scale_chip', '草龍鱗', 'material', 2, 'scale', '#4e8c4d', '草冠龍的堅韌鱗片，可鍛造草原鱗甲。', False, None),
    ('honey_comb', '金蜂巢', 'food', 2, 'lump', '#f0b843', '香甜濃郁的金黃蜂巢，可直接吃或拿來料理。', True, 4),
    ('sun_pollen', '日光粉', 'material', 2, 'gem', '#ffd84d', '日光靈散落的閃亮花粉，可製成高亮度火把。', False, None),
    ('vine_rope', '青藤繩', 'material', 1, 'stick', '#63a655', '堅韌的藤蔓纖維，可代替木棍或合成工作台。', False, None),
    ('moss_brick', '苔磚塊', 'material', 2, 'lump', '#7d8a72', '草石兵掉落的青苔磚石，可合成紅磚或苔石。', False, None),
    ('ice_carapace', '冰甲殼', 'material', 2, 'scale', '#6aa6d9', '冰甲蟹的冷硬甲殼，可鍛造冰甲頭盔。', False, None),
    ('owl_feather', '雪白羽', 'material', 2, 'stick', '#f0f6ff', '雪羽鴞純白的保暖羽毛，可鍛造霜毛護靴。', False, None),
    ('frost_tusk', '冰牙尖', 'material', 2, 'horn', '#cceeff', '冰牙豬尖銳的冰牙，可鍛造冰牙短劍。', False, None),
    ('chill_gel', '冰凍膠', 'material', 2, 'lump', '#82c4f5', '冰雹怪的冷卻凝膠，可合成冰塊或抗熱料理。', False, None),
    ('frost_dust', '霜花粉', 'material', 2, 'lump', '#d9f0ff', '霜花蛾翅膀上的冰粉，可合成冰晶。', False, None),
    ('chill_scale', '寒風鱗', 'material', 2, 'scale', '#5c8cb8', '寒風蜥的耐寒鱗片，可鍛造抗寒護符。', False, None),
    ('ice_core', '冰岩核', 'material', 3, 'gem', '#5ce1e6', '冰岩兵體內的冰晶核心，可鍛造冰晶鎧甲。', False, None),
    ('snow_tail', '雪狐毛', 'material', 2, 'lump', '#ffffff', '雪尾狐極為保暖的絨毛，可鍛造霜毛護靴。', False, None),
    ('frost_horn', '冰枝角', 'material', 2, 'horn', '#7cb8e8', '凍角羊透明的冰角，可合成冰晶或做武器。', False, None),
    ('aurora_dust', '極光粉', 'material', 3, 'gem', '#7ef2d4', '極光靈散發的夢幻粉末，可鍛造學者護符。', False, None),
    ('snow_pearl', '雪晶珠', 'material', 2, 'gem', '#cce0f5', '雪泡蛙身上的圓潤雪珠，可合成雪塊或護符。', False, None),
    ('magma_drop', '熔漿滴', 'material', 2, 'lump', '#ff551a', '熔漿怪掉落的溫熱凝膠，可熔煉成火晶。', False, None),
    ('ember_plume', '火花羽', 'material', 2, 'stick', '#ff7b33', '火花雀尾巴的發亮羽毛，可做成多支火把。', False, None),
    ('basalt_horn', '玄岩角', 'material', 2, 'horn', '#4d474a', '玄岩羊堅硬的黑角，可合成玄岩或鍛造武器。', False, None),
    ('ash_fur', '灰燼毛', 'material', 2, 'lump', '#635a5a', '灰燼狐的隔熱毛皮，可鍛造抗熱護符。', False, None),
    ('sulfur_powder', '硫磺粉', 'material', 2, 'lump', '#d9b836', '硫磺蟲的黃色礦粉，可製成高亮度火把或煤炭。', False, None),
    ('obsidian_chip', '黑岩片', 'material', 3, 'scale', '#2d2933', '黑岩兵身上的堅硬黑曜岩片，可鍛造灰鱗鎧甲。', False, None),
    ('ore_scrap', '碎礦塊', 'material', 2, 'lump', '#f0b843', '洞窟生物身上附著的金屬碎塊，可熔煉成鐵錠或金錠。', False, None),
    ('echo_wing', '迴聲膜', 'material', 2, 'scale', '#9a86d4', '迴聲蝠的薄翼膜，可合成疾風護符。', False, None),
    ('thunder_dust', '雷電粉', 'material', 2, 'gem', '#ffea00', '帶電甲蟲掉落的蓄電粉，4 個可合成 1 個雷晶。', False, None),
    ('glow_powder', '螢光粉', 'material', 2, 'lump', '#66ffdb', '螢光蛾掉落的冷光粉，搭配木棍可做成火把。', False, None),
    ('amethyst_bit', '紫晶碎', 'material', 3, 'crystal', '#c27dff', '紫晶蜥背上的亮紫礦晶，可鍛造學者護符或短劍。', False, None),
    ('quartz_chip', '白晶碎', 'material', 2, 'crystal', '#d9dce6', '石英兔掉落的透明晶體，可合成玻璃或明光護符。', False, None),
    ('dino_fang', '恐龍牙', 'material', 3, 'horn', '#f2e8cf', '雙足恐龍掉落的尖銳巨牙，可搭配鐵錠鍛造長劍。', False, None),
    ('dino_plate', '龍背甲', 'material', 3, 'scale', '#5c6b57', '恐龍背脊上的厚實背甲片，可鍛造堅守護符或重甲。', False, None),
    ('wyvern_scale', '飛龍鱗', 'material', 2, 'scale', '#5ca676', '蒼翼龍掉落的堅韌鱗片，可鍛造飛龍戰劍或草鱗鎧甲。', False, None),
    ('flame_scale', '炎龍鱗', 'material', 3, 'scale', '#ff5722', '熔核方龍身上的熾熱龍鱗，可鍛造炎龍頭盔與熔核戰鎧。', False, None),
    ('molten_core', '熔核晶', 'material', 4, 'gem', '#ff8c2b', '熔核方龍體內的稀有火晶核，可鍛造熔核戰鎧與炎龍頭盔。', False, None),
    ('thunder_horn', '雷獸角', 'material', 4, 'horn', '#ffe600', '雷角岩獸頭頂的蓄電巨角，可鍛造雷角戰劍與光亮護符。', False, None),
    ('fresh_milk', '鮮牛奶', 'food', 1, 'apple', '#fff9eb', '溫和牧場動物產出的新鮮牛奶，可直接飲用或做料理。', True, 2),
    ('bird_egg', '鮮鳥蛋', 'food', 1, 'lump', '#f7e6c4', '溫馴動物生下的新鮮蛋，能用來製作各種營養料理。', True, 2),
    ('tidal_fin', '潮汐鰭', 'material', 3, 'scale', '#5ce1ff', '潮汐海龍身上的水藍背鰭，可鍛造水屬性裝備。', False, None),
    ('tidal_pearl', '海龍珠', 'material', 4, 'gem', '#33b5ff', '潮汐海龍體內凝聚的海洋寶珠，可鍛造頂級水屬性武防。', False, None),
]

# 新增衍生裝備（數值皆嚴格低於或等於苔岩，遠弱於未來鑽石裝備）
NEW_GEARS = [
    {
        'id': 'charm_guard', 'name': '堅守護符', 'type': 'charm', 'rarity': 3,
        'desc': '石像核打造的防禦護符，讓冒險者面對重擊更穩固。',
        'icon': {'shape': 'charm', 'color': '#5ce1e6'}, 'edible': False,
    },
    {
        'id': 'bark_helm', 'name': '樹皮頭盔', 'type': 'armor', 'slot': 'head',
        'armor': 0.06, 'set': 'bark', 'weight': 2, 'rarity': 1,
        'desc': '硬樹皮與鱗片編成的輕便頭盔，適合新手期防身。',
        'icon': {'shape': 'scale', 'color': '#6e4d32'}, 'edible': False,
    },
    {
        'id': 'grass_chest', 'name': '草鱗鎧甲', 'type': 'armor', 'slot': 'body',
        'armor': 0.12, 'set': 'grass', 'weight': 4, 'rarity': 2,
        'desc': '草龍鱗片拼接而成的輕甲，防禦比鐵鎧稍輕巧。',
        'icon': {'shape': 'scale', 'color': '#4e8c4d'}, 'edible': False,
    },
    {
        'id': 'ice_helm', 'name': '冰甲頭盔', 'type': 'armor', 'slot': 'head',
        'armor': 0.09, 'set': 'frost', 'weight': 3, 'rarity': 2,
        'desc': '冰甲殼打造的清涼頭盔，提供良好的頭部防護。',
        'icon': {'shape': 'scale', 'color': '#6aa6d9'}, 'edible': False,
    },
    {
        'id': 'frost_chest', 'name': '冰晶鎧甲', 'type': 'armor', 'slot': 'body',
        'armor': 0.16, 'set': 'frost', 'weight': 5, 'rarity': 3,
        'desc': '冰岩核與雪毛製成的防寒護甲，能抵禦雪原刺骨寒風。',
        'icon': {'shape': 'crystal', 'color': '#5ce1e6'}, 'edible': False,
    },
    {
        'id': 'stone_helm', 'name': '石像頭盔', 'type': 'armor', 'slot': 'head',
        'armor': 0.09, 'set': 'stone_guard', 'weight': 4, 'rarity': 3,
        'desc': '石像核與硬岩打造的堅實頭盔，提供穩定防護。',
        'icon': {'shape': 'gem', 'color': '#757a82'}, 'edible': False,
    },
    {
        'id': 'obsidian_helm', 'name': '黑岩頭盔', 'type': 'armor', 'slot': 'head',
        'armor': 0.1, 'set': 'ash', 'weight': 4, 'rarity': 3,
        'desc': '黑岩片鍛造的抗熱頭盔，防禦力與苔岩頭盔相當。',
        'icon': {'shape': 'scale', 'color': '#2d2933'}, 'edible': False,
    },
    {
        'id': 'amethyst_helm', 'name': '紫晶頭盔', 'type': 'armor', 'slot': 'head',
        'armor': 0.09, 'set': 'crystal', 'weight': 3, 'rarity': 3,
        'desc': '紫晶碎鑲嵌的輕巧頭盔，閃耀著洞窟礦石微光。',
        'icon': {'shape': 'crystal', 'color': '#c27dff'}, 'edible': False,
    },
    {
        'id': 'dino_chest', 'name': '龍甲戰鎧', 'type': 'armor', 'slot': 'body',
        'armor': 0.17, 'set': 'dino', 'weight': 6, 'rarity': 3,
        'desc': '龍背甲層層鍛造的堅固鎧甲，防護力接近苔岩鎧甲。',
        'icon': {'shape': 'scale', 'color': '#789e54'}, 'edible': False,
    },
    {
        'id': 'dino_boots', 'name': '龍甲護靴', 'type': 'armor', 'slot': 'feet',
        'armor': 0.08, 'set': 'dino', 'weight': 3, 'rarity': 3,
        'desc': '龍背甲製成的戰靴，能承受崎嶇地形的衝擊。',
        'icon': {'shape': 'scale', 'color': '#628544'}, 'edible': False,
    },
    {
        'id': 'flame_helm', 'name': '炎龍頭盔', 'type': 'armor', 'slot': 'head',
        'armor': 0.1, 'set': 'molten', 'weight': 4, 'rarity': 4,
        'desc': '炎龍鱗與熔核晶鍛造的戰盔，散發威嚴的火光。',
        'icon': {'shape': 'scale', 'color': '#ff5722'}, 'edible': False,
    },
    {
        'id': 'molten_chest', 'name': '熔核戰鎧', 'type': 'armor', 'slot': 'body',
        'armor': 0.18, 'set': 'molten', 'weight': 7, 'rarity': 4,
        'desc': '熔核晶打造的頂級重鎧，防禦力與苔岩鎧甲並駕齊驅。',
        'icon': {'shape': 'gem', 'color': '#ff8c2b'}, 'edible': False,
    },
]

RARITY_SELL = {1: 2, 2: 4, 3: 10, 4: 24}


def main():
    cpath = os.path.join(ROOT, 'data', 'creatures.json')
    data = json.load(open(cpath, encoding='utf-8'))

    # 只保留原本的前 20 隻與其原本的 newItems，避免重複執行時疊加
    base_creatures = data['creatures'][:20]
    existing_ids = {c['id'] for c in base_creatures}
    base_new_items = data['newItems'][:27]
    base_item_ids = {it['id'] for it in base_new_items}

    # 重建前 20 隻的乾淨 recipes / shop（讀取目前檔案前段並移除這次追加的項目）
    # 直接從目前 recipes 與 shop 保留前 20 項基礎，再補上 41 種新素材的用途
    recipes = data['recipes']
    sell = data['shop']['sell']

    for (cid, cname, biome, temper, hp, dmg, spd, tm, fly, arch, cols, drop_id, desc) in EXTRA_SPECS:
        assert cid not in existing_ids, f'重複生物 {cid}'
        existing_ids.add(cid)
        c1, c2, c3, eye, glow_b = cols
        # 每隻給予主掉落 + 次要共用掉落
        extra_drop = {'grass': 'raw_meat', 'snow': 'ice_crystal', 'lava': 'coal', 'cave': 'cobble'}[biome]
        drops = [{'id': drop_id, 'min': 1, 'max': 2, 'chance': 0.85}]
        if drop_id != extra_drop:
            drops.append({'id': extra_drop, 'min': 1, 'max': 1, 'chance': 0.4})
        base_creatures.append({
            'id': cid,
            'name': cname,
            'size': 'small',
            'temper': temper,
            'hp': hp,
            'damage': dmg,
            'speed': spd,
            'attack': {'range': 2.2 if arch == 'dino' else 1.6, 'cooldown': 1.4, 'windup': 0.45},
            'aggroRange': 9,
            'calmAfter': 10 if temper == 'pack' else 8,
            'fleeSpeedMul': 1.5,
            'biomes': [biome],
            'time': tm,
            'spawnWeight': 3 if arch == 'dino' else 4,
            'group': [2, 4] if temper == 'pack' else ([1, 3] if temper == 'flee' else ([1, 1] if arch == 'dino' else [1, 2])),
            'flying': fly,
            'model': build_model(arch, c1, c2, c3, eye, glow_b),
            'drops': drops,
            'desc': desc,
        })

    # 加入 32 種中型魔物（專屬 20～34 個部位精緻模型，整隻落在 1.5～4 格之間）
    for (cid, cname, biome, temper, hp, dmg, spd, tm, fly, arch, cols, drop_id, desc) in MEDIUM_SPECS:
        assert cid not in existing_ids, f'重複中型生物 {cid}'
        existing_ids.add(cid)
        c1, c2, c3, eye, glow_b = cols
        m = build_medium_model(arch, c1, c2, c3, eye, glow_b)
        extra_drop = {'grass': 'raw_meat', 'snow': 'ice_crystal', 'lava': 'fire_crystal', 'cave': 'iron_ore'}[biome]
        base_creatures.append({
            'id': cid,
            'name': cname,
            'size': 'medium',
            'temper': temper,
            'hp': hp,
            'damage': dmg,
            'speed': spd,
            'attack': {'range': 2.4, 'cooldown': 1.6, 'windup': 0.65},
            'aggroRange': 12,
            'calmAfter': 10,
            'fleeSpeedMul': 1.4,
            'biomes': [biome],
            'time': tm,
            'spawnWeight': 2,
            'group': [1, 1],
            'flying': fly,
            'model': m,
            'drops': [
                {'id': drop_id, 'min': 1, 'max': 2, 'chance': 0.9},
                {'id': extra_drop, 'min': 1, 'max': 2, 'chance': 0.6},
            ],
            'desc': desc,
        })

    for (iid, iname, itype, rar, shape, col, idesc, edible, food_val) in NEW_MATERIALS:
        if iid in base_item_ids:
            continue
        base_item_ids.add(iid)
        obj = {
            'id': iid, 'name': iname, 'type': itype, 'rarity': rar,
            'desc': idesc, 'icon': {'shape': shape, 'color': col}, 'edible': edible,
        }
        if food_val is not None:
            obj['food'] = food_val
        base_new_items.append(obj)
        sell[iid] = RARITY_SELL[rar]

    for g in NEW_GEARS:
        if g['id'] not in base_item_ids:
            base_item_ids.add(g['id'])
            base_new_items.append(g)
            sell[g['id']] = 18 if g['rarity'] == 1 else (24 if g['rarity'] == 2 else 34)

    # 確保每一個新增素材都有至少一個配方或用途
    extra_shaped = [
        {'pattern': ['BB', 'BB'], 'key': {'B': 'bee_wax'}, 'result': {'id': 'torch', 'count': 8}},
        {'pattern': ['M', 'S'], 'key': {'M': 'moth_dust', 'S': 'stick'}, 'result': {'id': 'torch', 'count': 6}},
        {'pattern': ['P', 'S'], 'key': {'P': 'sun_pollen', 'S': 'stick'}, 'result': {'id': 'torch', 'count': 10}},
        {'pattern': ['MM', 'MM'], 'key': {'M': 'moss_brick'}, 'result': {'id': 'brick', 'count': 4}},
        {'pattern': ['FF', 'FF'], 'key': {'F': 'frost_dust'}, 'result': {'id': 'ice_crystal', 'count': 1}},
        {'pattern': ['CC', 'CC'], 'key': {'C': 'chill_gel'}, 'result': {'id': 'ice', 'count': 2}},
        {'pattern': ['E', 'S'], 'key': {'E': 'ember_plume', 'S': 'stick'}, 'result': {'id': 'torch', 'count': 6}},
        {'pattern': ['SS', 'SS'], 'key': {'S': 'sulfur_powder'}, 'result': {'id': 'torch', 'count': 8}},
        {'pattern': ['TT', 'TT'], 'key': {'T': 'thunder_dust'}, 'result': {'id': 'thunder_crystal', 'count': 1}},
        {'pattern': ['G', 'S'], 'key': {'G': 'glow_powder', 'S': 'stick'}, 'result': {'id': 'torch', 'count': 6}},
        {'pattern': ['QQ', 'QQ'], 'key': {'Q': 'quartz_chip'}, 'result': {'id': 'glass', 'count': 4}},
    ]
    extra_shapeless = [
        {'ingredients': ['soft_down', 'soft_down', 'soft_down'], 'result': {'id': 'bed', 'count': 1}},
        {'ingredients': ['soft_wool', 'soft_wool', 'planks'], 'result': {'id': 'bed', 'count': 1}},
        {'ingredients': ['oak_heart'], 'result': {'id': 'planks', 'count': 6}},
        {'ingredients': ['vine_rope', 'vine_rope'], 'result': {'id': 'stick', 'count': 4}},
        {'ingredients': ['petal_leaf', 'sand'], 'result': {'id': 'glass', 'count': 2}},
        {'ingredients': ['basalt_horn', 'cobble'], 'result': {'id': 'basalt', 'count': 2}},
        {'ingredients': ['snow_pearl', 'snow_pearl'], 'result': {'id': 'snow_block', 'count': 2}},
        {'ingredients': ['frost_horn', 'frost_horn'], 'result': {'id': 'ice_crystal', 'count': 1}},
    ]
    extra_smelting = [
        {'input': 'magma_drop', 'output': 'fire_crystal'},
        {'input': 'ore_scrap', 'output': 'iron_ingot'},
    ]
    extra_forge = [
        {'result': {'id': 'bark_helm', 'count': 1}, 'needs': {'hard_bark': 4, 'vine_rope': 2}},
        {'result': {'id': 'grass_chest', 'count': 1}, 'needs': {'scale_chip': 5, 'iron_ingot': 1}},
        {'result': {'id': 'charm_wind', 'count': 1}, 'needs': {'fox_tail': 3, 'iron_ingot': 1}},
        {'result': {'id': 'charm_heal', 'count': 1}, 'needs': {'clover_leaf': 3, 'dew_drop': 2}},
        {'result': {'id': 'crab_helmet', 'count': 1}, 'needs': {'mud_shell': 4, 'iron_ingot': 1}},
        {'result': {'id': 'ice_helm', 'count': 1}, 'needs': {'ice_carapace': 4, 'iron_ingot': 1}},
        {'result': {'id': 'frost_chest', 'count': 1}, 'needs': {'ice_core': 2, 'snow_tail': 4}},
        {'result': {'id': 'frost_boots', 'count': 1}, 'needs': {'owl_feather': 4, 'frost_fur': 2}},
        {'result': {'id': 'frost_sword', 'count': 1}, 'needs': {'frost_tusk': 3, 'iron_ingot': 2}},
        {'result': {'id': 'charm_cold', 'count': 1}, 'needs': {'chill_scale': 3, 'ice_crystal': 1}},
        {'result': {'id': 'charm_wise', 'count': 1}, 'needs': {'aurora_dust': 2, 'wisdom_gem': 1}},
        {'result': {'id': 'charm_heat', 'count': 1}, 'needs': {'ash_fur': 3, 'fire_crystal': 1}},
        {'result': {'id': 'ash_chest', 'count': 1}, 'needs': {'obsidian_chip': 4, 'iron_ingot': 2}},
        {'result': {'id': 'charm_light', 'count': 1}, 'needs': {'echo_wing': 3, 'gold_ingot': 1}},
        {'result': {'id': 'prism_sword', 'count': 1}, 'needs': {'amethyst_bit': 3, 'iron_ingot': 2}},
        {'result': {'id': 'iron_sword', 'count': 1}, 'needs': {'dino_fang': 2, 'iron_ingot': 1}},
        {'result': {'id': 'charm_guard', 'count': 1}, 'needs': {'dino_plate': 3, 'iron_ingot': 2}},
        {'result': {'id': 'stone_helm', 'count': 1}, 'needs': {'stone_core': 2, 'cobble': 4}},
        {'result': {'id': 'frost_sword', 'count': 1}, 'needs': {'ice_core': 2, 'frost_tusk': 2, 'iron_ingot': 1}},
        {'result': {'id': 'ice_helm', 'count': 1}, 'needs': {'ice_core': 2, 'ice_carapace': 2}},
        {'result': {'id': 'charm_cold', 'count': 1}, 'needs': {'aurora_dust': 2, 'frost_fur': 2}},
        {'result': {'id': 'prism_sword', 'count': 1}, 'needs': {'aurora_dust': 2, 'prism_gem': 1, 'iron_ingot': 2}},
        {'result': {'id': 'obsidian_helm', 'count': 1}, 'needs': {'obsidian_chip': 3, 'iron_ingot': 1}},
        {'result': {'id': 'obsidian_sword', 'count': 1}, 'needs': {'obsidian_chip': 3, 'ember_core': 1, 'iron_ingot': 2}},
        {'result': {'id': 'charm_wise', 'count': 1}, 'needs': {'amethyst_bit': 2, 'wisdom_gem': 1}},
        {'result': {'id': 'amethyst_helm', 'count': 1}, 'needs': {'amethyst_bit': 3, 'iron_ingot': 1}},
        {'result': {'id': 'dino_sword', 'count': 1}, 'needs': {'dino_fang': 3, 'iron_ingot': 2}},
        {'result': {'id': 'charm_thorn', 'count': 1}, 'needs': {'dino_fang': 2, 'boar_spine': 2}},
        {'result': {'id': 'dino_chest', 'count': 1}, 'needs': {'dino_plate': 4, 'iron_ingot': 2}},
        {'result': {'id': 'dino_boots', 'count': 1}, 'needs': {'dino_plate': 2, 'iron_ingot': 1}},
        {'result': {'id': 'wyvern_sword', 'count': 1}, 'needs': {'wyvern_scale': 3, 'iron_ingot': 2}},
        {'result': {'id': 'grass_chest', 'count': 1}, 'needs': {'wyvern_scale': 4, 'scale_chip': 2}},
        {'result': {'id': 'flame_helm', 'count': 1}, 'needs': {'flame_scale': 3, 'molten_core': 1, 'gold_ingot': 1}},
        {'result': {'id': 'molten_chest', 'count': 1}, 'needs': {'molten_core': 2, 'flame_scale': 4, 'iron_ingot': 2}},
        {'result': {'id': 'thunder_sword', 'count': 1}, 'needs': {'thunder_horn': 2, 'thunder_crystal': 2, 'iron_ingot': 2}},
        {'result': {'id': 'charm_light', 'count': 1}, 'needs': {'thunder_horn': 1, 'spark_gland': 2, 'gold_ingot': 1}},
    ]

    # 合併不重複的配方
    def add_unique(lst, items):
        seen = {json.dumps(x, sort_keys=True, ensure_ascii=False) for x in lst}
        for x in items:
            k = json.dumps(x, sort_keys=True, ensure_ascii=False)
            if k not in seen:
                seen.add(k)
                lst.append(x)

    w_items, w_forge, w_sell = build_weapons_bundle()
    g_items, g_forge, g_sell = build_gear_bundle()
    all_wg = w_items + g_items
    w_map = {w['id']: w for w in all_wg}
    for idx, it in enumerate(base_new_items):
        if it['id'] in w_map:
            base_new_items[idx] = w_map[it['id']]
    for w in all_wg:
        if w['id'] not in base_item_ids:
            base_item_ids.add(w['id'])
            base_new_items.append(w)
    recipes['forge'] = [r for r in recipes.get('forge', []) if r.get('result', {}).get('id') not in w_map]
    extra_forge = [r for r in extra_forge if r.get('result', {}).get('id') not in w_map]
    extra_forge.extend(w_forge)
    extra_forge.extend(g_forge)
    sell.update(w_sell)
    sell.update(g_sell)

    add_unique(recipes['shaped'], extra_shaped)
    add_unique(recipes['shapeless'], extra_shapeless)
    add_unique(recipes['smelting'], extra_smelting)
    add_unique(recipes['forge'], extra_forge)

    # A20 & A21：標記不適合養的動物（farm: false），並為可養動物加上 produce 產物與牧場說明
    no_farm_ids = {
        'jarspirit', 'moss_shroom', 'meadow_guard', 'ice_golem', 'obsidian_golem', 'rime_pelt',
        'bark_beetle', 'glacier_bug', 'cinder_bug', 'sulfur_beetle', 'slagsnail', 'vine_gecko', 'scorch_gecko',
        'thorn_hound', 'glintwolf', 'spark_hound', 'moss_raptor', 'frost_raptor', 'pyro_raptor',
        'cinder_rex', 'cinder_howl', 'magma_bruiser', 'rime_drake', 'ember_drake', 'ice_urchin', 'breeze_fang',
    }
    farm_produce = {
        'clawcrab':     ('crab_shell', 1, 240, '藍甲大鉗的草原螃蟹，平常很溫和，可以用栓繩帶回家養。'),
        'dewdeer':      ('fresh_milk', 1, 180, '頭頂嫩綠枝角的溫馴小鹿，產鮮奶，可以用栓繩帶回家養。'),
        'leaf_fox':     ('fox_tail',   1, 220, '尾巴像大綠葉的小狐狸，換毛產葉尾毛，可以用栓繩帶回家養。'),
        'hay_ram':      ('soft_wool',  1, 160, '溫順的草原綿羊，會定期長柔羊毛，可以用栓繩帶回家養。'),
        'dew_toad':     ('dew_drop',   1, 180, '晶瑩濕潤的小青蛙，會凝結晨露珠，可以用栓繩帶回家養。'),
        'mud_turtle':   ('bird_egg',   1, 210, '背著泥巴的小烏龜，會生鮮鳥蛋，可以用栓繩帶回家養。'),
        'clover_hare':  ('clover_leaf',1, 170, '毛色翠綠的小兔子，愛採幸運草，可以用栓繩帶回家養。'),
        'honey_bear':   ('honey_comb', 1, 240, '愛吃蜂蜜的圓胖小熊，會帶回蜂巢蜜，可以用栓繩帶回家養。'),
        'horn_dino':    ('dino_plate', 1, 360, '溫馴的小草食恐龍，會脫落龍背甲，可以用栓繩帶回家養。'),
        'gilded_horn':  ('fresh_milk', 1, 200, '身披厚毛與金角的巨角獸，產鮮奶，可以用栓繩帶回家養。'),
        'snowpuff':     ('frost_fur',  1, 160, '毛茸茸像雪球的小羊，長霜雪毛，可以用栓繩帶回家養。'),
        'icehare':      ('ice_shard',  1, 180, '閃耀冰晶光芒的小雪兔，產碎冰晶，可以用栓繩帶回家養。'),
        'ice_crab':     ('ice_carapace',1,240, '甲殼覆冰的雪地螃蟹，產冰甲殼，可以用栓繩帶回家養。'),
        'frost_boar':   ('frost_tusk', 1, 260, '長著小冰牙的雪原野豬，會脫落冰牙，可以用栓繩帶回家養。'),
        'polar_cub':    ('frost_fur',  1, 210, '雪白厚毛的小熊，會掉落霜雪毛，可以用栓繩帶回家養。'),
        'snow_fox':     ('snow_tail',  1, 220, '蓬鬆大尾巴的白狐狸，換毛產雪狐毛，可以用栓繩帶回家養。'),
        'tundra_ram':   ('soft_wool',  1, 170, '頭頂冰藍大角的雪羊，產柔羊毛，可以用栓繩帶回家養。'),
        'snow_toad':    ('snow_pearl', 1, 220, '圓滾滾的小雪蛙，會吐出雪晶珠，可以用栓繩帶回家養。'),
        'drift_crab':   ('ice_carapace',1,240, '躲在雪堆裡的小螃蟹，產冰甲殼，可以用栓繩帶回家養。'),
        'glacier_elk':  ('fresh_milk', 1, 190, '鹿角像冰枝的溫和雪鹿，產鮮牛奶，可以用栓繩帶回家養。'),
        'snow_penguin': ('bird_egg',   1, 150, '圓滾滾的雪原小企鵝，會生鮮鳥蛋，可以用栓繩帶回家養。'),
        'ashshell':     ('bird_egg',   1, 200, '背著火山岩甲的烏龜，會生鮮鳥蛋，可以用栓繩帶回家養。'),
        'coal_crab':    ('ash_scale',  1, 240, '黑如木炭的火山螃蟹，平常很溫和，可以用栓繩帶回家養。'),
        'basalt_ram':   ('fresh_milk', 1, 190, '頭頂黑曜角的耐火羊，產鮮牛奶，可以用栓繩帶回家養。'),
        'ash_fox':      ('ash_fur',    1, 220, '毛尖帶著微光的火山狐，產灰燼毛，可以用栓繩帶回家養。'),
        'pyro_toad':    ('magma_drop', 1, 240, '鼓起亮橘喉囊的耐火蛙，產熔漿滴，可以用栓繩帶回家養。'),
        'lava_hare':    ('ash_fur',    1, 180, '在玄武岩間跳躍的小兔，產灰燼毛，可以用栓繩帶回家養。'),
        'ash_ram':      ('ash_scale',  1, 190, '火山邊緣的溫和野羊，產耐火鱗，可以用栓繩帶回家養。'),
        'crag_turtle':  ('bird_egg',   1, 210, '背甲鑲著礦石的小烏龜，會生鮮鳥蛋，可以用栓繩帶回家養。'),
    }
    for c in base_creatures:
        cid = c['id']
        c.pop('farm', None)
        c.pop('produce', None)
        if cid in no_farm_ids:
            c['farm'] = False
        elif c.get('size') != 'medium' and not c.get('flying') and c.get('temper') != 'hostile' and 'cave' not in c.get('biomes', []):
            pid, cnt, ev, fdesc = farm_produce[cid]
            c['produce'] = {'id': pid, 'count': cnt, 'every': ev}
            c['desc'] = fdesc

    # A22：為雪原以後的舊裝備（頭盔／鎧甲／護靴）加上 level 與頭目素質 req
    armor_reqs = {
        'ice_helm':      {'level': 6},
        'frost_chest':   {'level': 8, 'vit': 6},
        'stone_helm':    {'level': 10, 'vit': 7},
        'amethyst_helm': {'level': 11, 'int': 7},
        'obsidian_helm': {'level': 14, 'vit': 8},
        'flame_helm':    {'level': 16, 'str': 9},
        'molten_chest':  {'level': 18, 'vit': 10},
        'dino_chest':    {'level': 7, 'str': 6},
        'dino_boots':    {'level': 6},
    }
    for it in base_new_items:
        if it['id'] in armor_reqs:
            it['req'] = armor_reqs[it['id']]
        elif it['id'] in ('frost_boots', 'ash_chest'):
            it['req'] = {'level': 6} if it['id'] == 'frost_boots' else {'level': 14, 'vit': 8}

    # A29：替所有小型／中型生物與舊防具補齊九種屬性代號
    set_elem = {
        'bark': 'wood', 'crab': 'water', 'grass': 'wood', 'stone_guard': 'earth',
        'crystal': 'dark', 'frost': 'ice', 'ash': 'fire', 'dino': 'wood',
        'moss': 'earth', 'molten': 'fire', 'tidal': 'water',
    }
    for it in base_new_items:
        if it.get('type') == 'armor' and it.get('set') in set_elem:
            it['element'] = set_elem[it['set']]

    def guess_creature_elem(c):
        cid = c['id']
        bm = (c.get('biomes') or ['grass'])[0]
        if any(k in cid for k in ('crab', 'toad', 'dew', 'penguin', 'turtle')):
            return 'water'
        if any(k in cid for k in ('wind', 'moth', 'crest', 'wing', 'wyvern', 'breeze', 'owl')):
            return 'wind'
        if any(k in cid for k in ('thunder', 'spark', 'bolt')):
            return 'thunder'
        if any(k in cid for k in ('glow', 'quartz', 'lumi', 'prism')):
            return 'light'
        if any(k in cid for k in ('shadow', 'bat', 'echo', 'amethyst', 'dark', 'night')):
            return 'dark'
        if any(k in cid for k in ('stone', 'golem', 'rock', 'ore', 'mud', 'clay', 'sand')):
            return 'earth'
        if bm == 'snow':
            return 'ice'
        if bm == 'lava':
            return 'fire'
        if bm == 'cave':
            return 'dark'
        return 'wood'

    for c in base_creatures:
        c['element'] = guess_creature_elem(c)

    data['creatures'] = base_creatures
    data['newItems'] = base_new_items
    data['recipes'] = recipes
    data['shop']['sell'] = sell

    with open(cpath, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    # 在 data/cooking.json 加入 4 道用新生物食材製作的料理
    cook_path = os.path.join(ROOT, 'data', 'cooking.json')
    cook_data = json.load(open(cook_path, encoding='utf-8'))
    extra_dishes = [
        {
            'id': 'cook_moss_pot',
            'name': '青苔菌鍋',
            'ingredients': [{'id': 'spore_cap', 'count': 2}, {'id': 'mushroom', 'count': 1}, {'id': 'rock_salt', 'count': 1}],
            'station': 'pot',
            'food': 6,
            'heal': 4,
            'effects': [{'type': 'regen', 'value': 2, 'duration': 40}],
            'rarity': 1,
            'unlock': 'discover',
            'desc': '使用青苔傘與野菇燉煮的暖胃菌菇鍋。',
            'dex': '多種菇類一起烹煮能提供豐富膳食纖維與鉀離子。',
        },
        {
            'id': 'cook_berry_tart',
            'name': '甜果蜜塔',
            'ingredients': [{'id': 'berry_seed', 'count': 2}, {'id': 'honey_comb', 'count': 1}, {'id': 'wheat_ear', 'count': 1}],
            'station': 'campfire',
            'food': 6,
            'heal': 3,
            'effects': [{'type': 'stamina', 'value': 18, 'duration': 120}],
            'rarity': 2,
            'unlock': 'discover',
            'desc': '金黃酥脆的果實蜂蜜小塔，補充奔跑體力。',
            'dex': '天然蜂蜜搭配全麥粉，能提供穩定的能量補給。',
        },
        {
            'id': 'cook_dew_drink',
            'name': '晨露果飲',
            'ingredients': [{'id': 'dew_drop', 'count': 2}, {'id': 'apple', 'count': 1}, {'id': 'wild_herb', 'count': 1}],
            'station': 'campfire',
            'food': 3,
            'heal': 3,
            'effects': [{'type': 'heat', 'value': 25, 'duration': 150}],
            'rarity': 1,
            'unlock': 'discover',
            'desc': '清涼解渴的天然果汁飲品，能對抗高溫。',
            'dex': '運動流汗後補水與果糖，有助迅速恢復精神。',
        },
        {
            'id': 'cook_honey_roast',
            'name': '蜜汁烤肉',
            'ingredients': [{'id': 'raw_meat', 'count': 1}, {'id': 'honey_comb', 'count': 1}, {'id': 'rock_salt', 'count': 1}],
            'station': 'campfire',
            'food': 8,
            'heal': 5,
            'effects': [{'type': 'attack', 'value': 14, 'duration': 150}],
            'rarity': 2,
            'unlock': 'discover',
            'desc': '塗上蜂巢蜂蜜烘烤的香甜肉排，大幅提升戰力。',
            'dex': '肉類蛋白質搭配少量糖分，能幫助運動後體力恢復。',
        },
        {
            'id': 'cook_milk_tart',
            'name': '鮮奶蛋塔',
            'ingredients': [{'id': 'fresh_milk', 'count': 1}, {'id': 'bird_egg', 'count': 1}, {'id': 'wheat_ear', 'count': 1}],
            'station': 'campfire',
            'food': 6,
            'heal': 4,
            'effects': [{'type': 'stamina', 'value': 20, 'duration': 150}],
            'rarity': 2,
            'unlock': 'discover',
            'desc': '牧場鮮奶與鳥蛋烤出的金黃蛋塔，香氣四溢。',
            'dex': '雞蛋與牛奶含有優質蛋白質和鈣質，能幫助骨骼成長。',
        },
        {
            'id': 'cook_steamed_egg',
            'name': '鮮奶燉蛋',
            'ingredients': [{'id': 'bird_egg', 'count': 2}, {'id': 'fresh_milk', 'count': 1}, {'id': 'rock_salt', 'count': 1}],
            'station': 'pot',
            'food': 6,
            'heal': 5,
            'effects': [{'type': 'regen', 'value': 2, 'duration': 60}],
            'rarity': 2,
            'unlock': 'discover',
            'desc': '滑嫩暖胃的鮮奶燉蛋，能穩定恢復體力與血量。',
            'dex': '蒸煮方式能保留蛋奶中的維生素B群，溫和好消化。',
        },
        {
            'id': 'cook_milk_shake',
            'name': '甜心奶昔',
            'ingredients': [{'id': 'fresh_milk', 'count': 2}, {'id': 'berry_seed', 'count': 1}, {'id': 'honey_comb', 'count': 1}],
            'station': 'campfire',
            'food': 5,
            'heal': 4,
            'effects': [{'type': 'xp', 'value': 20, 'duration': 180}],
            'rarity': 2,
            'unlock': 'discover',
            'desc': '冰涼香甜的果實奶昔，喝完精神百倍！',
            'dex': '鮮奶中的鈣質與果實維生素C搭配，營養均衡又好喝。',
        },
    ]
    cids = {r['id'] for r in cook_data['recipes']}
    for d in extra_dishes:
        if d['id'] not in cids:
            cook_data['recipes'].append(d)

    from build_a32 import merge_a32
    merge_a32(base_creatures, base_new_items, recipes, sell, cook_data)

    # A34：修正橫躺圓錐／圓柱長軸（size[1] 與 size[2] 對調），並微調鳥腿與蜥蜴尾尖接縫
    bird_leg_fix = {'reed_bird', 'seed_finch', 'snow_owl', 'rime_drake', 'chill_bird', 'blizzard_bat',
                    'spark_bird', 'smoke_bat', 'ember_drake', 'echo_bat', 'volt_bird', 'snow_penguin', 'glacier_roc'}
    owl_leg_fix = {'bark_owl', 'cactus_owl'}
    wyvern_leg_fix = {'gale_wyvern', 'jade_hornet', 'glacier_drake', 'magma_wyvern', 'ash_moth', 'volt_wyvern'}
    lizard_tip_fix = {'grass_drake', 'vine_gecko', 'sleet_lizard', 'scorch_gecko', 'amethyst_lizard', 'gem_drake'}
    for c in base_creatures:
        cid = c['id']
        for p in c.get('model', {}).get('parts', []):
            sh = p.get('shape', 'box')
            rot = p.get('rot') or [0, 0, 0]
            sz = p['size']
            if sh in ('cone', 'cylinder') and 60 <= abs(rot[0]) <= 120 and sz[2] > sz[1] * 1.2:
                sz[1], sz[2] = sz[2], sz[1]
            if cid in bird_leg_fix and p['id'] in ('legL', 'legR'):
                sz[1] = 0.33
                p['pos'][1] = 0.165
            elif cid in owl_leg_fix and p['id'] in ('legL', 'legR'):
                sz[1] = 0.34
                p['pos'][1] = 0.17
            elif cid in wyvern_leg_fix and p['id'] in ('legL', 'legR'):
                sz[1] = 0.63
                p['pos'][1] = 0.315
            elif cid in lizard_tip_fix and p['id'] == 'tailTip':
                p['pos'] = [0, -0.28, 0]
                p['rot'] = [180, 0, 0]

    data['creatures'] = base_creatures
    data['newItems'] = base_new_items
    data['recipes'] = recipes
    data['shop']['sell'] = sell
    with open(cpath, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    with open(cook_path, 'w', encoding='utf-8') as f:
        json.dump(cook_data, f, ensure_ascii=False, indent=2)

    print(f'Done! creatures={len(base_creatures)}, newItems={len(base_new_items)}, cooking={len(cook_data["recipes"])}')


if __name__ == '__main__':
    main()
