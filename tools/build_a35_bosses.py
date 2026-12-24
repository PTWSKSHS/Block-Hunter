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


def build_armored_leviathan():
    # 深海巨獸（大海 giant）：像鯨魚加鎧甲，44 部位，無腳，背甲與頭眼在高處
    c1, c2, c3, c4, eye = '#1c344d', '#8ab8d6', '#33597a', '#66f2ff', '#99ffff'
    parts = [
        bp('body', [1.45, 1.05, 1.95], [0, 0.85, 0.1], c1, shape='sphere', anim='bob'),
        bp('armor_top', [1.22, 0.28, 1.65], [0, 0.48, 0.05], c2, shape='box', parent='body', brk='dorsal'),
        bp('armor_L', [0.22, 0.56, 1.4], [-0.74, 0.12, 0.05], c2, shape='box', parent='body'),
        bp('armor_R', [0.22, 0.56, 1.4], [0.74, 0.12, 0.05], c2, shape='box', parent='body'),
        bp('belly', [1.15, 0.34, 1.65], [0, -0.4, 0.08], c3, shape='box', parent='body'),
        bp('head', [1.24, 0.86, 1.15], [0, 0.12, 1.25], c1, shape='box', anim='headLook', parent='body'),
        bp('brow_plate', [1.28, 0.28, 0.98], [0, 0.42, 0.04], c2, shape='box', parent='head', brk='brow'),
        bp('ram_horn', [0.36, 0.34, 0.65], [0, 0.08, 0.72], c4, shape='cone', rot=[90, 0, 0], glow=True, parent='head', brk='brow'),
        bp('jaw', [1.04, 0.26, 0.98], [0, -0.34, 0.08], c3, shape='box', parent='head'),
        bp('eyeL', [0.16, 0.16, 0.08], [-0.58, 0.14, 0.22], eye, shape='sphere', glow=True, parent='head'),
        bp('eyeR', [0.16, 0.16, 0.08], [0.58, 0.14, 0.22], eye, shape='sphere', glow=True, parent='head'),
        bp('blowhole', [0.36, 0.28, 0.36], [0, 0.64, 0.35], c4, shape='cylinder', top=0.7, glow=True, parent='body', brk='dorsal'),
        bp('dorsal_fin', [0.16, 0.68, 0.54], [0, 0.74, -0.25], c2, shape='cone', rot=[-24, 0, 0], parent='body', brk='dorsal'),
        bp('ridge1', [0.32, 0.22, 0.32], [0, 0.62, 0.72], c4, shape='cone', glow=True, parent='body'),
        bp('ridge2', [0.28, 0.2, 0.3], [0, 0.6, -0.62], c4, shape='cone', glow=True, parent='body'),
        bp('pectL', [1.1, 0.12, 0.64], [-1.04, -0.1, 0.42], c2, shape='box', rot=[0, 18, 12], anim='wingFlap', parent='body'),
        bp('pectR', [1.1, 0.12, 0.64], [1.04, -0.1, 0.42], c2, shape='box', rot=[0, -18, -12], anim='wingFlap', parent='body'),
        bp('pect_trimL', [0.95, 0.08, 0.18], [-0.08, 0.06, 0.24], c4, shape='box', glow=True, parent='pectL'),
        bp('pect_trimR', [0.95, 0.08, 0.18], [0.08, 0.06, 0.24], c4, shape='box', glow=True, parent='pectR'),
        bp('seg2', [1.1, 0.82, 0.95], [0, 0.04, -1.08], c1, shape='sphere', anim='bob', phase=0.15, parent='body'),
        bp('armor2', [0.92, 0.22, 0.76], [0, 0.42, 0], c2, shape='box', parent='seg2'),
        bp('seg3', [0.76, 0.58, 0.88], [0, 0.02, -0.78], c3, shape='sphere', anim='tailWag', parent='seg2'),
        bp('tail_stem', [0.46, 0.38, 0.78], [0, 0.02, -0.7], c1, shape='cylinder', top=0.7, rot=[90, 0, 0], anim='tailWag', parent='seg3', brk='tail'),
        bp('flukeL', [0.98, 0.12, 0.56], [-0.52, 0.02, -0.3], c2, shape='box', rot=[0, 24, 0], anim='tailWag', parent='tail_stem', brk='tail'),
        bp('flukeR', [0.98, 0.12, 0.56], [0.52, 0.02, -0.3], c2, shape='box', rot=[0, -24, 0], anim='tailWag', parent='tail_stem', brk='tail'),
        bp('fluke_gem', [0.24, 0.18, 0.28], [0, 0.08, -0.2], c4, shape='sphere', glow=True, parent='tail_stem', brk='tail'),
    ]
    # 補齊冰鯨甲鉚釘與護板達 40+ 部位
    for idx, zoff in enumerate((0.6, 0.2, -0.2, -0.6)):
        parts.append(bp(f'studL{idx}', [0.12, 0.14, 0.14], [-0.54, 0.56, zoff], c4, shape='sphere', glow=True, parent='body'))
        parts.append(bp(f'studR{idx}', [0.12, 0.14, 0.14], [0.54, 0.56, zoff], c4, shape='sphere', glow=True, parent='body'))
    for idx, xoff in enumerate((-0.42, -0.14, 0.14, 0.42)):
        parts.append(bp(f'toothL{idx}', [0.08, 0.18, 0.08], [xoff, -0.16, 0.52], '#ffffff', shape='cone', rot=[180, 0, 0], parent='head'))
        parts.append(bp(f'toothR{idx}', [0.08, 0.18, 0.08], [xoff, 0.12, 0.44], '#ffffff', shape='cone', parent='jaw'))
    return {'radius': 2.1, 'height': 1.85, 'parts': parts}


