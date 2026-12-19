# 產生 data/questions/*.json 並檢查格式（國語自然：康軒、數學社會：翰林；英語暫用通用版範例題）
import json, sys, os
from fractions import Fraction as F

OUT = sys.argv[1]
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from q_math_hl import MATH_HL
from q_sci_kh import SCI_KH
from q_soc_hl import SOC_HL
from q_zh_kh import ZH_KH

def C(q, opts, ans, ex, d=1):  return dict(type='choice', question=q, options=opts, answer=ans, explain=ex, difficulty=d)
def TF(q, ans, ex, d=1):        return dict(type='truefalse', question=q, answer=ans, explain=ex, difficulty=d)
def FL(q, ans, ex, d=1):        return dict(type='fill', question=q, answer=ans, explain=ex, difficulty=d)
def OR(q, items, ex, d=2):      return dict(type='order', question=q, items=items, explain=ex, difficulty=d)
def MA(q, pairs, ex, d=2):      return dict(type='match', question=q, pairs=pairs, explain=ex, difficulty=d)

BANK = {}

# 國語：康軒 6上 第3～4單元（第7～12課，期末考範圍）
BANK['chinese'] = ZH_KH

# 數學：改用翰林 6上 第5～8單元（期末考範圍）
BANK['math'] = MATH_HL

# 自然：康軒 6上 第3～4單元（期末考範圍）
BANK['science'] = SCI_KH

# 社會：翰林 6上 第3～5單元（期末考範圍）
BANK['social'] = SOC_HL

BANK['english'] = [
 ('Unit 1 時間與作息', [
  C('"What time is it?" "It\'s seven thirty." 現在是幾點？', ['7:30', '7:13', '3:07', '7:03'], 0, 'seven = 7，thirty = 30，所以是 7:30。'),
  C('「我早上六點起床。」英文怎麼說？', ['I get up at six in the morning.', 'I go to bed at six in the morning.', 'I get up at six at night.', 'I eat lunch at six.'], 0, 'get up = 起床，at six = 在六點，in the morning = 在早上。'),
  FL('I ___ to school at 7:40.（我 7:40 去上學。）', ['go'], 'go to school = 去上學，主詞是 I，所以用 go。'),
  C('"brush my teeth" 是什麼意思？', ['刷牙', '洗臉', '梳頭髮', '吃早餐'], 0, 'brush = 刷，teeth = 牙齒（tooth 的複數）。'),
  TF('"eat breakfast" 的意思是「吃午餐」。', False, 'breakfast 是早餐，lunch 才是午餐，dinner 是晚餐。'),
  MA('請把英文和中文配對。', [['get up', '起床'], ['go to bed', '上床睡覺'], ['do my homework', '寫功課'], ['take a shower', '洗澡']], '這些都是一天作息的常用片語。', 2),
  OR('請把單字排成正確的問句：「你幾點上床睡覺？」', ['What', 'time', 'do', 'you', 'go', 'to', 'bed?'], '問「幾點」用 What time 開頭，後面接 do you + 動作。', 3),
  C('"It\'s a quarter past eight." 是幾點？', ['8:15', '8:45', '8:25', '7:45'], 0, 'a quarter = 四分之一小時 = 15 分鐘，past = 過了，所以是 8 點過 15 分。', 3),
  C('「現在是晚上九點。」英文怎麼說？', ['It\'s nine p.m.', 'It\'s nine a.m.', 'It\'s nineteen.', 'It\'s nine o\'clock in the morning.'], 0, 'p.m. 表示下午和晚上，a.m. 表示上午。', 2),
  FL('數字 12 的英文是 ______。', ['twelve'], '12 = twelve，11 = eleven，20 = twenty。'),
  C('"When do you do your homework?" 下列哪一個回答最適合？', ['I do my homework after dinner.', 'I am eleven years old.', 'It\'s sunny today.', 'Yes, I do.'], 0, '問「什麼時候」做功課，要回答時間，例如 after dinner（晚餐後）。', 2),
  TF('"noon" 是「中午」的意思。', True, 'noon = 中午 12 點，afternoon = 下午。'),
  C('"half past ten" 是幾點？', ['10:30', '10:15', '9:30', '10:50'], 0, 'half = 一半 = 30 分鐘，past ten = 十點過了，所以是 10:30。', 2),
  C('下列哪一個是「早上」常做的事？', ['eat breakfast', 'eat dinner', 'go to bed', 'watch the stars'], 0, 'breakfast 是早餐，在早上吃；dinner、go to bed、watch the stars 都是晚上。'),
  FL('「星期日」的英文是 ______。', ['Sunday', 'sunday'], 'Sunday = 星期日，Monday = 星期一，Saturday = 星期六。'),
 ]),
 ('Unit 2 問路與方向', [
  C('"Go straight." 是什麼意思？', ['直走', '左轉', '右轉', '停下來'], 0, 'go = 走，straight = 直直地，所以是直走。'),
  C('"Turn left." 是什麼意思？', ['左轉', '右轉', '直走', '回頭'], 0, 'turn = 轉彎，left = 左邊。'),
  C('「右轉」的英文是？', ['turn right', 'turn left', 'go straight', 'go back'], 0, 'right = 右邊，left = 左邊。'),
  C('"The bank is next to the post office." 銀行在哪裡？', ['在郵局旁邊', '在郵局對面', '在郵局後面', '在郵局裡面'], 0, 'next to = 在……旁邊；post office = 郵局。'),
  TF('"across from" 是「在……對面」的意思。', True, 'across from = 在對面，例如 The park is across from the school.（公園在學校對面。）'),
  MA('請把地點的英文和中文配對。', [['library', '圖書館'], ['hospital', '醫院'], ['park', '公園'], ['supermarket', '超級市場']], '這些是問路時常見的地點單字。', 2),
  FL('"Where is the zoo?" "It\'s ______ the school and the park."（在學校和公園中間）', ['between'], 'between A and B = 在 A 和 B 中間。', 2),
  C('「請問，火車站在哪裡？」英文怎麼說？', ['Excuse me, where is the train station?', 'Excuse me, what is the train station?', 'Excuse me, who is the train station?', 'Excuse me, how old is the train station?'], 0, '問地點用 where（哪裡），禮貌地開口用 Excuse me。'),
  OR('請把單字排成正確的句子：「在轉角右轉。」', ['Turn', 'right', 'at', 'the', 'corner.'], 'Turn right（右轉）+ at the corner（在轉角）。', 2),
  C('"behind" 是什麼意思？', ['在……後面', '在……前面', '在……旁邊', '在……上面'], 0, 'behind = 在後面，in front of = 在前面。'),
  TF('"in front of" 是「在……後面」的意思。', False, 'in front of 是「在……前面」；「在……後面」是 behind。'),
  C('"How can I get to the museum?" 下列哪一個回答最適合？', ['Go straight and turn left at the second corner.', 'I like the museum.', 'It\'s ten o\'clock.', 'Yes, you can.'], 0, '對方問「怎麼去博物館」，要回答路線。', 2),
  FL('「書店」的英文是 ______。（一個單字）', ['bookstore', 'book store', 'bookshop'], 'book（書）+ store（商店）= bookstore。'),
  C('"It\'s on your right." 是什麼意思？', ['它在你的右手邊', '它在你的左手邊', '你是對的', '它在你的後面'], 0, 'on your right = 在你的右手邊。（right 也有「正確」的意思，但這裡是方向。）', 2),
  C('Tom 說："I\'m sick." 他最應該去哪裡？', ['hospital', 'library', 'bookstore', 'zoo'], 0, 'sick = 生病，生病要去 hospital（醫院）。'),
 ]),
]

