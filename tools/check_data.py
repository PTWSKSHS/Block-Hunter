# 檢查 data/story/*.json 與 data/cooking.json（若存在）是否符合 HANDOFF_ANTIGRAVITY.md 規格六、規格七
import glob
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def load_known_ids():
    # 從 data/items.json、src/engine/blocks.js 與 data/monsters.json 讀取既有 ID
    items_path = os.path.join(ROOT, 'data', 'items.json')
    items_data = json.load(open(items_path, encoding='utf-8'))['items']
    item_ids = {x['id'] for x in items_data}

    blocks_path = os.path.join(ROOT, 'src', 'engine', 'blocks.js')
    blocks_src = open(blocks_path, encoding='utf-8').read()
    for m in re.finditer(r"add\([^,]+,\s*'([^']+)'", blocks_src):
        item_ids.add(m.group(1))

    monsters_path = os.path.join(ROOT, 'data', 'monsters.json')
    monsters_data = json.load(open(monsters_path, encoding='utf-8'))
    monster_ids = set()
    for group in ('small', 'large'):
        g = monsters_data.get(group, {})
        if isinstance(g, dict):
            monster_ids.update(g.keys())
        elif isinstance(g, list):
            monster_ids.update(x['id'] for x in g)

    return item_ids, monster_ids


def load_extra_story_ids():
    extra_items, extra_monsters = set(), set()
    cpath = os.path.join(ROOT, 'data', 'creatures.json')
    if os.path.exists(cpath):
        cd = json.load(open(cpath, encoding='utf-8'))
        extra_monsters.update(c['id'] for c in cd.get('creatures', []))
        extra_items.update(it['id'] for it in cd.get('newItems', []))
    cook_path = os.path.join(ROOT, 'data', 'cooking.json')
    if os.path.exists(cook_path):
        ck = json.load(open(cook_path, encoding='utf-8'))
        extra_items.update(r['id'] for r in ck.get('recipes', []))
        extra_items.update(ing['id'] for ing in ck.get('newIngredients', []))
    bpath = os.path.join(ROOT, 'data', 'bosses.json')
    if os.path.exists(bpath):
        bd = json.load(open(bpath, encoding='utf-8'))
        extra_monsters.update(b['id'] for b in bd.get('bosses', []))
    return extra_items, extra_monsters


def check_story(base_items, base_monsters):
    story_files = sorted(glob.glob(os.path.join(ROOT, 'data', 'story', '*.json')))
    assert story_files, '找不到 data/story/*.json'

    valid_goals = {'talk', 'collect', 'craft', 'kill', 'reach', 'answer', 'level', 'ruin', 'pet', 'core', 'finale'}
    valid_reach = {'village', 'nest_moss', 'nest_snow', 'nest_lava', 'cave', 'camp'}
    valid_subjects = {'chinese', 'math', 'science', 'social', 'english', 'any'}
    valid_shards = {'shard_chinese', 'shard_english', 'shard_science', 'shard_math', 'shard_social', 'any'}

    all_quest_ids = set()
    for path in story_files:
        fname = os.path.basename(path)
        data = json.load(open(path, encoding='utf-8'))
        assert isinstance(data.get('chapter'), int), f'{fname}: chapter 必須為整數'
        assert data.get('title'), f'{fname}: 缺少 title'

        npcs = data.get('npcs', [])
        npc_ids = set()
        for npc in npcs:
            nid = npc['id']
            assert nid not in npc_ids, f'{fname}: NPC id 重複 {nid}'
            npc_ids.add(nid)

        req_items = set()
        req_monsters = set()
        for req in data.get('requests', []):
            kind = req.get('kind', 'item')
            if kind == 'monster':
                req_monsters.add(req['id'])
            else:
                req_items.add(req['id'])

        known_items = base_items | req_items
        known_monsters = base_monsters | req_monsters

        dialogues = data.get('dialogues', {})
        assert dialogues, f'{fname}: dialogues 不可為空'
        for dkey, lines in dialogues.items():
            assert 1 <= len(lines) <= 8, f'{fname}: 對話 {dkey} 長度 {len(lines)} 超過 8 句上限'
            for idx, line in enumerate(lines):
                if 'choice' in line:
                    assert isinstance(line['choice'], list) and line['choice'], f'{fname}: {dkey}[{idx}] choice 格式錯誤'
                    for ch in line['choice']:
                        assert ch.get('text') and len(ch['text']) <= 40, f'{fname}: {dkey} 選項字數超過 40'
                        nxt = ch.get('next')
                        assert nxt is None or nxt in dialogues, f'{fname}: {dkey} 選項 next={nxt} 不存在'
                else:
                    who = line.get('who')
                    assert who in npc_ids or who in ('player', 'narrator'), f'{fname}: {dkey}[{idx}] 未知角色 {who}'
                    txt = line.get('text', '')
                    assert txt and len(txt) <= 40, f'{fname}: {dkey}[{idx}] 字數({len(txt)})超過 40：{txt}'

        quests = data.get('quests', [])
        main_cnt = sum(1 for q in quests if q.get('type') == 'main')
        side_cnt = sum(1 for q in quests if q.get('type') == 'side')
        if data['chapter'] == 0:
            assert 3 <= main_cnt <= 4, f'{fname}: 序章主線任務數 {main_cnt} 應為 3～4 個'
            assert side_cnt >= 4, f'{fname}: 支線委託數 {side_cnt} 應至少 4 個'
        elif data['chapter'] == 1:
            assert 4 <= main_cnt <= 5, f'{fname}: 第一章主線任務數 {main_cnt} 應為 4～5 個'
            assert side_cnt >= 4, f'{fname}: 支線委託數 {side_cnt} 應至少 4 個'
        else:
            assert 3 <= main_cnt <= 5, f'{fname}: 第 {data["chapter"]} 章主線任務數 {main_cnt} 應為 3～5 個'
            assert side_cnt >= 3, f'{fname}: 支線委託數 {side_cnt} 應至少 3 個'
            has_ruin = any(q.get('goal', {}).get('type') == 'ruin' for q in quests)
            has_pet = any(q.get('goal', {}).get('type') == 'pet' for q in quests)
            assert has_ruin and has_pet, f'{fname}: 須包含至少一個 ruin 任務與一個 pet 任務'

        local_qids = {q['id'] for q in quests}
        for q in quests:
            qid = q['id']
            assert qid not in all_quest_ids, f'{fname}: 任務 id 重複 {qid}'
            all_quest_ids.add(qid)
            assert q.get('type') in ('main', 'side'), f'{fname}: {qid} type 錯誤'
            assert q.get('giver') in npc_ids, f'{fname}: {qid} giver {q.get("giver")} 不存在'
            assert q.get('start') in dialogues, f'{fname}: {qid} start={q.get("start")} 不存在'
            assert q.get('done') in dialogues, f'{fname}: {qid} done={q.get("done")} 不存在'
            for req_q in q.get('requires', []):
                assert req_q in local_qids, f'{fname}: {qid} 前置任務 {req_q} 不在本章內'

            goal = q.get('goal', {})
            gtype = goal.get('type')
            target = goal.get('target')
            assert gtype in valid_goals, f'{fname}: {qid} goal.type={gtype} 不合法'
            if gtype == 'talk':
                assert target in npc_ids, f'{fname}: {qid} talk target={target} 不存在'
            elif gtype in ('collect', 'craft'):
                assert target in known_items, f'{fname}: {qid} 物品 {target} 不存在'
            elif gtype == 'kill':
                assert target in known_monsters, f'{fname}: {qid} 魔物 {target} 不存在'
            elif gtype == 'reach':
                assert target in valid_reach, f'{fname}: {qid} reach target={target} 不合法'
            elif gtype == 'answer':
                assert target in valid_subjects, f'{fname}: {qid} answer target={target} 不合法'
            elif gtype == 'ruin':
                assert target in {'enter', 'gate', 'chest'}, f'{fname}: {qid} ruin target={target} 不合法'
                assert goal.get('biome', 'any') in {'grass', 'snow', 'lava', 'any'}, f'{fname}: {qid} ruin biome 不合法'
            elif gtype == 'pet':
                assert target in {'egg', 'hatch', 'ride'}, f'{fname}: {qid} pet target={target} 不合法'
                key = goal.get('key', 'any')
                assert key == 'any' or key in known_monsters, f'{fname}: {qid} pet key={key} 不合法'
            elif gtype == 'core':
                assert target in {'get', 'purify'}, f'{fname}: {qid} core target={target} 不合法'
                assert goal.get('id', 'any') in valid_shards, f'{fname}: {qid} core id 不合法'
            elif gtype == 'finale':
                assert target == 'clear', f'{fname}: {qid} finale target={target} 不合法'

            for it in q.get('reward', {}).get('items', []):
                assert not str(it['id']).startswith('shard_'), f'{fname}: {qid} 晶核碎片不可放進獎勵'
                assert it['id'] in known_items, f'{fname}: {qid} 獎勵物品 {it["id"]} 不存在'

        print(f'story OK: {fname} (main={main_cnt}, side={side_cnt}, dialogues={len(dialogues)})')


