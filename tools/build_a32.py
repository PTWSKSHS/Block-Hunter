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


def _swim_fish(c1, c2, c3, eye='#ffffff', h=0.45, glow=False):
    return {
        'radius': 0.36, 'height': h,
        'parts': [
            part('body', [0.24, 0.28, 0.54], [0, h*0.55, 0], c1, shape='sphere', anim='bob'),
            part('dorsal', [0.05, 0.16, 0.26], [0, h*0.35, -0.04], c2, shape='box', parent='body'),
            part('finL', [0.22, 0.04, 0.16], [-0.2, -0.02, 0.04], c2, shape='box', anim='wingFlap', parent='body'),
            part('finR', [0.22, 0.04, 0.16], [0.2, -0.02, 0.04], c2, shape='box', anim='wingFlap', parent='body'),
            part('tail', [0.05, 0.24, 0.24], [0, 0, -0.34], c3, shape='cone', rot=[-90, 0, 0], anim='tailWag', parent='body'),
            part('eyeL', [0.06, 0.06, 0.04], [-0.11, 0.06, 0.18], eye, shape='sphere', glow=glow, parent='body'),
            part('eyeR', [0.06, 0.06, 0.04], [0.11, 0.06, 0.18], eye, shape='sphere', glow=glow, parent='body'),
        ],
    }


def _swim_turtle(c1, c2, c3, h=0.55):
    return {
        'radius': 0.44, 'height': h,
        'parts': [
            part('shell', [0.5, 0.22, 0.58], [0, h*0.52, 0], c1, shape='sphere', anim='bob'),
            part('rim', [0.54, 0.08, 0.62], [0, -0.04, 0], c2, shape='box', parent='shell'),
            part('head', [0.2, 0.18, 0.24], [0, 0.02, 0.36], c3, shape='box', anim='headLook', parent='shell'),
            part('eyeL', [0.05, 0.05, 0.04], [-0.08, 0.04, 0.11], '#ffffff', shape='sphere', glow=True, parent='head'),
            part('eyeR', [0.05, 0.05, 0.04], [0.08, 0.04, 0.11], '#ffffff', shape='sphere', glow=True, parent='head'),
            part('flipFL', [0.3, 0.05, 0.14], [-0.34, -0.04, 0.18], c3, shape='box', anim='wingFlap', parent='shell'),
            part('flipFR', [0.3, 0.05, 0.14], [0.34, -0.04, 0.18], c3, shape='box', anim='wingFlap', parent='shell'),
            part('flipBL', [0.2, 0.04, 0.14], [-0.22, -0.05, -0.26], c3, shape='box', anim='tailWag', parent='shell'),
            part('flipBR', [0.2, 0.04, 0.14], [0.22, -0.05, -0.26], c3, shape='box', anim='tailWag', parent='shell'),
        ],
    }


def _swim_jelly(c1, c2, h=0.6):
    return {
        'radius': 0.38, 'height': h,
        'parts': [
            part('bell', [0.44, 0.26, 0.44], [0, h*0.65, 0], c1, shape='sphere', glow=True, anim='bob'),
            part('core', [0.24, 0.16, 0.24], [0, 0.02, 0], c2, shape='sphere', glow=True, parent='bell'),
            part('tent1', [0.05, 0.28, 0.05], [-0.12, -0.2, 0.1], c2, shape='cylinder', top=0.5, anim='tailWag', parent='bell'),
            part('tent2', [0.05, 0.28, 0.05], [0.12, -0.2, 0.1], c2, shape='cylinder', top=0.5, anim='tailWag', parent='bell'),
            part('tent3', [0.05, 0.28, 0.05], [-0.12, -0.2, -0.1], c2, shape='cylinder', top=0.5, anim='wingFlap', parent='bell'),
            part('tent4', [0.05, 0.28, 0.05], [0.12, -0.2, -0.1], c2, shape='cylinder', top=0.5, anim='wingFlap', parent='bell'),
            part('eyeL', [0.05, 0.05, 0.04], [-0.1, 0.02, 0.2], '#ffffff', shape='sphere', glow=True, parent='bell'),
            part('eyeR', [0.05, 0.05, 0.04], [0.1, 0.02, 0.2], '#ffffff', shape='sphere', glow=True, parent='bell'),
        ],
    }


def _swim_octo(c1, c2, h=0.65):
    return {
        'radius': 0.42, 'height': h,
        'parts': [
            part('head', [0.38, 0.34, 0.38], [0, h*0.62, 0], c1, shape='sphere', anim='bob'),
            part('crown', [0.22, 0.12, 0.22], [0, 0.16, 0], c2, shape='cone', parent='head'),
            part('eyeL', [0.07, 0.07, 0.05], [-0.12, -0.02, 0.18], '#ffee66', shape='sphere', glow=True, parent='head'),
            part('eyeR', [0.07, 0.07, 0.05], [0.12, -0.02, 0.18], '#ffee66', shape='sphere', glow=True, parent='head'),
            part('armFL', [0.1, 0.1, 0.3], [-0.18, -0.14, 0.18], c2, shape='cylinder', top=0.5, rot=[70, 0, 15], anim='wingFlap', parent='head'),
            part('armFR', [0.1, 0.1, 0.3], [0.18, -0.14, 0.18], c2, shape='cylinder', top=0.5, rot=[70, 0, -15], anim='wingFlap', parent='head'),
            part('armBL', [0.1, 0.1, 0.32], [-0.18, -0.14, -0.18], c2, shape='cylinder', top=0.5, rot=[-70, 0, 15], anim='tailWag', parent='head'),
            part('armBR', [0.1, 0.1, 0.32], [0.18, -0.14, -0.18], c2, shape='cylinder', top=0.5, rot=[-70, 0, -15], anim='tailWag', parent='head'),
        ],
    }


def _camel(c1, c2, c3):
    return {
        'radius': 0.48, 'height': 1.15,
        'parts': [
            part('body', [0.42, 0.36, 0.68], [0, 0.56, 0], c1, shape='box', anim='bob'),
            part('hump', [0.3, 0.28, 0.34], [0, 0.26, -0.02], c2, shape='sphere', parent='body'),
            part('neck', [0.16, 0.44, 0.16], [0, 0.26, 0.36], c1, shape='cylinder', top=0.8, rot=[22, 0, 0], parent='body'),
            part('head', [0.24, 0.22, 0.3], [0, 0.24, 0.1], c1, shape='box', anim='headLook', parent='neck'),
            part('snout', [0.18, 0.14, 0.16], [0, -0.03, 0.18], c2, shape='box', parent='head'),
            part('earL', [0.06, 0.1, 0.05], [-0.1, 0.13, -0.06], c3, shape='cone', parent='head'),
            part('earR', [0.06, 0.1, 0.05], [0.1, 0.13, -0.06], c3, shape='cone', parent='head'),
            part('eyeL', [0.05, 0.05, 0.04], [-0.1, 0.05, 0.08], '#ffffff', shape='sphere', glow=True, parent='head'),
            part('eyeR', [0.05, 0.05, 0.04], [0.1, 0.05, 0.08], '#ffffff', shape='sphere', glow=True, parent='head'),
            part('tail', [0.06, 0.26, 0.06], [0, 0.02, -0.36], c3, shape='cylinder', top=0.6, rot=[-25, 0, 0], anim='tailWag', parent='body'),
            part('legFL', [0.1, 0.42, 0.1], [-0.15, 0.21, 0.24], c3, shape='cylinder', top=0.8, anim='legSwing', phase=0),
            part('legFR', [0.1, 0.42, 0.1], [0.15, 0.21, 0.24], c3, shape='cylinder', top=0.8, anim='legSwing', phase=0.5),
            part('legBL', [0.1, 0.42, 0.1], [-0.15, 0.21, -0.24], c3, shape='cylinder', top=0.8, anim='legSwing', phase=0.5),
            part('legBR', [0.1, 0.42, 0.1], [0.15, 0.21, -0.24], c3, shape='cylinder', top=0.8, anim='legSwing', phase=0),
        ],
    }


def _jerboa(c1, c2, c3):
    return {
        'radius': 0.36, 'height': 0.72,
        'parts': [
            part('body', [0.28, 0.26, 0.36], [0, 0.32, 0], c1, shape='sphere', anim='bob'),
            part('head', [0.24, 0.22, 0.26], [0, 0.16, 0.2], c1, shape='sphere', anim='headLook', parent='body'),
            part('snout', [0.1, 0.09, 0.12], [0, -0.02, 0.14], c2, shape='cone', rot=[90, 0, 0], parent='head'),
            part('earL', [0.09, 0.28, 0.05], [-0.1, 0.2, -0.02], c2, shape='cone', rot=[-10, 0, 18], parent='head'),
            part('earR', [0.09, 0.28, 0.05], [0.1, 0.2, -0.02], c2, shape='cone', rot=[-10, 0, -18], parent='head'),
            part('eyeL', [0.06, 0.06, 0.04], [-0.09, 0.04, 0.11], '#222222', shape='sphere', glow=True, parent='head'),
            part('eyeR', [0.06, 0.06, 0.04], [0.09, 0.04, 0.11], '#222222', shape='sphere', glow=True, parent='head'),
            part('armL', [0.05, 0.12, 0.05], [-0.1, -0.08, 0.14], c3, shape='cylinder', top=0.7, parent='body'),
            part('armR', [0.05, 0.12, 0.05], [0.1, -0.08, 0.14], c3, shape='cylinder', top=0.7, parent='body'),
            part('thighL', [0.12, 0.24, 0.18], [-0.14, 0.16, -0.06], c3, shape='sphere', anim='legSwing', phase=0),
            part('thighR', [0.12, 0.24, 0.18], [0.14, 0.16, -0.06], c3, shape='sphere', anim='legSwing', phase=0),
            part('footL', [0.08, 0.05, 0.26], [-0.14, 0.03, 0.04], c2, shape='box', anim='legSwing', phase=0),
            part('footR', [0.08, 0.05, 0.26], [0.14, 0.03, 0.04], c2, shape='box', anim='legSwing', phase=0),
            part('tail', [0.04, 0.04, 0.56], [0, -0.02, -0.4], c3, shape='cylinder', top=0.6, rot=[80, 0, 0], anim='tailWag', parent='body'),
            part('tail_tip', [0.09, 0.09, 0.12], [0, -0.07, -0.68], c2, shape='sphere', anim='tailWag', parent='body'),
        ],
    }


def _fennec(c1, c2, c3):
    return {
        'radius': 0.4, 'height': 0.85,
        'parts': [
            part('body', [0.3, 0.28, 0.54], [0, 0.34, 0], c1, shape='box', anim='bob'),
            part('head', [0.26, 0.24, 0.26], [0, 0.18, 0.32], c1, shape='sphere', anim='headLook', parent='body'),
            part('snout', [0.12, 0.1, 0.2], [0, -0.03, 0.18], c2, shape='cone', rot=[90, 0, 0], parent='head'),
            part('earL', [0.24, 0.36, 0.07], [-0.18, 0.22, -0.02], c2, shape='cone', rot=[-8, 0, 26], parent='head'),
            part('earR', [0.24, 0.36, 0.07], [0.18, 0.22, -0.02], c2, shape='cone', rot=[-8, 0, -26], parent='head'),
            part('eyeL', [0.06, 0.06, 0.04], [-0.09, 0.04, 0.12], '#222222', shape='sphere', glow=True, parent='head'),
            part('eyeR', [0.06, 0.06, 0.04], [0.09, 0.04, 0.12], '#222222', shape='sphere', glow=True, parent='head'),
            part('tail', [0.18, 0.18, 0.42], [0, 0.08, -0.44], c2, shape='sphere', anim='tailWag', parent='body'),
            part('legFL', [0.08, 0.24, 0.08], [-0.11, 0.12, 0.18], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0),
            part('legFR', [0.08, 0.24, 0.08], [0.11, 0.12, 0.18], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0.5),
            part('legBL', [0.08, 0.24, 0.08], [-0.11, 0.12, -0.18], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0.5),
            part('legBR', [0.08, 0.24, 0.08], [0.11, 0.12, -0.18], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0),
        ],
    }


def _scarab(c1, c2, c3, eye='#66f2ff'):
    return {
        'radius': 0.42, 'height': 0.65,
        'parts': [
            part('shell', [0.5, 0.34, 0.56], [0, 0.28, 0], c2, shape='sphere', anim='bob'),
            part('belly', [0.44, 0.12, 0.48], [0, -0.1, 0], c1, shape='box', parent='shell'),
            part('head', [0.24, 0.18, 0.22], [0, -0.04, 0.32], c1, shape='box', anim='headLook', parent='shell'),
            part('horn', [0.09, 0.3, 0.09], [0, 0.14, 0.16], c2, shape='cone', rot=[40, 0, 0], parent='head'),
            part('eyeL', [0.06, 0.06, 0.04], [-0.1, 0.03, 0.1], eye, shape='sphere', glow=True, parent='head'),
            part('eyeR', [0.06, 0.06, 0.04], [0.1, 0.03, 0.1], eye, shape='sphere', glow=True, parent='head'),
            part('legFL', [0.06, 0.16, 0.06], [-0.24, 0.08, 0.16], c3, shape='cylinder', top=0.6, rot=[0, 0, 28], anim='legSwing', phase=0),
            part('legFR', [0.06, 0.16, 0.06], [0.24, 0.08, 0.16], c3, shape='cylinder', top=0.6, rot=[0, 0, -28], anim='legSwing', phase=0.5),
            part('legML', [0.06, 0.16, 0.06], [-0.26, 0.08, 0], c3, shape='cylinder', top=0.6, rot=[0, 0, 28], anim='legSwing', phase=0.5),
            part('legMR', [0.06, 0.16, 0.06], [0.26, 0.08, 0], c3, shape='cylinder', top=0.6, rot=[0, 0, -28], anim='legSwing', phase=0),
            part('legBL', [0.06, 0.16, 0.06], [-0.24, 0.08, -0.16], c3, shape='cylinder', top=0.6, rot=[0, 0, 28], anim='legSwing', phase=0),
            part('legBR', [0.06, 0.16, 0.06], [0.24, 0.08, -0.16], c3, shape='cylinder', top=0.6, rot=[0, 0, -28], anim='legSwing', phase=0.5),
        ],
    }


def _scorpion(c1, c2, c3, eye='#ff6644'):
    return {
        'radius': 0.44, 'height': 0.68,
        'parts': [
            part('body', [0.36, 0.16, 0.5], [0, 0.18, 0], c1, shape='box', anim='bob'),
            part('head', [0.26, 0.14, 0.2], [0, 0.02, 0.28], c1, shape='box', parent='body'),
            part('eyeL', [0.05, 0.05, 0.04], [-0.08, 0.05, 0.09], eye, shape='sphere', glow=True, parent='head'),
            part('eyeR', [0.05, 0.05, 0.04], [0.08, 0.05, 0.09], eye, shape='sphere', glow=True, parent='head'),
            part('armL', [0.08, 0.08, 0.26], [-0.22, 0.02, 0.28], c3, shape='box', rot=[0, 18, 0], parent='body'),
            part('armR', [0.08, 0.08, 0.26], [0.22, 0.02, 0.28], c3, shape='box', rot=[0, -18, 0], parent='body'),
            part('clawL', [0.16, 0.12, 0.22], [-0.26, 0.02, 0.48], c2, shape='sphere', parent='body'),
            part('clawR', [0.16, 0.12, 0.22], [0.26, 0.02, 0.48], c2, shape='sphere', parent='body'),
            part('tail1', [0.12, 0.14, 0.14], [0, 0.1, -0.3], c1, shape='box', anim='tailWag', parent='body'),
            part('tail2', [0.1, 0.16, 0.12], [0, 0.24, -0.34], c2, shape='box', rot=[25, 0, 0], anim='tailWag', parent='body'),
            part('tail3', [0.09, 0.16, 0.12], [0, 0.38, -0.24], c2, shape='box', rot=[65, 0, 0], anim='tailWag', parent='body'),
            part('tail4', [0.08, 0.14, 0.12], [0, 0.46, -0.08], c2, shape='box', rot=[95, 0, 0], anim='tailWag', parent='body'),
            part('stinger', [0.07, 0.18, 0.07], [0, 0.44, 0.08], c3, shape='cone', rot=[115, 0, 0], anim='tailWag', parent='body'),
            part('legFL', [0.05, 0.14, 0.05], [-0.22, 0.07, 0.12], c3, shape='cylinder', top=0.6, rot=[0, 0, 35], anim='legSwing', phase=0),
            part('legFR', [0.05, 0.14, 0.05], [0.22, 0.07, 0.12], c3, shape='cylinder', top=0.6, rot=[0, 0, -35], anim='legSwing', phase=0.5),
            part('legBL', [0.05, 0.14, 0.05], [-0.22, 0.07, -0.14], c3, shape='cylinder', top=0.6, rot=[0, 0, 35], anim='legSwing', phase=0.5),
            part('legBR', [0.05, 0.14, 0.05], [0.22, 0.07, -0.14], c3, shape='cylinder', top=0.6, rot=[0, 0, -35], anim='legSwing', phase=0),
        ],
    }