def build_kraken_titan():
    # 深淵巨蛸（大海 large）：高聳雷紋頭冠＋8 條長短觸手，42 部位，無腳
    c1, c2, c3, c4, eye = '#342854', '#5c468c', '#f5d742', '#70e8ff', '#ffe847'
    parts = [
        bp('mantle', [1.15, 1.35, 1.15], [0, 1.25, 0], c1, shape='sphere', anim='bob'),
        bp('crown', [0.84, 0.68, 0.84], [0, 0.72, -0.05], c2, shape='cone', parent='mantle', brk='crown'),
        bp('crown_gem', [0.32, 0.38, 0.32], [0, 0.45, 0.2], c3, shape='sphere', glow=True, parent='mantle', brk='crown'),
        bp('collar', [1.22, 0.34, 1.22], [0, -0.45, 0], c2, shape='cylinder', top=0.9, parent='mantle'),
        bp('eyeL', [0.22, 0.22, 0.12], [-0.42, -0.18, 0.52], eye, shape='sphere', glow=True, parent='mantle'),
        bp('eyeR', [0.22, 0.22, 0.12], [0.42, -0.18, 0.52], eye, shape='sphere', glow=True, parent='mantle'),
        bp('browL', [0.28, 0.1, 0.14], [-0.42, -0.04, 0.54], c3, shape='box', glow=True, parent='mantle'),
        bp('browR', [0.28, 0.1, 0.14], [0.42, -0.04, 0.54], c3, shape='box', glow=True, parent='mantle'),
        bp('beak', [0.28, 0.24, 0.34], [0, -0.46, 0.48], c4, shape='cone', rot=[110, 0, 0], parent='mantle'),
        bp('finL', [0.58, 0.12, 0.46], [-0.66, 0.38, -0.1], c2, shape='box', rot=[0, 0, 22], anim='wingFlap', parent='mantle'),
        bp('finR', [0.58, 0.12, 0.46], [0.66, 0.38, -0.1], c2, shape='box', rot=[0, 0, -22], anim='wingFlap', parent='mantle'),
    ]
    # 8 條觸手（每條 4 節＝32 部位，總共 43 部位）
    angles = [(-0.55, 0.55, 'armL'), (0.55, 0.55, 'armR'), (-0.75, 0.18, 'armL'), (0.75, 0.18, 'armR'),
              (-0.68, -0.3, None), (0.68, -0.3, None), (-0.36, -0.68, None), (0.36, -0.68, None)]
    for idx, (ax, az, bkey) in enumerate(angles):
        anim_t = 'wingFlap' if abs(ax) > 0.5 else 'tailWag'
        base_id = f'tent{idx}_0'
        parts.append(bp(base_id, [0.24, 0.48, 0.24], [ax, 0.52, az], c1, shape='cylinder', top=0.82, rot=[az*25, 0, -ax*25], anim=anim_t, phase=(idx%4)*0.2, brk=bkey))
        parts.append(bp(f'tent{idx}_1', [0.2, 0.44, 0.2], [ax*0.25, -0.38, az*0.25], c2, shape='cylinder', top=0.78, rot=[az*18, 0, -ax*18], parent=base_id, brk=bkey))
        parts.append(bp(f'tent{idx}_2', [0.16, 0.38, 0.16], [ax*0.22, -0.34, az*0.22], c1, shape='cone', rot=[160 if az>=0 else -160, 0, 0], parent=f'tent{idx}_1', brk=bkey))
        parts.append(bp(f'suck{idx}', [0.1, 0.1, 0.1], [0, -0.14, 0.12 if az>=0 else -0.12], c3, shape='sphere', glow=True, parent=f'tent{idx}_1'))
    return {'radius': 1.65, 'height': 2.0, 'parts': parts}


