# 依規格二十二（A39）產生 data/cards.json：222 張魔物卡片與 8 組組合效果
import json
import os
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# 23 隻大型魔物：只寫 desc（24 字內、不寫數值）
LARGE_DESC = {
    'mossbeast': '背負古老苔岩的巨獸，堅硬石甲能承受猛烈重擊。',
    'frostfang': '雪原冰峰的狼王，厚實毛皮能抵禦極寒風雪。',
    'moltendragon': '胸口燃燒高溫熔核的飛龍，吐息帶著熾熱火焰。',
    'thunderbeast': '雙角與背甲能蓄電的巨獸，擅長釋放強烈雷擊。',
    'galerex': '草原鳥龍群的霸主，靠疾風般的雙腳快速奔襲。',
    'oakwarden': '守護森林的古樹巨人，紮根大地能不斷修復身軀。',
    'jadewyvern': '翱翔林海的翠羽飛龍，銳利雙爪專門鎖定弱點。',
    'frostbear': '力大無窮的雪原白熊，厚重熊掌能擋下巨獸猛撲。',
    'glacierdragon': '盤旋雪峰的冰龍，極凍龍息能瞬間凍結敵人。',
    'magmaturtle': '背負火山岩甲的巨龜，高溫熔殼厚實卻十分沉重。',
    'obsidiangolem': '黑曜石打造的守護魔像，能輕鬆扛住巨獸衝擊。',
    'shadowwyvern': '夜空掠過的紫翼飛龍，每次俯衝都精準致命。',
    'tidalserpent': '稱霸深海的藍色水龍，掀起巨浪時帶有潮汐之力。',
    'crystalguardian': '嵌著五色晶核的古代石像，凝聚知識與光輝之力。',
    'abyssalseadragon': '深海七節青金海龍，擅長與大型巨獸正面交鋒。',
    'armoredleviathan': '披覆冰鋼鎧甲的深海巨鯨，體魄強壯得像座冰山。',
    'krakentitan': '揮舞八條帶電觸手的巨蛸，能同時累積戰意與精準度。',
    'lakeplesiosaur': '棲息大湖的長頸水龍，平靜水面下藏著強大治癒力。',
    'titanhermit': '背負巨大海螺的沙灘巨蟹，右螯厚重且擅長格擋。',
    'foreststagking': '頂著發光巨角的森林之王，林木氣息護佑著牠的雙腿。',
    'sandemperorscorp': '黃沙大漠的巨型蠍王，雙螯與毒尾專剋小型群敵。',
    'sandstonesphinx': '沙漠遺跡甦醒的獅像，日輪冠蘊含古代智慧結晶。',
    'bogdreadcroc': '沼澤濕地的暗鱗鱷王，能化解黑暗泥沼中的侵蝕。',
}