def check_cooking(base_items, extra_items=None):
    cook_path = os.path.join(ROOT, 'data', 'cooking.json')
    if not os.path.exists(cook_path):
        print('cooking.json 尚未建立，略過檢查')
        return set()
    data = json.load(open(cook_path, encoding='utf-8'))
    recipes = data.get('recipes', [])
    new_ing = data.get('newIngredients', [])
    assert len(recipes) >= 24, f'料理數量 {len(recipes)} 少於 24 道'

    new_ids = set()
    for ing in new_ing:
        iid = ing['id']
        assert iid not in new_ids and iid not in base_items, f'newIngredients id 重複或已存在：{iid}'
        new_ids.add(iid)
        assert len(ing['name']) == 4, f'新食材名稱須為四個字：{ing["name"]}'
        assert isinstance(ing.get('edible'), bool), f'新食材 {iid} edible 必須為布林值'

    known_items = base_items | new_ids | (extra_items or set())
    valid_stations = {'campfire', 'pot'}
    valid_effects = {'regen', 'attack', 'defense', 'stamina', 'cold', 'heat', 'dig', 'xp'}
    valid_unlocks = {'start', 'discover', 'shop', 'quest'}

    recipe_ids = set()
    recipe_names = set()
    used_ingredients = {}
    for r in recipes:
        rid = r['id']
        rname = r['name']
        assert rid not in recipe_ids, f'料理 id 重複：{rid}'
        assert rname not in recipe_names, f'料理名稱重複：{rname}'
        recipe_ids.add(rid)
        recipe_names.add(rname)
        assert len(rname) == 4, f'料理名稱須為四個字：{rname}'
        assert r.get('station') in valid_stations, f'{rid} station 錯誤'
        assert 1 <= r.get('food', 0) <= 10, f'{rid} food 超出 1~10'
        assert 0 <= r.get('heal', -1) <= 10, f'{rid} heal 超出 0~10'
        assert r.get('unlock') in valid_unlocks, f'{rid} unlock 錯誤'
        assert r.get('desc'), f'{rid} 缺少 desc'
        dex = r.get('dex', '')
        assert dex and len(dex) <= 40, f'{rid} dex 字數({len(dex)})須在 1~40 內：{dex}'
        ings = r.get('ingredients', [])
        assert 2 <= len(ings) <= 4, f'{rid} 食材種數須為 2~4'
        for ing in ings:
            assert ing['id'] in known_items, f'{rid} 使用不存在食材：{ing["id"]}'
            assert ing.get('count', 0) >= 1, f'{rid} 食材數量錯誤'
            used_ingredients[ing['id']] = used_ingredients.get(ing['id'], 0) + 1
        for ef in r.get('effects', []):
            assert ef.get('type') in valid_effects, f'{rid} effect.type 錯誤：{ef.get("type")}'
            assert 1 <= ef.get('duration', 0) <= 300, f'{rid} duration 超出 1~300'

    for ing in new_ing:
        assert used_ingredients.get(ing['id'], 0) >= 2, f'新食材 {ing["id"]} 只用於少於 2 道料理'

    print(f'cooking OK: {len(recipes)} recipes, {len(new_ing)} newIngredients')
    return used_ingredients