def _viper(c1, c2, c3, eye='#ffee44'):
    return {
        'radius': 0.38, 'height': 0.38,
        'parts': [
            part('head', [0.22, 0.15, 0.24], [0, 0.14, 0.38], c1, shape='box', anim='headLook'),
            part('hornL', [0.05, 0.14, 0.05], [-0.08, 0.12, 0.02], c2, shape='cone', rot=[-10, 0, 15], parent='head'),
            part('hornR', [0.05, 0.14, 0.05], [0.08, 0.12, 0.02], c2, shape='cone', rot=[-10, 0, -15], parent='head'),
            part('eyeL', [0.05, 0.05, 0.04], [-0.09, 0.04, 0.1], eye, shape='sphere', glow=True, parent='head'),
            part('eyeR', [0.05, 0.05, 0.04], [0.09, 0.04, 0.1], eye, shape='sphere', glow=True, parent='head'),
            part('seg1', [0.2, 0.15, 0.22], [0, 0.11, 0.18], c1, shape='sphere', anim='bob'),
            part('seg2', [0.22, 0.15, 0.22], [-0.06, 0.1, -0.02], c2, shape='sphere', anim='bob', phase=0.25),
            part('seg3', [0.2, 0.14, 0.22], [0.06, 0.09, -0.22], c1, shape='sphere', anim='tailWag'),
            part('seg4', [0.16, 0.12, 0.2], [-0.04, 0.08, -0.4], c2, shape='sphere', anim='tailWag'),
            part('seg5', [0.1, 0.1, 0.22], [0, 0.07, -0.56], c3, shape='cone', rot=[-90, 0, 0], anim='tailWag'),
        ],
    }


def _dune_drake_m(c1, c2, c3, eye='#ff8833'):
    return {
        'radius': 0.78, 'height': 1.5,
        'parts': [
            part('body', [0.8, 0.56, 1.15], [0, 0.68, 0], c1, shape='box', anim='bob'),
            part('shell', [0.86, 0.24, 1.05], [0, 0.3, -0.02], c2, shape='box', parent='body'),
            part('ridge1', [0.36, 0.14, 0.24], [0, 0.44, 0.3], c3, shape='box', parent='body'),
            part('ridge2', [0.36, 0.14, 0.24], [0, 0.44, 0], c3, shape='box', parent='body'),
            part('ridge3', [0.36, 0.14, 0.24], [0, 0.44, -0.3], c3, shape='box', parent='body'),
            part('head', [0.5, 0.42, 0.52], [0, 0.24, 0.74], c1, shape='box', anim='headLook', parent='body'),
            part('jaw', [0.44, 0.16, 0.44], [0, -0.18, 0.1], c3, shape='box', parent='head'),
            part('hornL', [0.12, 0.42, 0.12], [-0.22, 0.26, -0.12], c2, shape='cone', rot=[-40, 0, 22], parent='head'),
            part('hornR', [0.12, 0.42, 0.12], [0.22, 0.26, -0.12], c2, shape='cone', rot=[-40, 0, -22], parent='head'),
            part('eyeL', [0.09, 0.09, 0.06], [-0.2, 0.08, 0.24], eye, shape='sphere', glow=True, parent='head'),
            part('eyeR', [0.09, 0.09, 0.06], [0.2, 0.08, 0.24], eye, shape='sphere', glow=True, parent='head'),
            part('tail1', [0.32, 0.26, 0.44], [0, 0.02, -0.74], c1, shape='box', anim='tailWag', parent='body'),
            part('tail_club', [0.42, 0.34, 0.38], [0, 0.02, -1.08], c2, shape='sphere', anim='tailWag', parent='body'),
            part('legFL', [0.24, 0.48, 0.24], [-0.32, 0.24, 0.4], c3, shape='box', anim='legSwing', phase=0),
            part('legFR', [0.24, 0.48, 0.24], [0.32, 0.24, 0.4], c3, shape='box', anim='legSwing', phase=0.5),
            part('legBL', [0.24, 0.48, 0.24], [-0.32, 0.24, -0.4], c3, shape='box', anim='legSwing', phase=0.5),
            part('legBR', [0.24, 0.48, 0.24], [0.32, 0.24, -0.4], c3, shape='box', anim='legSwing', phase=0),
            part('toeFL', [0.26, 0.1, 0.28], [0, -0.22, 0.04], c2, shape='box', parent='legFL'),
            part('toeFR', [0.26, 0.1, 0.28], [0, -0.22, 0.04], c2, shape='box', parent='legFR'),
            part('toeBL', [0.26, 0.1, 0.28], [0, -0.22, 0.04], c2, shape='box', parent='legBL'),
            part('toeBR', [0.26, 0.1, 0.28], [0, -0.22, 0.04], c2, shape='box', parent='legBR'),
        ],
    }


def _sand_basilisk_m(c1, c2, c3, eye='#ff5533'):
    return {
        'radius': 0.72, 'height': 1.25,
        'parts': [
            part('body', [0.56, 0.38, 1.24], [0, 0.46, 0], c1, shape='sphere', anim='bob'),
            part('neck', [0.32, 0.28, 0.34], [0, 0.16, 0.6], c1, shape='box', parent='body'),
            part('head', [0.4, 0.28, 0.5], [0, 0.24, 0.88], c1, shape='box', anim='headLook', parent='body'),
            part('frillL', [0.32, 0.42, 0.08], [-0.28, 0.1, -0.14], c2, shape='box', rot=[0, -25, 18], parent='head'),
            part('frillR', [0.32, 0.42, 0.08], [0.28, 0.1, -0.14], c2, shape='box', rot=[0, 25, -18], parent='head'),
            part('nose_horn', [0.1, 0.22, 0.1], [0, 0.18, 0.18], c2, shape='cone', rot=[25, 0, 0], parent='head'),
            part('eyeL', [0.09, 0.09, 0.06], [-0.16, 0.06, 0.2], eye, shape='sphere', glow=True, parent='head'),
            part('eyeR', [0.09, 0.09, 0.06], [0.16, 0.06, 0.2], eye, shape='sphere', glow=True, parent='head'),
            part('spine1', [0.1, 0.26, 0.12], [0, 0.28, 0.3], c2, shape='cone', rot=[-15, 0, 0], parent='body'),
            part('spine2', [0.1, 0.3, 0.12], [0, 0.3, 0.05], c2, shape='cone', rot=[-15, 0, 0], parent='body'),
            part('spine3', [0.1, 0.28, 0.12], [0, 0.28, -0.2], c2, shape='cone', rot=[-18, 0, 0], parent='body'),
            part('spine4', [0.08, 0.22, 0.1], [0, 0.24, -0.45], c2, shape='cone', rot=[-22, 0, 0], parent='body'),
            part('tail1', [0.22, 0.2, 0.56], [0, 0, -0.82], c1, shape='cylinder', top=0.65, rot=[85, 0, 0], anim='tailWag', parent='body'),
            part('tail2', [0.14, 0.14, 0.56], [0, 0.02, -1.28], c2, shape='cone', rot=[-90, 0, 0], anim='tailWag', parent='body'),
            part('legFL', [0.18, 0.38, 0.18], [-0.36, 0.2, 0.36], c3, shape='cylinder', top=0.7, rot=[0, 0, 28], anim='legSwing', phase=0),
            part('legFR', [0.18, 0.38, 0.18], [0.36, 0.2, 0.36], c3, shape='cylinder', top=0.7, rot=[0, 0, -28], anim='legSwing', phase=0.5),
            part('legBL', [0.18, 0.38, 0.18], [-0.36, 0.2, -0.36], c3, shape='cylinder', top=0.7, rot=[0, 0, 28], anim='legSwing', phase=0.5),
            part('legBR', [0.18, 0.38, 0.18], [0.36, 0.2, -0.36], c3, shape='cylinder', top=0.7, rot=[0, 0, -28], anim='legSwing', phase=0),
            part('clawFL', [0.16, 0.08, 0.22], [-0.08, -0.18, 0.08], c2, shape='box', parent='legFL'),
            part('clawFR', [0.16, 0.08, 0.22], [0.08, -0.18, 0.08], c2, shape='box', parent='legFR'),
        ],
    }


def _carp(c1, c2, c3):
    return {
        'radius': 0.36, 'height': 0.42,
        'parts': [
            part('body', [0.22, 0.24, 0.48], [0, 0.21, 0], c1, shape='sphere', anim='bob'),
            part('belly', [0.18, 0.1, 0.38], [0, -0.08, 0], c2, shape='box', parent='body'),
            part('barbelL', [0.03, 0.09, 0.03], [-0.08, -0.04, 0.24], c2, shape='cylinder', top=0.4, rot=[55, 0, 15], parent='body'),
            part('barbelR', [0.03, 0.09, 0.03], [0.08, -0.04, 0.24], c2, shape='cylinder', top=0.4, rot=[55, 0, -15], parent='body'),
            part('finL', [0.18, 0.04, 0.14], [-0.16, -0.03, 0.06], c2, shape='box', anim='wingFlap', parent='body'),
            part('finR', [0.18, 0.04, 0.14], [0.16, -0.03, 0.06], c2, shape='box', anim='wingFlap', parent='body'),
            part('tail', [0.05, 0.24, 0.22], [0, 0, -0.32], c3, shape='box', anim='tailWag', parent='body'),
            part('eyeL', [0.05, 0.05, 0.04], [-0.09, 0.05, 0.17], '#ffffff', shape='sphere', parent='body'),
            part('eyeR', [0.05, 0.05, 0.04], [0.09, 0.05, 0.17], '#ffffff', shape='sphere', parent='body'),
        ],
    }


def _newt(c1, c2, c3):
    return {
        'radius': 0.38, 'height': 0.45,
        'parts': [
            part('body', [0.22, 0.14, 0.56], [0, 0.2, 0], c1, shape='box', anim='bob'),
            part('dorsal_fin', [0.04, 0.12, 0.46], [0, 0.12, -0.04], c2, shape='box', glow=True, parent='body'),
            part('head', [0.2, 0.13, 0.2], [0, 0.02, 0.34], c1, shape='sphere', anim='headLook', parent='body'),
            part('eyeL', [0.05, 0.05, 0.04], [-0.08, 0.04, 0.07], '#ffee55', shape='sphere', glow=True, parent='head'),
            part('eyeR', [0.05, 0.05, 0.04], [0.08, 0.04, 0.07], '#ffee55', shape='sphere', glow=True, parent='head'),
            part('tail1', [0.14, 0.12, 0.34], [0, 0, -0.4], c1, shape='box', anim='tailWag', parent='body'),
            part('tail_fin', [0.04, 0.18, 0.26], [0, 0.03, -0.62], c2, shape='box', glow=True, anim='tailWag', parent='body'),
            part('legFL', [0.06, 0.14, 0.06], [-0.14, 0.08, 0.16], c3, shape='cylinder', top=0.7, rot=[0, 0, 35], anim='legSwing', phase=0),
            part('legFR', [0.06, 0.14, 0.06], [0.14, 0.08, 0.16], c3, shape='cylinder', top=0.7, rot=[0, 0, -35], anim='legSwing', phase=0.5),
            part('legBL', [0.06, 0.14, 0.06], [-0.14, 0.08, -0.16], c3, shape='cylinder', top=0.7, rot=[0, 0, 35], anim='legSwing', phase=0.5),
            part('legBR', [0.06, 0.14, 0.06], [0.14, 0.08, -0.16], c3, shape='cylinder', top=0.7, rot=[0, 0, -35], anim='legSwing', phase=0),
        ],
    }


def _duck(c1, c2, c3):
    return {
        'radius': 0.36, 'height': 0.65,
        'parts': [
            part('body', [0.32, 0.26, 0.44], [0, 0.26, 0], c1, shape='sphere', anim='bob'),
            part('wingL', [0.05, 0.16, 0.3], [-0.17, 0.02, -0.02], c2, shape='box', parent='body'),
            part('wingR', [0.05, 0.16, 0.3], [0.17, 0.02, -0.02], c2, shape='box', parent='body'),
            part('head', [0.22, 0.2, 0.22], [0, 0.18, 0.22], c2, shape='sphere', anim='headLook', parent='body'),
            part('bill', [0.16, 0.06, 0.18], [0, -0.03, 0.16], c3, shape='box', parent='head'),
            part('eyeL', [0.05, 0.05, 0.04], [-0.08, 0.04, 0.09], '#ffffff', shape='sphere', parent='head'),
            part('eyeR', [0.05, 0.05, 0.04], [0.08, 0.04, 0.09], '#ffffff', shape='sphere', parent='head'),
            part('tail', [0.14, 0.08, 0.14], [0, 0.08, -0.24], c2, shape='cone', rot=[-45, 0, 0], parent='body'),
            part('legL', [0.06, 0.14, 0.06], [-0.09, 0.07, 0.02], c3, shape='cylinder', top=0.7, anim='legSwing', phase=0),
            part('legR', [0.06, 0.14, 0.06], [0.09, 0.07, 0.02], c3, shape='cylinder', top=0.7, anim='legSwing', phase=0.5),
        ],
    }


def _heron(c1, c2, c3):
    return {
        'radius': 0.4, 'height': 1.15,
        'parts': [
            part('body', [0.28, 0.24, 0.44], [0, 0.54, 0], c1, shape='sphere', anim='bob'),
            part('neck', [0.09, 0.36, 0.09], [0, 0.24, 0.2], c1, shape='cylinder', top=0.85, rot=[18, 0, 0], parent='body'),
            part('head', [0.18, 0.16, 0.2], [0, 0.2, 0.05], c1, shape='sphere', anim='headLook', parent='neck'),
            part('plume', [0.06, 0.18, 0.14], [0, 0.1, -0.1], c2, shape='cone', rot=[-65, 0, 0], parent='head'),
            part('beak', [0.06, 0.06, 0.28], [0, -0.01, 0.22], c3, shape='cone', rot=[90, 0, 0], parent='head'),
            part('eyeL', [0.05, 0.05, 0.04], [-0.07, 0.03, 0.08], '#333333', shape='sphere', parent='head'),
            part('eyeR', [0.05, 0.05, 0.04], [0.07, 0.03, 0.08], '#333333', shape='sphere', parent='head'),
            part('wingL', [0.48, 0.04, 0.28], [-0.34, 0.06, 0], c2, shape='box', anim='wingFlap', parent='body'),
            part('wingR', [0.48, 0.04, 0.28], [0.34, 0.06, 0], c2, shape='box', anim='wingFlap', parent='body'),
            part('legL', [0.05, 0.44, 0.05], [-0.08, 0.22, 0], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0),
            part('legR', [0.05, 0.44, 0.05], [0.08, 0.22, 0], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0.5),
        ],
    }


def _buffalo(c1, c2, c3):
    return {
        'radius': 0.5, 'height': 0.92,
        'parts': [
            part('body', [0.58, 0.44, 0.74], [0, 0.44, 0], c1, shape='box', anim='bob'),
            part('hump', [0.44, 0.16, 0.3], [0, 0.24, 0.18], c2, shape='box', parent='body'),
            part('head', [0.38, 0.32, 0.32], [0, 0.08, 0.48], c1, shape='box', anim='headLook', parent='body'),
            part('snout', [0.28, 0.16, 0.14], [0, -0.06, 0.18], c3, shape='box', parent='head'),
            part('hornL', [0.32, 0.1, 0.1], [-0.28, 0.14, 0.04], c2, shape='cone', rot=[0, 25, 70], parent='head'),
            part('hornR', [0.32, 0.1, 0.1], [0.28, 0.14, 0.04], c2, shape='cone', rot=[0, -25, -70], parent='head'),
            part('eyeL', [0.06, 0.06, 0.04], [-0.14, 0.05, 0.15], '#ffffff', shape='sphere', parent='head'),
            part('eyeR', [0.06, 0.06, 0.04], [0.14, 0.05, 0.15], '#ffffff', shape='sphere', parent='head'),
            part('tail', [0.06, 0.24, 0.06], [0, 0.04, -0.4], c3, shape='cylinder', top=0.5, rot=[-25, 0, 0], anim='tailWag', parent='body'),
            part('legFL', [0.14, 0.26, 0.14], [-0.2, 0.13, 0.24], c3, shape='box', anim='legSwing', phase=0),
            part('legFR', [0.14, 0.26, 0.14], [0.2, 0.13, 0.24], c3, shape='box', anim='legSwing', phase=0.5),
            part('legBL', [0.14, 0.26, 0.14], [-0.2, 0.13, -0.24], c3, shape='box', anim='legSwing', phase=0.5),
            part('legBR', [0.14, 0.26, 0.14], [0.2, 0.13, -0.24], c3, shape='box', anim='legSwing', phase=0),
        ],
    }


def _moth_round(c1, c2, c3, eye='#ffffaa'):
    return {
        'radius': 0.44, 'height': 0.78,
        'parts': [
            part('body', [0.18, 0.18, 0.44], [0, 0.46, 0], c1, shape='sphere', anim='bob'),
            part('head', [0.18, 0.16, 0.16], [0, 0.06, 0.24], c1, shape='sphere', anim='headLook', parent='body'),
            part('antL', [0.1, 0.22, 0.04], [-0.1, 0.16, 0.08], c2, shape='box', rot=[25, 0, 22], parent='head'),
            part('antR', [0.1, 0.22, 0.04], [0.1, 0.16, 0.08], c2, shape='box', rot=[25, 0, -22], parent='head'),
            part('eyeL', [0.06, 0.06, 0.04], [-0.07, 0.02, 0.07], eye, shape='sphere', glow=True, parent='head'),
            part('eyeR', [0.06, 0.06, 0.04], [0.07, 0.02, 0.07], eye, shape='sphere', glow=True, parent='head'),
            part('wingUL', [0.42, 0.03, 0.34], [-0.28, 0.04, 0.08], c2, shape='sphere', glow=True, anim='wingFlap', parent='body'),
            part('wingUR', [0.42, 0.03, 0.34], [0.28, 0.04, 0.08], c2, shape='sphere', glow=True, anim='wingFlap', parent='body'),
            part('wingDL', [0.3, 0.03, 0.28], [-0.22, 0.02, -0.18], c3, shape='sphere', glow=True, anim='wingFlap', parent='body'),
            part('wingDR', [0.3, 0.03, 0.28], [0.22, 0.02, -0.18], c3, shape='sphere', glow=True, anim='wingFlap', parent='body'),
        ],
    }