def build_lake_plesiosaur():
    # 碧湖水龍（大湖 large）：長脖子蛇頸水龍，42 部位，無腳
    c1, c2, c3, c4, eye = '#237878', '#52e0c4', '#b8fff0', '#164d4d', '#ffff88'
    parts = [
        bp('body', [0.95, 0.72, 1.35], [0, 0.65, 0], c1, shape='sphere', anim='bob'),
        bp('belly', [0.76, 0.24, 1.15], [0, -0.28, 0], c3, shape='box', parent='body'),
        bp('back_crest1', [0.12, 0.32, 0.28], [0, 0.42, 0.28], c2, shape='cone', glow=True, parent='body'),
        bp('back_crest2', [0.12, 0.36, 0.28], [0, 0.44, -0.05], c2, shape='cone', glow=True, parent='body'),
        bp('back_crest3', [0.1, 0.28, 0.24], [0, 0.38, -0.38], c2, shape='cone', glow=True, parent='body'),
        # 5 節高舉長脖子
        bp('neck1', [0.42, 0.48, 0.42], [0, 0.34, 0.56], c1, shape='cylinder', top=0.88, rot=[22, 0, 0], parent='body'),
        bp('neck2', [0.36, 0.48, 0.36], [0, 0.4, 0.08], c1, shape='cylinder', top=0.88, rot=[12, 0, 0], parent='neck1'),
        bp('neck3', [0.32, 0.48, 0.32], [0, 0.42, 0.04], c4, shape='cylinder', top=0.88, rot=[4, 0, 0], parent='neck2'),
        bp('neck4', [0.28, 0.44, 0.28], [0, 0.4, 0.04], c1, shape='cylinder', top=0.88, rot=[14, 0, 0], parent='neck3'),
        bp('head', [0.44, 0.34, 0.62], [0, 0.28, 0.22], c1, shape='box', anim='headLook', parent='neck4'),
        bp('snout', [0.3, 0.2, 0.38], [0, -0.04, 0.42], c4, shape='box', parent='head'),
        bp('jaw', [0.26, 0.12, 0.36], [0, -0.18, 0.38], c3, shape='box', parent='head'),
        bp('crestL', [0.08, 0.34, 0.22], [-0.14, 0.24, -0.1], c2, shape='cone', rot=[-35, 0, 16], glow=True, parent='head', brk='crest'),
        bp('crestR', [0.08, 0.34, 0.22], [0.14, 0.24, -0.1], c2, shape='cone', rot=[-35, 0, -16], glow=True, parent='head', brk='crest'),
        bp('eyeL', [0.1, 0.1, 0.06], [-0.2, 0.06, 0.16], eye, shape='sphere', glow=True, parent='head'),
        bp('eyeR', [0.1, 0.1, 0.06], [0.2, 0.06, 0.16], eye, shape='sphere', glow=True, parent='head'),
        # 4 片水鰭（無腳）
        bp('finFL', [0.82, 0.08, 0.4], [-0.74, -0.12, 0.36], c2, shape='box', rot=[0, 22, 10], anim='wingFlap', parent='body', brk='finL'),
        bp('finFR', [0.82, 0.08, 0.4], [0.74, -0.12, 0.36], c2, shape='box', rot=[0, -22, -10], anim='wingFlap', parent='body'),
        bp('finBL', [0.68, 0.07, 0.34], [-0.62, -0.14, -0.4], c2, shape='box', rot=[0, 18, 12], anim='wingFlap', phase=0.4, parent='body'),
        bp('finBR', [0.68, 0.07, 0.34], [0.62, -0.14, -0.4], c2, shape='box', rot=[0, -18, -12], anim='wingFlap', phase=0.4, parent='body'),
        # 尾巴
        bp('tail1', [0.46, 0.38, 0.68], [0, -0.02, -0.84], c1, shape='sphere', anim='tailWag', parent='body', brk='tail'),
        bp('tail2', [0.3, 0.26, 0.64], [0, -0.02, -0.56], c4, shape='sphere', anim='tailWag', parent='tail1', brk='tail'),
        bp('tail3', [0.18, 0.18, 0.56], [0, 0, -0.52], c2, shape='cone', rot=[-90, 0, 0], anim='tailWag', parent='tail2', brk='tail'),
        bp('tail_fin', [0.06, 0.34, 0.42], [0, 0.16, -0.18], c2, shape='box', glow=True, parent='tail3', brk='tail'),
    ]
    # 頸部與側腹發光斑紋（補齊 >= 40 部位）
    for i, nid in enumerate(('neck1', 'neck2', 'neck3', 'neck4')):
        parts.append(bp(f'n_fin{i}', [0.06, 0.24, 0.18], [0, 0, -0.22], c2, shape='cone', rot=[-60, 0, 0], glow=True, parent=nid))
        parts.append(bp(f'n_gemL{i}', [0.08, 0.14, 0.08], [-0.18, 0, 0], c3, shape='sphere', glow=True, parent=nid))
        parts.append(bp(f'n_gemR{i}', [0.08, 0.14, 0.08], [0.18, 0, 0], c3, shape='sphere', glow=True, parent=nid))
    for i, zoff in enumerate((0.3, 0, -0.3)):
        parts.append(bp(f'flankL{i}', [0.08, 0.18, 0.2], [-0.46, 0.12, zoff], c2, shape='sphere', glow=True, parent='body'))
        parts.append(bp(f'flankR{i}', [0.08, 0.18, 0.2], [0.46, 0.12, zoff], c2, shape='sphere', glow=True, parent='body'))
    return {'radius': 1.5, 'height': 1.9, 'parts': parts}