def check_creatures(base_items, base_monsters):
    cpath = os.path.join(ROOT, 'data', 'creatures.json')
    if not os.path.exists(cpath):
        print('creatures.json 尚未建立，略過檢查')
        return set()
    data = json.load(open(cpath, encoding='utf-8'))
    creatures = data.get('creatures', [])
    new_items = data.get('newItems', [])
    recipes = data.get('recipes', {})
    sell = data.get('shop', {}).get('sell', {})

    assert len(creatures) >= 12, f'原創生物數量 {len(creatures)} 少於 12 種'

    valid_shapes = {'lump', 'ingot', 'gem', 'crystal', 'apple', 'meat', 'bread', 'coin', 'scale', 'horn', 'stick', 'charm', 'shield', 'backpack', 'necklace', 'ring', 'leggings'}
    new_item_map = {}
    for it in new_items:
        iid = it['id']
        assert iid not in new_item_map and iid not in base_items, f'newItems id 重複或已存在：{iid}'
        new_item_map[iid] = it
        if it.get('type') in ('material', 'food'):
            assert len(it['name']) == 3, f'新素材名稱須為三個字：{it["name"]}'
        if it.get('type') == 'food':
            assert 1 <= it.get('food', 0) <= 8, f'食物 {iid} food 超出 1~8'
        assert 1 <= it.get('rarity', 0) <= 4, f'{iid} rarity 超出 1~4'
        if it.get('type') != 'weapon':
            assert it.get('icon', {}).get('shape') in valid_shapes, f'{iid} icon.shape 不合法'
        else:
            assert re.match(r'^#[0-9a-fA-F]{6}$', it.get('icon', {}).get('color', '')), f'{iid} icon.color 須為 #xxxxxx'
        assert it.get('desc'), f'{iid} 缺少 desc'

    known_items = base_items | set(new_item_map.keys())
    valid_tempers = {'hostile', 'retaliate', 'flee', 'pack'}
    valid_biomes = {'grass', 'snow', 'lava', 'cave', 'forest', 'coast', 'desert', 'swamp'}
    valid_times = {'day', 'night', 'dark', 'any'}
    valid_anims = {'none', 'legSwing', 'wingFlap', 'bob', 'tailWag', 'headLook'}
    valid_shapes_3d = {'box', 'sphere', 'cylinder', 'cone'}

    c_ids = set()
    c_names = set()
    biome_counts = {b: 0 for b in valid_biomes}
    temper_counts = {t: 0 for t in valid_tempers}

    for c in creatures:
        cid = c['id']
        cname = c['name']
        assert cid not in c_ids and cid not in base_monsters, f'生物 id 重複或與既有衝突：{cid}'
        assert cname not in c_names, f'生物名稱重複：{cname}'
        c_ids.add(cid)
        c_names.add(cname)
        assert len(cname) == 3, f'生物名稱須為三個字：{cname}'
        assert c.get('size') in ('small', 'medium'), f'{cid} size 須為 small 或 medium'
        is_med = c.get('size') == 'medium'
        temper = c.get('temper')
        assert temper in valid_tempers, f'{cid} temper 不合法：{temper}'
        temper_counts[temper] += 1

        dmg = c.get('damage', -1)
        atk = c.get('attack', {})
        bs = c.get('biomes', [])
        assert bs and all(b in valid_biomes for b in bs), f'{cid} biomes 不合法'
        for b in bs:
            biome_counts[b] += 1

        if is_med:
            assert 60 <= c.get('hp', 0) <= 150, f'{cid} 中型 hp 超出 60~150'
            assert 3 <= dmg <= 7, f'{cid} 中型 damage 超出 3~7'
            assert 0.5 <= atk.get('windup', 0) <= 1.5, f'{cid} 中型 attack.windup 須 >= 0.5'
            assert 1 <= c.get('spawnWeight', 0) <= 3, f'{cid} 中型 spawnWeight 須在 1~3'
            grp = c.get('group', [])
            assert len(grp) == 2 and 1 <= grp[0] <= grp[1] <= 2, f'{cid} 中型 group 須為 1~2'
        else:
            assert 4 <= c.get('hp', 0) <= 40, f'{cid} hp 超出 4~40'
            assert 0 <= dmg <= 5, f'{cid} damage 超出 0~5'
            if temper == 'flee':
                assert dmg == 0, f'{cid} flee 生物 damage 須為 0'
            elif temper == 'pack':
                assert dmg > 0, f'{cid} pack 生物 damage 須大於 0'
            if 'grass' in bs and temper == 'hostile':
                assert dmg <= 2, f'{cid} 草原兇猛生物 damage 最多 2'
            elif temper == 'hostile':
                assert dmg <= 4, f'{cid} 兇猛生物 damage 最多 4'
            assert 0.3 <= atk.get('windup', 0) <= 1, f'{cid} attack.windup 超出 0.3~1'
            assert 1 <= c.get('spawnWeight', 0) <= 10, f'{cid} spawnWeight 超出 1~10'
            grp = c.get('group', [])
            assert len(grp) == 2 and 1 <= grp[0] <= grp[1] <= 4, f'{cid} group 不合法'

        assert 1.5 <= c.get('speed', 0) <= 5, f'{cid} speed 超出 1.5~5'
        assert 1 <= atk.get('range', 0) <= 3.5, f'{cid} attack.range 超出 1~3.5'
        assert 0.8 <= atk.get('cooldown', 0) <= 3, f'{cid} attack.cooldown 超出 0.8~3'
        assert c.get('time') in valid_times, f'{cid} time 不合法'

        parts = c.get('model', {}).get('parts', [])
        min_parts = 20 if is_med else 1
        max_parts = 48 if is_med else 32
        assert min_parts <= len(parts) <= max_parts, f'{cid} parts({len(parts)}) 數量須在 {min_parts}~{max_parts} 內'
        part_ids = {p['id'] for p in parts}
        for p in parts:
            assert re.match(r'^#[0-9a-fA-F]{6}$', p.get('color', '')), f'{cid}.{p["id"]} color 格式錯誤'
            assert p.get('anim', 'none') in valid_anims, f'{cid}.{p["id"]} anim 不合法'
            shape = p.get('shape', 'box')
            assert shape in valid_shapes_3d, f'{cid}.{p["id"]} shape 不合法：{shape}'
            if 'top' in p:
                assert isinstance(p['top'], (int, float)) and 0 <= p['top'] <= 1, f'{cid}.{p["id"]} top 須在 0~1'
            if 'rot' in p:
                rot = p['rot']
                assert isinstance(rot, list) and len(rot) == 3 and all(isinstance(v, (int, float)) for v in rot), f'{cid}.{p["id"]} rot 格式錯誤'
                if shape in ('cone', 'cylinder') and 60 <= abs(rot[0]) <= 120:
                    sz = p['size']
                    assert sz[2] <= sz[1] * 1.2, f'{cid}.{p["id"]} 橫躺 {shape} 長度應寫在 size[1]：{sz}'
            par = p.get('parent')
            assert par is None or par in part_ids, f'{cid}.{p["id"]} parent={par} 不存在'

        drops = c.get('drops', [])
        assert drops, f'{cid} 至少須有一種掉落'
        for dr in drops:
            assert dr['id'] in known_items, f'{cid} 掉落未知物品：{dr["id"]}'
            assert 0 <= dr.get('chance', -1) <= 1, f'{cid} 掉落機率錯誤'
        if is_med:
            assert any(
                (dr['id'] in new_item_map and new_item_map[dr['id']].get('rarity', 1) >= 2)
                or dr['id'] in ('ice_crystal', 'fire_crystal', 'thunder_crystal', 'iron_ore', 'wisdom_gem')
                for dr in drops
            ), f'{cid} 中型生物須掉落至少一種 rarity>=2 素材'

        desc = c.get('desc', '')
        assert desc and len(desc) <= 40, f'{cid} desc 字數({len(desc)})須在 1~40 內'

        # A20 & A21：farm 只能省略或 false；produce.id 須存在、every 在 60~600
        if 'farm' in c:
            assert c['farm'] is False, f'{cid} farm 只能為 false 或省略'
        if 'produce' in c:
            pr = c['produce']
            assert pr.get('id') in known_items, f'{cid} produce.id 未知：{pr.get("id")}'
            assert 60 <= pr.get('every', 0) <= 600, f'{cid} produce.every 超出 60~600'

        # A32：swim 只能用於 coast/swamp，flying=false，身高上限 0.8（swamp 0.5）
        if c.get('swim'):
            assert all(b in ('coast', 'swamp') for b in bs), f'{cid} swim 只能用於 coast 或 swamp'
            assert c.get('flying') is False, f'{cid} swim 生物 flying 須為 false'
            mh = c.get('model', {}).get('height', 0)
            max_h = 0.5 if 'swamp' in bs else 0.8
            assert 0 < mh <= max_h, f'{cid} swim 身高({mh})須在 0~{max_h}'

    # A20：每個可養區域（grass/snow/lava）至少 2 種可養且說明含「可以用栓繩帶回家養」
    for fb in ('grass', 'snow', 'lava'):
        fcnt = sum(
            1 for c in creatures
            if fb in c.get('biomes', []) and c.get('size') != 'medium' and not c.get('flying')
            and c.get('temper') != 'hostile' and c.get('farm') is not False
            and '可以用栓繩帶回家養' in c.get('desc', '')
        )
        assert fcnt >= 2, f'區域 {fb} 可養且標註說明的動物({fcnt})少於 2 種'

    # A22：檢查所有 newItems 的 req（含 weapon.req）key 只能是 level 或素質 id、數字 1~30
    valid_req_keys = {'level', 'vit', 'end', 'str', 'dex', 'int', 'luk'}
    for it in new_items:
        for req_obj in (it.get('req'), (it.get('weapon') or {}).get('req')):
            if not req_obj:
                continue
            for rk, rv in req_obj.items():
                assert rk in valid_req_keys, f'{it["id"]} req key 不合法：{rk}'
                assert isinstance(rv, int) and 1 <= rv <= 30, f'{it["id"]} req.{rk}({rv}) 須為 1~30 整數'

    for b in ('grass', 'snow', 'lava', 'cave'):
        cnt = biome_counts[b]
        assert cnt >= 3, f'區域 {b} 生物數量 {cnt} 少於 3 種'
    a32_creature_biomes = ['forest', 'coast', 'desert', 'swamp']
    for b in a32_creature_biomes:
        b_cs = [c for c in creatures if b in c.get('biomes', [])]
        assert len(b_cs) >= 10, f'A32 區域 {b} 生物({len(b_cs)})少於 10 種'
        h_cnt = sum(1 for c in b_cs if c.get('temper') == 'hostile')
        assert h_cnt / len(b_cs) <= 0.30 + 1e-9, f'A32 區域 {b} 兇猛生物({h_cnt}/{len(b_cs)})超過 30%'
        b_tempers = {c.get('temper') for c in b_cs}
        for req_t in ('hostile', 'retaliate', 'flee'):
            assert req_t in b_tempers, f'A32 區域 {b} 缺少個性 {req_t}'
        f_cnt = sum(
            1 for c in b_cs
            if c.get('size') != 'medium' and not c.get('flying') and not c.get('swim')
            and c.get('temper') != 'hostile' and c.get('farm') is not False
            and '可以用栓繩帶回家養' in c.get('desc', '')
        )
        assert f_cnt >= 1, f'A32 區域 {b} 缺少可飼養動物'
        if b == 'coast':
            assert sum(1 for c in b_cs if c.get('swim')) >= 5, 'coast 水中生物少於 5 種'
        if b == 'swamp':
            assert sum(1 for c in b_cs if c.get('swim')) >= 1, 'swamp 水中生物少於 1 種'
        if b == 'desert':
            assert sum(1 for c in b_cs if c.get('time') == 'night') >= 3, 'desert 夜行生物少於 3 種'

    # A33：新地形生物不可去色撞形（狼群、貓頭鷹准許共用），角沙蛇與泥蛭蟲不可有 legSwing
    a33_biomes = {'desert', 'swamp', 'coast', 'forest'}
    allowed_groups = {
        'timber_wolf': 'wolf', 'jackal_pack': 'wolf', 'bog_hound': 'wolf',
        'bark_owl': 'owl', 'cactus_owl': 'owl',
    }
    seen_shapes = {}
    for c in creatures:
        cid = c['id']
        if not any(b in a33_biomes for b in c.get('biomes', [])):
            continue
        parts = c.get('model', {}).get('parts', [])
        if cid in ('horned_viper', 'mire_leech'):
            assert all(p.get('anim') != 'legSwing' for p in parts), f'{cid} 不可有 legSwing 動畫'
        stripped = json.dumps({
            'radius': c['model'].get('radius'),
            'height': c['model'].get('height'),
            'parts': [{k: v for k, v in p.items() if k not in ('color', 'glow')} for p in parts],
        }, sort_keys=True, ensure_ascii=False)
        if stripped in seen_shapes:
            other = seen_shapes[stripped]
            assert allowed_groups.get(cid) and allowed_groups.get(cid) == allowed_groups.get(other), (
                f'A33 形狀重複：{cid} 與 {other} 去掉顏色與發光後完全相同'
            )
        else:
            seen_shapes[stripped] = cid
    for t, cnt in temper_counts.items():
        assert cnt >= 1, f'缺少個性為 {t} 的生物'

    craft_targets = {}
    for r in recipes.get('shaped', []):
        res = r['result']['id']
        assert res in known_items, f'shaped 配方未知成品：{res}'
        for v in set(r.get('key', {}).values()):
            assert v in known_items, f'shaped 配方未知材料：{v}'
            craft_targets.setdefault(v, set()).add(res)
    for r in recipes.get('shapeless', []):
        res = r['result']['id']
        assert res in known_items, f'shapeless 配方未知成品：{res}'
        for v in set(r.get('ingredients', [])):
            assert v in known_items, f'shapeless 配方未知材料：{v}'
            craft_targets.setdefault(v, set()).add(res)
    for r in recipes.get('smelting', []):
        assert r['input'] in known_items and r['output'] in known_items, f'smelting 配方未知物品：{r}'
        craft_targets.setdefault(r['input'], set()).add(r['output'])
    for r in recipes.get('forge', []):
        res = r['result']['id']
        assert res in known_items, f'forge 配方未知成品：{res}'
        for v in r.get('needs', {}):
            assert v in known_items, f'forge 配方未知材料：{v}'
            craft_targets.setdefault(v, set()).add(res)

    rarity_ranges = {1: (1, 2), 2: (3, 6), 3: (8, 15), 4: (20, 40)}
    for iid, price in sell.items():
        assert iid in known_items, f'shop.sell 未知物品：{iid}'
        if iid in new_item_map and new_item_map[iid].get('type') in ('material', 'food'):
            lo, hi = rarity_ranges[new_item_map[iid]['rarity']]
            assert lo <= price <= hi, f'{iid} 收購價 {price} 不在稀有度範圍 {lo}~{hi}'

    # 規格十一：武器檢查（kind 合法、14 類每類 >= 3、總數 >= 42、五字名、look 色碼、model <= 40 部位、damage/speed 範圍、forge 配方與收購價）
    weapon_spec = {
        'sword':      ('單手劍', (4, 14),  (0.38, 0.42)),
        'dual':       ('雙刃刀', (3, 10),  (0.28, 0.32)),
        'rapier':     ('突刺劍', (4, 12),  (0.32, 0.36)),
        'katana':     ('長刃刀', (5, 14),  (0.43, 0.47)),
        'greatsword': ('雙手劍', (10, 24), (0.75, 0.85)),
        'waraxe':     ('重戰斧', (9, 20),  (0.60, 0.70)),
        'hammer':     ('重戰錘', (10, 22), (0.75, 0.85)),
        'spear':      ('騎士槍', (7, 17),  (0.50, 0.60)),
        'halberd':    ('長柄戟', (9, 20),  (0.65, 0.75)),
        'flail':      ('流星錘', (8, 18),  (0.65, 0.75)),
        'fist':       ('鐵拳套', (3, 8),   (0.20, 0.24)),
        'bow':        ('獵人弓', (5, 14),  (0.33, 0.37)),
        'crossbow':   ('十字弩', (7, 18),  (0.85, 0.95)),
        'sling':      ('大彈弓', (3, 9),   (0.26, 0.30)),
        'staff':      ('魔法杖', (6, 16),  (0.40, 0.48)),
    }
    forge_results = {r['result']['id'] for r in recipes.get('forge', [])}
    weapon_counts = {k: 0 for k in weapon_spec}
    valid_w_shapes = {'box', 'cyl', 'cone', 'sphere'}
    valid_w_colors = {'a', 'b', 'c', 'h', 'd', 'g'}
    for it in new_items:
        if it.get('type') != 'weapon':
            continue
        wid = it['id']
        w = it.get('weapon', {})
        kind = w.get('kind')
        assert kind in weapon_spec, f'{wid} weapon.kind 不合法：{kind}'
        cname, (dmin, dmax), (smin, smax) = weapon_spec[kind]
        assert len(it.get('name', '')) == 5 and it['name'].endswith(cname), f'{wid} 名稱({it.get("name")})須五字且結尾為 {cname}'
        dmg = w.get('damage', 0)
        assert dmin <= dmg <= dmax, f'{wid} damage({dmg}) 超出 {kind} 範圍 {dmin}~{dmax}'
        if 'speed' in w:
            spd = w['speed']
            assert smin <= spd <= smax, f'{wid} speed({spd}) 超出 {kind} 範圍 {smin}~{smax}'
        if 'element' in w:
            assert w['element'] in {'fire', 'water', 'wood', 'earth', 'wind', 'thunder', 'ice', 'light', 'dark'}, f'{wid} weapon.element 不合法：{w["element"]}'
        look = w.get('look', {})
        for ck in ('blade', 'handle', 'guard'):
            assert re.match(r'^#[0-9a-fA-F]{6}$', look.get(ck, '')), f'{wid} look.{ck} 須為 #xxxxxx'
        if 'gem' in look and look['gem'] is not None:
            assert re.match(r'^#[0-9a-fA-F]{6}$', look['gem']), f'{wid} look.gem 須為 #xxxxxx'
        if 'model' in w:
            wm = w['model']
            assert 1 <= len(wm) <= 40, f'{wid} weapon.model 部位數({len(wm)})須在 1~40 內'
            for mp in wm:
                assert mp[0] in valid_w_shapes, f'{wid} weapon.model 形狀錯誤：{mp[0]}'
                mc = mp[7]
                assert mc in valid_w_colors or re.match(r'^#[0-9a-fA-F]{6}$', str(mc)), f'{wid} weapon.model 顏色錯誤：{mc}'
        assert wid in forge_results, f'{wid} 缺少 forge 鍛造配方'
        assert wid in sell and sell[wid] > 0, f'{wid} 缺少 shop.sell 收購價'
        weapon_counts[kind] += 1

    total_weapons = sum(weapon_counts.values())
    assert total_weapons >= 42, f'武器總數({total_weapons})須至少 42 把'
    for k, cnt in weapon_counts.items():
        need = 8 if k == 'staff' else 3
        assert cnt >= need, f'武器類別 {k} 數量({cnt})少於 {need} 把'

    # 規格十二：褲甲、盾牌、背包、飾品檢查
    base_items_full = json.load(open(os.path.join(ROOT, 'data', 'items.json'), encoding='utf-8')).get('items', [])
    armor_sets_all = {}
    for ait in base_items_full + new_items:
        if ait.get('type') == 'armor' and ait.get('set'):
            armor_sets_all.setdefault(ait['set'], set()).add(ait.get('slot'))
    for sname, slots in armor_sets_all.items():
        assert 'legs' in slots, f'防具套裝 {sname} 缺少褲甲 (slot: legs)'

    shield_cnt = backpack_cnt = acc_cnt = 0
    for it in new_items:
        iid = it['id']
        tp = it.get('type')
        if tp == 'armor':
            assert it.get('slot') in {'head', 'body', 'legs', 'feet'}, f'{iid} armor slot 不合法'
            assert 0.04 <= it.get('armor', 0) <= 0.18, f'{iid} armor 超出 0.04~0.18'
            if it.get('slot') == 'legs':
                assert len(it.get('name', '')) == 4, f'{iid} 褲甲名稱須四個字'
                assert iid in forge_results or iid in sell, f'{iid} 缺少配方或價格'
        elif tp == 'shield':
            assert len(it.get('name', '')) == 4, f'{iid} 盾牌名稱須四個字'
            assert it.get('slot') == 'offhand', f'{iid} shield.slot 須為 offhand'
            assert 0 <= it.get('armor', 0) <= 0.06, f'{iid} shield armor 超出 0~0.06'
            assert 2 <= it.get('weight', 0) <= 8, f'{iid} shield weight 超出 2~8'
            sh = it.get('shield', {})
            assert 0.4 <= sh.get('block', 0) <= 0.85, f'{iid} shield.block 超出 0.4~0.85'
            assert 8 <= sh.get('stamina', 0) <= 22, f'{iid} shield.stamina 超出 8~22'
            slook = sh.get('look', {})
            for ck in ('blade', 'handle', 'guard'):
                assert re.match(r'^#[0-9a-fA-F]{6}$', slook.get(ck, '')), f'{iid} shield.look.{ck} 須為 #xxxxxx'
            if 'model' in sh:
                assert 1 <= len(sh['model']) <= 40, f'{iid} shield.model 部位數須在 1~40 內'
            assert iid in forge_results or iid in sell, f'{iid} 缺少配方或價格'
            shield_cnt += 1
        elif tp == 'backpack':
            assert len(it.get('name', '')) == 4, f'{iid} 背包名稱須四個字'
            assert it.get('slot') == 'back', f'{iid} backpack.slot 須為 back'
            assert it.get('bag') in {9, 18, 27}, f'{iid} backpack.bag 須為 9/18/27'
            assert iid in forge_results or iid in sell, f'{iid} 缺少配方或價格'
            backpack_cnt += 1
        elif tp == 'accessory':
            assert len(it.get('name', '')) == 4, f'{iid} 飾品名稱須四個字'
            assert it.get('slot') in {'neck', 'ring'}, f'{iid} accessory.slot 須為 neck/ring'
            bonus = it.get('bonus', {})
            assert 1 <= len(bonus) <= 2, f'{iid} bonus 最多兩種加成'
            for bk, bv in bonus.items():
                assert bk in {'attack', 'defense', 'hp'}, f'{iid} bonus 欄位不合法：{bk}'
                if bk == 'attack':
                    assert 0.03 <= bv <= 0.15, f'{iid} bonus.attack 超出 0.03~0.15'
                elif bk == 'defense':
                    assert 0.02 <= bv <= 0.1, f'{iid} bonus.defense 超出 0.02~0.1'
                elif bk == 'hp':
                    assert 2 <= bv <= 10, f'{iid} bonus.hp 超出 2~10'
            assert iid in forge_results or iid in sell, f'{iid} 缺少配方或價格'
            acc_cnt += 1

    assert shield_cnt >= 8, f'盾牌數量({shield_cnt})少於 8 面'
    assert backpack_cnt >= 4, f'背包數量({backpack_cnt})少於 4 個'
    assert acc_cnt >= 10, f'飾品數量({acc_cnt})少於 10 個'

    # A29：檢查九種屬性代號與套裝屬性一致性
    valid_el9 = {'fire', 'water', 'wood', 'earth', 'wind', 'thunder', 'ice', 'light', 'dark'}
    for c in creatures:
        if 'element' in c:
            assert c['element'] in valid_el9, f'{c["id"]} element 不合法：{c["element"]}'
    set_elems = {}
    for it in new_items:
        iid = it['id']
        tp = it.get('type')
        if tp in ('weapon', 'armor', 'shield'):
            el = it.get('element') or (it.get('weapon') or {}).get('element')
            assert el in valid_el9, f'{iid} 缺少或使用不合法的 element：{el}'
            if tp == 'armor' and it.get('set'):
                sname = it['set']
                if sname in set_elems:
                    assert set_elems[sname] == el, f'套裝 {sname} 屬性不一致：{set_elems[sname]} vs {el}'
                set_elems[sname] = el

    print(f'creatures OK: {len(creatures)} creatures, {len(new_items)} newItems (weapons={total_weapons}, shields={shield_cnt}, packs={backpack_cnt}, acc={acc_cnt}), biomes={biome_counts}, tempers={temper_counts}')
    return craft_targets, set(sell.keys()), new_item_map, c_ids