def _leech(c1, c2, c3, eye='#ff55aa'):
    return {
        'radius': 0.36, 'height': 0.3,
        'parts': [
            part('head', [0.18, 0.14, 0.18], [0, 0.08, 0.36], c1, shape='sphere', anim='headLook'),
            part('sucker', [0.14, 0.12, 0.08], [0, -0.02, 0.1], c2, shape='cylinder', top=0.7, rot=[90, 0, 0], parent='head'),
            part('eyeL', [0.04, 0.04, 0.04], [-0.07, 0.04, 0.07], eye, shape='sphere', glow=True, parent='head'),
            part('eyeR', [0.04, 0.04, 0.04], [0.07, 0.04, 0.07], eye, shape='sphere', glow=True, parent='head'),
            part('seg1', [0.24, 0.16, 0.2], [0, 0.09, 0.18], c1, shape='sphere', anim='bob'),
            part('seg2', [0.28, 0.18, 0.22], [0, 0.1, 0], c2, shape='sphere', anim='bob', phase=0.2),
            part('seg3', [0.26, 0.16, 0.2], [0, 0.09, -0.18], c1, shape='sphere', anim='tailWag'),
            part('seg4', [0.2, 0.14, 0.18], [0, 0.08, -0.34], c3, shape='sphere', anim='tailWag'),
            part('seg5', [0.14, 0.1, 0.16], [0, 0.06, -0.48], c2, shape='sphere', anim='tailWag'),
        ],
    }


def _croc_m(c1, c2, c3, eye='#ffee44'):
    return {
        'radius': 0.72, 'height': 0.85,
        'parts': [
            part('body', [0.64, 0.34, 1.32], [0, 0.32, 0], c1, shape='box', anim='bob'),
            part('scute1', [0.34, 0.1, 0.2], [-0.14, 0.2, 0.4], c2, shape='cone', parent='body'),
            part('scute2', [0.34, 0.1, 0.2], [0.14, 0.2, 0.4], c2, shape='cone', parent='body'),
            part('scute3', [0.34, 0.1, 0.2], [-0.14, 0.2, 0.05], c2, shape='cone', parent='body'),
            part('scute4', [0.34, 0.1, 0.2], [0.14, 0.2, 0.05], c2, shape='cone', parent='body'),
            part('scute5', [0.34, 0.1, 0.2], [-0.14, 0.2, -0.3], c2, shape='cone', parent='body'),
            part('scute6', [0.34, 0.1, 0.2], [0.14, 0.2, -0.3], c2, shape='cone', parent='body'),
            part('head', [0.44, 0.24, 0.36], [0, 0.04, 0.78], c1, shape='box', anim='headLook', parent='body'),
            part('snout', [0.3, 0.12, 0.52], [0, 0.02, 0.38], c1, shape='box', parent='head'),
            part('jaw', [0.28, 0.08, 0.48], [0, -0.09, 0.36], c3, shape='box', parent='head'),
            part('eyeL', [0.08, 0.08, 0.06], [-0.16, 0.12, 0.1], eye, shape='sphere', glow=True, parent='head'),
            part('eyeR', [0.08, 0.08, 0.06], [0.16, 0.12, 0.1], eye, shape='sphere', glow=True, parent='head'),
            part('tail1', [0.42, 0.24, 0.54], [0, -0.02, -0.88], c1, shape='box', anim='tailWag', parent='body'),
            part('tail2', [0.28, 0.18, 0.5], [0, -0.03, -1.32], c2, shape='box', anim='tailWag', parent='body'),
            part('tail3', [0.16, 0.12, 0.42], [0, -0.04, -1.68], c3, shape='cone', rot=[-90, 0, 0], anim='tailWag', parent='body'),
            part('legFL', [0.2, 0.26, 0.2], [-0.38, 0.13, 0.42], c3, shape='box', rot=[0, 0, 22], anim='legSwing', phase=0),
            part('legFR', [0.2, 0.26, 0.2], [0.38, 0.13, 0.42], c3, shape='box', rot=[0, 0, -22], anim='legSwing', phase=0.5),
            part('legBL', [0.2, 0.26, 0.2], [-0.38, 0.13, -0.42], c3, shape='box', rot=[0, 0, 22], anim='legSwing', phase=0.5),
            part('legBR', [0.2, 0.26, 0.2], [0.38, 0.13, -0.42], c3, shape='box', rot=[0, 0, -22], anim='legSwing', phase=0),
            part('clawFL', [0.22, 0.08, 0.24], [-0.06, -0.1, 0.06], c2, shape='box', parent='legFL'),
        ],
    }


def _fen_hydra_m(c1, c2, c3, eye='#66ffd9'):
    return {
        'radius': 0.78, 'height': 1.65,
        'parts': [
            part('body', [0.68, 0.54, 0.92], [0, 0.66, 0], c1, shape='sphere', anim='bob'),
            part('neck', [0.28, 0.52, 0.28], [0, 0.36, 0.38], c1, shape='cylinder', top=0.8, rot=[20, 0, 0], parent='body'),
            part('head', [0.42, 0.36, 0.46], [0, 0.28, 0.1], c1, shape='sphere', anim='headLook', parent='neck'),
            part('crestL', [0.1, 0.36, 0.18], [-0.18, 0.22, -0.06], c2, shape='cone', rot=[-25, 0, 24], glow=True, parent='head'),
            part('crestR', [0.1, 0.36, 0.18], [0.18, 0.22, -0.06], c2, shape='cone', rot=[-25, 0, -24], glow=True, parent='head'),
            part('eyeL', [0.09, 0.09, 0.06], [-0.16, 0.04, 0.2], eye, shape='sphere', glow=True, parent='head'),
            part('eyeR', [0.09, 0.09, 0.06], [0.16, 0.04, 0.2], eye, shape='sphere', glow=True, parent='head'),
            part('finL', [0.58, 0.08, 0.48], [-0.52, 0.12, 0.04], c2, shape='box', rot=[0, 0, 16], glow=True, anim='wingFlap', parent='body'),
            part('finR', [0.58, 0.08, 0.48], [0.52, 0.12, 0.04], c2, shape='box', rot=[0, 0, -16], glow=True, anim='wingFlap', parent='body'),
            part('mist1', [0.24, 0.24, 0.24], [0, 0.32, -0.18], c2, shape='sphere', glow=True, parent='body'),
            part('tailL', [0.16, 0.16, 0.62], [-0.16, -0.04, -0.68], c2, shape='cone', rot=[-85, -18, 0], anim='tailWag', parent='body'),
            part('tailR', [0.16, 0.16, 0.62], [0.16, -0.04, -0.68], c2, shape='cone', rot=[-85, 18, 0], anim='tailWag', parent='body'),
            part('legFL', [0.22, 0.44, 0.22], [-0.28, 0.22, 0.32], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0),
            part('legFR', [0.22, 0.44, 0.22], [0.28, 0.22, 0.32], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0.5),
            part('legBL', [0.22, 0.44, 0.22], [-0.28, 0.22, -0.32], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0.5),
            part('legBR', [0.22, 0.44, 0.22], [0.28, 0.22, -0.32], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0),
            part('padFL', [0.26, 0.08, 0.28], [0, -0.2, 0.04], c2, shape='box', parent='legFL'),
            part('padFR', [0.26, 0.08, 0.28], [0, -0.2, 0.04], c2, shape='box', parent='legFR'),
            part('padBL', [0.26, 0.08, 0.28], [0, -0.2, 0.04], c2, shape='box', parent='legBL'),
            part('padBR', [0.26, 0.08, 0.28], [0, -0.2, 0.04], c2, shape='box', parent='legBR'),
        ],
    }


def _swim_ray(c1, c2, c3):
    return {
        'radius': 0.52, 'height': 0.32,
        'parts': [
            part('disc', [0.68, 0.1, 0.62], [0, 0.16, 0], c1, shape='box', rot=[0, 45, 0], anim='bob'),
            part('wingL', [0.36, 0.06, 0.34], [-0.36, 0.01, -0.04], c2, shape='box', rot=[0, 22, 0], anim='wingFlap', parent='disc'),
            part('wingR', [0.36, 0.06, 0.34], [0.36, 0.01, -0.04], c2, shape='box', rot=[0, -22, 0], anim='wingFlap', parent='disc'),
            part('tail', [0.05, 0.05, 0.58], [0, 0, -0.58], c3, shape='cone', rot=[-90, 0, 0], anim='tailWag', parent='disc'),
            part('eyeL', [0.06, 0.04, 0.06], [-0.14, 0.06, 0.2], '#ffe666', shape='sphere', glow=True, parent='disc'),
            part('eyeR', [0.06, 0.04, 0.06], [0.14, 0.06, 0.2], '#ffe666', shape='sphere', glow=True, parent='disc'),
        ],
    }


def _swim_shark(c1, c2, c3):
    return {
        'radius': 0.45, 'height': 0.72,
        'parts': [
            part('body', [0.28, 0.28, 0.68], [0, 0.36, 0], c1, shape='box', anim='bob'),
            part('snout', [0.2, 0.16, 0.26], [0, 0.02, 0.42], c1, shape='cone', rot=[90, 0, 0], parent='body'),
            part('dorsal', [0.05, 0.26, 0.22], [0, 0.24, -0.02], c2, shape='cone', rot=[-22, 0, 0], parent='body'),
            part('finL', [0.28, 0.04, 0.16], [-0.24, -0.06, 0.1], c2, shape='box', rot=[0, 20, -10], anim='wingFlap', parent='body'),
            part('finR', [0.28, 0.04, 0.16], [0.24, -0.06, 0.1], c2, shape='box', rot=[0, -20, 10], anim='wingFlap', parent='body'),
            part('tailU', [0.05, 0.26, 0.18], [0, 0.12, -0.44], c3, shape='cone', rot=[-35, 0, 0], anim='tailWag', parent='body'),
            part('tailD', [0.05, 0.18, 0.14], [0, -0.08, -0.42], c3, shape='cone', rot=[-145, 0, 0], anim='tailWag', parent='body'),
            part('eyeL', [0.06, 0.06, 0.04], [-0.14, 0.06, 0.24], '#ff7755', shape='sphere', glow=True, parent='body'),
            part('eyeR', [0.06, 0.06, 0.04], [0.14, 0.06, 0.24], '#ff7755', shape='sphere', glow=True, parent='body'),
        ],
    }


def _goat(c1, c2, c3):
    return {
        'radius': 0.42, 'height': 0.9,
        'parts': [
            part('body', [0.34, 0.32, 0.62], [0, 0.44, 0], c1, shape='box', anim='bob'),
            part('head', [0.24, 0.24, 0.28], [0, 0.22, 0.36], c1, shape='box', anim='headLook', parent='body'),
            part('beard', [0.07, 0.14, 0.07], [0, -0.14, 0.1], c2, shape='cone', rot=[180, 0, 0], parent='head'),
            part('hornL', [0.06, 0.24, 0.06], [-0.09, 0.18, -0.04], c2, shape='cone', rot=[-45, 0, 14], parent='head'),
            part('hornR', [0.06, 0.24, 0.06], [0.09, 0.18, -0.04], c2, shape='cone', rot=[-45, 0, -14], parent='head'),
            part('eyeL', [0.05, 0.05, 0.04], [-0.11, 0.05, 0.1], '#ffffff', shape='sphere', parent='head'),
            part('eyeR', [0.05, 0.05, 0.04], [0.11, 0.05, 0.1], '#ffffff', shape='sphere', parent='head'),
            part('tail', [0.08, 0.12, 0.08], [0, 0.14, -0.34], c2, shape='cone', rot=[-35, 0, 0], anim='tailWag', parent='body'),
            part('legFL', [0.1, 0.28, 0.1], [-0.12, 0.14, 0.22], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0),
            part('legFR', [0.1, 0.28, 0.1], [0.12, 0.14, 0.22], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0.5),
            part('legBL', [0.1, 0.28, 0.1], [-0.12, 0.14, -0.22], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0.5),
            part('legBR', [0.1, 0.28, 0.1], [0.12, 0.14, -0.22], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0),
        ],
    }


def _lizard(c1, c2, c3):
    return {
        'radius': 0.42, 'height': 0.44,
        'parts': [
            part('body', [0.26, 0.16, 0.64], [0, 0.18, 0], c1, shape='box', anim='bob'),
            part('head', [0.22, 0.14, 0.24], [0, 0.04, 0.4], c1, shape='cone', rot=[85, 0, 0], anim='headLook', parent='body'),
            part('eyeL', [0.05, 0.05, 0.04], [-0.09, 0.06, 0.04], '#ffee44', shape='sphere', parent='head'),
            part('eyeR', [0.05, 0.05, 0.04], [0.09, 0.06, 0.04], '#ffee44', shape='sphere', parent='head'),
            part('tail1', [0.14, 0.12, 0.36], [0, -0.01, -0.44], c2, shape='box', anim='tailWag', parent='body'),
            part('tail2', [0.08, 0.08, 0.36], [0, -0.02, -0.76], c2, shape='cone', rot=[-90, 0, 0], anim='tailWag', parent='body'),
            part('legFL', [0.07, 0.18, 0.07], [-0.2, 0.09, 0.2], c3, shape='cylinder', top=0.7, rot=[0, 0, 42], anim='legSwing', phase=0),
            part('legFR', [0.07, 0.18, 0.07], [0.2, 0.09, 0.2], c3, shape='cylinder', top=0.7, rot=[0, 0, -42], anim='legSwing', phase=0.5),
            part('legBL', [0.07, 0.18, 0.07], [-0.2, 0.09, -0.2], c3, shape='cylinder', top=0.7, rot=[0, 0, 42], anim='legSwing', phase=0.5),
            part('legBR', [0.07, 0.18, 0.07], [0.2, 0.09, -0.2], c3, shape='cylinder', top=0.7, rot=[0, 0, -42], anim='legSwing', phase=0),
        ],
    }


def _shell_hound(c1, c2, c3, eye='#73f2ff'):
    return {
        'radius': 0.46, 'height': 0.88,
        'parts': [
            part('body', [0.4, 0.32, 0.66], [0, 0.42, 0], c1, shape='box', anim='bob'),
            part('shell_cap', [0.52, 0.24, 0.64], [0, 0.22, -0.02], c2, shape='sphere', parent='body'),
            part('shell_rim', [0.56, 0.08, 0.68], [0, 0.12, -0.02], c3, shape='box', parent='body'),
            part('head', [0.3, 0.26, 0.3], [0, 0.18, 0.4], c1, shape='box', anim='headLook', parent='body'),
            part('snout', [0.16, 0.12, 0.16], [0, -0.04, 0.2], c2, shape='box', parent='head'),
            part('earL', [0.08, 0.16, 0.06], [-0.12, 0.16, -0.02], c2, shape='cone', rot=[-10, 0, 16], parent='head'),
            part('earR', [0.08, 0.16, 0.06], [0.12, 0.16, -0.02], c2, shape='cone', rot=[-10, 0, -16], parent='head'),
            part('eyeL', [0.06, 0.06, 0.04], [-0.1, 0.05, 0.15], eye, shape='sphere', glow=True, parent='head'),
            part('eyeR', [0.06, 0.06, 0.04], [0.1, 0.05, 0.15], eye, shape='sphere', glow=True, parent='head'),
            part('tail', [0.1, 0.1, 0.42], [0, 0.04, -0.46], c2, shape='cylinder', top=0.5, rot=[75, 0, 0], anim='tailWag', parent='body'),
            part('legFL', [0.12, 0.28, 0.12], [-0.15, 0.14, 0.24], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0),
            part('legFR', [0.12, 0.28, 0.12], [0.15, 0.14, 0.24], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0.5),
            part('legBL', [0.12, 0.28, 0.12], [-0.15, 0.14, -0.24], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0.5),
            part('legBR', [0.12, 0.28, 0.12], [0.15, 0.14, -0.24], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0),
        ],
    }


def _tidal_wyrm_m(c1, c2, c3, eye='#fff080'):
    return {
        'radius': 0.78, 'height': 1.55,
        'parts': [
            part('body', [0.62, 0.48, 1.24], [0, 0.62, 0], c1, shape='sphere', anim='bob'),
            part('neck', [0.3, 0.46, 0.3], [0, 0.32, 0.54], c1, shape='cylinder', top=0.82, rot=[24, 0, 0], parent='body'),
            part('head', [0.42, 0.32, 0.48], [0, 0.28, 0.14], c1, shape='box', anim='headLook', parent='neck'),
            part('coralL', [0.1, 0.32, 0.14], [-0.18, 0.22, -0.06], c2, shape='cone', rot=[-28, 0, 26], glow=True, parent='head'),
            part('coralR', [0.1, 0.32, 0.14], [0.18, 0.22, -0.06], c2, shape='cone', rot=[-28, 0, -26], glow=True, parent='head'),
            part('eyeL', [0.09, 0.09, 0.06], [-0.16, 0.05, 0.22], eye, shape='sphere', glow=True, parent='head'),
            part('eyeR', [0.09, 0.09, 0.06], [0.16, 0.05, 0.22], eye, shape='sphere', glow=True, parent='head'),
            part('finL', [0.62, 0.06, 0.42], [-0.54, 0.06, 0.1], c2, shape='box', rot=[0, 12, 12], glow=True, anim='wingFlap', parent='body'),
            part('finR', [0.62, 0.06, 0.42], [0.54, 0.06, 0.1], c2, shape='box', rot=[0, -12, -12], glow=True, anim='wingFlap', parent='body'),
            part('dorsal1', [0.08, 0.24, 0.26], [0, 0.3, 0.2], c2, shape='box', glow=True, parent='body'),
            part('dorsal2', [0.08, 0.22, 0.26], [0, 0.28, -0.18], c2, shape='box', glow=True, parent='body'),
            part('tail1', [0.28, 0.24, 0.56], [0, 0, -0.78], c1, shape='box', anim='tailWag', parent='body'),
            part('tail_fin', [0.48, 0.08, 0.34], [0, 0, -1.14], c2, shape='box', glow=True, anim='tailWag', parent='body'),
            part('legFL', [0.2, 0.4, 0.2], [-0.3, 0.2, 0.34], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0),
            part('legFR', [0.2, 0.4, 0.2], [0.3, 0.2, 0.34], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0.5),
            part('legBL', [0.2, 0.4, 0.2], [-0.3, 0.2, -0.34], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0.5),
            part('legBR', [0.2, 0.4, 0.2], [0.3, 0.2, -0.34], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0),
            part('webFL', [0.26, 0.06, 0.26], [0, -0.18, 0.04], c2, shape='box', parent='legFL'),
            part('webFR', [0.26, 0.06, 0.26], [0, -0.18, 0.04], c2, shape='box', parent='legFR'),
            part('webBL', [0.26, 0.06, 0.26], [0, -0.18, 0.04], c2, shape='box', parent='legBL'),
        ],
    }