# 199 隻中小型魔物：(place, fx, prefix, desc)
SMALL_MED_CARDS = {
    # 基礎 3 隻小型（無特定元素）
    'fluffbun': ('feet', {'speed': 0.04}, '飛毛', '靠靈活後腿在草叢跳躍，跑起來像一陣輕風。'),
    'mudblob': ('body', {'hp': 2}, '軟泥', '全身由軟泥構成，受到擠壓也能保持充沛體力。'),
    'shadebat': ('head', {'ult': 0.10}, '夜翼', '在暗處靠超音波偵測敵人，總能搶先累積戰意。'),

    # 草原 23 隻小型
    'thornboar': ('weapon', {'vsize:small': 0.15}, '尖刺', '背上的硬刺又尖又密，連小型野獸都不敢靠近。'),
    'clawcrab': ('offhand', {'rsize:small': 0.15}, '鐵鉗', '厚實的大鉗子就像盾牌，能擋住小怪的撲咬。'),
    'dewdeer': ('feet', {'breath': 0.12}, '晨露', '清晨在草地奔跑的小鹿，氣息悠長不易疲累。'),
    'crestbird': ('feet', {'speed': 0.04}, '羽冠', '成群在草原奔跑的鳥龍，雙腳跑得比風還快。'),
    'jarspirit': ('head', {'xp': 0.08}, '古陶', '古代陶罐化成的精靈，身上刻著古老學習紋路。'),
    'moss_shroom': ('body', {'regen': 1}, '青傘', '頭頂青翠傘蓋吸收露水，能慢慢修補受損體力。'),
    'petal_bud': ('weapon', {'vs:earth': 0.20}, '花苞', '偽裝成花朵的植物妖精，根系能牢牢抓住泥土。'),
    'meadow_bee': ('weapon', {'crit': 0.05}, '蜂針', '圓滾大蜜蜂尾針細小卻銳利，專挑要害叮刺。'),
    'reed_bird': ('feet', {'speed': 0.02, 'breath': 0.07}, '蘆葦', '靈巧穿梭在草叢間的小雀，起飛輕盈又省力。'),
    'bark_beetle': ('offhand', {'rsize:small': 0.15}, '硬殼', '外殼像老樹皮一樣堅實，能穩穩擋住正面撞擊。'),
    'leaf_fox': ('acc', {'drop': 0.06}, '葉尾', '大綠葉般的尾巴常夾帶草藥，幸運搜到更多素材。'),
    'hay_ram': ('body', {'hp': 2}, '軟毛', '蓬鬆羊毛厚實又保暖，能承受更多外力衝擊。'),
    'dew_toad': ('head', {'heal': 1}, '露珠', '身上凝結的清涼晨露，能舒緩傷口帶來活力。'),
    'thorn_hound': ('weapon', {'attack': 0.04}, '棘牙', '成群巡邏的荊棘野犬，尖牙撕咬起來格外兇猛。'),
    'mud_turtle': ('body', {'def': 0.03}, '泥甲', '背上厚厚的乾泥殼，讓牠多了一層天然防護。'),
    'seed_finch': ('acc', {'drop': 0.06}, '覓果', '最會找尋樹果的小鳥，總能發現藏起來的好東西。'),
    'clover_hare': ('acc', {'crit': 0.03, 'drop': 0.04}, '幸運', '愛吃幸運草的綠毛兔，常帶來意想不到的好運。'),
    'oak_imp': ('weapon', {'vs:water': 0.20}, '橡木', '揮舞硬實樹枝的小精靈，植物根系最會吸收水分。'),
    'wind_moth': ('feet', {'breath': 0.12}, '風紋', '翅膀帶著風紋的小蛾，乘風滑翔完全不費力氣。'),
    'grass_drake': ('weapon', {'vsize:small': 0.15}, '草冠', '好鬥的迷你草龍，專門欺負比自己更小的生物。'),
    'honey_bear': ('body', {'hp': 2}, '蜜糖', '愛吃蜂蜜的圓胖小熊，體格壯碩充滿元氣。'),
    'sun_sprite': ('head', {'xp': 0.08}, '日光', '在陽光下閃耀的小精靈，溫暖光芒讓人思緒清晰。'),
    'brier_crab': ('weapon', {'vs:fire': 0.20}, '刺藤', '背殼纏著濕潤刺藤的螃蟹，揮鉗帶起水花能滅火。'),
    'vine_gecko': ('feet', {'speed': 0.04}, '靈藤', '細長靈活的綠色小蜥蜴，一溜煙就鑽進草叢。'),
    'meadow_guard': ('legs', {'res:earth': 0.20}, '草石', '長滿青草的古代石兵，雙腿踩在泥地穩如泰山。'),

    # 雪原 23 隻小型
    'frostlynx': ('weapon', {'crit': 0.05}, '霜爪', '敏捷的雪原山貓，冰藍雙眼總能瞄準獵物破綻。'),
    'snowpuff': ('body', {'cold': 1}, '雪絨', '毛茸茸像雪球的小羊，厚毛在雪地裡完全不冷。'),
    'icehare': ('feet', {'speed': 0.04}, '雪躍', '閃耀冰晶光澤的小雪兔，在雪地上奔跳飛快。'),
    'frostwing': ('weapon', {'vs:wood': 0.20}, '寒鴉', '從雪原高空俯衝的藍羽鳥，寒風能吹折林木。'),
    'glintwolf': ('weapon', {'vsize:medium': 0.15}, '銀狼', '結伴巡邏的銀灰野狼，合作時連中型獸也敢挑戰。'),
    'ice_crab': ('offhand', {'rsize:medium': 0.15}, '冰甲', '甲殼覆滿堅冰的雪蟹，舉鉗就能格擋強敵衝撞。'),
    'snow_owl': ('head', {'xp': 0.08}, '雪鴞', '夜間無聲飛行的白貓頭鷹，敏銳雙眼看透萬物。'),
    'frost_boar': ('weapon', {'attack': 0.04}, '冰牙', '嘴邊長著硬實冰牙，衝撞起來威力十足。'),
    'glacier_bug': ('feet', {'speed': 0.04}, '滑冰', '半透明像冰塊的甲蟲，在雪坡上一溜就滑走。'),
    'hail_slime': ('weapon', {'status:ice': 0.08}, '冰雹', '像大冰塊彈跳的小怪，撞到對手容易帶來寒凍。'),
    'polar_cub': ('body', {'cold': 1}, '白熊', '披著雪白厚毛的小熊，再冷的暴風雪也不怕。'),
    'frost_moth': ('feet', {'breath': 0.12}, '霜花', '翅膀像雪花結晶的小蛾，乘著冷風輕盈飄翔。'),
    'sleet_lizard': ('weapon', {'status:ice': 0.08}, '寒蜥', '暴風雪中依然敏捷，咬一口就讓獵物冷得發抖。'),
    'ice_golem': ('legs', {'res:thunder': 0.20}, '凍石', '凍石與冰晶組成的小兵，踩穩大地就不怕落雷。'),
    'snow_fox': ('acc', {'drop': 0.06}, '雪尾', '蓬鬆大尾巴的雪白狐狸，常在雪堆裡翻出寶貝。'),
    'tundra_ram': ('body', {'hp': 1, 'def': 0.02}, '凍角', '頂著冰藍大角的雪羊，厚皮毛能減輕不少衝擊。'),
    'aurora_wisp': ('head', {'ult': 0.10}, '極光', '夜晚飄浮的極光小精靈，七彩微光能鼓舞士氣。'),
    'rime_drake': ('weapon', {'vs:wood': 0.20}, '霜冠', '成群在冰原俯衝的小飛龍，寒霜最讓草木凍傷。'),
    'snow_toad': ('head', {'heal': 1}, '雪泡', '圓滾滾的小雪蛙，吐出的冰涼雪珠能鎮定傷口。'),
    'frost_sprite': ('legs', {'res:ice': 0.20}, '冰靈', '聚集寒氣的小精靈，早已習慣冰霜帶來的刺骨冷意。'),
    'drift_crab': ('offhand', {'rsize:small': 0.15}, '雪堆', '躲在雪堆裡的小螃蟹，堅硬蟹殼正好用來防身。'),
    'chill_bird': ('feet', {'stamina': 0.12}, '寒雀', '圓胖可愛的雪地小雀，即使在低溫也能持續飛行。'),
    'ice_urchin': ('body', {'def': 0.03}, '冰針', '身上長滿尖冰的圓球怪，外殼堅硬不易被擊穿。'),
    'glacier_elk': ('feet', {'stamina': 0.12}, '冰枝', '鹿角像冰枝的雪鹿，能長途跋涉橫越整片雪原。'),
    'blizzard_bat': ('head', {'ult': 0.10}, '暴雪', '在暴雪夜裡飛翔的小蝙蝠，總能迅速聚起鬥志。'),

    # 熔岩 23 隻小型
    'emberhound': ('weapon', {'status:fire': 0.08}, '炭火', '背脊發著紅熱火光的火犬，撲咬時常引燃目標。'),
    'ashshell': ('body', {'heat': 1}, '灰甲', '背著火山岩甲的烏龜，踩在滾燙岩石上也泰然自若。'),
    'magmamoth': ('feet', {'breath': 0.12}, '火羽', '在熔岩熱氣中拍翅的小蛾，乘著上升氣流輕鬆飛翔。'),
    'cinderlizard': ('weapon', {'vs:ice': 0.20}, '紅鰭', '背鰭紅熱的耐高溫蜥蜴，高溫最能讓冰塊融化。'),
    'slagsnail': ('offhand', {'rsize:small': 0.15}, '炎殼', '背著發光熔岩螺殼的蝸牛，遇到危險就縮進殼裡。'),
    'lava_slime': ('weapon', {'status:fire': 0.08}, '熔漿', '滾燙橘紅色的跳躍泥團，撞上獵物就留下火星。'),
    'coal_crab': ('legs', {'res:fire': 0.20}, '焦炭', '黑如木炭的火山螃蟹，早已鍛鍊出不怕高溫的雙腳。'),
    'spark_bird': ('feet', {'speed': 0.04}, '火花', '帶著火星尾巴的迷你小雀，受驚嚇就瞬間飛遠。'),
    'basalt_ram': ('body', {'heat': 1}, '玄岩', '頭頂黑曜角的耐火羊，習慣火山周邊的炙熱空氣。'),
    'flame_imp': ('weapon', {'vs:wood': 0.20}, '火苗', '頭頂燃著火苗的小精靈，一點火花就能點燃枯木。'),
    'ash_fox': ('acc', {'crit': 0.05}, '灰燼', '毛尖帶著微光的火山狐，總能從煙霧中精準偷襲。'),
    'cinder_bug': ('body', {'def': 0.03}, '火炭', '背殼像燒紅木炭的甲蟲，堅硬外殼十分耐打。'),
    'pyro_toad': ('head', {'heal': 1}, '炎泡', '鼓起亮橘喉囊的耐火蛙，溫熱氣息能促進恢復。'),
    'smoke_bat': ('head', {'ult': 0.10}, '煙翼', '在火山煙霧中盤旋的小蝙蝠，濃煙反而讓牠更專注。'),
    'sulfur_beetle': ('acc', {'dig': 0.12}, '硫磺', '亮黃外殼的火山甲蟲，擅長在硫磺岩縫間挖掘礦物。'),
    'magma_boar': ('weapon', {'attack': 0.04}, '熔豬', '渾身炙熱的火山野豬，暴躁衝撞讓人難以招架。'),
    'obsidian_golem': ('legs', {'res:thunder': 0.20}, '黑岩', '火山岩組成的小衛兵，厚重岩腳能把電流導入地面。'),
    'blaze_moth': ('feet', {'speed': 0.04}, '焰羽', '比火羽蛾更鮮紅的小蛾，振翅一飛就消失在熱浪中。'),
    'lava_hare': ('feet', {'stamina': 0.12}, '火兔', '在玄武岩間跳躍的小兔，即使高溫也能一直奔跑。'),
    'ember_drake': ('weapon', {'vs:ice': 0.20}, '炎冠', '火山地帶成群的小飛龍，噴出的熱氣專融寒冰。'),
    'ash_ram': ('legs', {'res:fire': 0.20}, '炭角', '火山邊緣的溫和野羊，耐火毛皮能大幅減輕灼傷。'),
    'scorch_gecko': ('acc', {'dig': 0.12}, '焦岩', '細小的火蜥蜴最愛鑽岩縫，對地底礦脈十分熟悉。'),
    'flare_wisp': ('head', {'xp': 0.08}, '烈焰', '飄在岩漿池上方的火球精靈，明亮火光照亮思緒。'),
    'crag_turtle': ('offhand', {'rsize:medium': 0.15}, '岩龜', '背甲鑲著礦石的小烏龜，硬殼連中型獸都咬不動。'),
    'spark_hound': ('weapon', {'status:thunder': 0.08}, '火星', '身上冒著金色火星的獵犬，撲咬時會迸出麻痺電花。'),

    # 洞窟 23 隻小型
    'sparkmite': ('weapon', {'status:thunder': 0.08}, '電光', '尾巴會發光的洞窟甲蟲，接觸時會釋放微弱電流。'),
    'rockmole': ('acc', {'dig': 0.12}, '岩鼴', '頭頂戴著石甲的小鼴鼠，雙爪天天挖穿硬石頭。'),
    'prismgecko': ('head', {'xp': 0.08}, '晶鱗', '背上長滿發光晶體的小蜥蜴，微光能讓人更專心思考。'),
    'stoneling': ('offhand', {'rsize:small': 0.15}, '石兵', '古代遺跡留下的石頭小衛兵，沉穩站姿能擋住突襲。'),
    'gloomfrog': ('legs', {'res:dark': 0.20}, '霧蛙', '臉頰鼓鼓的洞窟小青蛙，早已習慣漆黑潮濕的環境。'),
    'cave_slime': ('legs', {'res:dark': 0.20}, '礦泥', '地底水窪發光的泥怪，在暗影中幾乎不受侵蝕。'),
    'ore_crab': ('acc', {'dig': 0.12}, '礦蟹', '背殼嵌著金礦碎片的螃蟹，大鉗子最會敲開岩石。'),
    'echo_bat': ('head', {'ult': 0.10}, '迴聲', '靠聲音辨位的小紫蝙蝠，總能精準捕捉戰場動態。'),
    'crystal_bug': ('acc', {'drop': 0.06}, '晶背', '背上長著天藍結晶的小甲蟲，常吸引稀有礦石碎片。'),
    'thunder_mite': ('weapon', {'vs:water': 0.20}, '雷蟲', '觸角閃著電火花的甲蟲，電流遇到水會導得更快。'),
    'glow_moth': ('feet', {'breath': 0.12}, '螢光', '在地底發藍綠螢光的小蛾，輕拍翅膀就能飄浮許久。'),
    'iron_rat': ('weapon', {'vsize:small': 0.15}, '鐵齒', '門牙像鐵塊一樣堅硬的小鼠，專咬同體型的對手。'),
    'amethyst_lizard': ('feet', {'speed': 0.04}, '紫蜥', '背脊嵌著紫晶的小蜥蜴，受驚嚇時跑得飛快。'),
    'cobble_imp': ('body', {'def': 0.03}, '碎石', '由碎石聚成的小地精，硬石身體沒那麼容易打壞。'),
    'deep_toad': ('head', {'heal': 1}, '深蛙', '眼睛大大的洞窟大蛙，安靜深呼吸就能慢慢調養體力。'),
    'quartz_hare': ('head', {'xp': 0.08}, '石英', '耳朵像透明白水晶的小兔，清澈晶石能幫助記憶。'),
    'slate_boar': ('body', {'hp': 2}, '石皮', '皮膚像硬岩石的洞窟野豬，體格硬朗耐力驚人。'),
    'spark_wisp': ('weapon', {'status:thunder': 0.08}, '電靈', '飄在洞窟半空的電光精靈，靠近容易讓人全身麻痺。'),
    'moss_mole': ('acc', {'dig': 0.12}, '苔鼴', '背上長著苔蘚的小鼴鼠，在地底挖隧道速度一流。'),
    'prism_crab': ('offhand', {'rsize:medium': 0.15}, '晶蟹', '甲殼長出晶柱的洞窟螃蟹，舉起晶甲能扛住重擊。'),
    'shadow_fox': ('acc', {'crit': 0.05}, '暗狐', '尾巴尖端發微紫光的地底小狐，總在暗處找準破綻。'),
    'basalt_imp': ('body', {'def': 0.03}, '玄兵', '深層礦脈旁巡邏的小石兵，石質護甲十分可靠。'),
    'fungus_blob': ('body', {'regen': 1}, '螢菇', '像小燈籠發亮的蘑菇怪，孢子能幫身體慢慢恢復。'),
    'volt_bird': ('weapon', {'status:thunder': 0.08}, '電鴉', '翅膀帶靜電的洞窟暗鴉，俯衝時容易讓對手麻痺。'),
    'gem_drake': ('acc', {'drop': 0.06}, '晶冠', '頭頂閃耀礦石結晶的小龍，總能嗅到稀有的掉落物。'),

    # 四區恐龍與原創異獸小型（24 隻）
    'leaf_rex': ('weapon', {'attack': 0.04}, '葉龍', '雙足行走的霸氣小暴龍，利爪與咬合力道都很強。'),
    'horn_dino': ('offhand', {'rsize:small': 0.15}, '草角', '背甲厚實的小草食恐龍，低頭用角就能擋下撞擊。'),
    'moss_raptor': ('weapon', {'vsize:small': 0.15}, '苔迅', '成群出沒的草原迅猛龍，包抄小型獵物從不失手。'),
    'snow_penguin': ('body', {'cold': 1}, '企鵝', '圓滾滾的雪原小企鵝，厚實脂肪層一點也不怕冷。'),
    'glacier_rex': ('weapon', {'attack': 0.04}, '冰暴', '背脊閃耀冰藍鰭的雪原恐龍，撕咬威力相當驚人。'),
    'frost_raptor': ('weapon', {'vsize:medium': 0.15}, '霜迅', '成群狩獵的冰原迅猛龍，合擊連中型獸也要退讓。'),
    'magma_godz': ('weapon', {'attack': 0.04}, '熔背', '宛如迷你怪獸的熔岩蜥龍，背鰭熾熱攻擊猛烈。'),
    'pyro_raptor': ('feet', {'speed': 0.04}, '炎迅', '火山地帶奔馳的火紅恐龍，包抄速度極快。'),
    'cinder_rex': ('body', {'def': 0.03}, '燼角', '身披黑曜岩甲的熔岩恐龍，沉穩防禦十分紮實。'),
    'crystal_rex': ('weapon', {'vs:light': 0.20}, '紫暴', '背上長滿紫晶鰭的地底恐龍，暗影氣息專門壓制光芒。'),
    'echo_raptor': ('feet', {'stamina': 0.12}, '影迅', '地底成群奔跑的藍紫恐龍，在黑暗中體力格外充沛。'),
    'ore_ankylo': ('offhand', {'rsize:large': 0.15}, '礦甲', '背甲鑲滿金礦的洞窟甲龍，厚甲連巨獸重擊都能扛。'),
    'thorn_lynx': ('acc', {'crit': 0.05}, '棘豹', '長滿翠綠背刺的草原獵手，出手又快又準。'),
    'breeze_fang': ('feet', {'breath': 0.12}, '風牙', '帶著發光風葉尾的群居獸，奔跑時氣息順暢無比。'),
    'gilded_horn': ('body', {'hp': 2}, '金角', '身披厚毛與金角的巨角獸，強壯體魄讓生命更穩固。'),
    'frost_stalker': ('legs', {'res:ice': 0.20}, '霜紋', '帶著冰藍發光紋路的雪原異獸，完全不畏懼冰寒傷害。'),
    'rime_pelt': ('feet', {'speed': 0.04}, '冰斑', '銀白身軀鑲著冰晶微光，雪地閃避身手極快。'),
    'glacier_roc': ('head', {'ult': 0.10}, '雪鵬', '頭頂冰藍羽冠的大鵬鳥，高空俯衝氣勢十足。'),
    'ember_claw': ('weapon', {'crit': 0.05}, '焰爪', '帶著熾熱橘金紋路的火山異獸，利爪專門抓擊弱點。'),
    'cinder_howl': ('feet', {'stamina': 0.12}, '燼嚎', '擁有火紅發光鬃毛的群居獸，長途奔襲不會累。'),
    'magma_bruiser': ('body', {'hp': 2, 'def': -0.01}, '熔腕', '黑曜身軀搭熾熱橘爪，體格強壯但防禦姿勢較少。'),
    'crystal_brute': ('offhand', {'rsize:large': 0.15}, '藍晶', '背上長出藍晶礦柱的巨獸，堅固晶甲擅長抵擋巨物。'),
    'umbra_howl': ('legs', {'res:dark': 0.20}, '幽牙', '雙眼發青光的地底群居獸，在黑暗中不易受暗影傷害。'),
    'amethyst_prowler': ('acc', {'crit': 0.05}, '暗晶', '漆黑身軀帶著紫晶微光，暗夜偷襲一擊必中。'),

    # 四區中型魔物（32 隻，可用 el:<屬性> 與中型高數值）
    'gale_wyvern': ('weapon', {'el:wind': 0.10}, '蒼翼', '草原上展開寬大雙翼的飛龍，揮擊帶出強勁風刃。'),
    'moss_tusker': ('body', {'hp': 3, 'def': -0.02}, '巨牙', '長著巨型彎牙的中型野豬，血氣方剛但疏於防備。'),
    'emerald_raptor': ('feet', {'speed': 0.05}, '翠冠', '頭頂鮮豔羽冠的迅猛龍，在草地上突進飛快。'),
    'oak_guardian': ('body', {'def': 0.04}, '古木', '守護林地的木石巨兵，厚實樹幹與石塊極為堅固。'),
    'amber_crab': ('body', {'def': 0.04}, '琥珀', '背殼像金色琥珀一樣厚實，普通攻擊難以傷及。'),
    'thorn_wyrm': ('weapon', {'el:wood': 0.10}, '荊龍', '夜晚出沒的帶刺巨蜥龍，每次揮尾都蘊含草木之力。'),
    'meadow_stag': ('head', {'heal': 2}, '翠角', '高大的草原公鹿，角上的生機能在思考後迅速恢復。'),
    'jade_hornet': ('weapon', {'vsize:medium': 0.20}, '翡翠', '草原上空盤旋的巨蜂，俯衝刺擊專剋中型野獸。'),

    'frost_stag': ('legs', {'res:ice': 0.25}, '雪鹿', '頭頂閃耀冰晶巨角的雪鹿，雙腿在寒風中泰然自若。'),
    'ice_goliath': ('offhand', {'rsize:large': 0.18}, '重冰', '身披厚實冰甲的重裝獸，能正面頂住巨獸重拳。'),
    'glacier_drake': ('weapon', {'el:ice': 0.10}, '冰翼', '在雪峰滑翔的中型冰龍，俯衝時帶著刺骨寒冰之力。'),
    'tundra_boar': ('weapon', {'attack': 0.05, 'crit': -0.02}, '雪牙', '披著厚白毛的大野豬，蠻力驚人但動作比較粗魯。'),
    'crystal_rex_m': ('weapon', {'status:ice': 0.10}, '霜晶', '背脊長滿冰柱的雪原暴龍，猛咬容易凍住對手。'),
    'snow_crab': ('legs', {'res:water': 0.25}, '凍蟹', '甲殼結滿寒冰的巨大雪蟹，在冰水中移動穩如磐石。'),
    'rime_wyrm': ('weapon', {'vs:wood': 0.25}, '霜尾', '尾尖帶著凍傷寒氣的冰蜥蜴，寒霜最讓植物枯萎。'),
    'aurora_stag': ('head', {'xp': 0.10}, '極光', '角上流轉極光色彩的夢幻巨鹿，光輝能啟發靈感。'),

    'magma_wyvern': ('weapon', {'el:wind': 0.10}, '炎翼', '翼膜流轉火光的火山飛龍，振翅捲起灼熱狂風。'),
    'basalt_rammer': ('offhand', {'rsize:medium': 0.18}, '熔牛', '頭頂黑曜石巨角的蠻牛，低頭一頂就能擋開中獸。'),
    'cinder_rex_m': ('weapon', {'el:fire': 0.10}, '火棘', '背鰭熾熱發亮的雙足火龍，每一擊都帶有烈焰。'),
    'lava_golem': ('body', {'heat': 1}, '熔核', '胸口閃著滾燙熔核的石巨人，早就習慣極端高溫。'),
    'slag_crab': ('legs', {'res:fire': 0.25}, '火蟹', '背負火山岩甲的巨型火蟹，踩在熱岩上絲毫不怕燙。'),
    'blaze_wyrm': ('weapon', {'status:fire': 0.10}, '焰尾', '噴吐火星的火山大蜥蜴，攻擊容易讓敵人著火。'),
    'ash_moth': ('feet', {'breath': 0.15}, '灰蛾', '在火山口盤旋的巨蛾，利用熱氣流省力飛行。'),
    'pyro_hound': ('weapon', {'crit': 0.07}, '爆炎', '體型碩大的火山獵犬，撲咬時總能咬中致命要害。'),

    'thunder_mantis': ('weapon', {'el:thunder': 0.10}, '雷鐮', '舉著發光電光雙鐮的巨蟲，斬擊帶有強烈電流。'),
    'ruin_warden': ('body', {'hp': 3}, '巨石', '胸口鑲著發光晶核的遺跡守衛，石軀生命力極厚。'),
    'prism_rex': ('weapon', {'vs:dark': 0.25}, '晶龍', '背上晶體在黑暗中發光的暴龍，光芒最能驅散暗影。'),
    'volt_wyvern': ('weapon', {'status:thunder': 0.10}, '雷翼', '在巨大地穴飛翔的帶電飛龍，揮擊常伴隨電擊麻痺。'),
    'amethyst_crab': ('acc', {'dig': 0.15}, '紫蟹', '背甲長滿紫水晶柱的巨蟹，對地底礦脈瞭若指掌。'),
    'gloom_drake': ('weapon', {'vs:light': 0.25}, '暗蜥', '擅長在岩壁伏擊的暗色巨蜥，暗影專門壓制光系。'),
    'deep_boar': ('offhand', {'rsize:medium': 0.18}, '岩牙', '皮膚如花崗岩般堅硬的野豬，能穩穩扛住強敵猛攻。'),
    'crystal_slime': ('head', {'ult': 0.12}, '晶核', '體內包著發光礦石的巨大果凍怪，能匯聚大量戰意。'),

    # 新地形 4 區（森林、海岸、沙漠、沼澤，每區 8 小 + 2 中 = 40 隻）
    'moss_fawn': ('feet', {'speed': 0.04}, '苔鹿', '溫馴的森林小鹿，在林間樹根間跳躍格外輕快。'),
    'acorn_boar': ('acc', {'dig': 0.12}, '橡豬', '愛吃橡果的林間小豬，用鼻子拱土找東西最在行。'),
    'bark_owl': ('head', {'xp': 0.08}, '木鴞', '披著樹皮花紋的夜行貓頭鷹，在黑夜靜靜觀察學問。'),
    'spore_squirrel': ('acc', {'drop': 0.06}, '孢鼠', '尾巴蓬鬆如菌傘的小松鼠，常順手撿回林中素材。'),
    'leaf_mantis': ('weapon', {'crit': 0.05}, '葉刃', '擬態成翠綠樹葉的伏擊獵手，雙刃出手精準俐落。'),
    'sap_beetle': ('offhand', {'rsize:small': 0.15}, '樹汁', '背甲閃耀琥珀光澤的甲蟲，硬甲能擋住小怪攻擊。'),
    'forest_moth': ('head', {'ult': 0.10}, '林蛾', '夜間在巨樹間飛舞的發光大蛾，微光粉塵提振士氣。'),
    'timber_wolf': ('weapon', {'vsize:medium': 0.15}, '巨木', '成群穿梭在樹影中的森林狼，最擅長圍捕中型獵物。'),
    'ancient_stag': ('body', {'regen': 1}, '古鹿', '頭頂長出枝椏與苔蘚的守護獸，生機盎然不斷癒合。'),
    'thorn_prowler': ('weapon', {'el:wood': 0.10}, '棘豹', '披滿帶刺藤蔓的森林掠食者，撲擊帶著草木尖刺。'),

    'coral_fish': ('feet', {'speed': 0.04}, '珊瑚', '穿梭在淺海珊瑚間的繽紛小魚，轉彎閃避極為靈活。'),
    'azure_turtle': ('offhand', {'rsize:small': 0.15}, '蔚藍', '背甲映著海浪光澤的淺海海龜，堅實龜殼最能防身。'),
    'moon_jelly': ('head', {'heal': 1}, '月母', '夜晚在海岸發光漂浮的水母，柔和藍光舒緩傷痛。'),
    'reef_octo': ('acc', {'drop': 0.06}, '礁蛸', '聰明的礁岩章魚，八隻觸手總能多撈到幾份戰利品。'),
    'tide_ray': ('weapon', {'vs:fire': 0.20}, '浪鰩', '貼著沙底滑行的鰩魚，掀起的海水能澆熄火焰。'),
    'surge_shark': ('weapon', {'attack': 0.04}, '浪鯊', '淺海巡遊的小型掠食鯊，衝刺咬擊力道相當猛烈。'),
    'coast_goat': ('feet', {'stamina': 0.12}, '海羊', '在海風沙岸奔跑的山羊，在岩石海岸攀爬體力極好。'),
    'dune_lizard': ('legs', {'res:fire': 0.20}, '沙蜥', '習慣在海岸烈日下曬太陽，早已不怕高溫與灼熱。'),
    'shell_hound': ('body', {'def': 0.03}, '貝狼', '背披貝殼護甲的海岸野狼，多了硬殼更不容易受傷。'),
    'tidal_wyrm_m': ('weapon', {'el:water': 0.10}, '海獸', '棲息在海濱礁岩的巨獸，全身藍鱗帶著奔騰水勢。'),

    'sand_camel': ('feet', {'stamina': 0.12}, '沙駝', '駝峰能儲存養分的沙漠小駱駝，長途跋涉都不累。'),
    'oasis_jerboa': ('feet', {'speed': 0.04}, '跳鼠', '在沙丘間跳躍覓食的長耳跳鼠，彈跳速度驚人。'),
    'dune_fox': ('head', {'xp': 0.08}, '大耳', '雙耳寬大能散熱的沙漠狐，冷靜頭腦幫助記憶知識。'),
    'sun_scarab': ('acc', {'dig': 0.12}, '金蟲', '外殼閃耀金光的沙漠甲蟲，最會挖掘沙土下的寶藏。'),
    'sand_scorp': ('weapon', {'vs:thunder': 0.20}, '沙蠍', '夜晚出沒沙丘的沙漠蠍子，大地沙礫能把電導走。'),
    'cactus_owl': ('legs', {'res:wind': 0.20}, '穴鴞', '躲在仙人掌洞穴裡的小貓頭鷹，沙塵暴也吹不動牠。'),
    'horned_viper': ('weapon', {'crit': 0.05}, '角蛇', '頭頂長有小角的沙地毒蛇，反擊時咬得又快又準。'),
    'jackal_pack': ('weapon', {'vsize:small': 0.15}, '沙狼', '成群在黃沙大漠巡遊的沙狼，專門圍捕小型獵物。'),
    'dune_drake': ('body', {'def': 0.04}, '沙丘', '覆蓋金黃砂岩甲殼的中型沙龍，沙甲防禦滴水不漏。'),
    'sand_basilisk': ('weapon', {'el:earth': 0.10}, '沙暴', '在沙漠風暴中狩獵的兇猛巨蜥，撲擊帶著飛沙巨力。'),

    'mud_carp': ('legs', {'res:water': 0.20}, '泥鯉', '棲息在淺沼水窪的耐汙泥鯉，在水底毫不受影響。'),
    'bog_newt': ('body', {'regen': 1}, '水蠑', '背鰭發微光的兩生小蠑螈，再生能力能慢慢修復傷口。'),
    'marsh_duck': ('feet', {'breath': 0.12}, '沼鴨', '在濕地岸邊覓食的水鴨，無論游泳或飛行都很省力。'),
    'mire_buffalo': ('body', {'hp': 2}, '泥牛', '喜歡泡在泥沼降溫的水牛，厚實身軀體力特別充沛。'),
    'bog_heron': ('feet', {'speed': 0.02, 'stamina': 0.07}, '蘆鷺', '每年飛來濕地過冬的候鳥，長途遷徙又快又持久。'),
    'mist_firefly': ('head', {'xp': 0.08}, '沼蛾', '夜晚照亮沼澤霧氣的飛蛾，微光為思考指引方向。'),
    'mire_leech': ('weapon', {'vs:light': 0.20}, '泥蛭', '潛伏在濕泥裡的暗屬性蟲類，暗影氣息專剋光芒。'),
    'bog_hound': ('legs', {'res:dark': 0.20}, '濕狼', '適應泥濘地形的野狼，在昏暗沼澤也不怕暗影侵蝕。'),
    'swamp_croc': ('weapon', {'el:dark': 0.10}, '沼鱷', '披著厚重鱗甲的沼澤掠食者，撕咬帶著幽暗之力。'),
    'fen_hydra_m': ('offhand', {'rsize:large': 0.18}, '泥霧', '散發幽藍薄霧的濕地巨獸，厚重身軀能擋住巨獸衝擊。'),
}