def check_bosses(known_items, known_monsters):
    bpath = os.path.join(ROOT, 'data', 'bosses.json')
    if not os.path.exists(bpath):
        print('bosses.json 尚未建立，略過檢查')
        return
    data = json.load(open(bpath, encoding='utf-8'))
    bosses = data.get('bosses', [])
    assert bosses, 'bosses 不可為空'

    valid_biomes = {'grass', 'snow', 'lava', 'forest', 'coast', 'desert', 'swamp'}
    valid_elements = {'fire', 'water', 'wood', 'earth', 'wind', 'thunder', 'ice', 'light', 'dark'}
    valid_attacks = {'bite', 'slam', 'stomp', 'tailSwipe', 'charge', 'leap', 'projectile', 'breath', 'rain', 'roar', 'summon'}
    valid_anims = {'none', 'legSwing', 'wingFlap', 'bob', 'tailWag', 'headLook'}
    valid_shapes_3d = {'box', 'sphere', 'cylinder', 'cone'}

    bids = set()
    for b in bosses:
        bid = b['id']
        assert bid not in bids and bid not in known_monsters, f'boss id 重複或與既有衝突：{bid}'
        bids.add(bid)
        assert len(b.get('name', '')) == 4, f'boss 名稱須為四個字：{b.get("name")}'
        sz = b.get('size')
        assert sz in ('large', 'giant'), f'{bid} size 須為 large 或 giant'
        assert b.get('biome') in valid_biomes, f'{bid} biome 錯誤'
        assert b.get('element') in valid_elements, f'{bid} element 錯誤'

        parts = b.get('model', {}).get('parts', [])
        assert 40 <= len(parts) <= 80, f'{bid} parts({len(parts)}) 須在 40~80 內'
        part_ids = {p['id'] for p in parts}
        assert any(pid.startswith('eye') for pid in part_ids), f'{bid} 須至少一個 eye 開頭的眼睛部位'
        brk = b.get('breakable', {})
        for bk, binfo in brk.items():
            assert 2 <= len(binfo.get('name', '')) <= 3, f'{bid} 部位名須為 2~3 字'
            assert binfo.get('drop') in known_items, f'{bid} 部位掉落未知：{binfo.get("drop")}'

        for p in parts:
            assert re.match(r'^#[0-9a-fA-F]{6}$', p.get('color', '')), f'{bid}.{p["id"]} color 錯誤'
            assert p.get('anim', 'none') in valid_anims, f'{bid}.{p["id"]} anim 錯誤'
            assert p.get('shape', 'box') in valid_shapes_3d, f'{bid}.{p["id"]} shape 錯誤'
            par = p.get('parent')
            assert par is None or par in part_ids, f'{bid}.{p["id"]} parent={par} 不存在'
            if 'breakable' in p:
                assert p['breakable'] in brk, f'{bid}.{p["id"]} breakable={p["breakable"]} 未定義'

        atks = b.get('attacks', [])
        enraged_cnt = sum(1 for a in atks if a.get('enragedOnly'))
        if b.get('special') == 'temple':
            assert 2500 <= b.get('hp', 0) <= 4000, f'{bid} temple hp 超出 2500~4000'
            assert 2.0 <= b.get('scale', 0) <= 3.0, f'{bid} temple scale 超出 2.0~3.0'
            assert len(atks) >= 3, f'{bid} temple 招式少於 3 種'
        elif sz == 'large':
            assert 400 <= b.get('hp', 0) <= 900, f'{bid} large hp 超出 400~900'
            assert 1.5 <= b.get('scale', 0) <= 2.2, f'{bid} large scale 超出 1.5~2.2'
            assert len(atks) >= 4 and enraged_cnt >= 1, f'{bid} large 招式或 enragedOnly 不足'
        else:
            assert 1500 <= b.get('hp', 0) <= 3000, f'{bid} giant hp 超出 1500~3000'
            assert 2.2 <= b.get('scale', 0) <= 3.5, f'{bid} giant scale 超出 2.2~3.5'
            assert len(atks) >= 6 and enraged_cnt >= 2, f'{bid} giant 招式或 enragedOnly 不足'

        for a in atks:
            assert a.get('type') in valid_attacks, f'{bid} 未知招式 type：{a.get("type")}'
            assert 0.5 <= a.get('windup', 0) <= 1.5, f'{bid}.{a.get("name")} windup 須在 0.5~1.5'
            if 'needPart' in a:
                assert a['needPart'] in brk, f'{bid}.{a.get("name")} needPart 不存在'
            if a.get('type') == 'summon':
                assert a.get('creature') in known_monsters, f'{bid} summon creature 不存在：{a.get("creature")}'
            if not b.get('special'):
                dlim = (4 if sz == 'giant' else 3) if a.get('type') == 'breath' else (12 if sz == 'giant' else 9)
                assert a.get('damage', 0) <= dlim, f'{bid}.{a.get("name")} damage({a.get("damage")}) 超過 {sz} 上限 {dlim}'

        if b.get('swim'):
            assert b.get('water') in ('sea', 'lake'), f'{bid} swim 頭目須指定 water (sea/lake)'
            assert b.get('flying') is False, f'{bid} swim 頭目 flying 須為 false'
            atk_types = {a.get('type') for a in atks}
            assert 'charge' in atk_types, f'{bid} swim 頭目須有 charge 招式'
            assert 'leap' not in atk_types and 'slam' not in atk_types, f'{bid} swim 頭目不可有 leap/slam'

        for item_id, _w in b.get('carve', []):
            assert item_id in known_items, f'{bid} carve 未知物品：{item_id}'
        desc = b.get('desc', '')
        assert desc and len(desc) <= 50, f'{bid} desc 字數({len(desc)})須在 1~50 內'

    print(f'bosses OK: {len(bosses)} bosses ({", ".join(b["name"] for b in bosses)})')