def _deer(c1, c2, c3):
    return {
        'radius': 0.42, 'height': 1.05,
        'parts': [
            part('body', [0.32, 0.28, 0.6], [0, 0.52, 0], c1, shape='box', anim='bob'),
            part('neck', [0.14, 0.26, 0.14], [0, 0.18, 0.28], c1, shape='cylinder', top=0.85, rot=[20, 0, 0], parent='body'),
            part('head', [0.22, 0.2, 0.26], [0, 0.16, 0.08], c1, shape='box', anim='headLook', parent='neck'),
            part('earL', [0.06, 0.14, 0.05], [-0.11, 0.12, -0.04], c2, shape='cone', rot=[-10, 0, 28], parent='head'),
            part('earR', [0.06, 0.14, 0.05], [0.11, 0.12, -0.04], c2, shape='cone', rot=[-10, 0, -28], parent='head'),
            part('antlerL', [0.04, 0.26, 0.04], [-0.08, 0.2, 0.02], c2, shape='cylinder', top=0.6, rot=[10, 0, 22], parent='head'),
            part('antlerR', [0.04, 0.26, 0.04], [0.08, 0.2, 0.02], c2, shape='cylinder', top=0.6, rot=[10, 0, -22], parent='head'),
            part('tineL', [0.03, 0.12, 0.03], [-0.14, 0.24, 0.06], c2, shape='cone', rot=[25, 0, -18], parent='head'),
            part('tineR', [0.03, 0.12, 0.03], [0.14, 0.24, 0.06], c2, shape='cone', rot=[25, 0, 18], parent='head'),
            part('eyeL', [0.05, 0.05, 0.04], [-0.1, 0.04, 0.1], '#ffffff', shape='sphere', parent='head'),
            part('eyeR', [0.05, 0.05, 0.04], [0.1, 0.04, 0.1], '#ffffff', shape='sphere', parent='head'),
            part('tail', [0.1, 0.12, 0.1], [0, 0.12, -0.32], c2, shape='sphere', anim='tailWag', parent='body'),
            part('legFL', [0.07, 0.38, 0.07], [-0.11, 0.19, 0.2], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0),
            part('legFR', [0.07, 0.38, 0.07], [0.11, 0.19, 0.2], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0.5),
            part('legBL', [0.07, 0.38, 0.07], [-0.11, 0.19, -0.2], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0.5),
            part('legBR', [0.07, 0.38, 0.07], [0.11, 0.19, -0.2], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0),
        ],
    }


def _boar(c1, c2, c3):
    return {
        'radius': 0.42, 'height': 0.68,
        'parts': [
            part('body', [0.46, 0.38, 0.62], [0, 0.32, 0], c1, shape='sphere', anim='bob'),
            part('head', [0.32, 0.28, 0.3], [0, 0.06, 0.36], c1, shape='box', anim='headLook', parent='body'),
            part('snout', [0.2, 0.14, 0.14], [0, -0.04, 0.18], c2, shape='cylinder', top=0.85, rot=[90, 0, 0], parent='head'),
            part('tuskL', [0.04, 0.14, 0.04], [-0.1, -0.04, 0.22], '#f5f0dc', shape='cone', rot=[-25, 0, 18], parent='head'),
            part('tuskR', [0.04, 0.14, 0.04], [0.1, -0.04, 0.22], '#f5f0dc', shape='cone', rot=[-25, 0, -18], parent='head'),
            part('eyeL', [0.05, 0.05, 0.04], [-0.13, 0.05, 0.12], '#ffffff', shape='sphere', parent='head'),
            part('eyeR', [0.05, 0.05, 0.04], [0.13, 0.05, 0.12], '#ffffff', shape='sphere', parent='head'),
            part('tail', [0.06, 0.06, 0.16], [0, 0.1, -0.34], c2, shape='cylinder', top=0.6, rot=[60, 0, 0], anim='tailWag', parent='body'),
            part('legFL', [0.11, 0.18, 0.11], [-0.15, 0.09, 0.2], c3, shape='box', anim='legSwing', phase=0),
            part('legFR', [0.11, 0.18, 0.11], [0.15, 0.09, 0.2], c3, shape='box', anim='legSwing', phase=0.5),
            part('legBL', [0.11, 0.18, 0.11], [-0.15, 0.09, -0.2], c3, shape='box', anim='legSwing', phase=0.5),
            part('legBR', [0.11, 0.18, 0.11], [0.15, 0.09, -0.2], c3, shape='box', anim='legSwing', phase=0),
        ],
    }


def _squirrel(c1, c2, c3):
    return {
        'radius': 0.34, 'height': 0.66,
        'parts': [
            part('body', [0.24, 0.24, 0.36], [0, 0.24, 0], c1, shape='sphere', anim='bob'),
            part('head', [0.2, 0.18, 0.2], [0, 0.14, 0.2], c1, shape='sphere', anim='headLook', parent='body'),
            part('earL', [0.06, 0.12, 0.04], [-0.08, 0.12, -0.02], c2, shape='cone', parent='head'),
            part('earR', [0.06, 0.12, 0.04], [0.08, 0.12, -0.02], c2, shape='cone', parent='head'),
            part('eyeL', [0.05, 0.05, 0.04], [-0.08, 0.03, 0.09], '#222222', shape='sphere', parent='head'),
            part('eyeR', [0.05, 0.05, 0.04], [0.08, 0.03, 0.09], '#222222', shape='sphere', parent='head'),
            part('tail1', [0.22, 0.28, 0.2], [0, 0.18, -0.24], c2, shape='sphere', anim='tailWag', parent='body'),
            part('tail2', [0.26, 0.26, 0.24], [0, 0.34, -0.26], c2, shape='sphere', anim='tailWag', parent='body'),
            part('legBL', [0.08, 0.14, 0.12], [-0.1, 0.07, -0.1], c3, shape='box', anim='legSwing', phase=0),
            part('legBR', [0.08, 0.14, 0.12], [0.1, 0.07, -0.1], c3, shape='box', anim='legSwing', phase=0.5),
        ],
    }


def _moth_swallowtail(c1, c2, c3, eye='#ffffaa'):
    return {
        'radius': 0.44, 'height': 0.78,
        'parts': [
            part('body', [0.16, 0.16, 0.46], [0, 0.46, 0], c1, shape='box', anim='bob'),
            part('head', [0.16, 0.16, 0.16], [0, 0.06, 0.25], c1, shape='sphere', anim='headLook', parent='body'),
            part('antL', [0.12, 0.24, 0.04], [-0.1, 0.18, 0.08], c2, shape='cone', rot=[25, 0, 26], parent='head'),
            part('antR', [0.12, 0.24, 0.04], [0.1, 0.18, 0.08], c2, shape='cone', rot=[25, 0, -26], parent='head'),
            part('eyeL', [0.05, 0.05, 0.04], [-0.07, 0.02, 0.07], eye, shape='sphere', glow=True, parent='head'),
            part('eyeR', [0.05, 0.05, 0.04], [0.07, 0.02, 0.07], eye, shape='sphere', glow=True, parent='head'),
            part('wingUL', [0.46, 0.03, 0.28], [-0.3, 0.05, 0.1], c2, shape='box', rot=[0, 18, 0], glow=True, anim='wingFlap', parent='body'),
            part('wingUR', [0.46, 0.03, 0.28], [0.3, 0.05, 0.1], c2, shape='box', rot=[0, -18, 0], glow=True, anim='wingFlap', parent='body'),
            part('wingDL', [0.28, 0.03, 0.34], [-0.22, 0.02, -0.18], c3, shape='box', rot=[0, -12, 0], glow=True, anim='wingFlap', parent='body'),
            part('wingDR', [0.28, 0.03, 0.34], [0.22, 0.02, -0.18], c3, shape='box', rot=[0, 12, 0], glow=True, anim='wingFlap', parent='body'),
            part('tailL', [0.05, 0.03, 0.2], [-0.24, 0.01, -0.38], c2, shape='cone', rot=[-90, 0, 0], anim='wingFlap', parent='body'),
            part('tailR', [0.05, 0.03, 0.2], [0.24, 0.01, -0.38], c2, shape='cone', rot=[-90, 0, 0], anim='wingFlap', parent='body'),
        ],
    }


def _ancient_stag_m(c1, c2, c3, eye='#b8ff7a'):
    return {
        'radius': 0.78, 'height': 1.78,
        'parts': [
            part('body', [0.62, 0.52, 1.05], [0, 0.88, 0], c1, shape='box', anim='bob'),
            part('mantle', [0.7, 0.22, 0.54], [0, 0.2, 0.22], c2, shape='sphere', parent='body'),
            part('neck', [0.26, 0.48, 0.26], [0, 0.34, 0.48], c1, shape='cylinder', top=0.82, rot=[22, 0, 0], parent='body'),
            part('head', [0.38, 0.34, 0.44], [0, 0.3, 0.14], c1, shape='box', anim='headLook', parent='neck'),
            part('antlerL', [0.08, 0.56, 0.08], [-0.14, 0.38, 0], c2, shape='cylinder', top=0.55, rot=[8, 0, 26], parent='head'),
            part('antlerR', [0.08, 0.56, 0.08], [0.14, 0.38, 0], c2, shape='cylinder', top=0.55, rot=[8, 0, -26], parent='head'),
            part('branchL1', [0.06, 0.28, 0.06], [-0.28, 0.48, 0.08], c2, shape='cone', rot=[22, 0, -14], parent='head'),
            part('branchR1', [0.06, 0.28, 0.06], [0.28, 0.48, 0.08], c2, shape='cone', rot=[22, 0, 14], parent='head'),
            part('branchL2', [0.05, 0.22, 0.05], [-0.26, 0.56, -0.08], c2, shape='cone', rot=[-18, 0, 18], parent='head'),
            part('branchR2', [0.05, 0.22, 0.05], [0.26, 0.56, -0.08], c2, shape='cone', rot=[-18, 0, -18], parent='head'),
            part('eyeL', [0.08, 0.08, 0.05], [-0.16, 0.06, 0.2], eye, shape='sphere', glow=True, parent='head'),
            part('eyeR', [0.08, 0.08, 0.05], [0.16, 0.06, 0.2], eye, shape='sphere', glow=True, parent='head'),
            part('tail', [0.16, 0.2, 0.16], [0, 0.18, -0.56], c2, shape='sphere', anim='tailWag', parent='body'),
            part('legFL', [0.16, 0.62, 0.16], [-0.22, 0.31, 0.36], c3, shape='cylinder', top=0.72, anim='legSwing', phase=0),
            part('legFR', [0.16, 0.62, 0.16], [0.22, 0.31, 0.36], c3, shape='cylinder', top=0.72, anim='legSwing', phase=0.5),
            part('legBL', [0.16, 0.62, 0.16], [-0.22, 0.31, -0.36], c3, shape='cylinder', top=0.72, anim='legSwing', phase=0.5),
            part('legBR', [0.16, 0.62, 0.16], [0.22, 0.31, -0.36], c3, shape='cylinder', top=0.72, anim='legSwing', phase=0),
            part('hoofFL', [0.18, 0.1, 0.2], [0, -0.28, 0.02], c2, shape='box', parent='legFL'),
            part('hoofFR', [0.18, 0.1, 0.2], [0, -0.28, 0.02], c2, shape='box', parent='legFR'),
            part('hoofBL', [0.18, 0.1, 0.2], [0, -0.28, 0.02], c2, shape='box', parent='legBL'),
        ],
    }


def _thorn_prowler_m(c1, c2, c3, eye='#ff7744'):
    return {
        'radius': 0.75, 'height': 1.32,
        'parts': [
            part('body', [0.58, 0.44, 1.2], [0, 0.58, 0], c1, shape='sphere', anim='bob'),
            part('mane', [0.64, 0.36, 0.42], [0, 0.1, 0.44], c2, shape='sphere', parent='body'),
            part('head', [0.44, 0.34, 0.44], [0, 0.22, 0.76], c1, shape='box', anim='headLook', parent='body'),
            part('earL', [0.1, 0.2, 0.08], [-0.18, 0.22, -0.04], c2, shape='cone', rot=[-10, 0, 18], parent='head'),
            part('earR', [0.1, 0.2, 0.08], [0.18, 0.22, -0.04], c2, shape='cone', rot=[-10, 0, -18], parent='head'),
            part('fangL', [0.05, 0.14, 0.05], [-0.1, -0.18, 0.18], '#f5f0dc', shape='cone', rot=[180, 0, 0], parent='head'),
            part('fangR', [0.05, 0.14, 0.05], [0.1, -0.18, 0.18], '#f5f0dc', shape='cone', rot=[180, 0, 0], parent='head'),
            part('eyeL', [0.09, 0.09, 0.06], [-0.16, 0.06, 0.2], eye, shape='sphere', glow=True, parent='head'),
            part('eyeR', [0.09, 0.09, 0.06], [0.16, 0.06, 0.2], eye, shape='sphere', glow=True, parent='head'),
            part('thorn1', [0.1, 0.24, 0.1], [0, 0.28, 0.16], c2, shape='cone', rot=[-20, 0, 0], parent='body'),
            part('thorn2', [0.1, 0.24, 0.1], [0, 0.28, -0.12], c2, shape='cone', rot=[-20, 0, 0], parent='body'),
            part('thorn3', [0.1, 0.22, 0.1], [0, 0.24, -0.38], c2, shape='cone', rot=[-25, 0, 0], parent='body'),
            part('tail', [0.12, 0.12, 0.88], [0, 0.06, -0.84], c2, shape='cylinder', top=0.45, rot=[72, 0, 0], anim='tailWag', parent='body'),
            part('legFL', [0.2, 0.44, 0.2], [-0.26, 0.22, 0.42], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0),
            part('legFR', [0.2, 0.44, 0.2], [0.26, 0.22, 0.42], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0.5),
            part('legBL', [0.2, 0.44, 0.2], [-0.26, 0.22, -0.42], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0.5),
            part('legBR', [0.2, 0.44, 0.2], [0.26, 0.22, -0.42], c3, shape='cylinder', top=0.75, anim='legSwing', phase=0),
            part('pawFL', [0.22, 0.1, 0.24], [0, -0.2, 0.04], c2, shape='box', parent='legFL'),
            part('pawFR', [0.22, 0.1, 0.24], [0, -0.2, 0.04], c2, shape='box', parent='legFR'),
            part('pawBL', [0.22, 0.1, 0.24], [0, -0.2, 0.04], c2, shape='box', parent='legBL'),
        ],
    }


