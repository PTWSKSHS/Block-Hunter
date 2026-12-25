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
    'easter': {
        'story': '春天來了，村子要舉辦彩蛋尋寶遊戲與彩蛋兔飛車表演，請幫忙蒐集彩繪與編織材料！',
        'bring': {
            'text': '編織彩蛋籃與顏料的天然材料',
            'items': [['apple', 5], ['stick', 8]],
        },
        'lines': [
            '復活節快樂！草叢裡藏了好多繽紛的彩蛋喔！',
            '兔子耳朵長長的，聽覺靈敏又會跳得很高呢！',
            '春分過後的滿月第一個星期日，就是復活節！',
            '抬頭看！彩蛋兔車晚上會帶著禮物飛過村莊！',
            '彩蛋大彈弓射起來既輕巧又準確，快去試試看！',
        ],
        'questions': [
            {
                'question': '復活節的「彩蛋」在傳統上象徵什麼意義？',
                'options': ['新生與希望的開始', '冬天的寒冷與冰霜', '秋天落葉與豐收季', '夜晚的星星與月亮'],
                'answer': 0,
                'explain': '蛋孕育著新生命，在春天慶祝復活節時，彩蛋象徵萬物復甦與嶄新的希望。',
            },
            {
                'question': '復活節常見的動物代表是「復活節兔」，這跟兔子哪個特點有關？',
                'options': ['繁殖力強，象徵春天生機盎然', '冬天會在海裡冬眠到春天醒來', '喜歡把彩色的石頭塗成紅綠色', '會用長長的尾巴在樹梢築巢'],
                'answer': 0,
                'explain': '兔子繁殖能力強，在歐美文化中常被視為春天生命力與富饒的象徵。',
            },
            {
                'question': '復活節日期每年不太固定，通常是每年「春分」滿月後的第一個星期幾？',
                'options': ['星期日', '星期一', '星期三', '星期五'],
                'answer': 0,
                'explain': '西方傳統規定復活節在每年春分（約 3 月 21 日）後第一次滿月後的第一個星期日。',
            },
            {
                'question': '想用英語對朋友說「復活節快樂」，應該說哪一句？',
                'options': ['Happy Easter!', 'Happy New Year!', 'Merry Christmas!', 'Good morning!'],
                'answer': 0,
                'explain': 'Easter 是復活節，Happy Easter! 就是祝別人復活節快樂。',
            },
            {
                'question': '天然食物中，哪一種植物食材常被用來當作「黃色」彩蛋的天然染料？',
                'options': ['薑黃或洋蔥皮', '深海黑墨魚汁', '燒焦的黑木炭粉', '透明純淨的白開水'],
                'answer': 0,
                'explain': '薑黃、洋蔥皮能煮出金黃色天然染汁，甜菜根可染粉紅，紫高麗菜可染藍紫色。',
            },
            {
                'question': '地球在「春分」這一天，白天與黑夜的時間長度有什麼特別之處？',
                'options': ['全球白天和黑夜幾乎一樣長', '北半球整天二十四小時都是白天', '太陽完全不會從東邊升起來', '黑夜比白天多出十個小時'],
                'answer': 0,
                'explain': '春分時太陽直射赤道，全球各地晝夜長度幾乎相等，各約 12 小時。',
            },
            {
                'question': '兔子的長耳朵除了幫助聽見遠方聲音之外，還有什麼重要的生理功能？',
                'options': ['幫助身體散發多餘的熱量', '用來當成翅膀在空中滑翔', '儲存冬天要吃的胡蘿蔔', '在泥土裡挖出深水井'],
                'answer': 0,
                'explain': '兔子耳朵布滿血管，表面積大，能有效散熱調節體溫。',
            },
        ],
        'food': 'easter_bun',
        'charm': 'charm_easter',
        'specials': ['easter_sling', 'easter_helmet'],
        'items': [
            {
                'id': 'easter_bun', 'name': '彩蛋甜餅', 'type': 'food', 'food': 5,
                'icon': {'shape': 'bread', 'color': '#f5a8c8'},
                'desc': '復活節限定的糖霜彩蛋點心，香甜可口',
            },
            {
                'id': 'charm_easter', 'name': '彩蛋護符', 'type': 'charm',
                'as': ['charm_wind', 'charm_heal'], 'bonus': {'hp': 3},
                'icon': {'shape': 'charm', 'color': '#a8e063'},
                'desc': '跑起來更快；在村莊或草原會慢慢回血；生命上限 +3',
            },
            {
                'id': 'easter_sling', 'name': '彩蛋大彈弓', 'type': 'weapon',
                'element': 'wind', 'durability': 420, 'rarity': 4,
                'weapon': {
                    'kind': 'sling', 'damage': 7, 'speed': 0.28, 'element': 'wind',
                    'scale': {'dex': 'B', 'luk': 'C'}, 'req': {'level': 6},
                    'look': {'blade': '#f5a8c8', 'handle': '#8a5c38', 'guard': '#a8e063', 'gem': '#70d6ff'},
                    'model': [
                        ['cyl', 0.06, 0.36, 0.06, 0, 0.14, 0, '#8a5c38'],
                        ['box', 0.08, 0.32, 0.08, -0.14, 0.42, 0, '#a8e063', 0, 0, 0.4],
                        ['box', 0.08, 0.32, 0.08, 0.14, 0.42, 0, '#70d6ff', 0, 0, -0.4],
                        ['sphere', 0.13, 0.16, 0.13, 0, 0.56, 0.06, '#f5a8c8'],
                        ['sphere', 0.08, 0.08, 0.08, 0, 0.56, 0.06, '#ffe066'],
                        ['cyl', 0.03, 0.44, 0.03, 0, 0.54, 0, '#ffd447', 0, 0, 1.57],
                    ],
                },
                'icon': {'color': '#f5a8c8'},
                'desc': '復活節限定：繽紛彩蛋造型的風屬性大彈弓，射速極快',
            },
            {
                'id': 'easter_helmet', 'name': '兔耳頭盔', 'type': 'armor', 'slot': 'head',
                'armor': 0.08, 'weight': 1, 'durability': 320, 'bonus': {'hp': 3}, 'req': {'level': 5},
                'icon': {'shape': 'helmet', 'color': '#f5a8c8'},
                'desc': '復活節限定：長著可愛兔耳朵的頭盔，生命上限 +3',
            },
        ],
        'team': '彩蛋兔車',
        'flyer': {
            'parts': [
                {'id': 'cart', 'shape': 'box', 'size': [1.8, 1.0, 2.8], 'pos': [0, 0.6, -1.6], 'color': '#f5a8c8'},
                {'id': 'rim', 'shape': 'box', 'size': [2.0, 0.25, 3.0], 'pos': [0, 1.1, -1.6], 'color': '#ffe066'},
                {'id': 'egg1', 'shape': 'sphere', 'size': [0.8, 1.0, 0.8], 'pos': [-0.4, 1.4, -1.4], 'color': '#70d6ff'},
                {'id': 'egg2', 'shape': 'sphere', 'size': [0.8, 1.0, 0.8], 'pos': [0.4, 1.4, -1.9], 'color': '#a8e063'},
                {'id': 'wingL', 'shape': 'box', 'size': [1.8, 0.12, 1.1], 'pos': [-1.7, 0.9, -1.5], 'color': '#fff5d6', 'anim': 'wingFlap'},
                {'id': 'wingR', 'shape': 'box', 'size': [1.8, 0.12, 1.1], 'pos': [1.7, 0.9, -1.5], 'color': '#fff5d6', 'anim': 'wingFlap'},
                {'id': 'bunny_body', 'shape': 'sphere', 'size': [1.1, 0.9, 1.5], 'pos': [0, 0.7, 2.1], 'color': '#ffffff', 'anim': 'bob'},
                {'id': 'bunny_head', 'shape': 'sphere', 'size': [0.9, 0.85, 0.9], 'pos': [0, 1.35, 2.8], 'color': '#ffffff', 'anim': 'headLook'},
                {'id': 'earL', 'shape': 'cone', 'size': [0.24, 0.95, 0.2], 'pos': [-0.26, 2.05, 2.75], 'color': '#ff9ec4'},
                {'id': 'earR', 'shape': 'cone', 'size': [0.24, 0.95, 0.2], 'pos': [0.26, 2.05, 2.75], 'color': '#ff9ec4'},
                {'id': 'eyeL', 'shape': 'sphere', 'size': [0.14, 0.14, 0.1], 'pos': [-0.24, 1.42, 3.22], 'color': '#e03c6c', 'glow': True},
                {'id': 'eyeR', 'shape': 'sphere', 'size': [0.14, 0.14, 0.1], 'pos': [0.24, 1.42, 3.22], 'color': '#e03c6c', 'glow': True},
                {'id': 'tail', 'shape': 'sphere', 'size': [0.45, 0.45, 0.45], 'pos': [0, 0.75, 1.2], 'color': '#ffffff', 'anim': 'tailWag'},
                {'id': 'legFL', 'shape': 'box', 'size': [0.28, 0.5, 0.32], 'pos': [-0.36, 0.25, 2.5], 'color': '#f5e6ec', 'anim': 'legSwing', 'phase': 0},
                {'id': 'legFR', 'shape': 'box', 'size': [0.28, 0.5, 0.32], 'pos': [0.36, 0.25, 2.5], 'color': '#f5e6ec', 'anim': 'legSwing', 'phase': 0.5},
                {'id': 'legBL', 'shape': 'box', 'size': [0.32, 0.5, 0.36], 'pos': [-0.38, 0.25, 1.6], 'color': '#f5e6ec', 'anim': 'legSwing', 'phase': 0.5},
                {'id': 'legBR', 'shape': 'box', 'size': [0.32, 0.5, 0.36], 'pos': [0.38, 0.25, 1.6], 'color': '#f5e6ec', 'anim': 'legSwing', 'phase': 0},
            ],
        },
    },
    'children': {
        'story': '四月四日兒童節到了，大家正在摺紙鶴、做風車布置廣場，快幫忙準備材料一起慶祝吧！',
        'bring': {
            'text': '製作彩色風車與紙船的木棒跟鐵塊',
            'items': [['stick', 10], ['iron_ingot', 4]],
        },
        'lines': [
            '兒童節快樂！廣場的彩色風車轉得真漂亮！',
            '風車轉動是風力帶動葉片的能量轉換喔！',
            '記得要保護好自己的《兒童權利公約》權益！',
            '晚上抬頭看，巨大的紙鶴飛船會送禮物來！',
            '風車雙刃刀揮起來像兩朵小風車在旋轉呢！',
        ],
        'questions': [
            {
                'question': '在臺灣，兒童節是每年的哪一天？',
                'options': ['4 月 4 日', '5 月 5 日', '6 月 1 日', '10 月 10 日'],
                'answer': 0,
                'explain': '臺灣的兒童節訂於每年 4 月 4 日，與清明節相近常一起放連假。',
            },
            {
                'question': '《兒童權利公約》保障全球兒童的四大基本權利不包含下列哪一項？',
                'options': ['不需要受教育的權利', '生存與發展的權利', '受保護免於傷害的權利', '表意與參與的權利'],
                'answer': 0,
                'explain': '《兒童權利公約》保障生存權、受保護權、發展權（含受教權）與參與表意權。',
            },
            {
                'question': '玩「風車」時，吹氣或風吹來就能讓風車轉動，這是哪一種能量的轉換？',
                'options': ['風能轉換成動能', '電能轉換成光能', '化學能轉換成熱能', '磁能轉換成聲能'],
                'answer': 0,
                'explain': '流動的空氣（風）推動扇葉旋轉，就是把風能轉換成機械動能。',
            },
            {
                'question': '想用英語祝同學「兒童節快樂」，應該怎麼說？',
                'options': ["Happy Children's Day!", 'Happy Teacher Day!', 'Merry Christmas!', 'Happy Birthday!'],
                'answer': 0,
                'explain': "Children's Day 是兒童節，Happy Children's Day! 就是兒童節快樂。",
            },
            {
                'question': '為什麼紙飛機摺出對稱的機翼，能比揉成一團的紙飛得更遠？',
                'options': ['機翼能產生向上的升力並減少空氣阻力', '紙張摺起來之後重量會變成原來的兩倍', '摺過的紙會自動產生磁力往北方飛行', '空氣遇到尖角會全部消失不見'],
                'answer': 0,
                'explain': '機翼的流線造型能減少阻力並利用氣流產生升力，讓紙飛機滑翔更遠。',
            },
            {
                'question': '在臺灣《兒童及少年福利與權益保障法》中，「兒童」通常是指未滿幾歲的人？',
                'options': ['未滿 12 歲', '未滿 18 歲', '未滿 20 歲', '未滿 6 歲'],
                'answer': 0,
                'explain': '依我國兒少法規定，未滿 12 歲稱為「兒童」，12 歲以上未滿 18 歲稱為「少年」。',
            },
            {
                'question': '玩遊戲或閱讀時，每次連續用眼約 30 分鐘就應該休息 10 分鐘並看遠方，主要是為了保護哪個器官？',
                'options': ['眼睛（預防近視）', '耳朵（預防重聽）', '牙齒（預防蛀牙）', '膝蓋（預防扭傷）'],
                'answer': 0,
                'explain': '近距離用眼過度會讓睫狀肌疲勞，適時休息看遠方是保護視力的好習慣。',
            },
        ],
        'food': 'children_candy',
        'charm': 'charm_children',
        'specials': ['children_dual', 'children_helmet'],
        'items': [
            {
                'id': 'children_candy', 'name': '彩虹棒糖', 'type': 'food', 'food': 5,
                'icon': {'shape': 'apple', 'color': '#ff70a6'},
                'desc': '兒童節限定的七彩漩渦棒棒糖，吃一口充滿活力',
            },
            {
                'id': 'charm_children', 'name': '童心護符', 'type': 'charm',
                'as': ['charm_wind', 'charm_wise'], 'bonus': {'attack': 0.04},
                'icon': {'shape': 'charm', 'color': '#70d6ff'},
                'desc': '跑起來更快；答題經驗與獎勵增加；攻擊力 +4%',
            },
            {
                'id': 'children_dual', 'name': '風車雙刃刀', 'type': 'weapon',
                'element': 'wind', 'durability': 420, 'rarity': 4,
                'weapon': {
                    'kind': 'dual', 'damage': 7, 'speed': 0.29, 'element': 'wind',
                    'scale': {'dex': 'B', 'str': 'C'}, 'req': {'level': 6},
                    'look': {'blade': '#70d6ff', 'handle': '#f5a838', 'guard': '#ff70a6', 'gem': '#ffe066'},
                    'model': [
                        ['cyl', 0.05, 0.34, 0.05, 0, 0.14, 0, '#f5a838'],
                        ['box', 0.24, 0.06, 0.1, 0, 0.32, 0, '#ffe066'],
                        ['box', 0.18, 0.32, 0.05, 0.1, 0.56, 0, '#70d6ff', 0, 0, -0.35],
                        ['box', 0.18, 0.32, 0.05, -0.1, 0.56, 0, '#ff70a6', 0, 0, 0.35],
                        ['box', 0.18, 0.32, 0.05, 0, 0.56, 0.1, '#a8e063', 0.35, 0, 0],
                        ['sphere', 0.08, 0.08, 0.08, 0, 0.56, 0, '#ffe066'],
                    ],
                },
                'icon': {'color': '#70d6ff'},
                'desc': '兒童節限定：彩色紙風車造型的風屬性雙刃刀，揮舞輕快',
            },
            {
                'id': 'children_helmet', 'name': '紙船頭盔', 'type': 'armor', 'slot': 'head',
                'armor': 0.08, 'weight': 1, 'durability': 320, 'bonus': {'hp': 3}, 'req': {'level': 5},
                'icon': {'shape': 'helmet', 'color': '#70d6ff'},
                'desc': '兒童節限定：童趣紙船帽造型頭盔，生命上限 +3',
            },
        ],
        'team': '紙鶴飛船',
        'flyer': {
            'parts': [
                {'id': 'hull', 'shape': 'box', 'size': [1.6, 0.9, 3.6], 'pos': [0, 0.6, 0], 'color': '#70d6ff'},
                {'id': 'bow', 'shape': 'cone', 'size': [1.4, 1.8, 1.0], 'pos': [0, 0.7, 2.5], 'color': '#ff70a6', 'rot': [90, 0, 0]},
                {'id': 'stern', 'shape': 'cone', 'size': [1.2, 1.4, 0.8], 'pos': [0, 0.9, -2.2], 'color': '#ffe066', 'rot': [-90, 0, 0]},
                {'id': 'cabin', 'shape': 'box', 'size': [1.2, 0.8, 1.6], 'pos': [0, 1.35, -0.2], 'color': '#fff5d6'},
                {'id': 'wingL', 'shape': 'box', 'size': [2.8, 0.12, 1.4], 'pos': [-2.1, 1.1, 0.2], 'color': '#a8e063', 'anim': 'wingFlap'},
                {'id': 'wingR', 'shape': 'box', 'size': [2.8, 0.12, 1.4], 'pos': [2.1, 1.1, 0.2], 'color': '#a8e063', 'anim': 'wingFlap'},
                {'id': 'pinwheel_post', 'shape': 'cylinder', 'size': [0.14, 0.9, 0.14], 'pos': [0, 2.1, 0], 'color': '#f5a838'},
                {'id': 'pinwheel1', 'shape': 'box', 'size': [0.9, 0.25, 0.08], 'pos': [0, 2.55, 0.1], 'color': '#ff70a6', 'anim': 'tailWag'},
                {'id': 'pinwheel2', 'shape': 'box', 'size': [0.25, 0.9, 0.08], 'pos': [0, 2.55, 0.1], 'color': '#ffe066', 'anim': 'tailWag'},
                {'id': 'eyeL', 'shape': 'sphere', 'size': [0.18, 0.18, 0.1], 'pos': [-0.4, 0.9, 1.82], 'color': '#ffffff', 'glow': True},
                {'id': 'eyeR', 'shape': 'sphere', 'size': [0.18, 0.18, 0.1], 'pos': [0.4, 0.9, 1.82], 'color': '#ffffff', 'glow': True},
                {'id': 'tail_ribbon', 'shape': 'box', 'size': [0.4, 0.1, 1.4], 'pos': [0, 0.9, -3.2], 'color': '#ff9ec4', 'anim': 'tailWag'},
            ],
        },
    },
    'dragon': {
        'story': '端午節到了！村莊要組裝飛天龍舟並包香噴噴的粽子，請幫忙蒐集造舟與綁粽的材料！',
        'bring': {
            'text': '修補龍舟船身與綁粽的木棒和鐵錠',
            'items': [['stick', 12], ['iron_ingot', 4]],
        },
        'lines': [
            '端午節安康！河邊的龍舟鼓聲咚咚響起來了！',
            '家家門前掛上艾草和菖蒲，清香又能驅蚊呢！',
            '中午太陽最正的時候，試試看把生雞蛋立起來吧！',
            '晚上飛天龍舟會划過雲端，把大禮物送下來喔！',
            '揮舞龍舟長柄戟，就像帶著整艘龍舟乘風破浪！',
        ],
        'questions': [
            {
                'question': '端午節是在每年農曆的哪一天？',
                'options': ['五月初五', '正月初一', '七月初七', '八月十五'],
                'answer': 0,
                'explain': '農曆五月初五為端午節，也稱端陽節或五月節。',
            },
            {
                'question': '端午節划龍舟、吃粽子的習俗，主要是為了紀念哪一位戰國時期的愛國詩人？',
                'options': ['屈原', '李白', '杜甫', '蘇軾'],
                'answer': 0,
                'explain': '相傳楚國大夫屈原投汨羅江後，百姓划船打撈並投粽餵魚，演變成端午節習俗。',
            },
            {
                'question': '端午節在家門口懸掛「艾草」和「菖蒲」，在生活中有什麼實際的科學功用？',
                'options': ['植物散發特殊香氣能幫助驅趕蚊蟲', '葉片會吸收雨水讓家裡完全不潮濕', '能在夜晚發光照亮整條村莊道路', '能把夏天的氣溫立刻降低十度'],
                'answer': 0,
                'explain': '夏季蚊蟲滋生，艾草與菖蒲含有揮發性芳香精油，具有驅蟲避疫的實用效果。',
            },
            {
                'question': '「午時立蛋」時，為什麼生雞蛋有辦法垂直立在桌面上不會倒？',
                'options': ['蛋的重心落點通過與桌面接觸的小支點範圍內', '正午太陽引力會把雞蛋垂直往上吸住', '只有端午節當天的雞蛋殼才有磁力', '蛋白在中午十二點會全部結成固體'],
                'answer': 0,
                'explain': '只要讓蛋的重心鉛垂線落在接觸點（蛋殼微凸顆粒形成的支撐面）內，任何一天都能立起雞蛋！',
            },
            {
                'question': '划龍舟時大家必須聽著鼓聲「同時往後划槳」，船才會前進，這運用了什麼物理原理？',
                'options': ['槳往後推水，水給船一個向前的反作用力', '鼓聲的震動會把船直接推向終點線', '船槳把河水變輕讓龍舟浮起來', '水面在端午節時會自動往終點流動'],
                'answer': 0,
                'explain': '依據牛頓第三運動定律（作用力與反作用力），槳向後推水，水便向前推船前進。',
            },
            {
                'question': '臺灣常依作法不同分成「北部粽」和「南部粽」，下列敘述哪一項正確？',
                'options': ['北部粽先炒過米料再蒸熟，南部粽生米包餡水煮', '北部粽只包甜紅豆泥，南部粽全部只包新鮮水果', '北部粽一定用荷葉包，南部粽只能用玉米葉包', '北部粽不用煮就能吃，南部粽要用烤箱烤一小時'],
                'answer': 0,
                'explain': '傳統上北部粽（蒸粽）米粒先炒香蒸熟較有嚼勁；南部粽（水煮粽）以生米包料下水煮軟綿。',
            },
            {
                'question': '想用英語向大家祝賀「端午節安康／快樂」，應該說哪一句？',
                'options': ['Happy Dragon Boat Festival!', 'Happy Mid-Autumn Festival!', 'Happy Thanksgiving!', 'Happy Easter!'],
                'answer': 0,
                'explain': 'Dragon Boat Festival（龍舟節）就是端午節的英語名稱。',
            },
        ],
        'food': 'dragon_zongzi',
        'charm': 'charm_dragon',
        'specials': ['dragon_halberd', 'dragon_helmet'],
        'items': [
            {
                'id': 'dragon_zongzi', 'name': '端午粽子', 'type': 'food', 'food': 5,
                'icon': {'shape': 'bread', 'color': '#4c9e48'},
                'desc': '端午節限定的竹葉肉粽，香氣撲鼻',
            },
            {
                'id': 'charm_dragon', 'name': '端午護符', 'type': 'charm',
                'as': ['charm_thorn', 'charm_guard'], 'bonus': {'defense': 0.04},
                'icon': {'shape': 'charm', 'color': '#2e8b57'},
                'desc': '艾草香包護體，反彈部分近戰傷害並減少受傷；防禦力 +4%',
            },
            {
                'id': 'dragon_halberd', 'name': '龍舟長柄戟', 'type': 'weapon',
                'element': 'water', 'durability': 440, 'rarity': 4,
                'weapon': {
                    'kind': 'halberd', 'damage': 14, 'speed': 0.68, 'element': 'water',
                    'scale': {'str': 'B', 'dex': 'C'}, 'req': {'level': 7},
                    'look': {'blade': '#38c78a', 'handle': '#8a3224', 'guard': '#ffd447', 'gem': '#4ae8ff'},
                    'model': [
                        ['cyl', 0.06, 1.35, 0.06, 0, 0.55, 0, '#8a3224'],
                        ['box', 0.16, 0.12, 0.24, 0, 1.24, 0.04, '#e03c3c'],
                        ['cone', 0.10, 0.42, 0.08, 0, 1.50, 0, '#38c78a'],
                        ['box', 0.42, 0.14, 0.06, 0.18, 1.24, 0, '#ffd447'],
                        ['cone', 0.08, 0.22, 0.08, -0.14, 1.30, 0, '#ffd447'],
                        ['sphere', 0.10, 0.10, 0.10, 0, 1.24, 0.14, '#4ae8ff'],
                    ],
                },
                'icon': {'color': '#38c78a'},
                'desc': '端午限定：龍頭戟刃造型的水屬性長柄戟，氣勢如龍舟破浪',
            },
            {
                'id': 'dragon_helmet', 'name': '龍首頭盔', 'type': 'armor', 'slot': 'head',
                'armor': 0.09, 'weight': 2, 'durability': 340, 'bonus': {'attack': 0.04}, 'req': {'level': 6},
                'icon': {'shape': 'helmet', 'color': '#2e8b57'},
                'desc': '端午限定：碧綠龍角造型的端午頭盔，攻擊力 +4%',
            },
        ],
        'team': '飛天龍舟',
        'flyer': {
            'parts': [
                {'id': 'boat', 'shape': 'box', 'size': [1.6, 0.85, 5.2], 'pos': [0, 0.55, 0], 'color': '#2e8b57'},
                {'id': 'trimL', 'shape': 'box', 'size': [0.16, 0.3, 5.0], 'pos': [-0.85, 0.85, 0], 'color': '#ffd447'},
                {'id': 'trimR', 'shape': 'box', 'size': [0.16, 0.3, 5.0], 'pos': [0.85, 0.85, 0], 'color': '#ffd447'},
                {'id': 'neck', 'shape': 'cylinder', 'size': [0.55, 1.2, 0.55], 'pos': [0, 1.25, 2.7], 'color': '#e03c3c', 'rot': [20, 0, 0]},
                {'id': 'dragon_head', 'shape': 'box', 'size': [0.95, 0.78, 1.15], 'pos': [0, 1.85, 3.2], 'color': '#e03c3c', 'anim': 'headLook'},
                {'id': 'hornL', 'shape': 'cone', 'size': [0.16, 0.65, 0.16], 'pos': [-0.28, 2.45, 3.0], 'color': '#ffd447'},
                {'id': 'hornR', 'shape': 'cone', 'size': [0.16, 0.65, 0.16], 'pos': [0.28, 2.45, 3.0], 'color': '#ffd447'},
                {'id': 'eyeL', 'shape': 'sphere', 'size': [0.16, 0.16, 0.1], 'pos': [-0.42, 1.95, 3.6], 'color': '#7affff', 'glow': True},
                {'id': 'eyeR', 'shape': 'sphere', 'size': [0.16, 0.16, 0.1], 'pos': [0.42, 1.95, 3.6], 'color': '#7affff', 'glow': True},
                {'id': 'drum', 'shape': 'cylinder', 'size': [0.7, 0.65, 0.7], 'pos': [0, 1.25, 1.1], 'color': '#c73a2c'},
                {'id': 'oarL1', 'shape': 'box', 'size': [1.6, 0.08, 0.3], 'pos': [-1.5, 0.65, 1.0], 'color': '#f5a838', 'anim': 'wingFlap'},
                {'id': 'oarR1', 'shape': 'box', 'size': [1.6, 0.08, 0.3], 'pos': [1.5, 0.65, 1.0], 'color': '#f5a838', 'anim': 'wingFlap'},
                {'id': 'oarL2', 'shape': 'box', 'size': [1.6, 0.08, 0.3], 'pos': [-1.5, 0.65, -0.6], 'color': '#f5a838', 'anim': 'wingFlap', 'phase': 0.3},
                {'id': 'oarR2', 'shape': 'box', 'size': [1.6, 0.08, 0.3], 'pos': [1.5, 0.65, -0.6], 'color': '#f5a838', 'anim': 'wingFlap', 'phase': 0.3},
                {'id': 'tail_fin', 'shape': 'cone', 'size': [0.4, 1.4, 0.7], 'pos': [0, 1.3, -3.1], 'color': '#ffd447', 'rot': [-55, 0, 0], 'anim': 'tailWag'},
            ],
        },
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
