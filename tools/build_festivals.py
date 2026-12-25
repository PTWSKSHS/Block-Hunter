# 產生 data/festivals.json（保留 xmas、newyear 原樣，補齊其餘 9 個節日）
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

NEW_FESTIVALS = {
    'spring': {
        'story': '農曆新年就要到了，村莊要貼春聯、掛紅燈籠並準備團圓年菜，請幫忙蒐集生火材料吧！',
        'bring': {
            'text': '生火煮年菜的木棒與煤炭',
            'items': [['stick', 10], ['coal', 6]],
        },
        'lines': [
            '新年快樂！家家戶戶都貼上紅通通的春聯囉！',
            '除夕夜要記得吃團圓飯，大家一起守歲迎新年！',
            '大年初一剛好是農曆月初，晚上看不到月亮喔！',
            '穿上紅彤彤的新衣、領到壓歲錢，今年一定平安順利！',
            '晚上把限定春節護符跟爆竹流星錘帶回家吧！',
        ],
        'questions': [
            {
                'question': '傳統「春節」是指農曆的哪一天？',
                'options': ['正月初一', '正月十五', '五月初五', '八月十五'],
                'answer': 0,
                'explain': '農曆正月初一是新年的第一天，也就是春節（大年初一）。',
            },
            {
                'question': '大年初一的夜晚，天空中的月相通常是什麼樣子？',
                'options': ['朔（新月，幾乎看不見）', '望（滿月，又大又圓）', '上弦月（右半邊亮）', '下弦月（左半邊亮）'],
                'answer': 0,
                'explain': '農曆每月初一稱為「朔」，月亮背光面朝向地球，所以夜空幾乎看不到月亮。',
            },
            {
                'question': '過年時長輩發給晚輩「壓歲錢」，原本的寓意是什麼？',
                'options': ['祈求平安健康、驅邪避凶', '比賽誰收集最多零用錢', '獎勵一年中都沒有生病', '請晚輩幫忙購買春聯紙'],
                'answer': 0,
                'explain': '「壓歲」原意為壓住邪祟（壓祟），象徵長輩祝福孩子平安長大。',
            },
            {
                'question': '除夕夜全家人聚在一起不早睡、等待新的一年到來，稱為什麼習俗？',
                'options': ['守歲', '踏青', '登高', '賞月'],
                'answer': 0,
                'explain': '除夕夜家人團聚聊天直到深夜迎接新年，稱為「守歲」。',
            },
            {
                'question': '春節貼「春」字或「福」字時，有些人會把字倒過來貼，代表什麼意思？',
                'options': ['諧音「春到、福到」的好兆頭', '單純因為不小心貼反了', '代表這戶人家還沒打掃完', '為了讓路過的小鳥看清楚'],
                'answer': 0,
                'explain': '「倒」與「到」諧音相同，倒貼春聯象徵春天與福氣已經來到家裡。',
            },
            {
                'question': '過年吃年糕的習俗，主要是取「年糕」哪一個吉祥諧音？',
                'options': ['年年高升', '年年有餘', '花開富貴', '團團圓圓'],
                'answer': 0,
                'explain': '「糕」與「高」同音，吃年糕象徵學業、生活與工作一年比一年進步（年年高升）。',
            },
            {
                'question': '想用英語祝朋友「農曆新年快樂」，下列哪一句最恰當？',
                'options': ['Happy Lunar New Year!', 'Happy Halloween!', 'Merry Christmas!', 'Happy Thanksgiving!'],
                'answer': 0,
                'explain': 'Lunar New Year 是農曆新年的常見英語說法，Happy Lunar New Year! 就是新年快樂。',
            },
        ],
        'food': 'spring_niangao',
        'charm': 'charm_spring',
        'specials': ['spring_flail', 'spring_helmet'],
        'items': [
            {
                'id': 'spring_niangao', 'name': '春節年糕', 'type': 'food', 'food': 5,
                'icon': {'shape': 'bread', 'color': '#d96b38'},
                'desc': '春節限定的香甜軟糯年糕，象徵年年高升',
            },
            {
                'id': 'charm_spring', 'name': '春節護符', 'type': 'charm',
                'as': ['charm_wise', 'charm_heat'], 'bonus': {'hp': 4},
                'icon': {'shape': 'charm', 'color': '#e03c3c'},
                'desc': '答題經驗與獎勵增加；在熔岩與炎熱地帶較不易耗體力；生命上限 +4',
            },
            {
                'id': 'spring_flail', 'name': '爆竹流星錘', 'type': 'weapon',
                'element': 'fire', 'durability': 420, 'rarity': 4,
                'weapon': {
                    'kind': 'flail', 'damage': 11, 'speed': 0.70, 'element': 'fire',
                    'scale': {'str': 'B', 'vit': 'C'}, 'req': {'level': 6},
                    'look': {'blade': '#e03c3c', 'handle': '#8a4a24', 'guard': '#ffd447', 'gem': '#ff8833'},
                    'model': [
                        ['cyl', 0.06, 0.48, 0.06, 0, 0.18, 0, '#8a4a24'],
                        ['box', 0.22, 0.07, 0.12, 0, 0.44, 0, '#ffd447'],
                        ['cyl', 0.04, 0.34, 0.04, 0, 0.64, 0, '#ffd447'],
                        ['cyl', 0.16, 0.32, 0.16, 0, 0.92, 0, '#e03c3c'],
                        ['cyl', 0.17, 0.06, 0.17, 0, 0.80, 0, '#ffd447'],
                        ['cyl', 0.17, 0.06, 0.17, 0, 1.04, 0, '#ffd447'],
                        ['cyl', 0.10, 0.24, 0.10, 0.14, 0.90, 0, '#e03c3c'],
                        ['cyl', 0.10, 0.24, 0.10, -0.14, 0.90, 0, '#e03c3c'],
                        ['sphere', 0.09, 0.09, 0.09, 0, 1.14, 0, '#ff8833'],
                    ],
                },
                'icon': {'color': '#e03c3c'},
                'desc': '春節限定：紅爆竹串製成的火屬性流星錘，威力十足',
            },
            {
                'id': 'spring_helmet', 'name': '春節頭盔', 'type': 'armor', 'slot': 'head',
                'armor': 0.09, 'weight': 2, 'durability': 320, 'bonus': {'hp': 3}, 'req': {'level': 5},
                'icon': {'shape': 'helmet', 'color': '#e03c3c'},
                'desc': '春節限定：喜氣的紅金舞獅頭盔，生命上限 +3',
            },
        ],
    },
    'lantern': {
        'story': '正月十五元宵夜到了，村莊要舉辦提燈猜燈謎大會，請幫忙準備點亮花燈的材料！',
        'bring': {
            'text': '製作花燈骨架與燃料的材料',
            'items': [['stick', 8], ['coal', 6]],
        },
        'lines': [
            '元宵節快樂！你看滿天的花燈和天燈亮起來了！',
            '今晚是正月十五，天上的滿月又圓又亮呢！',
            '村長在廣場出了好多燈謎，答對有湯圓吃喔！',
            '熱空氣比冷空氣輕，所以點火後天燈就會慢慢飄上去。',
            '拿著元宵花燈弓在夜晚冒險，就不怕黑漆漆的了！',
        ],
        'questions': [
            {
                'question': '元宵節又稱「上元節」，是在每年農曆的哪一天？',
                'options': ['正月十五', '正月初一', '七月初七', '九月初九'],
                'answer': 0,
                'explain': '農曆正月十五是一年中第一個月圓之夜，稱為元宵節或上元節。',
            },
            {
                'question': '正月十五的夜晚，如果天氣晴朗，天空中通常會出現哪一種月相？',
                'options': ['滿月（望）', '新月（朔）', '眉月', '殘月'],
                'answer': 0,
                'explain': '農曆十五日左右月球被太陽照亮的一面正對地球，稱為滿月（望）。',
            },
            {
                'question': '施放「天燈」（孔明燈）時，點燃底座燃料後天燈能緩緩上升，這是利用什麼科學原理？',
                'options': ['熱空氣膨脹密度變小而產生浮力', '天燈的紙張會吸引地磁往上拉', '燈籠裡的煙霧會往下方噴射推進', '月亮的重力把紙做的天燈吸上去'],
                'answer': 0,
                'explain': '空氣受熱後體積膨脹、密度比周圍冷空氣小，就像熱氣球一樣產生向上的浮力。',
            },
            {
                'question': '下列哪一項是臺灣新北市平溪在元宵節期間最著名的傳統活動？',
                'options': ['施放祈福天燈', '划龍舟比賽', '吃月餅賞月', '戴香包立蛋'],
                'answer': 0,
                'explain': '平溪天燈節與臺南鹽水蜂炮並稱臺灣元宵節代表性民俗活動（北天燈、南蜂炮）。',
            },
            {
                'question': '元宵節吃「元宵」或「湯圓」，除了好吃之外，主要象徵什麼意義？',
                'options': ['闔家團圓美滿', '夏天避暑消災', '紀念古代詩人', '祈求下雨豐收'],
                'answer': 0,
                'explain': '圓滾滾的湯圓與元宵象徵「團圓」，寄託家人平安幸福的心願。',
            },
            {
                'question': '元宵節「猜燈謎」時，人們常把謎語寫在什麼地方讓大家猜？',
                'options': ['懸掛的燈籠紙條上', '地板上的粉筆線裡', '河流漂流的小木船', '屋頂上的瓦片背面'],
                'answer': 0,
                'explain': '古人把謎語寫在紙條上貼於五彩花燈下讓人猜，因此稱為「燈謎」或「射燈虎」。',
            },
            {
                'question': '關於「元宵」和「湯圓」在傳統作法上的差別，下列哪一項說明正確？',
                'options': ['元宵用竹篩滾粉而成，湯圓用手揉麵團包餡', '元宵一定是鹹的，湯圓一定沒有包任何內餡', '元宵用油炸才能吃，湯圓一定要用炭火烤熟', '兩者完全是同一種食物，只是南北地區叫法不同'],
                'answer': 0,
                'explain': '傳統上「滾元宵、包湯圓」，元宵是餡料沾水在糯米粉中滾成，湯圓則是以糯米團揉搓包餡。',
            },
        ],
        'food': 'lantern_tangyuan',
        'charm': 'charm_lantern',
        'specials': ['lantern_bow', 'lantern_helmet'],
        'items': [
            {
                'id': 'lantern_tangyuan', 'name': '元宵湯圓', 'type': 'food', 'food': 5,
                'icon': {'shape': 'bread', 'color': '#ffece6'},
                'desc': '元宵節限定的芝麻甜湯圓，象徵圓滿團圓',
            },
            {
                'id': 'charm_lantern', 'name': '元宵護符', 'type': 'charm',
                'as': ['charm_light', 'charm_wise'], 'bonus': {'defense': 0.03},
                'icon': {'shape': 'charm', 'color': '#ffb833'},
                'desc': '夜晚看得比較清楚；答題經驗與獎勵增加；防禦力 +3%',
            },
            {
                'id': 'lantern_bow', 'name': '花燈獵人弓', 'type': 'weapon',
                'element': 'light', 'durability': 420, 'rarity': 4,
                'weapon': {
                    'kind': 'bow', 'damage': 9, 'speed': 0.35, 'element': 'light',
                    'scale': {'dex': 'B', 'int': 'C'}, 'req': {'level': 6},
                    'look': {'blade': '#ff4d4d', 'handle': '#8c4b22', 'guard': '#ffd447', 'gem': '#fff299'},
                    'model': [
                        ['cyl', 0.06, 0.36, 0.06, 0, 0.15, 0, '#8c4b22'],
                        ['box', 0.08, 0.36, 0.08, 0, 0.48, 0.14, '#c73a2c', -0.45, 0, 0],
                        ['box', 0.08, 0.36, 0.08, 0, -0.18, 0.14, '#c73a2c', 0.45, 0, 0],
                        ['cyl', 0.10, 0.22, 0.10, 0, 0.72, 0.24, '#ff4d4d'],
                        ['cyl', 0.10, 0.22, 0.10, 0, -0.42, 0.24, '#ff4d4d'],
                        ['sphere', 0.11, 0.11, 0.11, 0, 0.72, 0.24, '#fff299'],
                        ['sphere', 0.11, 0.11, 0.11, 0, -0.42, 0.24, '#fff299'],
                        ['cyl', 0.02, 1.10, 0.02, 0, 0.15, 0.24, '#ffd447'],
                    ],
                },
                'icon': {'color': '#ffb833'},
                'desc': '元宵限定：兩端掛著發光小花燈的長弓，光屬性',
            },
            {
                'id': 'lantern_helmet', 'name': '元宵頭盔', 'type': 'armor', 'slot': 'head',
                'armor': 0.08, 'weight': 1, 'durability': 320, 'bonus': {'hp': 3}, 'req': {'level': 5},
                'icon': {'shape': 'helmet', 'color': '#ffb833'},
                'desc': '元宵限定：溫暖發光的花燈帽盔，生命上限 +3',
            },
        ],
    },
}


def main():
    fpath = os.path.join(ROOT, 'data', 'festivals.json')
    data = json.load(open(fpath, encoding='utf-8'))
    fests = data.get('festivals', {})
    for k, v in NEW_FESTIVALS.items():
        fests[k] = v
    data['festivals'] = fests
    with open(fpath, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    print(f'festivals.json updated: {list(fests.keys())}')


if __name__ == '__main__':
    main()