def check_plants(known_items):
    ppath = os.path.join(ROOT, 'data', 'plants.js')
    if not os.path.exists(ppath):
        print('plants.js 尚未建立，略過檢查')
        return
    res = subprocess.run(
        ['node', '-e', "import('./data/plants.js').then(m=>console.log(JSON.stringify(m.PLANTS)))"],
        cwd=ROOT, capture_output=True, text=True, encoding='utf-8', check=True
    )
    plants = json.loads(res.stdout)
    assert 40 <= len(plants) <= 120, f'植物數量({len(plants)})須在 40~120 之間'

    pids = set()
    biome_cnt = {'grass': 0, 'snow': 0, 'lava': 0, 'cave': 0, 'forest': 0, 'coast': 0, 'desert': 0, 'swamp': 0}
    biome_dens = {k: 0.0 for k in biome_cnt}
    biome_water = {k: 0 for k in biome_cnt}
    biome_cook = {k: 0 for k in biome_cnt}
    cook_data = json.load(open(os.path.join(ROOT, 'data', 'cooking.json'), encoding='utf-8'))
    cook_ings = {x['id'] for x in cook_data.get('newIngredients', [])}
    for r in cook_data.get('recipes', []):
        for ing in r.get('ingredients', []):
            cook_ings.add(ing['id'])
    dropped_ids = set()

    for p in plants:
        pid = p.get('id', '')
        assert re.match(r'^[a-z0-9_]+$', pid) and pid not in pids, f'植物 id 重複或不合法：{pid}'
        pids.add(pid)
        assert len(p.get('name', '')) == 3, f'{pid} 植物名稱({p.get("name")})須三個字'
        bm = p.get('biome')
        assert bm in biome_cnt, f'{pid} biome 不合法：{bm}'
        dens = p.get('density', 0)
        assert 0 < dens <= 0.12, f'{pid} density({dens}) 須在 0~0.12'
        biome_cnt[bm] += 1
        biome_dens[bm] += dens
        if p.get('water'):
            assert bm in ('coast', 'swamp'), f'{pid} water 只能用於 coast 或 swamp'
            biome_water[bm] += 1
        if 'light' in p:
            assert 0 <= p['light'] <= 15, f'{pid} light 超出 0~15'

        pal = p.get('palette', {})
        for ck, cv in pal.items():
            assert re.match(r'^#[0-9a-fA-F]{6}$', cv), f'{pid} palette.{ck} 色碼錯誤'
        pat = p.get('pattern', [])
        assert pat, f'{pid} pattern 不可為空'
        for row in pat:
            assert len(row) == 16, f'{pid} pattern 每列須為 16 格'
            for ch in row:
                assert ch == '.' or ch in pal, f'{pid} pattern 字元 {ch} 不在 palette 內'

        has_cook = False
        for dr in p.get('drops', []):
            assert dr.get('id') in known_items, f'{pid} 掉落未知物品：{dr.get("id")}'
            assert 0 < dr.get('chance', 0) <= 1, f'{pid} 掉落機率錯誤'
            dropped_ids.add(dr['id'])
            if dr['id'] in cook_ings:
                has_cook = True
        if has_cook:
            biome_cook[bm] += 1

    for bm in ('grass', 'snow', 'lava'):
        assert biome_cnt[bm] >= 8, f'區域 {bm} 植物({biome_cnt[bm]})少於 8 種'
    assert biome_cnt['cave'] >= 6, f'洞窟植物({biome_cnt["cave"]})少於 6 種'
    a32_plant_biomes = ['forest', 'coast', 'desert', 'swamp']
    for bm in a32_plant_biomes:
        assert biome_cnt[bm] >= 8, f'A32 區域 {bm} 植物({biome_cnt[bm]})少於 8 種'
        assert biome_cook[bm] >= 2, f'A32 區域 {bm} 可採料理食材的植物({biome_cook[bm]})少於 2 種'
        if bm == 'swamp':
            assert biome_water[bm] >= 2, f'swamp 水面植物({biome_water[bm]})少於 2 種'
    for bm, td in biome_dens.items():
        lim = 0.08 if bm in ('desert', 'coast') else 0.25
        assert td <= lim + 1e-9, f'區域 {bm} density 總和({td:.3f})超過 {lim}'

    for req_ing in ('mushroom', 'wild_herb', 'honey_pot', 'wheat_ear', 'frost_berry', 'chili_pod'):
        assert req_ing in dropped_ids, f'料理食材 {req_ing} 沒有任何植物可以採到'

    print(f'plants OK: {len(plants)} plants, biomes={biome_cnt}, density={ {k: round(v, 3) for k, v in biome_dens.items()} }')