A32_CREATURES = [
    # ---------- 茂密森林 (forest，10 種：2 hostile / 4 retaliate / 3 flee / 1 pack；2 可飼養) ----------
    {
        'id': 'moss_fawn', 'name': '苔角鹿', 'size': 'small', 'biomes': ['forest'], 'element': 'wood',
        'temper': 'flee', 'hp': 14, 'damage': 0, 'speed': 3.6, 'flying': False, 'time': 'day',
        'spawnWeight': 8, 'group': [1, 2], 'attack': {'range': 1.2, 'cooldown': 1.2, 'windup': 0.4},
        'model': _deer('#7a9e5e', '#4c7a38', '#a68b67'),
        'drops': [{'id': 'raw_meat', 'min': 1, 'max': 2, 'chance': 0.8}, {'id': 'forest_antler', 'min': 1, 'max': 1, 'chance': 0.5}],
        'produce': {'id': 'fresh_milk', 'count': 1, 'every': 240},
        'desc': '溫馴的森林小鹿，可以用栓繩帶回家養，定期產出鮮奶。',
    },
    {
        'id': 'acorn_boar', 'name': '橡果豬', 'size': 'small', 'biomes': ['forest'], 'element': 'wood',
        'temper': 'retaliate', 'hp': 18, 'damage': 2, 'speed': 2.8, 'flying': False, 'time': 'any',
        'spawnWeight': 7, 'group': [1, 2], 'attack': {'range': 1.4, 'cooldown': 1.3, 'windup': 0.45},
        'model': _boar('#6e4c32', '#9e7348', '#422c1b'),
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
        'model': _squirrel('#b87442', '#d99b52', '#7d4a26'),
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
        'model': _moth_swallowtail('#52804a', '#c9ff7a', '#355430', eye='#ffffaa'),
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
        'model': _ancient_stag_m('#547548', '#8c693e', '#364d2e', eye='#b8ff7a'),
        'drops': [{'id': 'ancient_bark', 'min': 1, 'max': 2, 'chance': 0.9}, {'id': 'forest_antler', 'min': 1, 'max': 2, 'chance': 0.8}],
        'desc': '頭頂長出翠綠枝椏與苔蘚的森林守護獸，威嚴無比。',
    },
    {
        'id': 'thorn_prowler', 'name': '棘蔓豹', 'size': 'medium', 'biomes': ['forest'], 'element': 'wood',
        'temper': 'hostile', 'hp': 115, 'damage': 6, 'speed': 3.8, 'flying': False, 'time': 'any',
        'spawnWeight': 2, 'group': [1, 1], 'attack': {'range': 2.1, 'cooldown': 1.2, 'windup': 0.55},
        'model': _thorn_prowler_m('#2e5233', '#61a849', '#1e3621', eye='#ff7744'),
        'drops': [{'id': 'ancient_bark', 'min': 1, 'max': 2, 'chance': 0.85}, {'id': 'mantis_blade', 'min': 1, 'max': 2, 'chance': 0.75}],
        'desc': '披滿帶刺藤蔓的森林掠食者，潛伏在濃密樹蔭下。',
    },

    # ---------- 蔚藍海岸 (coast，10 種：6 swim=true / 2 hostile / 5 retaliate / 3 flee / 1 pack；1 可飼養) ----------
    {
        'id': 'coral_fish', 'name': '珊瑚魚', 'size': 'small', 'biomes': ['coast'], 'element': 'water',
        'swim': True, 'temper': 'flee', 'hp': 10, 'damage': 0, 'speed': 3.8, 'flying': False, 'time': 'day',
        'spawnWeight': 8, 'group': [2, 4], 'attack': {'range': 1.1, 'cooldown': 1.2, 'windup': 0.35},
        'model': _swim_fish('#ff785a', '#ffe066', '#ff5238', h=0.45),
        'drops': [{'id': 'sea_fillet', 'min': 1, 'max': 2, 'chance': 0.9}],
        'desc': '成群穿梭在淺海珊瑚間的繽紛小魚，遇到危險會快速游開。',
    },
    {
        'id': 'azure_turtle', 'name': '蔚藍龜', 'size': 'small', 'biomes': ['coast'], 'element': 'water',
        'swim': True, 'temper': 'retaliate', 'hp': 24, 'damage': 2, 'speed': 2.2, 'flying': False, 'time': 'any',
        'spawnWeight': 6, 'group': [1, 2], 'attack': {'range': 1.3, 'cooldown': 1.4, 'windup': 0.45},
        'model': _swim_turtle('#2a7aa8', '#78c7e0', '#4fa38c', h=0.55),
        'drops': [{'id': 'turtle_shell', 'min': 1, 'max': 1, 'chance': 0.8}, {'id': 'sea_pearl', 'min': 1, 'max': 1, 'chance': 0.3}],
        'desc': '背甲映著海浪光澤的淺海海龜，個性溫和但被攻擊會衝撞反擊。',
    },
    {
        'id': 'moon_jelly', 'name': '月光母', 'size': 'small', 'biomes': ['coast'], 'element': 'light',
        'swim': True, 'temper': 'flee', 'hp': 12, 'damage': 0, 'speed': 2.0, 'flying': False, 'time': 'night',
        'spawnWeight': 6, 'group': [1, 3], 'attack': {'range': 1.2, 'cooldown': 1.3, 'windup': 0.4},
        'model': _swim_jelly('#73e6ff', '#d4fbff', h=0.6),
        'drops': [{'id': 'glow_gel', 'min': 1, 'max': 2, 'chance': 0.85}, {'id': 'sea_pearl', 'min': 1, 'max': 1, 'chance': 0.35}],
        'desc': '夜晚在海岸淺水區發光漂浮的水母，傘蓋閃耀藍白柔光。',
    },
    {
        'id': 'reef_octo', 'name': '礁岩蛸', 'size': 'small', 'biomes': ['coast'], 'element': 'water',
        'swim': True, 'temper': 'retaliate', 'hp': 20, 'damage': 2, 'speed': 2.9, 'flying': False, 'time': 'any',
        'spawnWeight': 5, 'group': [1, 2], 'attack': {'range': 1.5, 'cooldown': 1.2, 'windup': 0.4},
        'model': _swim_octo('#c94a5e', '#f28090', h=0.65),
        'drops': [{'id': 'octo_ink', 'min': 1, 'max': 2, 'chance': 0.85}, {'id': 'sea_fillet', 'min': 1, 'max': 1, 'chance': 0.5}],
        'desc': '聰明的礁岩章魚，受驚時會噴出墨汁並揮動觸手反擊。',
    },
    {
        'id': 'tide_ray', 'name': '浪翼鰩', 'size': 'small', 'biomes': ['coast'], 'element': 'water',
        'swim': True, 'temper': 'hostile', 'hp': 24, 'damage': 3, 'speed': 3.4, 'flying': False, 'time': 'any',
        'spawnWeight': 5, 'group': [1, 2], 'attack': {'range': 1.6, 'cooldown': 1.2, 'windup': 0.45},
        'model': _swim_ray('#36689e', '#62a4d9', '#254a73'),
        'drops': [{'id': 'ray_fin', 'min': 1, 'max': 1, 'chance': 0.75}, {'id': 'sea_fillet', 'min': 1, 'max': 1, 'chance': 0.5}],
        'desc': '在淺海貼著沙底滑行的鰩魚，領域性強會主動擺尾攻擊。',
    },
    {
        'id': 'surge_shark', 'name': '浪尖鯊', 'size': 'small', 'biomes': ['coast'], 'element': 'water',
        'swim': True, 'temper': 'hostile', 'hp': 32, 'damage': 4, 'speed': 4.0, 'flying': False, 'time': 'any',
        'spawnWeight': 4, 'group': [1, 1], 'attack': {'range': 1.8, 'cooldown': 1.1, 'windup': 0.45},
        'model': _swim_shark('#4c6b8a', '#9bb8d4', '#30465c'),
        'drops': [{'id': 'shark_tooth', 'min': 1, 'max': 2, 'chance': 0.8}, {'id': 'sea_fillet', 'min': 1, 'max': 2, 'chance': 0.6}],
        'desc': '淺海巡游的小型掠食鯊，背鰭劃破海浪並主動追擊。',
    },
    {
        'id': 'coast_goat', 'name': '海崖羊', 'size': 'small', 'biomes': ['coast'], 'element': 'water',
        'temper': 'flee', 'hp': 16, 'damage': 0, 'speed': 3.5, 'flying': False, 'time': 'day',
        'spawnWeight': 7, 'group': [1, 2], 'attack': {'range': 1.2, 'cooldown': 1.2, 'windup': 0.4},
        'model': _goat('#e3dfd5', '#879cb0', '#a69f92'),
        'drops': [{'id': 'raw_meat', 'min': 1, 'max': 2, 'chance': 0.8}, {'id': 'soft_wool', 'min': 1, 'max': 1, 'chance': 0.6}],
        'produce': {'id': 'fresh_milk', 'count': 1, 'every': 240},
        'desc': '喜歡在海風沙岸吃草的山羊，可以用栓繩帶回家養，定期產奶。',
    },
    {
        'id': 'dune_lizard', 'name': '沙灘蜥', 'size': 'small', 'biomes': ['coast'], 'element': 'water',
        'temper': 'retaliate', 'hp': 16, 'damage': 2, 'speed': 3.2, 'flying': False, 'time': 'day',
        'spawnWeight': 6, 'group': [1, 2], 'attack': {'range': 1.3, 'cooldown': 1.2, 'windup': 0.4},
        'model': _lizard('#d9c28b', '#52b8b8', '#a38d5b'),
        'drops': [{'id': 'raw_meat', 'min': 1, 'max': 1, 'chance': 0.85}, {'id': 'sea_pearl', 'min': 1, 'max': 1, 'chance': 0.35}],
        'desc': '在沙灘曬太陽的藍尾蜥蜴，被打到會甩尾反擊。',
    },
    {
        'id': 'shell_hound', 'name': '貝甲狼', 'size': 'small', 'biomes': ['coast'], 'element': 'water',
        'temper': 'pack', 'hp': 22, 'damage': 2, 'speed': 3.7, 'flying': False, 'time': 'any',
        'spawnWeight': 5, 'group': [2, 3], 'attack': {'range': 1.5, 'cooldown': 1.1, 'windup': 0.4},
        'model': _shell_hound('#527a96', '#b8d9e8', '#355063', eye='#73f2ff'),
        'drops': [{'id': 'raw_meat', 'min': 1, 'max': 2, 'chance': 0.85}, {'id': 'shark_tooth', 'min': 1, 'max': 1, 'chance': 0.35}],
        'desc': '背披貝殼護甲的海岸野狼，成群在沙岸巡邏狩獵。',
    },
    {
        'id': 'tidal_wyrm_m', 'name': '潮汐獸', 'size': 'medium', 'biomes': ['coast'], 'element': 'water',
        'temper': 'retaliate', 'hp': 110, 'damage': 5, 'speed': 3.3, 'flying': False, 'time': 'any',
        'spawnWeight': 2, 'group': [1, 1], 'attack': {'range': 2.2, 'cooldown': 1.4, 'windup': 0.6},
        'model': _tidal_wyrm_m('#2e729e', '#7ee0ff', '#1b4763', eye='#fff080'),
        'drops': [{'id': 'sea_pearl', 'min': 1, 'max': 2, 'chance': 0.9}, {'id': 'shark_tooth', 'min': 1, 'max': 2, 'chance': 0.75}],
        'desc': '棲息在海濱礁岩的半水棲巨獸，全身覆滿閃亮藍鱗。',
    },

    # ---------- 黃沙大漠 (desert，10 種：4 night >= 3 / 2 hostile / 4 retaliate / 3 flee / 1 pack；1 可飼養) ----------
    {
        'id': 'sand_camel', 'name': '沙峰駝', 'size': 'small', 'biomes': ['desert'], 'element': 'earth',
        'temper': 'flee', 'hp': 20, 'damage': 0, 'speed': 3.1, 'flying': False, 'time': 'day',
        'spawnWeight': 7, 'group': [1, 2], 'attack': {'range': 1.2, 'cooldown': 1.2, 'windup': 0.4},
        'model': _camel('#d9b26f', '#a67b3d', '#8c6632'),
        'drops': [{'id': 'desert_hide', 'min': 1, 'max': 1, 'chance': 0.75}, {'id': 'cactus_fruit', 'min': 1, 'max': 2, 'chance': 0.7}],
        'produce': {'id': 'fresh_milk', 'count': 1, 'every': 260},
        'desc': '駝峰能儲存養分的沙漠小駱駝，可以用栓繩帶回家養，定期產奶。',
    },
    {
        'id': 'oasis_jerboa', 'name': '沙跳鼠', 'size': 'small', 'biomes': ['desert'], 'element': 'earth',
        'temper': 'flee', 'hp': 10, 'damage': 0, 'speed': 4.3, 'flying': False, 'time': 'night',
        'spawnWeight': 8, 'group': [1, 3], 'attack': {'range': 1.1, 'cooldown': 1.2, 'windup': 0.35},
        'model': _jerboa('#e0c492', '#f5e1b8', '#b5925b'),
        'drops': [{'id': 'sand_pelt', 'min': 1, 'max': 1, 'chance': 0.8}, {'id': 'cactus_fruit', 'min': 1, 'max': 1, 'chance': 0.5}],
        'desc': '夜晚在沙丘間跳躍覓食的長耳小跳鼠，聽覺極為敏銳。',
    },
    {
        'id': 'dune_fox', 'name': '大耳狐', 'size': 'small', 'biomes': ['desert'], 'element': 'wind',
        'temper': 'flee', 'hp': 14, 'damage': 0, 'speed': 4.0, 'flying': False, 'time': 'night',
        'spawnWeight': 7, 'group': [1, 2], 'attack': {'range': 1.2, 'cooldown': 1.2, 'windup': 0.35},
        'model': _fennec('#f0d49c', '#fff0cc', '#b88f52'),
        'drops': [{'id': 'sand_pelt', 'min': 1, 'max': 2, 'chance': 0.85}, {'id': 'desert_hide', 'min': 1, 'max': 1, 'chance': 0.4}],
        'desc': '雙耳寬大能散熱的夜行沙漠狐，夜間才出來活動。',
    },
    {
        'id': 'sun_scarab', 'name': '金甲蟲', 'size': 'small', 'biomes': ['desert'], 'element': 'earth',
        'temper': 'retaliate', 'hp': 22, 'damage': 2, 'speed': 2.5, 'flying': False, 'time': 'day',
        'spawnWeight': 6, 'group': [1, 2], 'attack': {'range': 1.3, 'cooldown': 1.3, 'windup': 0.45},
        'model': _scarab('#c9942a', '#ffe066', '#7a5416', eye='#66f2ff'),
        'drops': [{'id': 'amber_carapace', 'min': 1, 'max': 1, 'chance': 0.75}, {'id': 'stone_hide', 'min': 1, 'max': 1, 'chance': 0.4}],
        'desc': '外殼閃耀金色光澤的沙漠甲蟲，受驚時會用角頂撞敵人。',
    },
    {
        'id': 'sand_scorp', 'name': '沙尾蠍', 'size': 'small', 'biomes': ['desert'], 'element': 'earth',
        'temper': 'hostile', 'hp': 24, 'damage': 3, 'speed': 3.3, 'flying': False, 'time': 'night',
        'spawnWeight': 5, 'group': [1, 2], 'attack': {'range': 1.6, 'cooldown': 1.1, 'windup': 0.45},
        'model': _scorpion('#8a5a32', '#d98c3a', '#4d2f16', eye='#ff6644'),
        'drops': [{'id': 'scorp_stinger', 'min': 1, 'max': 1, 'chance': 0.75}, {'id': 'amber_carapace', 'min': 1, 'max': 1, 'chance': 0.45}],
        'desc': '夜晚出沒沙丘的沙漠蠍子，尾針銳利會主動攻擊旅人。',
    },
    {
        'id': 'cactus_owl', 'name': '掌穴鴞', 'size': 'small', 'biomes': ['desert'], 'element': 'wind',
        'temper': 'retaliate', 'hp': 15, 'damage': 2, 'speed': 3.5, 'flying': True, 'time': 'night',
        'spawnWeight': 6, 'group': [1, 2], 'attack': {'range': 1.4, 'cooldown': 1.2, 'windup': 0.4},
        'model': _flyer('#c2a16b', '#8c693e', '#f2dfb8', eye='#ffd447'),
        'drops': [{'id': 'sand_feather', 'min': 1, 'max': 2, 'chance': 0.85}, {'id': 'soft_down', 'min': 1, 'max': 1, 'chance': 0.4}],
        'desc': '築巢在巨型仙人掌上的夜行小貓頭鷹，日出後便躲回樹洞。',
    },
    {
        'id': 'horned_viper', 'name': '角沙蛇', 'size': 'small', 'biomes': ['desert'], 'element': 'earth',
        'temper': 'retaliate', 'hp': 20, 'damage': 3, 'speed': 3.4, 'flying': False, 'time': 'day',
        'spawnWeight': 5, 'group': [1, 2], 'attack': {'range': 1.5, 'cooldown': 1.2, 'windup': 0.4},
        'model': _viper('#ccb07a', '#9e7d47', '#755a2e'),
        'drops': [{'id': 'desert_hide', 'min': 1, 'max': 1, 'chance': 0.75}, {'id': 'scorp_stinger', 'min': 1, 'max': 1, 'chance': 0.4}],
        'desc': '頭頂長有小角的沙地爬蟲，受到威脅時會迅速反擊。',
    },
    {
        'id': 'jackal_pack', 'name': '沙狼群', 'size': 'small', 'biomes': ['desert'], 'element': 'earth',
        'temper': 'pack', 'hp': 22, 'damage': 2, 'speed': 3.8, 'flying': False, 'time': 'any',
        'spawnWeight': 5, 'group': [2, 3], 'attack': {'range': 1.5, 'cooldown': 1.1, 'windup': 0.4},
        'model': _quadruped('#b88b4f', '#6b4d27', '#8a6434', eye='#ffe066', tail='long'),
        'drops': [{'id': 'raw_meat', 'min': 1, 'max': 2, 'chance': 0.8}, {'id': 'sand_pelt', 'min': 1, 'max': 2, 'chance': 0.7}],
        'desc': '成群在黃沙大漠巡游的沙狼，擅長包圍獵物。',
    },
    {
        'id': 'dune_drake', 'name': '沙丘龍', 'size': 'medium', 'biomes': ['desert'], 'element': 'earth',
        'temper': 'retaliate', 'hp': 115, 'damage': 5, 'speed': 3.2, 'flying': False, 'time': 'any',
        'spawnWeight': 2, 'group': [1, 1], 'attack': {'range': 2.3, 'cooldown': 1.4, 'windup': 0.6},
        'model': _dune_drake_m('#c99a52', '#ffe08a', '#87602a', eye='#ff8833'),
        'drops': [{'id': 'dune_core', 'min': 1, 'max': 2, 'chance': 0.9}, {'id': 'amber_carapace', 'min': 1, 'max': 2, 'chance': 0.75}],
        'desc': '全身覆蓋金黃砂岩甲殼的中型沙龍，平時潛伏沙丘休眠。',
    },
    {
        'id': 'sand_basilisk', 'name': '沙暴蜥', 'size': 'medium', 'biomes': ['desert'], 'element': 'earth',
        'temper': 'hostile', 'hp': 120, 'damage': 6, 'speed': 3.7, 'flying': False, 'time': 'any',
        'spawnWeight': 2, 'group': [1, 1], 'attack': {'range': 2.2, 'cooldown': 1.3, 'windup': 0.55},
        'model': _sand_basilisk_m('#8a6232', '#f2b84b', '#523819', eye='#ff5533'),
        'drops': [{'id': 'dune_core', 'min': 1, 'max': 2, 'chance': 0.85}, {'id': 'scorp_stinger', 'min': 1, 'max': 2, 'chance': 0.8}],
        'desc': '在沙漠風暴中狩獵的兇猛巨蜥，速度驚人。',
    },

    # ---------- 沼澤濕地 (swamp，10 種：2 swim=true 且身高 <= 0.5 / 2 hostile / 4 retaliate / 4 flee / 1 pack；2 可飼養) ----------
    {
        'id': 'mud_carp', 'name': '泥沼鯉', 'size': 'small', 'biomes': ['swamp'], 'element': 'water',
        'swim': True, 'temper': 'flee', 'hp': 12, 'damage': 0, 'speed': 3.2, 'flying': False, 'time': 'any',
        'spawnWeight': 7, 'group': [2, 3], 'attack': {'range': 1.1, 'cooldown': 1.2, 'windup': 0.35},
        'model': _carp('#6b5e40', '#9e8b5c', '#4a402b'),
        'drops': [{'id': 'sea_fillet', 'min': 1, 'max': 1, 'chance': 0.8}, {'id': 'swamp_mud', 'min': 1, 'max': 1, 'chance': 0.5}],
        'desc': '棲息在淺沼水窪的耐汙泥鯉，受驚會鑽入泥底躲藏。',
    },
    {
        'id': 'bog_newt', 'name': '水澤蠑', 'size': 'small', 'biomes': ['swamp'], 'element': 'water',
        'swim': True, 'temper': 'retaliate', 'hp': 16, 'damage': 2, 'speed': 2.8, 'flying': False, 'time': 'any',
        'spawnWeight': 6, 'group': [1, 2], 'attack': {'range': 1.3, 'cooldown': 1.3, 'windup': 0.4},
        'model': _newt('#3b735c', '#66d9b8', '#254a3b'),
        'drops': [{'id': 'swamp_mud', 'min': 1, 'max': 2, 'chance': 0.8}, {'id': 'glow_gel', 'min': 1, 'max': 1, 'chance': 0.4}],
        'desc': '背鰭發著微光的兩生小蠑螈，在沼澤淺水中淨化水質。',
    },
    {
        'id': 'marsh_duck', 'name': '沼澤鴨', 'size': 'small', 'biomes': ['swamp'], 'element': 'water',
        'temper': 'flee', 'hp': 12, 'damage': 0, 'speed': 3.3, 'flying': False, 'time': 'day',
        'spawnWeight': 8, 'group': [1, 3], 'attack': {'range': 1.1, 'cooldown': 1.2, 'windup': 0.35},
        'model': _duck('#6b5239', '#498055', '#e8b83a'),
        'drops': [{'id': 'marsh_feather', 'min': 1, 'max': 2, 'chance': 0.85}, {'id': 'raw_meat', 'min': 1, 'max': 1, 'chance': 0.6}],
        'produce': {'id': 'bird_egg', 'count': 1, 'every': 200},
        'desc': '在濕地岸邊覓食的水鴨，可以用栓繩帶回家養，定期生蛋。',
    },
    {
        'id': 'mire_buffalo', 'name': '泥澤牛', 'size': 'small', 'biomes': ['swamp'], 'element': 'earth',
        'temper': 'retaliate', 'hp': 24, 'damage': 3, 'speed': 2.7, 'flying': False, 'time': 'day',
        'spawnWeight': 6, 'group': [1, 2], 'attack': {'range': 1.4, 'cooldown': 1.3, 'windup': 0.45},
        'model': _buffalo('#4f463d', '#736557', '#332d27'),
        'drops': [{'id': 'raw_meat', 'min': 1, 'max': 2, 'chance': 0.85}, {'id': 'mire_hide', 'min': 1, 'max': 1, 'chance': 0.65}],
        'produce': {'id': 'fresh_milk', 'count': 1, 'every': 260},
        'desc': '喜歡泡在泥沼降溫的水牛，可以用栓繩帶回家養，定期產奶。',
    },
    {
        'id': 'bog_heron', 'name': '蘆葦鷺', 'size': 'small', 'biomes': ['swamp'], 'element': 'wind',
        'temper': 'flee', 'hp': 13, 'damage': 0, 'speed': 3.7, 'flying': True, 'time': 'day',
        'spawnWeight': 6, 'group': [1, 2], 'attack': {'range': 1.3, 'cooldown': 1.2, 'windup': 0.4},
        'model': _heron('#dce6e8', '#8aa3ad', '#f0a848'),
        'drops': [{'id': 'marsh_feather', 'min': 1, 'max': 2, 'chance': 0.85}, {'id': 'soft_down', 'min': 1, 'max': 1, 'chance': 0.4}],
        'desc': '每年飛來濕地過冬的潔白候鳥，優雅地在蘆葦間盤旋。',
    },
    {
        'id': 'mist_firefly', 'name': '沼光蛾', 'size': 'small', 'biomes': ['swamp'], 'element': 'light',
        'temper': 'flee', 'hp': 10, 'damage': 0, 'speed': 3.5, 'flying': True, 'time': 'night',
        'spawnWeight': 6, 'group': [1, 3], 'attack': {'range': 1.1, 'cooldown': 1.2, 'windup': 0.35},
        'model': _moth_round('#3b5949', '#a8ff9e', '#263b30', eye='#ffffaa'),
        'drops': [{'id': 'glow_gel', 'min': 1, 'max': 2, 'chance': 0.85}, {'id': 'marsh_feather', 'min': 1, 'max': 1, 'chance': 0.45}],
        'desc': '夜晚照亮沼澤霧氣的發光飛蛾，為迷途旅人指引方向。',
    },
    {
        'id': 'mire_leech', 'name': '泥蛭蟲', 'size': 'small', 'biomes': ['swamp'], 'element': 'dark',
        'temper': 'hostile', 'hp': 20, 'damage': 3, 'speed': 3.1, 'flying': False, 'time': 'any',
        'spawnWeight': 5, 'group': [1, 2], 'attack': {'range': 1.5, 'cooldown': 1.2, 'windup': 0.4},
        'model': _leech('#3e2d4a', '#7c4d9e', '#24192b', eye='#ff55aa'),
        'drops': [{'id': 'venom_sac', 'min': 1, 'max': 1, 'chance': 0.7}, {'id': 'swamp_mud', 'min': 1, 'max': 1, 'chance': 0.5}],
        'desc': '潛伏在濕泥裡的暗屬性蟲類，會主動撲向靠近的生物。',
    },
    {
        'id': 'bog_hound', 'name': '濕地狼', 'size': 'small', 'biomes': ['swamp'], 'element': 'dark',
        'temper': 'pack', 'hp': 22, 'damage': 2, 'speed': 3.7, 'flying': False, 'time': 'any',
        'spawnWeight': 5, 'group': [2, 3], 'attack': {'range': 1.5, 'cooldown': 1.1, 'windup': 0.4},
        'model': _quadruped('#3d4a42', '#5b7565', '#252e28', eye='#a8ff9e', tail='long'),
        'drops': [{'id': 'raw_meat', 'min': 1, 'max': 2, 'chance': 0.8}, {'id': 'mire_hide', 'min': 1, 'max': 1, 'chance': 0.65}],
        'desc': '適應泥濘地形的野狼，成群在紅樹林邊緣巡邏狩獵。',
    },
    {
        'id': 'swamp_croc', 'name': '沼澤鱷', 'size': 'medium', 'biomes': ['swamp'], 'element': 'dark',
        'temper': 'hostile', 'hp': 120, 'damage': 6, 'speed': 3.3, 'flying': False, 'time': 'any',
        'spawnWeight': 2, 'group': [1, 1], 'attack': {'range': 2.3, 'cooldown': 1.3, 'windup': 0.55},
        'model': _croc_m('#364d38', '#5b8248', '#223023', eye='#ffee44'),
        'drops': [{'id': 'swamp_gem', 'min': 1, 'max': 2, 'chance': 0.85}, {'id': 'venom_sac', 'min': 1, 'max': 2, 'chance': 0.75}],
        'desc': '披著厚重鱗甲的沼澤大型掠食者，潛伏泥水邊發動突襲。',
    },
    {
        'id': 'fen_hydra_m', 'name': '泥霧獸', 'size': 'medium', 'biomes': ['swamp'], 'element': 'dark',
        'temper': 'retaliate', 'hp': 115, 'damage': 5, 'speed': 3.1, 'flying': False, 'time': 'any',
        'spawnWeight': 2, 'group': [1, 1], 'attack': {'range': 2.2, 'cooldown': 1.4, 'windup': 0.6},
        'model': _fen_hydra_m('#423b52', '#7c6aa3', '#272233', eye='#66ffd9'),
        'drops': [{'id': 'swamp_gem', 'min': 1, 'max': 2, 'chance': 0.9}, {'id': 'mire_hide', 'min': 1, 'max': 2, 'chance': 0.8}],
        'desc': '全身散發幽藍薄霧的濕地巨獸，被激怒後會強力反擊。',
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

    # 海岸素材與食材
    {'id': 'sea_pearl', 'name': '海明珠', 'type': 'material', 'rarity': 2, 'stack': 99,
     'icon': {'shape': 'gem', 'color': '#b8f4ff'}, 'desc': '海岸生物孕育的潤澤珍珠，可鍛造水屬性裝備。'},
    {'id': 'turtle_shell', 'name': '海龜甲', 'type': 'material', 'rarity': 2, 'stack': 99,
     'icon': {'shape': 'scale', 'color': '#3585a8'}, 'desc': '堅硬輕盈的藍色龜甲，適合製作防具與盾牌。'},
    {'id': 'octo_ink', 'name': '海墨囊', 'type': 'material', 'rarity': 1, 'stack': 99,
     'icon': {'shape': 'lump', 'color': '#2b3042'}, 'desc': '章魚的濃黑墨囊，可用於製作深色塗料與弩具。'},
    {'id': 'ray_fin', 'name': '海鰩鰭', 'type': 'material', 'rarity': 2, 'stack': 99,
     'icon': {'shape': 'scale', 'color': '#62a4d9'}, 'desc': '流線型的寬大魚鰭，可減少水中阻力。'},
    {'id': 'shark_tooth', 'name': '浪鯊牙', 'type': 'material', 'rarity': 3, 'stack': 99,
     'icon': {'shape': 'horn', 'color': '#dce8f2'}, 'desc': '鋸齒狀的銳利鯊齒，鍛造水屬性武器的上等材料。'},
    {'id': 'sea_fillet', 'name': '新鮮魚', 'type': 'food', 'food': 4, 'heal': 3, 'rarity': 1, 'stack': 32,
     'icon': {'shape': 'meat', 'color': '#ff8a6b'}, 'desc': '剛捕撈上岸的新鮮魚肉，適合煮湯或做壽司。'},
    # 海岸武器（element: water）
    {'id': 'coast_sword', 'name': '浪鯊單手劍', 'type': 'weapon', 'slot': 'hand', 'rarity': 3, 'stack': 1, 'element': 'water',
     'req': {'level': 5},
     'weapon': {'kind': 'sword', 'damage': 10, 'speed': 0.40, 'range': 2.6, 'element': 'water',
                'look': {'blade': '#62c4ff', 'handle': '#254a73', 'guard': '#dce8f2', 'gem': '#b8f4ff'}},
     'icon': {'color': '#62c4ff'}, 'desc': '鑲嵌浪鯊牙的水屬性單手劍，揮舞時帶起水花。'},
    {'id': 'coast_trident', 'name': '海珠騎士槍', 'type': 'weapon', 'slot': 'hand', 'rarity': 3, 'stack': 1, 'element': 'water',
     'req': {'level': 5},
     'weapon': {'kind': 'spear', 'damage': 13, 'speed': 0.55, 'range': 3.3, 'element': 'water',
                'look': {'blade': '#7ee0ff', 'handle': '#2a7aa8', 'guard': '#dce8f2', 'gem': '#ffe066'}},
     'icon': {'color': '#7ee0ff'}, 'desc': '鑲著海明珠的海岸長槍，突刺威力強勁。'},
    {'id': 'coast_crossbow', 'name': '龜甲十字弩', 'type': 'weapon', 'slot': 'hand', 'rarity': 2, 'stack': 1, 'element': 'water',
     'req': {'level': 5},
     'weapon': {'kind': 'crossbow', 'damage': 13, 'speed': 0.90, 'range': 16, 'element': 'water',
                'look': {'blade': '#3585a8', 'handle': '#2b3042', 'guard': '#62a4d9', 'gem': '#b8f4ff'}},
     'icon': {'color': '#3585a8'}, 'desc': '以海龜甲與海墨囊強化的強弓十字弩。'},
    # 海岸防具套裝（4 件 + 盾牌，element: water）
    {'id': 'coast_helm', 'name': '海珠頭盔', 'type': 'armor', 'slot': 'head', 'set': 'coast', 'armor': 0.09, 'rarity': 2, 'stack': 1,
     'element': 'water', 'req': {'level': 5},
     'icon': {'shape': 'scale', 'color': '#3585a8'}, 'desc': '海龜甲與海明珠打造的頭盔，清涼透氣。'},
    {'id': 'coast_chest', 'name': '海珠胸甲', 'type': 'armor', 'slot': 'body', 'set': 'coast', 'armor': 0.14, 'rarity': 3, 'stack': 1,
     'element': 'water', 'req': {'level': 5},
     'icon': {'shape': 'scale', 'color': '#3585a8'}, 'desc': '防水抗衝擊的海岸胸甲，具水屬性防護。'},
    {'id': 'coast_legs', 'name': '海珠護腿', 'type': 'armor', 'slot': 'legs', 'set': 'coast', 'armor': 0.11, 'rarity': 2, 'stack': 1,
     'element': 'water', 'req': {'level': 5},
     'icon': {'shape': 'leggings', 'color': '#3585a8'}, 'desc': '以海鰩鰭強化靈活度的水屬性護腿。'},
    {'id': 'coast_boots', 'name': '海珠戰靴', 'type': 'armor', 'slot': 'feet', 'set': 'coast', 'armor': 0.08, 'rarity': 2, 'stack': 1,
     'element': 'water', 'req': {'level': 5},
     'icon': {'shape': 'scale', 'color': '#3585a8'}, 'desc': '適合踏浪與礁岩攀爬的海岸戰靴。'},
    {'id': 'coast_shield', 'name': '海龜圓盾', 'type': 'shield', 'slot': 'offhand', 'armor': 0.04, 'weight': 5, 'rarity': 2, 'stack': 1,
     'element': 'water', 'req': {'level': 5},
     'shield': {'block': 0.66, 'stamina': 15, 'look': {'blade': '#3585a8', 'handle': '#254a73', 'guard': '#b8f4ff'}},
     'icon': {'shape': 'shield', 'color': '#3585a8'}, 'desc': '整片厚實海龜甲製成的水屬性圓盾。'},

    # 沙漠素材與食材
    {'id': 'sand_pelt', 'name': '沙絨皮', 'type': 'material', 'rarity': 1, 'stack': 99,
     'icon': {'shape': 'lump', 'color': '#e0c492'}, 'desc': '柔軟隔熱的沙地獸毛皮，適合製作防曬護具。'},
    {'id': 'sand_feather', 'name': '沙紋羽', 'type': 'material', 'rarity': 1, 'stack': 99,
     'icon': {'shape': 'scale', 'color': '#c2a16b'}, 'desc': '耐風沙的沙漠飛禽羽毛。'},
    {'id': 'desert_hide', 'name': '駝沙皮', 'type': 'material', 'rarity': 2, 'stack': 99,
     'icon': {'shape': 'scale', 'color': '#b88b4f'}, 'desc': '厚實耐旱的沙漠皮革，可鍛造防具。'},
    {'id': 'amber_carapace', 'name': '金甲殼', 'type': 'material', 'rarity': 2, 'stack': 99,
     'icon': {'shape': 'scale', 'color': '#e6b83a'}, 'desc': '閃耀金色光澤的堅硬甲殼，防禦極佳。'},
    {'id': 'scorp_stinger', 'name': '沙蠍針', 'type': 'material', 'rarity': 2, 'stack': 99,
     'icon': {'shape': 'horn', 'color': '#d98c3a'}, 'desc': '沙尾蠍的彎曲尖刺，適合鍛造利刃。'},
    {'id': 'dune_core', 'name': '沙晶核', 'type': 'material', 'rarity': 3, 'stack': 99,
     'icon': {'shape': 'gem', 'color': '#ffe066'}, 'desc': '沙丘龍體內凝聚的土屬性結晶核心。'},
    {'id': 'cactus_fruit', 'name': '仙人果', 'type': 'food', 'food': 4, 'heal': 3, 'rarity': 1, 'stack': 32,
     'icon': {'shape': 'apple', 'color': '#ff7597'}, 'desc': '多汁解渴的沙漠紅果，可直接吃或做成飲品。'},
    # 沙漠武器（element: earth）
    {'id': 'desert_sword', 'name': '沙晶單手劍', 'type': 'weapon', 'slot': 'hand', 'rarity': 3, 'stack': 1, 'element': 'earth',
     'req': {'level': 6},
     'weapon': {'kind': 'sword', 'damage': 11, 'speed': 0.40, 'range': 2.6, 'element': 'earth',
                'look': {'blade': '#e6b83a', 'handle': '#755a2e', 'guard': '#c9942a', 'gem': '#ffe066'}},
     'icon': {'color': '#e6b83a'}, 'desc': '以沙晶核與金甲殼鍛造的土屬性單手劍。'},
    {'id': 'desert_katana', 'name': '蠍針長刃刀', 'type': 'weapon', 'slot': 'hand', 'rarity': 3, 'stack': 1, 'element': 'earth',
     'req': {'level': 6},
     'weapon': {'kind': 'katana', 'damage': 12, 'speed': 0.45, 'range': 2.8, 'element': 'earth',
                'look': {'blade': '#d98c3a', 'handle': '#4d2f16', 'guard': '#e6b83a', 'gem': '#ff6644'}},
     'icon': {'color': '#d98c3a'}, 'desc': '弧度如蠍尾的長刃刀，出手凌厲。'},
    {'id': 'desert_hammer', 'name': '沙岩重戰錘', 'type': 'weapon', 'slot': 'hand', 'rarity': 3, 'stack': 1, 'element': 'earth',
     'req': {'level': 6},
     'weapon': {'kind': 'hammer', 'damage': 16, 'speed': 0.80, 'range': 2.9, 'element': 'earth',
                'look': {'blade': '#c99a52', 'handle': '#755a2e', 'guard': '#ffe066', 'gem': '#ff8833'}},
     'icon': {'color': '#c99a52'}, 'desc': '沉重厚實的砂岩戰錘，砸擊威力驚人。'},
    # 沙漠防具套裝（4 件 + 盾牌，element: earth）
    {'id': 'desert_helm', 'name': '金沙頭盔', 'type': 'armor', 'slot': 'head', 'set': 'desert', 'armor': 0.10, 'rarity': 2, 'stack': 1,
     'element': 'earth', 'req': {'level': 6},
     'icon': {'shape': 'scale', 'color': '#e6b83a'}, 'desc': '隔熱防沙的金甲殼頭盔。'},
    {'id': 'desert_chest', 'name': '金沙胸甲', 'type': 'armor', 'slot': 'body', 'set': 'desert', 'armor': 0.15, 'rarity': 3, 'stack': 1,
     'element': 'earth', 'req': {'level': 6},
     'icon': {'shape': 'scale', 'color': '#e6b83a'}, 'desc': '嵌有沙晶核的土屬性胸甲，防禦穩固。'},
    {'id': 'desert_legs', 'name': '金沙護腿', 'type': 'armor', 'slot': 'legs', 'set': 'desert', 'armor': 0.11, 'rarity': 2, 'stack': 1,
     'element': 'earth', 'req': {'level': 6},
     'icon': {'shape': 'leggings', 'color': '#e6b83a'}, 'desc': '駝沙皮與金甲殼拼接的護腿。'},
    {'id': 'desert_boots', 'name': '金沙戰靴', 'type': 'armor', 'slot': 'feet', 'set': 'desert', 'armor': 0.08, 'rarity': 2, 'stack': 1,
     'element': 'earth', 'req': {'level': 6},
     'icon': {'shape': 'scale', 'color': '#e6b83a'}, 'desc': '適合在軟沙行走不打滑的沙漠戰靴。'},
    {'id': 'desert_shield', 'name': '金甲圓盾', 'type': 'shield', 'slot': 'offhand', 'armor': 0.04, 'weight': 5, 'rarity': 2, 'stack': 1,
     'element': 'earth', 'req': {'level': 6},
     'shield': {'block': 0.68, 'stamina': 16, 'look': {'blade': '#e6b83a', 'handle': '#755a2e', 'guard': '#ffe066'}},
     'icon': {'shape': 'shield', 'color': '#e6b83a'}, 'desc': '厚實金甲殼鍛造的土屬性圓盾。'},

    # 沼澤素材
    {'id': 'swamp_mud', 'name': '淨化泥', 'type': 'material', 'rarity': 1, 'stack': 99,
     'icon': {'shape': 'lump', 'color': '#524938'}, 'desc': '富含礦物質的濕地泥塊，可提煉塗料與強化盾牌。'},
    {'id': 'marsh_feather', 'name': '蘆葦羽', 'type': 'material', 'rarity': 1, 'stack': 99,
     'icon': {'shape': 'scale', 'color': '#dce6e8'}, 'desc': '防水輕盈的濕地水鳥羽毛，適合做彈弓與箭矢。'},
    {'id': 'mire_hide', 'name': '沼獸皮', 'type': 'material', 'rarity': 2, 'stack': 99,
     'icon': {'shape': 'scale', 'color': '#4f5e4d'}, 'desc': '防水防潮的堅韌獸皮，適合縫製沼澤護具。'},
    {'id': 'venom_sac', 'name': '沼毒囊', 'type': 'material', 'rarity': 2, 'stack': 99,
     'icon': {'shape': 'gem', 'color': '#9452c7'}, 'desc': '凝聚暗屬性能量的紫色囊袋，可強化兵器鋒芒。'},
    {'id': 'swamp_gem', 'name': '幽沼晶', 'type': 'material', 'rarity': 3, 'stack': 99,
     'icon': {'shape': 'gem', 'color': '#66ffd9'}, 'desc': '沼澤深處凝聚的稀有結晶，散發幽綠光芒。'},
    # 沼澤武器（element: dark）
    {'id': 'swamp_sword', 'name': '幽沼單手劍', 'type': 'weapon', 'slot': 'hand', 'rarity': 3, 'stack': 1, 'element': 'dark',
     'req': {'level': 7},
     'weapon': {'kind': 'sword', 'damage': 12, 'speed': 0.40, 'range': 2.6, 'element': 'dark',
                'look': {'blade': '#7c4d9e', 'handle': '#272233', 'guard': '#66ffd9', 'gem': '#a8ff9e'}},
     'icon': {'color': '#7c4d9e'}, 'desc': '嵌有幽沼晶的暗屬性單手劍。'},
    {'id': 'swamp_halberd', 'name': '沼泥長柄戟', 'type': 'weapon', 'slot': 'hand', 'rarity': 3, 'stack': 1, 'element': 'dark',
     'req': {'level': 7},
     'weapon': {'kind': 'halberd', 'damage': 16, 'speed': 0.70, 'range': 3.3, 'element': 'dark',
                'look': {'blade': '#5b7565', 'handle': '#332d27', 'guard': '#9452c7', 'gem': '#66ffd9'}},
     'icon': {'color': '#5b7565'}, 'desc': '厚重有力的沼澤長柄戟，橫掃範圍寬廣。'},
    {'id': 'swamp_sling', 'name': '蘆羽大彈弓', 'type': 'weapon', 'slot': 'hand', 'rarity': 2, 'stack': 1, 'element': 'dark',
     'req': {'level': 7},
     'weapon': {'kind': 'sling', 'damage': 8, 'speed': 0.28, 'range': 14, 'element': 'dark',
                'look': {'blade': '#8aa3ad', 'handle': '#4f463d', 'guard': '#7c4d9e', 'gem': '#a8ff9e'}},
     'icon': {'color': '#8aa3ad'}, 'desc': '用蘆葦羽與沼獸皮筋製成的高速彈弓。'},
    # 沼澤防具套裝（4 件 + 盾牌，element: dark）
    {'id': 'swamp_helm', 'name': '幽沼頭盔', 'type': 'armor', 'slot': 'head', 'set': 'swamp', 'armor': 0.11, 'rarity': 2, 'stack': 1,
     'element': 'dark', 'req': {'level': 7},
     'icon': {'shape': 'scale', 'color': '#4f5e4d'}, 'desc': '防潮防霧的沼澤頭盔，具暗屬性抗性。'},
    {'id': 'swamp_chest', 'name': '幽沼胸甲', 'type': 'armor', 'slot': 'body', 'set': 'swamp', 'armor': 0.16, 'rarity': 3, 'stack': 1,
     'element': 'dark', 'req': {'level': 7},
     'icon': {'shape': 'scale', 'color': '#4f5e4d'}, 'desc': '幽沼晶強化的暗屬性胸甲。'},
    {'id': 'swamp_legs', 'name': '幽沼護腿', 'type': 'armor', 'slot': 'legs', 'set': 'swamp', 'armor': 0.12, 'rarity': 2, 'stack': 1,
     'element': 'dark', 'req': {'level': 7},
     'icon': {'shape': 'leggings', 'color': '#4f5e4d'}, 'desc': '沼獸皮縫製的防水護腿。'},
    {'id': 'swamp_boots', 'name': '幽沼戰靴', 'type': 'armor', 'slot': 'feet', 'set': 'swamp', 'armor': 0.09, 'rarity': 2, 'stack': 1,
     'element': 'dark', 'req': {'level': 7},
     'icon': {'shape': 'scale', 'color': '#4f5e4d'}, 'desc': '在泥濘濕地也能穩健踏步的戰靴。'},
    {'id': 'swamp_shield', 'name': '沼獸圓盾', 'type': 'shield', 'slot': 'offhand', 'armor': 0.05, 'weight': 6, 'rarity': 3, 'stack': 1,
     'element': 'dark', 'req': {'level': 7},
     'shield': {'block': 0.72, 'stamina': 17, 'look': {'blade': '#4f5e4d', 'handle': '#332d27', 'guard': '#66ffd9'}},
     'icon': {'shape': 'shield', 'color': '#4f5e4d'}, 'desc': '沼獸皮與淨化泥燒製的暗屬性圓盾。'},

    # A35 主角海龍素材與裝備
    {'id': 'abyss_scale', 'name': '蒼淵鱗', 'type': 'material', 'rarity': 4, 'stack': 99,
     'icon': {'shape': 'scale', 'color': '#2be0d8'}, 'desc': '蒼淵海龍身上脫落的深海鱗片，閃耀青金光輝。'},
    {'id': 'abyss_pearl', 'name': '深海珠', 'type': 'material', 'rarity': 4, 'stack': 99,
     'icon': {'shape': 'gem', 'color': '#7affff'}, 'desc': '深海巨龍體內凝聚的水屬性寶珠，蘊含強大魔力。'},
    {'id': 'abyss_greatsword', 'name': '蒼淵雙手劍', 'type': 'weapon', 'slot': 'hand', 'rarity': 4, 'stack': 1, 'element': 'water',
     'req': {'level': 16, 'str': 8},
     'weapon': {'kind': 'greatsword', 'damage': 22, 'speed': 0.80, 'range': 3.3, 'element': 'water',
                'look': {'blade': '#2be0d8', 'handle': '#113355', 'guard': '#ffe37a', 'gem': '#7affff'}},
     'icon': {'color': '#2be0d8'}, 'desc': '以蒼淵海龍鱗片鍛造的巨型雙手劍，氣勢磅礴。'},
    {'id': 'abyss_ring', 'name': '深海龍戒', 'type': 'accessory', 'slot': 'ring', 'rarity': 4, 'stack': 1,
     'req': {'level': 16}, 'bonus': {'attack': 0.12, 'hp': 8},
     'icon': {'shape': 'ring', 'color': '#7affff'}, 'desc': '鑲嵌深海珠的戒指，提升攻擊與生命上限。'},

    # A35 第二批（大海2、大湖1、海岸陸地1）素材與裝備
    {'id': 'whale_plate', 'name': '冰鯨甲', 'type': 'material', 'rarity': 4, 'stack': 99,
     'icon': {'shape': 'scale', 'color': '#8ab8d6'}, 'desc': '鐵甲巨鯨身上的厚實冰鋼裝甲板。'},
    {'id': 'leviathan_core', 'name': '鯨心核', 'type': 'material', 'rarity': 4, 'stack': 99,
     'icon': {'shape': 'gem', 'color': '#66f2ff'}, 'desc': '深海巨鯨體內的冰寒核心結晶。'},
    {'id': 'whale_waraxe', 'name': '冰鯨重戰斧', 'type': 'weapon', 'slot': 'hand', 'rarity': 4, 'stack': 1, 'element': 'ice',
     'req': {'level': 16, 'str': 8},
     'weapon': {'kind': 'waraxe', 'damage': 19, 'speed': 0.65, 'range': 3.1, 'element': 'ice',
                'look': {'blade': '#8ab8d6', 'handle': '#1c344d', 'guard': '#66f2ff', 'gem': '#99ffff'}},
     'icon': {'color': '#8ab8d6'}, 'desc': '以冰鯨甲鍛造的重型戰斧，揮砍附帶寒氣。'},
    {'id': 'whale_shield', 'name': '冰鯨巨盾', 'type': 'shield', 'slot': 'offhand', 'armor': 0.06, 'weight': 7, 'rarity': 4, 'stack': 1,
     'element': 'ice', 'req': {'level': 16, 'vit': 8},
     'shield': {'block': 0.80, 'stamina': 20, 'look': {'blade': '#8ab8d6', 'handle': '#1c344d', 'guard': '#66f2ff'}},
     'icon': {'shape': 'shield', 'color': '#8ab8d6'}, 'desc': '以冰鯨甲與鯨心核打造的冰屬性巨盾。'},

    {'id': 'kraken_tentacle', 'name': '雷蛸腕', 'type': 'material', 'rarity': 3, 'stack': 99,
     'icon': {'shape': 'horn', 'color': '#5c468c'}, 'desc': '深淵巨蛸蘊含雷電的強韌觸手。'},
    {'id': 'kraken_ink', 'name': '深淵墨', 'type': 'material', 'rarity': 3, 'stack': 99,
     'icon': {'shape': 'lump', 'color': '#342854'}, 'desc': '帶有微弱電流的深海章魚濃墨。'},
    {'id': 'kraken_flail', 'name': '雷蛸流星錘', 'type': 'weapon', 'slot': 'hand', 'rarity': 4, 'stack': 1, 'element': 'thunder',
     'req': {'level': 14, 'str': 7},
     'weapon': {'kind': 'flail', 'damage': 16, 'speed': 0.70, 'range': 3.0, 'element': 'thunder',
                'look': {'blade': '#5c468c', 'handle': '#342854', 'guard': '#f5d742', 'gem': '#70e8ff'}},
     'icon': {'color': '#5c468c'}, 'desc': '以雷蛸腕為鏈條鍛造的雷屬性流星錘。'},
    {'id': 'kraken_ring', 'name': '雷蛸電戒', 'type': 'accessory', 'slot': 'ring', 'rarity': 3, 'stack': 1,
     'req': {'level': 14}, 'bonus': {'attack': 0.10, 'hp': 6},
     'icon': {'shape': 'ring', 'color': '#f5d742'}, 'desc': '蘊含雷蛸腕與深淵墨電能的戒指。'},

    {'id': 'lake_fin', 'name': '碧湖鰭', 'type': 'material', 'rarity': 3, 'stack': 99,
     'icon': {'shape': 'scale', 'color': '#52e0c4'}, 'desc': '碧湖水龍柔韌輕盈的水鰭。'},
    {'id': 'lake_gem', 'name': '湖心晶', 'type': 'material', 'rarity': 3, 'stack': 99,
     'icon': {'shape': 'gem', 'color': '#b8fff0'}, 'desc': '碧湖水龍孕育的清澈水屬性寶石。'},
    {'id': 'lake_necklace', 'name': '碧湖項鍊', 'type': 'accessory', 'slot': 'neck', 'rarity': 3, 'stack': 1,
     'req': {'level': 13}, 'bonus': {'hp': 8, 'defense': 0.08},
     'icon': {'shape': 'necklace', 'color': '#52e0c4'}, 'desc': '鑲嵌湖心晶的項鍊，大幅提升生命與防禦。'},
    {'id': 'lake_rapier', 'name': '碧湖突刺劍', 'type': 'weapon', 'slot': 'hand', 'rarity': 3, 'stack': 1, 'element': 'water',
     'req': {'level': 13, 'dex': 7},
     'weapon': {'kind': 'rapier', 'damage': 11, 'speed': 0.34, 'range': 2.8, 'element': 'water',
                'look': {'blade': '#52e0c4', 'handle': '#237878', 'guard': '#b8fff0', 'gem': '#ffff88'}},
     'icon': {'color': '#52e0c4'}, 'desc': '以湖心晶與碧湖鰭鍛造的輕靈突刺劍。'},

    {'id': 'hermit_shell', 'name': '巨螺殼', 'type': 'material', 'rarity': 3, 'stack': 99,
     'icon': {'shape': 'scale', 'color': '#f5dec2'}, 'desc': '巨螯寄蟹背負的堅硬螺旋海螺殼。'},
    {'id': 'hermit_claw', 'name': '巨蟹螯', 'type': 'material', 'rarity': 3, 'stack': 99,
     'icon': {'shape': 'horn', 'color': '#c74b32'}, 'desc': '足以夾碎岩石的厚重蟹螯。'},
    {'id': 'hermit_fist', 'name': '巨螯鐵拳套', 'type': 'weapon', 'slot': 'hand', 'rarity': 3, 'stack': 1, 'element': 'water',
     'req': {'level': 13},
     'weapon': {'kind': 'fist', 'damage': 8, 'speed': 0.22, 'range': 2.2, 'element': 'water',
                'look': {'blade': '#c74b32', 'handle': '#f2a463', 'guard': '#4a9ec7', 'gem': '#7affff'}},
     'icon': {'color': '#c74b32'}, 'desc': '以巨蟹螯改製的水屬性重拳套，出拳迅猛。'},
    {'id': 'hermit_shield', 'name': '巨螺方盾', 'type': 'shield', 'slot': 'offhand', 'armor': 0.05, 'weight': 6, 'rarity': 3, 'stack': 1,
     'element': 'water', 'req': {'level': 13},
     'shield': {'block': 0.74, 'stamina': 18, 'look': {'blade': '#f5dec2', 'handle': '#c74b32', 'guard': '#4a9ec7'}},
     'icon': {'shape': 'shield', 'color': '#f5dec2'}, 'desc': '厚實巨螺殼切割打造的水屬性方盾。'},

    # A35 第三批（森林1、沙漠2、沼澤1）素材與裝備
    {'id': 'stag_antler', 'name': '森王角', 'type': 'material', 'rarity': 4, 'stack': 99,
     'icon': {'shape': 'horn', 'color': '#d9b86c'}, 'desc': '森王巨鹿如樹冠般分岔的發光巨角。'},
    {'id': 'stag_moss', 'name': '靈苔核', 'type': 'material', 'rarity': 4, 'stack': 99,
     'icon': {'shape': 'gem', 'color': '#b8ff7a'}, 'desc': '凝聚森林生機的翠綠苔蘚結晶。'},
    {'id': 'stag_halberd', 'name': '森王長柄戟', 'type': 'weapon', 'slot': 'hand', 'rarity': 4, 'stack': 1, 'element': 'wood',
     'req': {'level': 15, 'str': 8},
     'weapon': {'kind': 'halberd', 'damage': 19, 'speed': 0.70, 'range': 3.3, 'element': 'wood',
                'look': {'blade': '#5eb848', 'handle': '#4a3525', 'guard': '#d9b86c', 'gem': '#b8ff7a'}},
     'icon': {'color': '#5eb848'}, 'desc': '以森王角與靈苔核鍛造的木屬性長柄戟。'},
    {'id': 'stag_crown', 'name': '森王護符', 'type': 'accessory', 'slot': 'neck', 'rarity': 4, 'stack': 1,
     'req': {'level': 15}, 'bonus': {'hp': 10, 'attack': 0.08},
     'icon': {'shape': 'necklace', 'color': '#b8ff7a'}, 'desc': '蘊含森王生機的護符，提升生命與攻擊。'},

    {'id': 'emperor_claw', 'name': '皇蠍螯', 'type': 'material', 'rarity': 4, 'stack': 99,
     'icon': {'shape': 'horn', 'color': '#d99a3a'}, 'desc': '沙皇巨蠍的厚重金色巨螯。'},
    {'id': 'emperor_stinger', 'name': '皇蠍針', 'type': 'material', 'rarity': 4, 'stack': 99,
     'icon': {'shape': 'horn', 'color': '#ff6633'}, 'desc': '閃耀烈光的沙皇巨蠍尾針。'},
    {'id': 'emperor_dual', 'name': '皇蠍雙刃刀', 'type': 'weapon', 'slot': 'hand', 'rarity': 4, 'stack': 1, 'element': 'earth',
     'req': {'level': 16, 'dex': 8},
     'weapon': {'kind': 'dual', 'damage': 10, 'speed': 0.30, 'range': 2.5, 'element': 'earth',
                'look': {'blade': '#ff6633', 'handle': '#422610', 'guard': '#d99a3a', 'gem': '#ffee44'}},
     'icon': {'color': '#ff6633'}, 'desc': '以皇蠍針與皇蠍螯鍛造的高速雙刃刀。'},
    {'id': 'emperor_ring', 'name': '沙皇戰戒', 'type': 'accessory', 'slot': 'ring', 'rarity': 4, 'stack': 1,
     'req': {'level': 16}, 'bonus': {'attack': 0.14, 'defense': 0.06},
     'icon': {'shape': 'ring', 'color': '#ff6633'}, 'desc': '鑲嵌皇蠍針精華的戒指，攻守兼備。'},

    {'id': 'sphinx_stone', 'name': '砂岩塊', 'type': 'material', 'rarity': 3, 'stack': 99,
     'icon': {'shape': 'lump', 'color': '#d4b270'}, 'desc': '砂岩獅像身上剝落的古老雕刻石塊。'},
    {'id': 'sphinx_gem', 'name': '日輪晶', 'type': 'material', 'rarity': 3, 'stack': 99,
     'icon': {'shape': 'gem', 'color': '#ffe066'}, 'desc': '獅像額前日輪凝聚的金色太陽寶石。'},
    {'id': 'sphinx_sword', 'name': '日輪單手劍', 'type': 'weapon', 'slot': 'hand', 'rarity': 3, 'stack': 1, 'element': 'earth',
     'req': {'level': 14, 'str': 6},
     'weapon': {'kind': 'sword', 'damage': 13, 'speed': 0.40, 'range': 2.7, 'element': 'earth',
                'look': {'blade': '#ffe066', 'handle': '#3a668a', 'guard': '#d4b270', 'gem': '#70f2ff'}},
     'icon': {'color': '#ffe066'}, 'desc': '以日輪晶與砂岩塊鍛造的金色單手劍。'},
    {'id': 'sphinx_shield', 'name': '獅像方盾', 'type': 'shield', 'slot': 'offhand', 'armor': 0.05, 'weight': 6, 'rarity': 3, 'stack': 1,
     'element': 'earth', 'req': {'level': 14, 'vit': 6},
     'shield': {'block': 0.76, 'stamina': 18, 'look': {'blade': '#d4b270', 'handle': '#3a668a', 'guard': '#ffe066'}},
     'icon': {'shape': 'shield', 'color': '#d4b270'}, 'desc': '砂岩塊雕成的厚實土屬性方盾。'},

    {'id': 'croc_fang', 'name': '巨鱷牙', 'type': 'material', 'rarity': 3, 'stack': 99,
     'icon': {'shape': 'horn', 'color': '#f5f0dc'}, 'desc': '泥沼巨鱷無比鋒利的巨大鱷齒。'},
    {'id': 'croc_scale', 'name': '沼鱷甲', 'type': 'material', 'rarity': 3, 'stack': 99,
     'icon': {'shape': 'scale', 'color': '#2b422d'}, 'desc': '防水且堅硬的深綠沼澤鱷甲。'},
    {'id': 'croc_katana', 'name': '沼鱷長刃刀', 'type': 'weapon', 'slot': 'hand', 'rarity': 3, 'stack': 1, 'element': 'dark',
     'req': {'level': 14, 'dex': 6},
     'weapon': {'kind': 'katana', 'damage': 14, 'speed': 0.45, 'range': 2.9, 'element': 'dark',
                'look': {'blade': '#4f7a44', 'handle': '#1b291c', 'guard': '#66ffd9', 'gem': '#ffee44'}},
     'icon': {'color': '#4f7a44'}, 'desc': '以巨鱷牙磨製的暗屬性長刃刀。'},
    {'id': 'croc_backpack', 'name': '沼鱷背包', 'type': 'backpack', 'slot': 'back', 'bag': 27, 'rarity': 3, 'stack': 1,
     'req': {'level': 14},
     'icon': {'shape': 'backpack', 'color': '#2b422d'}, 'desc': '用防水沼鱷甲縫製的 27 格探險大背包。'},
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

    # 海岸鍛造
    {'result': {'id': 'coast_sword', 'count': 1}, 'needs': {'shark_tooth': 2, 'sea_pearl': 1, 'stick': 2}},
    {'result': {'id': 'coast_trident', 'count': 1}, 'needs': {'shark_tooth': 2, 'sea_pearl': 2, 'stick': 2}},
    {'result': {'id': 'coast_crossbow', 'count': 1}, 'needs': {'turtle_shell': 2, 'octo_ink': 2, 'stick': 2}},
    {'result': {'id': 'coast_helm', 'count': 1}, 'needs': {'turtle_shell': 2, 'sea_pearl': 1}},
    {'result': {'id': 'coast_chest', 'count': 1}, 'needs': {'turtle_shell': 3, 'sea_pearl': 2, 'ray_fin': 1}},
    {'result': {'id': 'coast_legs', 'count': 1}, 'needs': {'turtle_shell': 2, 'ray_fin': 2}},
    {'result': {'id': 'coast_boots', 'count': 1}, 'needs': {'ray_fin': 2, 'octo_ink': 2}},
    {'result': {'id': 'coast_shield', 'count': 1}, 'needs': {'turtle_shell': 3, 'sea_pearl': 1}},

    # 沙漠鍛造
    {'result': {'id': 'desert_sword', 'count': 1}, 'needs': {'dune_core': 1, 'amber_carapace': 2, 'stick': 2}},
    {'result': {'id': 'desert_katana', 'count': 1}, 'needs': {'scorp_stinger': 2, 'amber_carapace': 2, 'stick': 2}},
    {'result': {'id': 'desert_hammer', 'count': 1}, 'needs': {'dune_core': 2, 'sand_feather': 2, 'stick': 2}},
    {'result': {'id': 'desert_helm', 'count': 1}, 'needs': {'amber_carapace': 2, 'sand_pelt': 2}},
    {'result': {'id': 'desert_chest', 'count': 1}, 'needs': {'dune_core': 1, 'amber_carapace': 3, 'desert_hide': 2}},
    {'result': {'id': 'desert_legs', 'count': 1}, 'needs': {'desert_hide': 2, 'amber_carapace': 2}},
    {'result': {'id': 'desert_boots', 'count': 1}, 'needs': {'desert_hide': 2, 'sand_pelt': 2}},
    {'result': {'id': 'desert_shield', 'count': 1}, 'needs': {'amber_carapace': 3, 'dune_core': 1}},

    # 沼澤鍛造
    {'result': {'id': 'swamp_sword', 'count': 1}, 'needs': {'swamp_gem': 1, 'venom_sac': 2, 'stick': 2}},
    {'result': {'id': 'swamp_halberd', 'count': 1}, 'needs': {'swamp_gem': 2, 'mire_hide': 2, 'stick': 2}},
    {'result': {'id': 'swamp_sling', 'count': 1}, 'needs': {'marsh_feather': 3, 'mire_hide': 1, 'stick': 2}},
    {'result': {'id': 'swamp_helm', 'count': 1}, 'needs': {'mire_hide': 2, 'swamp_mud': 2}},
    {'result': {'id': 'swamp_chest', 'count': 1}, 'needs': {'swamp_gem': 1, 'mire_hide': 3, 'venom_sac': 1}},
    {'result': {'id': 'swamp_legs', 'count': 1}, 'needs': {'mire_hide': 2, 'swamp_mud': 2}},
    {'result': {'id': 'swamp_boots', 'count': 1}, 'needs': {'mire_hide': 2, 'marsh_feather': 2}},
    {'result': {'id': 'swamp_shield', 'count': 1}, 'needs': {'mire_hide': 2, 'swamp_mud': 2, 'swamp_gem': 1}},

    # A35 主角海龍鍛造
    {'result': {'id': 'abyss_greatsword', 'count': 1}, 'needs': {'abyss_scale': 3, 'abyss_pearl': 1, 'diamond': 1}},
    {'result': {'id': 'abyss_ring', 'count': 1}, 'needs': {'abyss_pearl': 2, 'abyss_scale': 1}},

    # A35 第二批鍛造
    {'result': {'id': 'whale_waraxe', 'count': 1}, 'needs': {'whale_plate': 3, 'leviathan_core': 1, 'iron_ingot': 2}},
    {'result': {'id': 'whale_shield', 'count': 1}, 'needs': {'whale_plate': 3, 'leviathan_core': 1}},
    {'result': {'id': 'kraken_flail', 'count': 1}, 'needs': {'kraken_tentacle': 2, 'kraken_ink': 2, 'iron_ingot': 2}},
    {'result': {'id': 'kraken_ring', 'count': 1}, 'needs': {'kraken_tentacle': 1, 'kraken_ink': 2}},
    {'result': {'id': 'lake_necklace', 'count': 1}, 'needs': {'lake_gem': 2, 'lake_fin': 2}},
    {'result': {'id': 'lake_rapier', 'count': 1}, 'needs': {'lake_gem': 1, 'lake_fin': 2, 'stick': 2}},
    {'result': {'id': 'hermit_fist', 'count': 1}, 'needs': {'hermit_claw': 2, 'hermit_shell': 1}},
    {'result': {'id': 'hermit_shield', 'count': 1}, 'needs': {'hermit_shell': 3, 'hermit_claw': 1}},

    # A35 第三批鍛造
    {'result': {'id': 'stag_halberd', 'count': 1}, 'needs': {'stag_antler': 3, 'stag_moss': 1, 'stick': 2}},
    {'result': {'id': 'stag_crown', 'count': 1}, 'needs': {'stag_moss': 2, 'stag_antler': 1}},
    {'result': {'id': 'emperor_dual', 'count': 1}, 'needs': {'emperor_stinger': 2, 'emperor_claw': 2}},
    {'result': {'id': 'emperor_ring', 'count': 1}, 'needs': {'emperor_stinger': 2, 'emperor_claw': 1}},
    {'result': {'id': 'sphinx_sword', 'count': 1}, 'needs': {'sphinx_gem': 2, 'sphinx_stone': 2, 'stick': 2}},
    {'result': {'id': 'sphinx_shield', 'count': 1}, 'needs': {'sphinx_stone': 3, 'sphinx_gem': 1}},
    {'result': {'id': 'croc_katana', 'count': 1}, 'needs': {'croc_fang': 2, 'croc_scale': 2, 'stick': 2}},
    {'result': {'id': 'croc_backpack', 'count': 1}, 'needs': {'croc_scale': 3, 'croc_fang': 1}},
]

A32_SELL = {
    'forest_sap': 2, 'forest_fur': 2, 'forest_feather': 2,
    'mantis_blade': 5, 'forest_antler': 6, 'ancient_bark': 12, 'truffle_chunk': 6,
    'forest_sword': 22, 'forest_dual': 20, 'forest_bow': 24, 'forest_spear': 34,
    'forest_helm': 24, 'forest_chest': 36, 'forest_legs': 26, 'forest_boots': 20, 'forest_shield': 28,
    'sea_pearl': 6, 'turtle_shell': 5, 'octo_ink': 2, 'ray_fin': 5, 'shark_tooth': 12, 'sea_fillet': 2,
    'coast_sword': 28, 'coast_trident': 36, 'coast_crossbow': 28,
    'coast_helm': 26, 'coast_chest': 40, 'coast_legs': 28, 'coast_boots': 24, 'coast_shield': 30,
    'sand_pelt': 2, 'sand_feather': 2, 'desert_hide': 5, 'amber_carapace': 6, 'scorp_stinger': 6, 'dune_core': 12, 'cactus_fruit': 2,
    'desert_sword': 32, 'desert_katana': 34, 'desert_hammer': 42,
    'desert_helm': 28, 'desert_chest': 44, 'desert_legs': 30, 'desert_boots': 26, 'desert_shield': 34,
    'swamp_mud': 2, 'marsh_feather': 2, 'mire_hide': 5, 'venom_sac': 6, 'swamp_gem': 12,
    'swamp_sword': 34, 'swamp_halberd': 44, 'swamp_sling': 26,
    'swamp_helm': 30, 'swamp_chest': 46, 'swamp_legs': 32, 'swamp_boots': 28, 'swamp_shield': 36,
    'abyss_scale': 28, 'abyss_pearl': 32, 'abyss_greatsword': 68, 'abyss_ring': 58,
    'whale_plate': 26, 'leviathan_core': 30, 'whale_waraxe': 64, 'whale_shield': 60,
    'kraken_tentacle': 14, 'kraken_ink': 12, 'kraken_flail': 52, 'kraken_ring': 48,
    'lake_fin': 13, 'lake_gem': 14, 'lake_necklace': 46, 'lake_rapier': 44,
    'hermit_shell': 13, 'hermit_claw': 14, 'hermit_fist': 38, 'hermit_shield': 44,
    'stag_antler': 26, 'stag_moss': 28, 'stag_halberd': 62, 'stag_crown': 54,
    'emperor_claw': 28, 'emperor_stinger': 30, 'emperor_dual': 60, 'emperor_ring': 58,
    'sphinx_stone': 13, 'sphinx_gem': 15, 'sphinx_sword': 46, 'sphinx_shield': 46,
    'croc_fang': 14, 'croc_scale': 13, 'croc_katana': 46, 'croc_backpack': 48,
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
    {
        'id': 'cook_sea_stew', 'name': '鮮魚海湯',
        'ingredients': [{'id': 'sea_fillet', 'count': 2}, {'id': 'rock_salt', 'count': 1}, {'id': 'wild_herb', 'count': 1}],
        'station': 'pot', 'food': 6, 'heal': 5,
        'effects': [{'type': 'regen', 'value': 2, 'duration': 60}],
        'rarity': 1, 'unlock': 'discover',
        'desc': '用新鮮海魚與海鹽熬煮的清甜魚湯，暖身補血。',
        'dex': '魚肉富含優質蛋白質與 Omega-3 脂肪酸，有助腦部與視力發展。',
    },
    {
        'id': 'cook_pearl_roll', 'name': '海味壽司',
        'ingredients': [{'id': 'sea_fillet', 'count': 1}, {'id': 'wheat_ear', 'count': 1}, {'id': 'fresh_egg', 'count': 1}],
        'station': 'campfire', 'food': 6, 'heal': 4,
        'effects': [{'type': 'xp', 'value': 20, 'duration': 180}],
        'rarity': 2, 'unlock': 'discover',
        'desc': '將鮮海魚與煎蛋捲入穀餅中的海岸便當，經驗加成！',
        'dex': '魚肉搭配雞蛋與澱粉，能同時補充蛋白質與日常活動所需能量。',
    },
    {
        'id': 'cook_cactus_juice', 'name': '沙果冰茶',
        'ingredients': [{'id': 'cactus_fruit', 'count': 2}, {'id': 'honey_pot', 'count': 1}, {'id': 'wild_herb', 'count': 1}],
        'station': 'pot', 'food': 4, 'heal': 4,
        'effects': [{'type': 'heat', 'value': 30, 'duration': 180}],
        'rarity': 1, 'unlock': 'discover',
        'desc': '仙人果榨汁加入蜂蜜的冰涼飲品，在沙漠對抗酷熱！',
        'dex': '沙漠水果富含維生素C與水分，高溫流汗時補充特別有益。',
    },
    {
        'id': 'cook_cactus_jam', 'name': '沙果蜜餅',
        'ingredients': [{'id': 'cactus_fruit', 'count': 1}, {'id': 'wheat_ear', 'count': 2}, {'id': 'fresh_milk', 'count': 1}],
        'station': 'campfire', 'food': 6, 'heal': 4,
        'effects': [{'type': 'stamina', 'value': 22, 'duration': 150}],
        'rarity': 2, 'unlock': 'discover',
        'desc': '抹上仙人果醬的香酥烤餅，補充長途旅行體力。',
        'dex': '果糖與全麥碳水化合物結合，能快速補充運動後消耗的能量。',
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
