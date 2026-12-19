# 檢查 data/story/*.json 與 data/cooking.json（若存在）是否符合 HANDOFF_ANTIGRAVITY.md 規格六、規格七
import glob
import json
import os
import re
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


def check_story(base_items, base_monsters):
    story_files = sorted(glob.glob(os.path.join(ROOT, 'data', 'story', '*.json')))
    assert story_files, '找不到 data/story/*.json'

    valid_goals = {'talk', 'collect', 'craft', 'kill', 'reach', 'answer', 'level'}
    valid_reach = {'village', 'nest_moss', 'camp'}
    valid_subjects = {'chinese', 'math', 'science', 'social', 'english', 'any'}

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
        elif data['chapter'] == 1:
            assert 4 <= main_cnt <= 5, f'{fname}: 第一章主線任務數 {main_cnt} 應為 4～5 個'
        assert side_cnt >= 4, f'{fname}: 支線委託數 {side_cnt} 應至少 4 個'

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

            for it in q.get('reward', {}).get('items', []):
                assert it['id'] in known_items, f'{fname}: {qid} 獎勵物品 {it["id"]} 不存在'

        print(f'story OK: {fname} (main={main_cnt}, side={side_cnt}, dialogues={len(dialogues)})')


def check_cooking(base_items):
    cook_path = os.path.join(ROOT, 'data', 'cooking.json')
    if not os.path.exists(cook_path):
        print('cooking.json 尚未建立，略過檢查')
        return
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

    known_items = base_items | new_ids
    valid_stations = {'campfire', 'pot'}
    valid_effects = {'regen', 'attack', 'defense', 'stamina', 'cold', 'heat', 'dig', 'xp'}
    valid_unlocks = {'start', 'discover', 'shop', 'quest'}

    recipe_ids = set()
    recipe_names = set()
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
        for ef in r.get('effects', []):
            assert ef.get('type') in valid_effects, f'{rid} effect.type 錯誤：{ef.get("type")}'
            assert 1 <= ef.get('duration', 0) <= 300, f'{rid} duration 超出 1~300'

    print(f'cooking OK: {len(recipes)} recipes, {len(new_ing)} newIngredients')


if __name__ == '__main__':
    items, monsters = load_known_ids()
    check_story(items, monsters)
    check_cooking(items)
    print('ALL DATA CHECKS PASSED')