def check_villagers():
    vpath = os.path.join(ROOT, 'data', 'villagers.json')
    if not os.path.exists(vpath):
        print('villagers.json 尚未建立，略過檢查')
        return
    data = json.load(open(vpath, encoding='utf-8'))
    names = data.get('names', [])
    assert len(names) >= 16, f'villagers names({len(names)}) 少於 16 個'
    for n in names:
        assert isinstance(n, str) and len(n) == 2, f'villagers 名字 {n} 須為兩個字'

    chat = data.get('chat', {})
    req_roles = ['村民', '農夫', '村長', '牧場主人', '學者', '廚師', '鐵匠', '飼育員', '商人', '旅館老闆']
    for role in req_roles:
        lines = chat.get(role, [])
        assert len(lines) >= 6, f'villagers chat.{role} 少於 6 句'
        for ln in lines:
            assert isinstance(ln, str) and ln.strip(), f'villagers chat.{role} 不可為空字串'

    english = data.get('english', [])
    assert len(english) >= 30, f'villagers english({len(english)}) 少於 30 句'
    for e in english:
        assert e.get('en', '').strip() and e.get('zh', '').strip(), f'villagers english 格式錯誤：{e}'

    print(f'villagers OK: {len(names)} names, {len(req_roles)} roles, {len(english)} english sentences')


def check_festivals(known_items):
    fpath = os.path.join(ROOT, 'data', 'festivals.json')
    if not os.path.exists(fpath):
        print('festivals.json 尚未建立，略過檢查')
        return
    data = json.load(open(fpath, encoding='utf-8'))
    fests = data.get('festivals', {})
    req_fests = {'xmas', 'newyear', 'spring', 'lantern', 'easter', 'children', 'dragon', 'moon', 'halloween', 'thanks', 'dongzhi'}
    assert req_fests.issubset(fests.keys()), f'缺少節日：{req_fests - set(fests.keys())}'

    valid_charms = {
        'charm_heal', 'charm_mine', 'charm_wise', 'charm_wind',
        'charm_cold', 'charm_heat', 'charm_light', 'charm_guard', 'charm_thorn',
    }
    valid_elements = {'fire', 'water', 'wood', 'earth', 'wind', 'thunder', 'ice', 'light', 'dark'}
    valid_anims = {'none', 'legSwing', 'wingFlap', 'bob', 'tailWag', 'headLook'}
    valid_shapes_3d = {'box', 'sphere', 'cylinder', 'cone'}
    flyer_required = {'easter', 'children', 'dragon', 'moon', 'halloween', 'thanks'}
    weapon_kinds_seen = set()
    fest_item_ids = set()

    for fid, f in fests.items():
        assert isinstance(f.get('story'), str) and f['story'].strip(), f'{fid} 缺少 story'
        br = f.get('bring', {})
        assert br.get('text') and len(br.get('items', [])) == 2, f'{fid} bring 須含 text 與 2 種材料'
        for bid, bcnt in br['items']:
            assert bid in known_items or (fid == 'xmas' and bid in ('planks', 'torch')), f'{fid} bring 材料未知：{bid}'
            assert 4 <= bcnt <= 12, f'{fid} bring {bid} 數量({bcnt})須在 4~12'

        lines = f.get('lines', [])
        assert 4 <= len(lines) <= 6, f'{fid} lines({len(lines)}) 須為 4~6 句'
        for ln in lines:
            assert 1 <= len(ln) <= 30, f'{fid} 台詞字數({len(ln)})超過 30：{ln}'

        qs = f.get('questions', [])
        min_q = 6 if fid == 'newyear' else 7
        assert len(qs) >= min_q, f'{fid} questions({len(qs)}) 少於 {min_q} 題'
        for idx, q in enumerate(qs):
            opts = q.get('options', [])
            assert len(opts) == 4 and len(set(opts)) == 4, f'{fid} Q{idx+1} 選項須 4 個且不重複'
            assert isinstance(q.get('answer'), int) and 0 <= q['answer'] < 4, f'{fid} Q{idx+1} answer 錯誤'
            assert q.get('explain', '').strip(), f'{fid} Q{idx+1} 缺少 explain'

        f_items = {it['id']: it for it in f.get('items', [])}
        for iid, it in f_items.items():
            assert iid not in known_items and iid not in fest_item_ids, f'{fid} 物品 id 重複或已存在：{iid}'
            fest_item_ids.add(iid)

        food_id = f.get('food')
        assert food_id in f_items and f_items[food_id].get('food') == 5, f'{fid} food({food_id}) 未定義或 food!=5'
        charm_id = f.get('charm')
        assert charm_id in f_items, f'{fid} charm({charm_id}) 未定義'
        ch = f_items[charm_id]
        assert len(ch.get('name', '')) == 4, f'{fid} charm 名稱須四個字'
        assert 1 <= len(ch.get('as', [])) <= 2 and all(a in valid_charms for a in ch.get('as', [])), f'{fid} charm.as 錯誤'
        charm_desc_map = {
            'charm_heal': '答對題目時回復 3 點生命',
            'charm_mine': '挖掘速度提升 25%',
            'charm_wise': '答對題目得到的經驗值 +50%',
            'charm_wind': '體力回復速度提升 30%',
            'charm_cold': '在雪原體力回復加快 30%',
            'charm_heat': '碰到岩漿受的傷害大減',
            'charm_light': '夜晚看得比較清楚',
            'charm_guard': '受到的傷害減少 8%',
            'charm_thorn': '被魔物打到時反彈 2 點傷害',
        }
        ch_desc = ch.get('desc', '')
        for ca in ch.get('as', []):
            expected_txt = charm_desc_map[ca]
            assert expected_txt in ch_desc, f'{fid} charm.desc 缺少「{expected_txt}」'
        assert '木棒' not in (f.get('quest') or {}).get('text', ''), f'{fid} 任務文字應使用「木棍」而非「木棒」'
        c_bonus = ch.get('bonus', {})
        assert len(c_bonus) <= 1, f'{fid} charm.bonus 最多 1 項'
        for bk, bv in c_bonus.items():
            lim = {'hp': 4, 'attack': 0.05, 'defense': 0.04}.get(bk, 0)
            assert 0 < bv <= lim, f'{fid} charm.bonus.{bk}({bv}) 超過 {lim}'

        specs = f.get('specials', [])
        assert len(specs) == 2 and all(s in f_items for s in specs), f'{fid} specials 須有 2 件且皆已定義'
        w_it = f_items[specs[0]]
        assert w_it.get('type') == 'weapon', f'{fid} specials[0] 須為武器'
        wk = w_it.get('weapon', {}).get('kind')
        assert wk not in weapon_kinds_seen, f'{fid} 武器類別 {wk} 與其他節日重複'
        weapon_kinds_seen.add(wk)
        if fid not in ('xmas', 'newyear'):
            w_req = (w_it.get('weapon') or {}).get('req', {}).get('level', 0)
            assert 5 <= w_req <= 10, f'{fid} 武器 req.level({w_req}) 須在 5~10'
            assert (w_it.get('weapon') or {}).get('model'), f'{fid} 武器須有自訂 model'
            assert (w_it.get('weapon') or {}).get('element') in valid_elements, f'{fid} 武器 element 錯誤'

        a_it = f_items[specs[1]]
        assert a_it.get('type') in ('armor', 'shield'), f'{fid} specials[1] 須為頭盔或盾牌'
        if a_it.get('id') == 'moon_shield':
            assert (a_it.get('shield') or {}).get('model'), f'{fid} moon_shield 須有自訂 shield.model'
        assert 0 < a_it.get('armor', 0) <= 0.09, f'{fid} 第二件裝備防禦({a_it.get("armor")}) 超過 0.09'
        a_bonus = a_it.get('bonus', {})
        assert len(a_bonus) <= 1, f'{fid} 第二件裝備 bonus 最多 1 項'
        for bk, bv in a_bonus.items():
            lim = {'hp': 4, 'attack': 0.05, 'defense': 0.04}.get(bk, 0)
            assert 0 < bv <= lim, f'{fid} 第二件裝備 bonus.{bk}({bv}) 超過 {lim}'

        if fid in flyer_required:
            assert f.get('team', '').strip(), f'{fid} 缺少 team 飛行隊名稱'
            fparts = (f.get('flyer') or {}).get('parts', [])
            assert 1 <= len(fparts) <= 60, f'{fid} flyer.parts({len(fparts)}) 須在 1~60'
            for fp in fparts:
                assert re.match(r'^#[0-9a-fA-F]{6}$', fp.get('color', '')), f'{fid}.flyer.{fp.get("id")} color 錯誤'
                assert fp.get('anim', 'none') in valid_anims, f'{fid}.flyer.{fp.get("id")} anim 錯誤'
                assert fp.get('shape', 'box') in valid_shapes_3d, f'{fid}.flyer.{fp.get("id")} shape 錯誤'

    print(f'festivals OK: {len(fests)} festivals ({", ".join(fests.keys())})')