SETS = [
    {'id': 'grass_friends', 'name': '草原夥伴', 'cards': ['thornboar', 'dewdeer', 'honey_bear'], 'fx': {'hp': 2, 'breath': 0.08}},
    {'id': 'dino_pack', 'name': '迅猛龍隊', 'cards': ['moss_raptor', 'frost_raptor', 'pyro_raptor'], 'fx': {'attack': 0.03, 'speed': 0.03}},
    {'id': 'cave_glow', 'name': '微光洞窟', 'cards': ['sparkmite', 'prismgecko', 'glow_moth'], 'fx': {'xp': 0.06, 'dig': 0.08}},
    {'id': 'forest_spirit', 'name': '森林精靈', 'cards': ['moss_fawn', 'bark_owl', 'sap_beetle', 'ancient_stag'], 'fx': {'heal': 1, 'regen': 1}},
    {'id': 'tide_shell', 'name': '潮間貝甲', 'cards': ['coral_fish', 'azure_turtle', 'reef_octo', 'tidal_wyrm_m'], 'fx': {'res:fire': 0.15, 'def': 0.02}},
    {'id': 'dune_night', 'name': '沙丘夜行', 'cards': ['oasis_jerboa', 'dune_fox', 'sand_scorp', 'sun_scarab'], 'fx': {'crit': 0.04, 'drop': 0.05}},
    {'id': 'swamp_mist', 'name': '沼澤迷霧', 'cards': ['bog_newt', 'mist_firefly', 'swamp_croc'], 'fx': {'ult': 0.08, 'vsize:medium': 0.10}},
    {'id': 'crab_guard', 'name': '鐵鉗蟹衛', 'cards': ['clawcrab', 'amber_crab', 'snow_crab', 'amethyst_crab'], 'fx': {'def': 0.03, 'rsize:small': 0.08}},
]


def build():
    cards = {}
    for k, desc in LARGE_DESC.items():
        cards[k] = {'desc': desc}
    for k, (place, fx, prefix, desc) in SMALL_MED_CARDS.items():
        cards[k] = {'place': place, 'fx': fx, 'prefix': prefix, 'desc': desc}

    out = {
        '_說明': '魔物卡片的專屬內容（Antigravity 維護，格式見 HANDOFF_ANTIGRAVITY.md 規格二十二）。沒寫到的卡，遊戲會用 src/game/cardData.js 的規則產生。',
        'cards': cards,
        'sets': SETS,
    }
    path = os.path.join(ROOT, 'data', 'cards.json')
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, indent=2)

    places = Counter(v['place'] for v in cards.values() if 'place' in v)
    prefixes = Counter(v['prefix'] for v in cards.values() if 'prefix' in v)
    print(f'cards.json updated: total={len(cards)} (large={len(LARGE_DESC)}, sm={len(SMALL_MED_CARDS)}), sets={len(SETS)}')
    print('places:', dict(places))
    print('top prefixes:', prefixes.most_common(5))


if __name__ == '__main__':
    build()