def build_titan_hermit():
    # 巨螯寄蟹（海岸陸地 large）：巨大螺旋海螺殼＋右巨螯＋左副螯＋6 步足，42 部位
    c1, c2, c3, c4, eye = '#c74b32', '#f2a463', '#f5dec2', '#4a9ec7', '#7affff'
    parts = [
        bp('body', [0.92, 0.52, 0.96], [0, 0.44, 0.18], c1, shape='box', anim='bob'),
        bp('head_plate', [0.74, 0.22, 0.42], [0, 0.26, 0.36], c2, shape='box', parent='body'),
        bp('eyeStalkL', [0.08, 0.26, 0.08], [-0.22, 0.36, 0.44], c1, shape='cylinder', top=0.8, rot=[15, 0, -10], parent='body'),
        bp('eyeStalkR', [0.08, 0.26, 0.08], [0.22, 0.36, 0.44], c1, shape='cylinder', top=0.8, rot=[15, 0, 10], parent='body'),
        bp('eyeL', [0.14, 0.14, 0.14], [0, 0.16, 0], eye, shape='sphere', glow=True, parent='eyeStalkL'),
        bp('eyeR', [0.14, 0.14, 0.14], [0, 0.16, 0], eye, shape='sphere', glow=True, parent='eyeStalkR'),
        bp('mouth', [0.42, 0.16, 0.2], [0, -0.04, 0.52], c2, shape='box', parent='body'),
        # 巨大螺旋螺殼（7 層組成）
        bp('shell1', [1.28, 1.05, 1.24], [0, 0.56, -0.34], c3, shape='sphere', parent='body', brk='shell'),
        bp('shell2', [1.02, 0.86, 1.02], [-0.14, 0.36, -0.36], c4, shape='sphere', parent='shell1', brk='shell'),
        bp('shell3', [0.76, 0.68, 0.76], [-0.24, 0.26, -0.28], c3, shape='sphere', parent='shell2', brk='shell'),
        bp('shell4', [0.52, 0.52, 0.52], [-0.24, 0.22, -0.22], c4, shape='cone', rot=[-35, 0, 28], parent='shell3', brk='shell'),
        bp('shell_rim', [1.14, 0.22, 0.52], [0, -0.3, 0.46], c2, shape='box', parent='shell1'),
        # 右巨螯（特大）
        bp('armR', [0.34, 0.28, 0.56], [0.64, 0.04, 0.46], c1, shape='box', rot=[0, -24, 0], parent='body', brk='clawR'),
        bp('clawR_palm', [0.56, 0.46, 0.68], [0.16, 0.04, 0.52], c2, shape='sphere', parent='armR', brk='clawR'),
        bp('clawR_top', [0.34, 0.2, 0.54], [0, 0.16, 0.44], c1, shape='cone', rot=[90, 0, 0], parent='clawR_palm', brk='clawR'),
        bp('clawR_bot', [0.3, 0.16, 0.48], [0, -0.14, 0.42], c3, shape='cone', rot=[90, 0, 0], parent='clawR_palm', brk='clawR'),
        # 左副螯
        bp('armL', [0.24, 0.22, 0.44], [-0.56, 0.04, 0.42], c1, shape='box', rot=[0, 24, 0], parent='body', brk='clawL'),
        bp('clawL_palm', [0.36, 0.3, 0.46], [-0.12, 0.02, 0.38], c2, shape='sphere', parent='armL', brk='clawL'),
        bp('clawL_pin', [0.2, 0.14, 0.36], [0, 0.06, 0.32], c1, shape='cone', rot=[90, 0, 0], parent='clawL_palm', brk='clawL'),
    ]
    # 6 隻步足（每隻 2 節＝12 部位）+ 殼刺裝飾（9 部位）＝ 40 部位
    for idx, zoff in enumerate((0.36, 0.12, -0.12)):
        ph = 0 if idx % 2 == 0 else 0.5
        parts.append(bp(f'legL{idx}', [0.16, 0.42, 0.16], [-0.58, 0.24, zoff], c1, shape='cylinder', top=0.75, rot=[0, 0, 38], anim='legSwing', phase=ph))
        parts.append(bp(f'tipL{idx}', [0.12, 0.26, 0.12], [-0.1, -0.24, 0], c2, shape='cone', rot=[180, 0, -25], parent=f'legL{idx}'))
        parts.append(bp(f'legR{idx}', [0.16, 0.42, 0.16], [0.58, 0.24, zoff], c1, shape='cylinder', top=0.75, rot=[0, 0, -38], anim='legSwing', phase=0.5-ph))
        parts.append(bp(f'tipR{idx}', [0.12, 0.26, 0.12], [0.1, -0.24, 0], c2, shape='cone', rot=[180, 0, 25], parent=f'legR{idx}'))
    for idx in range(9):
        ang = -0.5 + idx * 0.12
        parts.append(bp(f'spike{idx}', [0.12, 0.24, 0.12], [ang, 0.46, -0.2 + (idx%3)*0.22], c4, shape='cone', rot=[-25, 0, -ang*20], parent='shell1'))
    return {'radius': 1.55, 'height': 1.75, 'parts': parts}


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
    {
        'id': 'armoredleviathan', 'name': '鐵甲巨鯨', 'size': 'giant', 'biome': 'coast', 'time': 'any',
        'swim': True, 'water': 'sea', 'flying': False,
        'scale': 3.1, 'hp': 2400, 'speed': 3.6, 'aggroRange': 30, 'element': 'ice', 'rageColor': '#66f2ff',
        'enrageAt': 0.5, 'fleeAt': 0, 'respawnDays': 3, 'nestDistance': [1500, 3200],
        'model': build_armored_leviathan(),
        'breakable': {
            'brow': {'name': '鯨額甲', 'hp': 250, 'drop': 'whale_plate'},
            'dorsal': {'name': '冰脊甲', 'hp': 240, 'drop': 'whale_plate'},
            'tail': {'name': '巨鯨尾', 'hp': 220, 'drop': 'leviathan_core'},
        },
        'attacks': [
            {'type': 'bite', 'name': '冰鯨重撞', 'damage': 13, 'range': 4.4, 'angle': 70, 'windup': 0.75, 'cooldown': 2.6, 'maxDist': 5.5, 'recover': 0.9, 'announce': False},
            {'type': 'charge', 'name': '巨鯨衝岸', 'element': 'ice', 'damage': 18, 'speed': 17, 'duration': 1.2, 'windup': 0.95, 'cooldown': 6.2, 'minDist': 6, 'maxDist': 32, 'recover': 1.2},
            {'type': 'tailSwipe', 'name': '巨尾拍浪', 'damage': 14, 'radius': 6.5, 'windup': 0.85, 'cooldown': 5.0, 'maxDist': 6.2, 'recover': 1.0, 'needPart': 'tail'},
            {'type': 'breath', 'name': '極寒水柱', 'element': 'ice', 'damage': 6, 'range': 13, 'angle': 32, 'duration': 2.1, 'windup': 1.0, 'cooldown': 8.2, 'maxDist': 13, 'recover': 1.2},
            {'type': 'rain', 'name': '冰雹浪潮', 'element': 'ice', 'damage': 10, 'count': 8, 'spread': 10, 'radius': 2.6, 'windup': 1.15, 'delay': 0.85, 'cooldown': 10.5, 'maxDist': 30, 'recover': 1.3, 'enragedOnly': True},
            {'type': 'roar', 'name': '深海鯨鳴', 'damage': 6, 'radius': 12, 'knock': 19, 'windup': 0.85, 'cooldown': 11.5, 'maxDist': 11, 'recover': 1.0, 'enragedOnly': True},
        ],
        'carve': [['whale_plate', 0.85], ['leviathan_core', 0.7], ['ice_crystal', 0.7]], 'carveTimes': 4,
        'desc': '披覆厚重冰鋼鎧甲的深海巨鯨，會衝上海岸並噴吐極寒水柱。',
    },
    {
        'id': 'krakentitan', 'name': '深淵巨蛸', 'size': 'large', 'biome': 'coast', 'time': 'any',
        'swim': True, 'water': 'sea', 'flying': False,
        'scale': 2.1, 'hp': 820, 'speed': 3.4, 'aggroRange': 25, 'element': 'thunder', 'rageColor': '#ffe847',
        'enrageAt': 0.5, 'fleeAt': 0, 'respawnDays': 2, 'nestDistance': [900, 2200],
        'model': build_kraken_titan(),
        'breakable': {
            'crown': {'name': '雷蛸冠', 'hp': 130, 'drop': 'kraken_tentacle'},
            'armL': {'name': '左雷觸', 'hp': 110, 'drop': 'kraken_tentacle'},
            'armR': {'name': '右雷觸', 'hp': 110, 'drop': 'kraken_ink'},
        },
        'attacks': [
            {'type': 'bite', 'name': '觸手重擊', 'damage': 8, 'range': 3.6, 'angle': 65, 'windup': 0.7, 'cooldown': 2.5, 'maxDist': 4.5, 'recover': 0.9, 'announce': False},
            {'type': 'charge', 'name': '雷浪突進', 'element': 'thunder', 'damage': 11, 'speed': 14, 'duration': 1.1, 'windup': 0.85, 'cooldown': 6.0, 'minDist': 5, 'maxDist': 24, 'recover': 1.1},
            {'type': 'tailSwipe', 'name': '八腕橫掃', 'element': 'thunder', 'damage': 9, 'radius': 5.8, 'windup': 0.85, 'cooldown': 5.0, 'maxDist': 5.5, 'recover': 1.0},
            {'type': 'projectile', 'name': '雷電墨彈', 'element': 'thunder', 'damage': 7, 'count': 3, 'spread': 5, 'radius': 2.0, 'size': 0.85, 'windup': 0.9, 'cooldown': 6.5, 'minDist': 5, 'maxDist': 24, 'recover': 0.9},
            {'type': 'rain', 'name': '落雷狂潮', 'element': 'thunder', 'damage': 8, 'count': 6, 'spread': 8, 'radius': 2.2, 'windup': 1.1, 'delay': 0.75, 'cooldown': 10, 'maxDist': 26, 'recover': 1.2, 'enragedOnly': True},
        ],
        'carve': [['kraken_tentacle', 0.75], ['kraken_ink', 0.7], ['thunder_crystal', 0.5]], 'carveTimes': 3,
        'desc': '揮舞八條帶電觸手的深海大章魚，會噴射雷電墨彈並衝向岸邊。',
    },
    {
        'id': 'lakeplesiosaur', 'name': '碧湖水龍', 'size': 'large', 'biome': 'grass', 'time': 'any',
        'swim': True, 'water': 'lake', 'flying': False,
        'scale': 2.0, 'hp': 760, 'speed': 3.5, 'aggroRange': 24, 'element': 'water', 'rageColor': '#52e0c4',
        'enrageAt': 0.5, 'fleeAt': 0.1, 'respawnDays': 2, 'nestDistance': [900, 2200],
        'model': build_lake_plesiosaur(),
        'breakable': {
            'crest': {'name': '碧湖冠', 'hp': 120, 'drop': 'lake_fin'},
            'finL': {'name': '左水鰭', 'hp': 110, 'drop': 'lake_fin'},
            'tail': {'name': '水龍尾', 'hp': 110, 'drop': 'lake_gem'},
        },
        'attacks': [
            {'type': 'bite', 'name': '長頸突咬', 'damage': 7, 'range': 3.6, 'angle': 60, 'windup': 0.7, 'cooldown': 2.5, 'maxDist': 4.5, 'recover': 0.9, 'announce': False},
            {'type': 'charge', 'name': '破浪撲岸', 'element': 'water', 'damage': 10, 'speed': 14, 'duration': 1.1, 'windup': 0.85, 'cooldown': 6.0, 'minDist': 5, 'maxDist': 22, 'recover': 1.1},
            {'type': 'tailSwipe', 'name': '湖尾橫掃', 'damage': 8, 'radius': 5.6, 'windup': 0.8, 'cooldown': 5.0, 'maxDist': 5.2, 'recover': 1.0, 'needPart': 'tail'},
            {'type': 'breath', 'name': '碧流吐息', 'element': 'water', 'damage': 4, 'range': 10, 'angle': 30, 'duration': 2.0, 'windup': 0.95, 'cooldown': 8.0, 'maxDist': 10, 'recover': 1.2},
            {'type': 'rain', 'name': '湖雨彈幕', 'element': 'water', 'damage': 7, 'count': 6, 'spread': 8, 'radius': 2.2, 'windup': 1.1, 'delay': 0.75, 'cooldown': 10, 'maxDist': 25, 'recover': 1.2, 'enragedOnly': True},
        ],
        'carve': [['lake_fin', 0.75], ['lake_gem', 0.65], ['dew_drop', 0.6]], 'carveTimes': 3,
        'desc': '棲息在廣闊大湖的長頸水龍，平常在湖面游弋，受驚時會衝上湖岸。',
    },
    {
        'id': 'titanhermit', 'name': '巨螯寄蟹', 'size': 'large', 'biome': 'coast', 'time': 'any',
        'flying': False,
        'scale': 2.0, 'hp': 800, 'speed': 2.9, 'aggroRange': 22, 'element': 'water', 'rageColor': '#f2a463',
        'enrageAt': 0.5, 'fleeAt': 0.1, 'respawnDays': 2, 'nestDistance': [900, 2200],
        'model': build_titan_hermit(),
        'breakable': {
            'shell': {'name': '巨螺殼', 'hp': 150, 'drop': 'hermit_shell'},
            'clawR': {'name': '巨螯鉗', 'hp': 130, 'drop': 'hermit_claw'},
            'clawL': {'name': '副螯鉗', 'hp': 110, 'drop': 'hermit_claw'},
        },
        'attacks': [
            {'type': 'bite', 'name': '巨螯夾擊', 'damage': 8, 'range': 3.4, 'angle': 65, 'windup': 0.7, 'cooldown': 2.6, 'maxDist': 4.2, 'recover': 0.9, 'announce': False},
            {'type': 'slam', 'name': '重殼壓擊', 'element': 'water', 'damage': 10, 'radius': 4.8, 'offset': 3.0, 'windup': 0.9, 'cooldown': 5.5, 'maxDist': 6, 'recover': 1.1},
            {'type': 'charge', 'name': '橫行衝撞', 'damage': 10, 'speed': 13, 'duration': 1.0, 'windup': 0.85, 'cooldown': 6.0, 'minDist': 5, 'maxDist': 20, 'recover': 1.1},
            {'type': 'stomp', 'name': '沙灘震踏', 'damage': 9, 'radius': 5.8, 'windup': 0.9, 'cooldown': 6.5, 'maxDist': 6, 'recover': 1.2},
            {'type': 'roar', 'name': '海潮威嚇', 'damage': 5, 'radius': 9, 'knock': 15, 'windup': 0.8, 'cooldown': 11, 'maxDist': 8, 'recover': 1.0, 'enragedOnly': True},
        ],
        'carve': [['hermit_shell', 0.75], ['hermit_claw', 0.7], ['sea_pearl', 0.6]], 'carveTimes': 3,
        'desc': '背負巨大螺旋海螺殼的沙灘巨蟹，右螯無比厚重能夾碎岩石。',
    },
]