def check_questions():
    qdir = os.path.join(ROOT, 'data', 'questions')
    old_6a_total = 0
    new_6b_choice = 0
    new_6b_longest = 0
    by_unit_6b = {}
    sv_stats = {}

    for fn in ('chinese.json', 'math.json', 'science.json', 'social.json', 'english.json'):
        p = os.path.join(qdir, fn)
        data = json.load(open(p, encoding='utf-8'))
        qs = data.get('questions', [])
        seen_q = set()
        for q in qs:
            vol = q.get('volume')
            if q.get('type') == 'choice':
                opts = q.get('options', [])
                assert len(opts) == 4 and len(set(opts)) == 4, f'{q["id"]} 選項須 4 個且不重複'
                for o in opts:
                    assert '以上皆是' not in o and '以上皆非' not in o, f'{q["id"]} 不可使用以上皆是/非'
                ans_len = len(str(opts[q['answer']]))
                other_lens = [len(str(o)) for i, o in enumerate(opts) if i != q['answer']]
                sv_key = (q.get('subject'), vol)
                st = sv_stats.setdefault(sv_key, [0, 0, 0])
                st[0] += 1
                if ans_len > max(other_lens):
                    st[1] += 1
                if ans_len < min(other_lens):
                    st[2] += 1

            if vol == '6上':
                old_6a_total += 1
                continue
            if vol != '6下':
                continue
            key = (q.get('subject'), q.get('unit'))
            by_unit_6b.setdefault(key, []).append(q)
            qtxt = q.get('question', '')
            assert qtxt not in seen_q, f'{fn}: 重複題目 {qtxt}'
            seen_q.add(qtxt)
            if q.get('type') == 'choice':
                new_6b_choice += 1
                if ans_len > max(other_lens):
                    new_6b_longest += 1

    assert old_6a_total == 378, f'舊 6上題數應為 378，目前 {old_6a_total}'
    for (subj, unit), uqs in by_unit_6b.items():
        assert len(uqs) >= 16, f'{subj} {unit} 題數({len(uqs)})少於 16 題'
        types = {q['type'] for q in uqs}
        assert types == {'choice', 'truefalse', 'fill', 'order', 'match'}, f'{subj} {unit} 題型不齊全：{types}'
        c_cnt = sum(1 for q in uqs if q['type'] == 'choice')
        assert 10 <= c_cnt <= 12, f'{subj} {unit} 選擇題數({c_cnt})須在 10~12'

    a31_targets = [
        ('social', '6下'),
        ('chinese', '6下'),
        ('chinese', '6上'),
        ('social', '6上'),
        ('science', '6上'),
    ]
    for sv_key in a31_targets:
        tot, lng, sht = sv_stats[sv_key]
        assert lng / tot <= 0.30, f'{sv_key} 選擇題「正確答案唯一最長」比例 {lng/tot:.1%} 超過 30%'
        assert sht / tot <= 0.30, f'{sv_key} 選擇題「正確答案唯一最短」比例 {sht/tot:.1%} 超過 30%'
        print(f'  A31 {sv_key}: choice={tot}, longest={lng} ({lng/tot:.1%}), shortest={sht} ({sht/tot:.1%})')

    if new_6b_choice:
        ratio = new_6b_longest / new_6b_choice
        assert ratio <= 0.30, f'六下選擇題「正確答案唯一最長」比例 {ratio:.1%} 超過 30%'
        print(f'questions OK: 6a={old_6a_total}, 6b_units={len(by_unit_6b)}, 6b_choice={new_6b_choice}, longest_ratio={ratio:.1%}')


def check_cards():
    from collections import Counter
    path = os.path.join(ROOT, 'data', 'cards.json')
    assert os.path.exists(path), '缺少 data/cards.json'
    data = json.load(open(path, encoding='utf-8'))
    cards = data.get('cards', {})
    sets = data.get('sets', [])

    m_data = json.load(open(os.path.join(ROOT, 'data', 'monsters.json'), encoding='utf-8'))
    c_data = json.load(open(os.path.join(ROOT, 'data', 'creatures.json'), encoding='utf-8'))
    b_data = json.load(open(os.path.join(ROOT, 'data', 'bosses.json'), encoding='utf-8'))

    large_ids = set(m_data.get('large', {}).keys()) | {b['id'] for b in b_data.get('bosses', [])}
    sm_info = {}
    for k, d in m_data.get('small', {}).items():
        sm_info[k] = {'size': 'small', 'el': d.get('element', '')}
    for d in c_data.get('creatures', []):
        sm_info[d['id']] = {'size': d.get('size', 'small'), 'el': d.get('element', '')}

    expected_ids = large_ids | set(sm_info.keys())
    assert len(expected_ids) == 222, f'魔物總數應為 222，目前 {len(expected_ids)}'
    assert set(cards.keys()) == expected_ids, (
        f'cards.json 鍵值不符：缺少 {expected_ids - set(cards.keys())}，多出 {set(cards.keys()) - expected_ids}'
    )

    valid_els = {'fire', 'water', 'wood', 'earth', 'wind', 'thunder', 'ice', 'light', 'dark'}
    beats = {
        'water': {'fire'},
        'fire': {'wood', 'ice'},
        'wood': {'earth', 'water'},
        'earth': {'water', 'thunder', 'wind'},
        'thunder': {'water'},
        'wind': {'wood', 'fire'},
        'ice': {'wood'},
        'light': {'dark'},
        'dark': {'light'},
    }
    place_fx = {
        'weapon': {'vs', 'vsize', 'el', 'status', 'attack', 'crit'},
        'head': {'xp', 'ult', 'heal'},
        'body': {'hp', 'def', 'regen', 'res', 'cold', 'heat'},
        'legs': {'res'},
        'feet': {'speed', 'stamina', 'breath'},
        'offhand': {'rsize'},
        'acc': {'attack', 'crit', 'dig', 'drop'},
    }
    fx_limits = {
        'vs': (0.20, 0.25), 'vsize': (0.15, 0.20), 'el': (0.0, 0.10),
        'status': (0.08, 0.10), 'attack': (0.04, 0.05), 'crit': (0.05, 0.07),
        'xp': (0.08, 0.10), 'ult': (0.10, 0.12), 'heal': (1, 2),
        'hp': (2, 3), 'def': (0.03, 0.04), 'regen': (1, 1),
        'res': (0.20, 0.25), 'rsize': (0.15, 0.18), 'speed': (0.04, 0.05),
        'stamina': (0.12, 0.15), 'breath': (0.12, 0.15), 'dig': (0.12, 0.15),
        'drop': (0.06, 0.08), 'cold': (1, 1), 'heat': (1, 1),
    }

    for k in large_ids:
        c = cards[k]
        assert set(c.keys()) == {'desc'}, f'大型魔物 {k} 只可寫 desc，目前欄位 {set(c.keys())}'
        desc = c.get('desc', '')
        assert 1 <= len(desc) <= 24, f'{k} desc 長度({len(desc)}) 須在 1~24'
        assert not re.search(r'[0-9%+＋％]', desc), f'{k} desc 不可寫數值：{desc}'

    place_counts = Counter()
    prefix_counts = Counter()
    tradeoff_count = 0

    for k, info in sm_info.items():
        c = cards[k]
        assert {'place', 'fx', 'prefix', 'desc'} <= set(c.keys()), f'{k} 缺少必要欄位'
        place = c['place']
        assert place in place_fx, f'{k} 無效部位 {place}'
        place_counts[place] += 1

        prefix = c['prefix']
        assert len(prefix) == 2, f'{k} prefix「{prefix}」必須為 2 個字'
        prefix_counts[prefix] += 1

        desc = c['desc']
        assert 1 <= len(desc) <= 24, f'{k} desc 長度({len(desc)}) 須在 1~24：{desc}'
        assert not re.search(r'[0-9%+＋％]', desc), f'{k} desc 不可寫數值：{desc}'

        fx = c['fx']
        assert 1 <= len(fx) <= 2, f'{k} fx 須有 1~2 個效果'
        sz_idx = 1 if info['size'] == 'medium' else 0
        has_neg = any(v < 0 for v in fx.values())
        if has_neg:
            tradeoff_count += 1

        for code, val in fx.items():
            parts = code.split(':')
            fk = parts[0]
            assert fk in place_fx[place], f'{k} 效果 {code} 不可放在 {place}'
            if fk in ('vs', 'el', 'res'):
                assert len(parts) == 2 and parts[1] in valid_els, f'{k} 效果 {code} 屬性錯誤'
                if fk == 'vs' and info['el'] in beats:
                    assert parts[1] in beats[info['el']], f'{k}({info["el"]}) 無法剋制 {parts[1]}'
                if fk == 'el':
                    assert info['size'] == 'medium', f'{k} 非中型魔物不可使用 {code}'
            elif fk == 'status':
                assert len(parts) == 2 and parts[1] in ('fire', 'ice', 'thunder'), f'{k} 異常狀態 {code} 錯誤'
            elif fk in ('vsize', 'rsize'):
                assert len(parts) == 2 and parts[1] in ('small', 'medium', 'large'), f'{k} 體型 {code} 錯誤'
            else:
                assert len(parts) == 1, f'{k} 效果代號格式錯誤 {code}'

            lim = fx_limits[fk][sz_idx]
            assert lim > 0, f'{k}({info["size"]}) 不可使用 {code}'
            assert abs(val) <= lim + 1e-9, f'{k} 效果 {code}={val} 超過上限 {lim}'
            if fk in ('heal', 'hp', 'regen', 'cold', 'heat'):
                assert isinstance(val, int), f'{k} 效果 {code} 須為整數'

    for pl in place_fx:
        assert place_counts[pl] >= 15, f'部位 {pl} 張數({place_counts[pl]}) 少於 15'
    assert place_counts['weapon'] <= 60, f'weapon 張數({place_counts["weapon"]}) 超過 60'
    for pf, cnt in prefix_counts.items():
        assert cnt <= 3, f'稱號「{pf}」重複 {cnt} 次，超過 3 次上限'
    assert tradeoff_count <= 20, f'優缺點卡張數({tradeoff_count}) 超過 20'

    existing_set_ids = {'ice', 'fire', 'sea', 'desert', 'wood'}
    seen_set_ids = set()
    assert len(sets) >= 8, f'cards.json sets 數量({len(sets)}) 少於 8 組'
    slot_cap = {'weapon': 2, 'acc': 2, 'head': 1, 'body': 1, 'legs': 1, 'feet': 1, 'offhand': 1}
    for s in sets:
        sid = s.get('id', '')
        assert sid and sid not in existing_set_ids and sid not in seen_set_ids, f'無效或重複的組合 id: {sid}'
        seen_set_ids.add(sid)
        assert s.get('name', '').strip(), f'組合 {sid} 缺少名稱'
        scards = s.get('cards', [])
        assert 2 <= len(scards) <= 4 and len(set(scards)) == len(scards), f'組合 {sid} 卡片須為 2~4 張不重複'
        used = Counter()
        for cid in scards:
            assert cid in cards and 'place' in cards[cid], f'組合 {sid} 的卡片 {cid} 須為有部位的魔物卡'
            pl = cards[cid]['place']
            used[pl] += 1
            assert used[pl] <= slot_cap[pl], f'組合 {sid} 部位 {pl} 超過可同時插的上限({slot_cap[pl]})'
        sfx = s.get('fx', {})
        assert len(sfx) >= 1, f'組合 {sid} 缺少效果'
        for code, val in sfx.items():
            fk = code.split(':')[0]
            assert fk in fx_limits, f'組合 {sid} 未知效果 {code}'
            assert 0 < val <= fx_limits[fk][1] + 1e-9, f'組合 {sid} 效果 {code}={val} 超過中型單卡上限'

    print(f'cards OK: total={len(cards)}, sets={len(sets)}, tradeoffs={tradeoff_count}')