ABBR = {'chinese': 'zh', 'math': 'ma', 'science': 'sc', 'social': 'so', 'english': 'en'}
# 各科版本（還沒做正式題庫的科目先用「通用」）
VERSION = {'math': ('翰林', 'hl'), 'science': ('康軒', 'kh'), 'social': ('翰林', 'hl'), 'chinese': ('康軒', 'kh')}
VOL_CODE = {'6上': '6a', '6下': '6b'}
os.makedirs(OUT, exist_ok=True)
total = 0
for subj, units in BANK.items():
    ver, vcode = VERSION.get(subj, ('通用', 'ty'))
    out = []
    for ui, unit_def in enumerate(units, 1):
        if len(unit_def) == 4: unum, unit, qs, vol = unit_def
        elif len(unit_def) == 3: (unum, unit, qs), vol = unit_def, '6上'
        else: (unit, qs), unum, vol = unit_def, ui, '6上'
        assert vol in VOL_CODE, (subj, unit, vol)
        assert len(qs) >= 15, (subj, unit, len(qs))
        for qi, q in enumerate(qs, 1):
            assert q.get('explain'), (subj, unit, qi)
            if q['type'] == 'choice':
                assert 0 <= q['answer'] < len(q['options']) and len(set(q['options'])) == len(q['options']), (subj, unit, qi)
            if q['type'] == 'fill': assert isinstance(q['answer'], list) and q['answer']
            if q['type'] == 'truefalse': assert isinstance(q['answer'], bool)
            if q['type'] == 'match': assert len(set(p[1] for p in q['pairs'])) == len(q['pairs'])
            rec = {'id': f'{ABBR[subj]}-{vcode}-{VOL_CODE[vol]}-u{unum}-{qi:03d}', 'subject': subj, 'version': ver, 'volume': vol, 'unit': unit}
            rec.update(q)
            out.append(rec)
    with open(os.path.join(OUT, subj + '.json'), 'w', encoding='utf-8') as f:
        json.dump({'subject': subj, 'questions': out}, f, ensure_ascii=False, indent=1)
    total += len(out)
    print(subj, len(out))
print('total', total)