def check_tablets():
    path = os.path.join(ROOT, 'data', 'tablets.json')
    assert os.path.exists(path), '缺少 data/tablets.json'
    data = json.load(open(path, encoding='utf-8'))
    tablets = data.get('tablets', [])
    assert len(tablets) == 8, f'tablets 數量應為 8，目前 {len(tablets)}'
    expected_ids = {'grass', 'snow', 'lava', 'cave', 'forest', 'desert', 'coast', 'swamp'}
    seen_ids = set()
    seen_regions = set()

    def _check_one(t, label):
        title = t.get('title', '')
        assert 4 <= len(title) <= 8, f'{label} title「{title}」長度({len(title)}) 須在 4~8'
        lines = t.get('lines', [])
        assert len(lines) == 6, f'{label} lines 數量({len(lines)}) 必須剛好 6 段'
        for idx, ln in enumerate(lines, 1):
            assert 20 <= len(ln) <= 45, f'{label} 第 {idx} 段字數({len(ln)}) 須在 20~45：{ln}'
        full_txt = ''.join(lines)
        words = t.get('words', [])
        assert 2 <= len(words) <= 3, f'{label} words 數量({len(words)}) 須為 2~3 個'
        for w in words:
            assert isinstance(w, list) and len(w) == 2 and w[0] and w[1], f'{label} words 格式錯誤：{w}'
            assert w[0] in full_txt, f'{label} 詞語「{w[0]}」未出現在文章內'
        qs = t.get('questions', [])
        assert len(qs) == 3, f'{label} questions 數量({len(qs)}) 必須剛好 3 題'
        for qi, q in enumerate(qs, 1):
            assert q.get('type') == 'choice', f'{label} Q{qi} type 須為 choice'
            opts = q.get('options', [])
            assert len(opts) == 4 and len(set(opts)) == 4, f'{label} Q{qi} 須有 4 個不重複選項'
            ans = q.get('answer')
            assert isinstance(ans, int) and 0 <= ans <= 3, f'{label} Q{qi} answer({ans}) 須為 0~3'
            assert q.get('explain', '').strip(), f'{label} Q{qi} 缺少 explain'

    for t in tablets:
        tid = t.get('id', '')
        reg = t.get('region')
        assert tid in expected_ids and tid not in seen_ids, f'無效或重複的石板 id: {tid}'
        assert isinstance(reg, int) and 0 <= reg <= 7 and reg not in seen_regions, f'石板 {tid} region({reg}) 錯誤或重複'
        seen_ids.add(tid)
        seen_regions.add(reg)
        _check_one(t, f'tablet:{tid}')

    final = data.get('final')
    assert isinstance(final, dict), '缺少 final 最後一塊石板'
    _check_one(final, 'tablet:final')

    # 檢查 data/ 下所有文字檔案不可出現「着」「裏」
    data_dir = os.path.join(ROOT, 'data')
    for dp, _, fns in os.walk(data_dir):
        for fn in fns:
            if not fn.endswith(('.json', '.js')):
                continue
            fp = os.path.join(dp, fn)
            txt = open(fp, encoding='utf-8').read()
            for bad_ch in ('着', '裏'):
                assert bad_ch not in txt, f'{os.path.relpath(fp, ROOT)} 含有禁用字「{bad_ch}」'

    print(f'tablets OK: 8 regions + final, 0 non-TW chars in data/')


if __name__ == '__main__':
    items, monsters = load_known_ids()
    extra_items, extra_monsters = load_extra_story_ids()
    check_story(items | extra_items, monsters | extra_monsters)
    craft_targets, sell_keys, new_item_map, c_ids = check_creatures(items, monsters)
    check_bosses(items | set(new_item_map.keys()), monsters | c_ids)
    cook_counts = check_cooking(items, set(new_item_map.keys()))
    cook_ings = {x['id'] for x in json.load(open(os.path.join(ROOT, 'data', 'cooking.json'), encoding='utf-8')).get('newIngredients', [])}
    check_plants(items | set(new_item_map.keys()) | cook_ings)
    check_villagers()
    check_festivals(items | set(new_item_map.keys()) | cook_ings)
    check_cards()
    check_tablets()
    check_questions()
    for iid, it in new_item_map.items():
        c_cnt = len(craft_targets.get(iid, set()))
        k_cnt = cook_counts.get(iid, 0)
        if it.get('type') in ('material', 'food'):
            assert c_cnt >= 1 or k_cnt >= 1, f'素材/食物 {iid} 不能只有收購價，必須有製造或料理用途'
        if it.get('type') == 'material' and it.get('rarity', 1) >= 3:
            assert c_cnt >= 2, f'稀有素材 {iid} 只能做 {c_cnt} 種成品，應至少能製造 2 種以上'
        if it.get('type') == 'food' or (it.get('type') == 'material' and it.get('edible')):
            assert k_cnt >= 2, f'可食用食材 {iid} 只用於 {k_cnt} 道料理，應至少用於 2 道以上'
        assert c_cnt >= 1 or k_cnt >= 1 or iid in sell_keys, f'新物品 {iid} 沒有任何用途'
    print('ALL DATA CHECKS PASSED')
