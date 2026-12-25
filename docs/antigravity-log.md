# Antigravity 工作紀錄

## 2026-12-25（A40：古代石板文字與最終知識晶核石板）

### 完成項目
- **古代石板內容**（`data/tablets.json`）：
  - 保留既有 `grass`（草原）、`snow`（雪原）兩塊石板，補齊其餘 6 個地區與最後一塊 `final` 石板：
    - `lava`（region 2，熔岩荒地）：「火山下的火光」— 從怕火、用火烤熟食物，到燒陶與砌窯爐熔煉金屬。
    - `cave`（region 3，幽暗洞窟）：「岩壁上的線條」— 從口耳相傳容易忘記，到用炭條與顏料在壁畫記錄打獵經驗。
    - `forest`（region 4，茂密森林）：「樹根抓住泥土」— 過度砍樹造成雨水沖走泥土，之後補種樹苗學會護林共存。
    - `desert`（region 5，黃沙大漠）：「沙海裡的鈴聲」— 找綠洲走出商路、解決以物易物的困難，到使用貝殼貨幣交易。
    - `coast`（region 6，蔚藍海岸）：「跟著潮汐航行」— 觀察潮汐與月亮的規律、靠北邊亮星導航抵達彼岸相遇。
    - `swamp`（region 7，沼澤濕地）：「數算月亮的刻度」— 記錄月相圓缺天數，預測洪水並訂出最早的耕種曆法。
    - `final`：「知識晶核的誕生」— 串起八個地區的先民智慧，說明古代學者如何匯聚各地知識成為守護學習精神的知識晶核（未劇透晶核守衛戰鬥）。
  - 每塊皆為 6 段唯一因果/先後順序、每段 20～45 字、附 2 個詞語解釋與 3 題選擇題（細節、原因/詞句、主旨），答案位置分散且不出現「着」「裏」。
- **資料檢查程式**（`tools/check_data.py`）：新增 `check_tablets()`，驗證 region 0～7 各一塊、id 不重複、6 段字數與 `final` 齊全、詞語確實出現在文章內、3 題 4 選項格式與 `explain`，以及全 `data/` 檔案皆無「着」「裏」。

### 測試結果
- `python -I tools/check_data.py`：`ALL DATA CHECKS PASSED`（`tablets OK: 8 regions + final, 0 non-TW chars in data/`）。

### 需轉告 Claude Code 的事項
- A40（規格二十三）已完成並推送至 `main`，請在遊戲內驗收圖鑑「石板」頁顯示的 8 塊石板與解開後的 `final` 石板文字與題目。

---

## 2026-12-25（A39：222 張魔物卡片專屬內容與 8 組組合效果）

### 完成項目
- **魔物卡片產生與資料**（`tools/build_cards.py`、`data/cards.json`）：
  - 完成全部 222 張魔物卡片的專屬內容：23 隻大型魔物只寫原創說明（`desc`，24 字以內、不含數值），199 隻中小型魔物補齊專屬部位（`place`）、效果（`fx`）、2 字稱號（`prefix`）與 24 字內說明（`desc`）。
  - 部位分佈：`weapon` 60 張、`feet` 31 張、`body` 30 張、`head` 24 張、`acc` 20 張、`offhand` 17 張、`legs` 17 張（每部位皆 ≥ 15 張，武器 ≤ 60 張）；稱號最多重複 2 次（≤ 3 次）；含 3 張優缺點卡。
  - 新增 8 組組合效果（`grass_friends`「草原夥伴」、`dino_pack`「迅猛龍隊」、`cave_glow`「微光洞窟」、`forest_spirit`「森林精靈」、`tide_shell`「潮間貝甲」、`dune_night`「沙丘夜行」、`swamp_mist`「沼澤迷霧」、`crab_guard`「鐵鉗蟹衛」），每組 3～4 張且部位皆可同時插上。
- **資料檢查程式**（`tools/check_data.py`）：新增 `check_cards()`，檢查 222 個代號齊全、大型魔物只寫 `desc`、欄位與字數限制、稱號重複上限、部位張數與效果對應、數值上限、`vs:` 屬性相剋合理性，以及組合不重複與部位可同時插槽。

### 測試結果
- `python -I tools/build_cards.py`：產生 222 張卡片與 8 組組合寫入 `data/cards.json`。
- `python -I tools/check_data.py`：`ALL DATA CHECKS PASSED`（`cards OK: total=222, sets=8, tradeoffs=3`）。
- Node 載入 `src/game/cardData.js` `buildCards()` 實測：222 張卡片、13 組組合全部正常解析，0 筆警告（無「卡片效果看不懂」或「卡片組合看不懂」）。

### 需轉告 Claude Code 的事項
- A39（規格二十二）已完成並推送至 `main`，請驗收圖鑑「卡片」頁與遊戲內插卡／組合效果顯示。

---

## 2026-12-25（A38：節日護符說明修正、木棍用字與月餅圓盾造型）

### 完成項目
- **節日護符說明修正**（`tools/build_festivals.py`、`data/festivals.json`）：依規格二十一對照表，將 9 個節日護符（`charm_spring`、`charm_lantern`、`charm_easter`、`charm_children`、`charm_dragon`、`charm_moon`、`charm_halloween`、`charm_thanks`、`charm_dongzhi`）的 `desc` 統一改為與 `as` 實際效果一致的標準敘述。
- **任務用字修正**：將 6 處節日任務文字中的「木棒」統一改為遊戲物品名稱「木棍」（`stick`）。
- **月餅圓盾自訂模型**（`moon_shield`）：新增 `shield.model`（19 個部位），包含八瓣波浪餅邊、正面金色壓紋圓環、傳統回字花紋、中央滿月金圓印與背面握把，並補上 `guard` 與 `gem` 配色。
- **檢查程式**（`tools/check_data.py`）：`check_festivals()` 新增護符 `desc` 必須包含 `as` 對應標準效果文字、任務文字不可含「木棒」、以及 `moon_shield` 須有自訂 `shield.model` 的檢查。

### 測試結果
- `python -I tools/build_festivals.py`：11 個節日全部重新產生並寫入 `data/festivals.json`。
- `python -I tools/check_data.py`：`ALL DATA CHECKS PASSED`。

### 需轉告 Claude Code 的事項
- A38（規格二十一）已完成並推送，請驗收背包內節日護符說明、任務「木棍」用字與月餅圓盾外型。

---

## 2026-12-25（A37 第四批：感恩節 `thanks` 與冬至 `dongzhi`）

### 完成項目
- **感恩節（`thanks`）**（`tools/build_festivals.py`、`data/festivals.json`）：故事、蒐集任務（蘋果×6、木棒×8）、5 句台詞、7 題感恩節由來／阿美族豐年祭／熱氣球浮力問答、點心「感恩火雞」、護符「感恩護符」、裝備「麥穗突刺劍」（`rapier`）與「豐收頭盔」、飛行隊「豐收熱球」（15 部位）。
- **冬至（`dongzhi`）**：故事、蒐集任務（煤炭×8、木棒×8）、5 句台詞、7 題冬至晝夜／二十四節氣／季節延遲／湯圓浮起原理問答、點心「冬至圓仔」、護符「冬至護符」、裝備「梅花騎士槍」（`spear`）與「冬至頭盔」。
- **檢查程式**（`tools/check_data.py`）：`check_festivals()` 強制要求全部 11 個節日齊全（`xmas`, `newyear`, `spring`, `lantern`, `easter`, `children`, `dragon`, `moon`, `halloween`, `thanks`, `dongzhi`）。

### 測試結果
- `python -I tools/build_festivals.py`：11 個節日全部寫入完成。
- `python -I tools/check_data.py`：`ALL DATA CHECKS PASSED`。

### 需轉告 Claude Code 的事項
- A37（規格二十）其餘 9 個節日內容、11 個節日不重複武器類別與限定裝備、6 隻飛行隊模型及 `check_data.py` 檢查已全數完成並分批推送至 `main`。

---

## 2026-12-25（A37 第三批：中秋節 `moon` 與萬聖節 `halloween`）

### 完成項目
- **中秋節（`moon`）**（`tools/build_festivals.py`、`data/festivals.json`）：故事、蒐集任務（木棒×10、煤炭×5）、5 句台詞、7 題中秋／同步自轉／月光反射／健康飲食問答、點心「中秋月餅」、護符「中秋護符」、裝備「玉兔重戰斧」（`waraxe`）與「月餅圓盾」（`shield`）、飛行隊「月兔飛車」（16 部位）。
- **萬聖節（`halloween`）**：故事、蒐集任務（煤炭×8、木棒×8）、5 句台詞、7 題萬聖夜／β-胡蘿蔔素／秋天葉色／防蛀牙／蝙蝠回聲定位問答、點心「南瓜派餅」、護符「萬聖護符」、裝備「南瓜重戰錘」（`hammer`）與「南瓜頭盔」、飛行隊「南瓜飛馬」（17 部位）。

### 測試結果
- `python -I tools/build_festivals.py`：`xmas, newyear, spring, lantern, easter, children, dragon, moon, halloween`。
- `python -I tools/check_data.py`：`ALL DATA CHECKS PASSED`。

---

## 2026-12-25（A37 第二批：復活節 `easter`、兒童節 `children`、端午節 `dragon`）

### 完成項目
- **復活節（`easter`）**（`tools/build_festivals.py`、`data/festivals.json`）：故事、蒐集任務（蘋果×5、木棒×8）、5 句台詞、7 題復活節／春分／天然染料知識問答、點心「彩蛋甜餅」、護符「彩蛋護符」、裝備「彩蛋大彈弓」（`sling`）與「兔耳頭盔」、飛行隊「彩蛋兔車」（17 部位）。
- **兒童節（`children`）**：故事、蒐集任務（木棒×10、鐵錠×4）、5 句台詞、7 題兒童權利公約／風能／兒少法知識問答、點心「彩虹棒糖」、護符「童心護符」、裝備「風車雙刃刀」（`dual`）與「紙船頭盔」、飛行隊「紙鶴飛船」（12 部位）。
- **端午節（`dragon`）**：故事、蒐集任務（木棒×12、鐵錠×4）、5 句台詞、7 題端午由來／立蛋重心／划船反作用力知識問答、點心「端午粽子」、護符「端午護符」、裝備「龍舟長柄戟」（`halberd`）與「龍首頭盔」、飛行隊「飛天龍舟」（15 部位）。

### 測試結果
- `python -I tools/build_festivals.py`：`xmas, newyear, spring, lantern, easter, children, dragon`。
- `python -I tools/check_data.py`：`ALL DATA CHECKS PASSED`。

---

## 2026-12-25（A37 第一批：春節 `spring` 與元宵節 `lantern`）

### 完成項目
- **春節（`spring`）**（`tools/build_festivals.py`、`data/festivals.json`）：故事、蒐集任務（木棒×10、煤炭×6）、5 句台詞、7 題春節與朔月知識問答、限定點心「春節年糕」、限定護符「春節護符」、限定裝備「爆竹流星錘」（`flail` 自訂模型）與「春節頭盔」。
- **元宵節（`lantern`）**：故事、蒐集任務（木棒×8、煤炭×6）、5 句台詞、7 題元宵與熱空氣／滿月知識問答、限定點心「元宵湯圓」、限定護符「元宵護符」、限定裝備「花燈獵人弓」（`bow` 自訂模型）與「元宵頭盔」。
- **檢查程式升級**（`tools/check_data.py`）：新增 `check_festivals()`，檢查節日必要欄位、材料、台詞長度、題數與選項、物品不重複、護符與武防上限、武器不重複類別，以及飛行隊模型格式。

### 測試結果
- `python -I tools/build_festivals.py`：`xmas, newyear, spring, lantern`。
- `python -I tools/check_data.py`：`ALL DATA CHECKS PASSED`。

---

## 2026-12-25（A36 新頭目傷害調整與泥沼巨鱷尾巴修正）

### 完成項目
- **調降 A35 9 隻新頭目招式傷害**（`tools/build_a35_bosses.py`、`data/bosses.json`）：
  - 依原本強弱順序等比例調低至上限內：`giant` 單招 ≤ 12、`breath` ≤ 4；`large` 單招 ≤ 9、`breath` ≤ 3（其餘既有頭目均未超過上限，未更動）。
- **泥沼巨鱷（`bogdreadcroc`）尾巴接縫修正**：將 `tail3` 改為 `size: [0.28, 0.68, 0.22]`、`pos: [0, -0.02, -0.64]`，緊接於 `tail2` 末端無縫隙。
- **檢查程式升級**（`tools/check_data.py`）：`check_bosses` 新增全體非 `special` 頭目的單招與 `breath` 傷害上限檢查。

### 測試結果
- `python -I tools/build_bosses.py`：共 22 隻頭目。
- `python -I tools/check_data.py`：`ALL DATA CHECKS PASSED`。

---

## 2026-12-24（A35 第三批：森林／沙漠／沼澤 4 隻大型魔物）

### 完成項目
- **新增 4 隻新地形大型魔物**（`tools/build_a35_bosses.py`、`tools/build_bosses.py`、`data/bosses.json`）：
  1. **森王巨鹿（`foreststagking`）**：森林 `forest` `giant`（`element: "wood"`、`nestDistance: [1500, 3200]`），42 部位樹冠巨角鹿王模型，掉落森王角、靈苔核。
  2. **沙皇巨蠍（`sandemperorscorp`）**：沙漠 `desert` `giant`（`element: "earth"`、`nestDistance: [1500, 3200]`），44 部位雙大螯＋5 節毒尾針巨蠍模型，掉落皇蠍螯、皇蠍針。
  3. **砂岩獅像（`sandstonesphinx`）**：沙漠 `desert` `large`（`element: "earth"`、`nestDistance: [900, 2200]`），42 部位日輪冠砂岩獅像模型，掉落砂岩塊、日輪晶。
  4. **泥沼巨鱷（`bogdreadcroc`）**：沼澤 `swamp` `large`（`element: "dark"`、`nestDistance: [900, 2200]`），42 部位雙排骨板長顎巨鱷模型，掉落巨鱷牙、沼鱷甲。
- **新增專屬裝備與背包**（`tools/build_a32.py`、`data/creatures.json`）：森王長柄戟、森王護符、皇蠍雙刃刀、沙皇戰戒、日輪單手劍、獅像方盾、沼鱷長刃刀、沼鱷背包（27 格）。

### 測試結果
- `python -I tools/build_creatures.py`：共 196 種生物、280 項新物品。
- `python -I tools/build_bosses.py`：共 22 隻頭目（含 A35 新增 9 隻）。
- `python -I tools/check_data.py`：`ALL DATA CHECKS PASSED`。

### 需轉告 Claude Code 的事項
- A35（規格十八）9 隻大型魔物（主角海龍 1 隻＋其餘 8 隻）、既有頭目更新、村民對話擴充與 `check_data.py` 檢查已全部完成並推送至 `main`。

---

## 2026-12-24（A35 第二批：大海／大湖／海岸陸地 4 隻大型魔物）

### 完成項目
- **新增 4 隻水域與海岸大型魔物**（`tools/build_a35_bosses.py`、`tools/build_bosses.py`、`data/bosses.json`）：
  1. **鐵甲巨鯨（`armoredleviathan`）**：大海 `coast` `giant`（`swim: true`、`water: "sea"`、`element: "ice"`、`nestDistance: [1500, 3200]`），42 部位冰鋼裝甲鯨魚模型，掉落冰鯨甲、鯨心核。
  2. **深淵巨蛸（`krakentitan`）**：大海 `coast` `large`（`swim: true`、`water: "sea"`、`element: "thunder"`、`nestDistance: [900, 2200]`），43 部位八腕巨章魚模型，掉落雷蛸腕、深淵墨。
  3. **碧湖水龍（`lakeplesiosaur`）**：大湖 `grass` `large`（`swim: true`、`water: "lake"`、`element: "water"`、`nestDistance: [900, 2200]`），42 部位長頸蛇頸水龍模型，掉落碧湖鰭、湖心晶。
  4. **巨螯寄蟹（`titanhermit`）**：海岸陸地 `coast` `large`（`flying: false`、`element: "water"`、`nestDistance: [900, 2200]`），40 部位螺旋海螺殼巨蟹模型，掉落巨螺殼、巨蟹螯。
- **新增專屬裝備與飾品**（`tools/build_a32.py`、`data/creatures.json`）：冰鯨重戰斧、冰鯨巨盾、雷蛸流星錘、雷蛸電戒、碧湖項鍊、碧湖突刺劍、巨螯鐵拳套、巨螺方盾（所有 R3/R4 素材皆至少可製作 2 種物品）。

### 測試結果
- `python -I tools/build_creatures.py`：共 196 種生物、264 項新物品。
- `python -I tools/build_bosses.py`：共 18 隻頭目。
- `python -I tools/check_data.py`：`ALL DATA CHECKS PASSED`。

---

## 2026-12-24（A35 第一批：主角海龍「蒼淵海龍」與順便更新）

### 完成項目
- **主角海龍「蒼淵海龍」（`abyssalseadragon`）**（`tools/build_a35_bosses.py`、`tools/build_bosses.py`、`data/bosses.json`）：
  - `coast` 大海區域 `giant` 體型（`scale: 3.2`、`hp: 2600`、`swim: true`、`water: "sea"`、`flying: false`、`nestDistance: [1500, 3200]`、`element: "water"`）。
  - 44 部位原創 3D 模型（深靛藍與青金配色、7 節蛇形長身、雙龍角、雙長鬚、高聳背鰭與胸鰭，無腳），3 個可破壞部位（龍角冠、背鰭甲、淵龍尾），6 種招式（海龍咬擊、怒濤衝岸 `charge`、淵尾橫掃、深淵水柱、滄溟暴雨、海皇咆哮）。
  - 新增專屬素材與裝備（`tools/build_a32.py`、`data/creatures.json`）：蒼淵鱗、深海珠、蒼淵雙手劍（`greatsword`）、深海龍戒（`ring`）。
- **順便更新**：
  - `data/bosses.json`：潮汐海龍加上 `"swim": true, "water": "sea"` 並更新為大海說明（`biome` 維持 `grass`）；古樹守衛、翠羽飛龍更新為茂密森林說明。
  - `data/villagers.json`：10 種職業各新增 2 句對話，提及大海、蒼淵海龍、地底大洞窟、世界奇景與楓林村、沙泉鎮、海風港、蓮葉村。
  - `tools/check_data.py`：`check_bosses` 開放新地形並新增 `swim`／`water`／`charge`／禁用 `leap` 與 `slam` 檢查。

### 測試結果
- `python -I tools/build_creatures.py`：共 196 種生物、248 項新物品。
- `python -I tools/build_bosses.py`：共 14 隻頭目。
- `python -I tools/check_data.py`：`ALL DATA CHECKS PASSED`。

---

## 2026-12-24（A34 零件方向修正）

### 完成項目
- **橫躺圓錐／圓柱長軸全面修正**（`tools/build_creatures.py`、`tools/build_a32.py`、`data/creatures.json`）：
  - 對全部 196 隻生物檢查 `shape` 為 `cone`／`cylinder`、`abs(rot[0])` 介於 60～120 且 `size[2] > size[1] * 1.2` 的零件，將 `size[1]` 與 `size[2]` 對調（`pos`、`rot` 不變），共修正 101 隻生物、115 個零件（僅改動 `model`，其餘欄位完全不變）。
- **微調接縫 `pos`**：
  - 鳥類／蝙蝠／翼龍共 21 隻（含蘆葦雀、雪羽鴞、木紋鴞、掌穴鴞、蒼翼龍型 6 隻等）：`legL`、`legR` 往上加長接到身體底部，腳底維持在 y=0。
  - 草冠龍、藤蔓蜥、寒風蜥、焦岩蜥、紫晶蜥、晶冠龍：`tailTip` 位置與方向改為 `[0, -0.28, 0]`、`rot: [180, 0, 0]`，接在尾巴末端。
  - 沙跳鼠（`oasis_jerboa`）：`tail_tip` 移至 `[0, -0.07, -0.68]`，緊接於尾巴末端。
- **檢查程式與預覽頁**（`tools/check_data.py`、`tools/creature-preview.html`）：
  - `check_data.py` 新增橫躺圓錐／圓柱長軸寫錯即報錯的檢查。
  - `creature-preview.html` 的 `tailWag` 轉軸改用轉完後的前後長度，與 `src/game/creatures.js` 一致。

### 測試結果
- `python -I tools/build_creatures.py`：共 196 種生物，僅改動 `model`。
- `python -I tools/check_data.py`：`ALL DATA CHECKS PASSED`。

---

## 2026-12-24（A33 新地形生物外型修正第三批：海岸 `coast` 與森林 `forest`）

### 完成項目
- **重做海岸 6 隻生物 3D 模型**（`tools/build_a32.py`、`data/creatures.json`）：
  - 浪翼鰩：寬扁菱形身體（雙翼展平）＋細長尾。
  - 浪尖鯊：流線鯊魚身、高聳三角背鰭與新月尾鰭（與珊瑚魚區隔）。
  - 海崖羊：往後彎的羊角與下巴鬍子。
  - 沙灘蜥：貼近地面的長身體、往外張的四肢與長尾。
  - 貝甲狼：狼身背上覆蓋一整片圓弧貝殼護甲。
  - 潮汐獸（中型）：雙側水翼大鰭、珊瑚額冠、長頸與魚尾鰭（與沙丘龍、沙暴蜥、泥霧獸區隔）。
- **重做森林 7 隻生物 3D 模型**（木紋鴞、巨木狼依規格保留共用貓頭鷹與狼形；葉刃螳、樹汁蟲原本即獨立造型）：
  - 苔角鹿：纖細四腿與分岔鹿角。
  - 橡果豬：圓滾短腿野豬身、扁豬鼻與雙獠牙。
  - 孢子鼠：小巧圓身與高翹大蓬尾。
  - 林燈蛾：上下兩對尖鳳蝶大翅膀（帶燕尾突）、羽毛狀觸角、無嘴（與沼光蛾圓扇翼區隔）。
  - 古樹鹿（中型）：高大雄鹿身形＋多分岔巨鹿角＋苔蘚肩披。
  - 棘蔓豹（中型）：伏行獵豹身形＋貓耳獠牙＋背脊藤蔓尖刺＋長鞭豹尾。
- **掉落修正（海岸）**：移除沙灘蜥與貝甲狼的 `turtle_shell` 掉落（`turtle_shell` 僅由蔚藍龜掉落），分別改為 `raw_meat`＋`sea_pearl` 與 `raw_meat`＋`shark_tooth`。
- **檢查程式**（`tools/check_data.py`）：`a33_biomes` 全面涵蓋 `desert`、`swamp`、`coast`、`forest` 四個新地形。

### 測試結果
- `python -I tools/build_creatures.py`：共 196 種生物，更新海岸與森林模型及掉落。
- `python -I tools/check_data.py`：`ALL DATA CHECKS PASSED`。

---

## 2026-12-24（A33 新地形生物外型修正第二批：沼澤濕地 `swamp`）

### 完成項目
- **重做沼澤 9 隻生物 3D 模型**（`tools/build_a32.py`、`data/creatures.json`）：
  - 泥沼鯉：扁圓鯉魚體型＋嘴邊雙鬚＋扇尾鰭（與海岸小魚區隔）。
  - 水澤蠑：細長身體、四隻小腳、長扁尾與背鰭（`swim: true`、身高 0.45）。
  - 沼澤鴨：扁嘴、圓身體、短腿、收起的小翅膀（無耳羽）。
  - 蘆葦鷺：細長高腳、長脖子與長尖嘴。
  - 泥澤牛：寬厚身體與往兩側彎出的大牛角。
  - 沼光蛾：上下兩對圓弧大翅膀、羽毛狀觸角、無嘴。
  - 泥蛭蟲：移除四肢與 `legSwing`，改為 5 節軟胖分節長身與口吸盤。
  - 沼澤鱷（中型）：低矮貼地長身體、長扁嘴、背上一排突起鱗甲與粗長尾。
  - 泥霧獸（中型）：高頸雙角冠＋雙肩霧翼＋分叉霧尾（與其他中型巨獸區隔；濕地狼保留共用狼形）。
- **掉落／食材名稱修正**：將 `sea_fillet`（`id` 不變）名稱由「鮮海魚」改為「新鮮魚」，使淡水泥沼鯉與海水魚皆合理。
- **檢查程式**（`tools/check_data.py`）：將 `swamp` 納入 A33 去色撞形與 `mire_leech` 禁用 `legSwing` 檢查。

### 測試結果
- `python -I tools/build_creatures.py`：共 196 種生物，僅更新沼澤模型與 `sea_fillet` 名稱。
- `python -I tools/check_data.py`：`ALL DATA CHECKS PASSED`。

---

## 2026-12-24（A33 新地形生物外型修正第一批：黃沙大漠 `desert`）

### 完成項目
- **重做沙漠 8 隻生物 3D 模型**（`tools/build_a32.py`、`data/creatures.json`）：
  - 沙峰駝：背上駝峰、長脖子、長四腿。
  - 角沙蛇：移除四肢與 `legSwing`，改為 5 節貼地蛇身與頭上雙小角。
  - 沙跳鼠：大跳躍後腿與長腳掌、短前腳、長耳朵與細長尾。
  - 大耳狐：寬大過頭的雙耳、尖嘴與蓬鬆尾。
  - 沙尾蠍：低矮身軀、兩支前伸大鉗與彎過頭頂的分節尾針。
  - 金甲蟲：圓鼓鼓半球背甲與頭頂大角。
  - 沙丘龍（中型）：厚重砂岩背甲、雙角與尾部圓球尾錘。
  - 沙暴蜥（中型）：頸傘、背脊尖刺與鞭狀長尾（沙狼群、掌穴鴞依規格保留共用狼與貓頭鷹形狀）。
- **檢查程式升級**（`tools/check_data.py`）：新增 A33 去色撞形檢查（排除准許共用的狼群與貓頭鷹群）及 `horned_viper`／`mire_leech` 禁用 `legSwing` 檢查（目前已納入 `desert`）。

### 測試結果
- `python -I tools/build_creatures.py`：共 196 種生物，僅更新沙漠模型。
- `python -I tools/check_data.py`：`ALL DATA CHECKS PASSED`。

---

## 2026-12-24（A32 新地形背景音樂與總驗證）

### 完成項目
- **背景音樂擴充**（`src/audio/music.js`、`tools/music-test.html`）：
  - 新增四種新地形情境旋律：`forest`（茂密森林）、`coast`（蔚藍海岸）、`desert`（黃沙大漠）、`swamp`（沼澤濕地）。
  - 新增靜態方法 `MusicPlayer.hasScene(name)` 供遊戲判斷是否切換對應地形音樂。
  - 試聽頁 `tools/music-test.html` 同步擴充為 13 種情境按鈕。

### 測試結果
- `node` 檢查：`MusicPlayer.hasScene` 對全部 13 種情境回傳 `true`、未知情境回傳 `false`。
- `python -I tools/check_data.py`：`ALL DATA CHECKS PASSED`（植物 78 種、生物 196 種、新物品 244 項、料理 46 道）。
- `http://localhost:8000/tools/smoke-test.html`：**16 / 16 項全部通過**，遊戲與管理介面主控台 0 錯誤。
- `http://localhost:8000/tools/creature-preview.html`：森林／海岸／沙漠／沼澤各 10 隻生物與 78 種植物預覽正常，主控台 0 錯誤。
- `http://localhost:8000/tools/music-test.html`：13 種情境按鈕顯示正常，主控台 0 錯誤。

### 需轉告 Claude Code 的事項
- A32（四種新地形植物、生物、素材裝備料理與背景音樂）已全部完成並推送至 `main`。

---

## 2026-12-24（A32 新地形動植物：沼澤濕地 `swamp`）

### 完成項目
- **沼澤植物 9 種**（`tools/build_plants.py`、`data/plants.js`）：包含 3 種水面植物（濕地蓮、青浮萍、沼澤鳶，`water: true`）與 6 種陸地／沼岸植物（香蒲蘆、濕地蕨、泥炭苔、幽沼菇、柳葉蘭、霧燈草），density 總和 0.205（≤ 0.25），其中 8 種可採到料理食材。
- **沼澤生物 10 種**（`tools/build_a32.py`、`tools/build_creatures.py`、`data/creatures.json`）：
  - 水中生物 2 種（`swim: true`、`flying: false`、身高 ≤ 0.45）：泥沼鯉、水澤蠑。
  - 陸地／飛禽 8 種：沼澤鴨（可養產鳥蛋）、泥澤牛（可養產鮮奶）、蘆葦鷺、沼光蛾、泥蛭蟲（兇猛）、濕地狼（群毆）、沼澤鱷（中型兇猛）、泥霧獸（中型）。兇猛比例 20%（≤ 30%）。
- **新素材與裝備**：新增 5 項素材（淨化泥、蘆葦羽、沼獸皮、沼毒囊、幽沼晶）、3 把暗屬性武器（幽沼單手劍、沼泥長柄戟、蘆羽大彈弓）、幽沼防具套裝 4 件＋沼獸圓盾。

### 測試結果
- `python -I tools/build_plants.py`：共 78 種植物（`swamp: 9`, `density: 0.205`）。
- `python -I tools/build_creatures.py`：共 196 種生物、244 項新物品、46 道料理。
- `python -I tools/check_data.py`：`ALL DATA CHECKS PASSED`。

---

## 2026-12-24（A32 新地形動植物：黃沙大漠 `desert`）

### 完成項目
- **沙漠植物 9 種**（`tools/build_plants.py`、`data/plants.js`）：沙球掌、沙百合、駱駝刺、金蘆薈、風滾草、綠洲蘆、沙鼠尾、夜龍舌、幻沙花，density 總和 0.075（≤ 0.08），其中 6 種可採到料理食材。
- **沙漠生物 10 種**（`tools/build_a32.py`、`tools/build_creatures.py`、`data/creatures.json`）：
  - 夜行生物 4 種（≥ 3 種）：沙跳鼠、大耳狐、沙尾蠍（兇猛）、掌穴鴞。
  - 日間／全天生物 6 種：沙峰駝（可養產鮮奶）、金甲蟲、角沙蛇、沙狼群（群毆）、沙丘龍（中型）、沙暴蜥（中型兇猛）。兇猛比例 20%（≤ 30%）。
- **新素材、裝備與料理**：新增 7 項素材／食材（沙絨皮、沙紋羽、駝沙皮、金甲殼、沙蠍針、沙晶核、仙人果）、3 把土屬性武器（沙晶單手劍、蠍針長刃刀、沙岩重戰錘）、金沙防具套裝 4 件＋金甲圓盾，以及 2 道料理（沙果冰茶、沙果蜜餅）。

### 測試結果
- `python -I tools/build_plants.py`：共 69 種植物（`desert: 9`, `density: 0.075`）。
- `python -I tools/build_creatures.py`：共 186 種生物、231 項新物品、46 道料理。
- `python -I tools/check_data.py`：`ALL DATA CHECKS PASSED`。

---

## 2026-12-24（A32 新地形動植物：蔚藍海岸 `coast`）

### 完成項目
- **海岸植物 9 種**（`tools/build_plants.py`、`data/plants.js`）：海燕麥、海濱花、鹽角草、椰蕨叢、珊瑚藤、潮間草、沙丘草，以及水面植物海帶葉、海蓮葉（`water: true`），density 總和 0.078（≤ 0.08），其中 6 種可採到料理食材。
- **海岸生物 10 種**（`tools/build_a32.py`、`tools/build_creatures.py`、`data/creatures.json`）：
  - 水中生物 6 種（`swim: true`、`flying: false`、身高 ≤ 0.75）：珊瑚魚、蔚藍龜、月光母、礁岩蛸、浪翼鰩（兇猛）、浪尖鯊（兇猛）。
  - 陸地生物 4 種：海崖羊（可養產鮮奶）、沙灘蜥、貝甲狼（群毆）、潮汐獸（中型）。兇猛比例 20%（≤ 30%）。
- **新素材、裝備與料理**：新增 6 項素材／食材（海明珠、海龜甲、海墨囊、海鰩鰭、浪鯊牙、鮮海魚）、3 把水屬性武器（浪鯊單手劍、海珠騎士槍、龜甲十字弩）、海珠防具套裝 4 件＋海龜圓盾，以及 2 道料理（鮮魚海湯、海味壽司）。

### 測試結果
- `python -I tools/build_plants.py`：共 60 種植物（`coast: 9`, `density: 0.078`）。
- `python -I tools/build_creatures.py`：共 176 種生物、216 項新物品、44 道料理。
- `python -I tools/check_data.py`：`ALL DATA CHECKS PASSED`。

---

## 2026-12-24（A32 新地形動植物：茂密森林 `forest`）

### 完成項目
- **森林植物 9 種**（`tools/build_plants.py`、`data/plants.js`）：林蔭蕨、牛肝菌、琥珀菌、涵水苔、樹蘭花、松露菌、四葉草（林苜蓿）、螢光草、酢漿花，density 總和 0.210（≤ 0.25），其中 5 種可採到料理食材（`mushroom`、`wild_herb`、`honey_pot`）。
- **森林生物 10 種**（`tools/build_a32.py`、`tools/build_creatures.py`、`data/creatures.json`）：苔角鹿（可養產鮮奶）、橡果豬（可養產黑松露）、木紋鴞、孢子鼠、葉刃螳（兇猛）、樹汁蟲、林燈蛾、巨木狼（群毆）、古樹鹿（中型）、棘蔓豹（中型兇猛）；兇猛比例 20%（≤ 30%）。
- **新素材、裝備與料理**（`data/creatures.json`、`data/cooking.json`）：新增 7 項素材／食材（琥珀汁、林絨毛、木紋羽、翠葉刃、古木角、靈木皮、黑松露）、4 把木屬性武器（翠葉單手劍、林影雙刃刀、木羽獵人弓、古角騎士槍）、靈木防具套裝 4 件＋古木圓盾，以及 2 道料理（琥珀花茶、松露濃湯、松露烤餅共 3 道）。
- **檢查與預覽頁**（`tools/check_data.py`、`tools/creature-preview.html`）：支援 `forest`/`coast`/`desert`/`swamp` 四種新地形檢查與分頁篩選。

### 測試結果
- `python -I tools/build_plants.py`：共 51 種植物（`forest: 9`, `density: 0.21`）。
- `python -I tools/build_creatures.py`：共 166 種生物、202 項新物品、42 道料理。
- `python -I tools/check_data.py`：`ALL DATA CHECKS PASSED`。

---

## 2026-12-24（A31 驗收修正 2 題）

### 完成項目
- 依 `HANDOFF_ANTIGRAVITY.md` 規格十四驗收表格修正 2 題誘答選項：
  - **自然六上第 4 單元 012**（`tools/q_sci_kh.py`、`data/questions/science.json`）：「電磁鐵沒有固定的 N 與 S 極」→「電磁鐵不通電也能吸住鐵釘」。
  - **社會六上第 3 單元 003**（`tools/q_soc_hl.py`、`data/questions/social.json`）：「容易收到較多廣告傳單」→「手機電池會比較快沒電」。

### 測試結果
- `python -I tools/make_questions.py data/questions`：總題數維持 634 題（6上 378 題、6下 256 題）。
- `python -I tools/check_data.py`：`ALL DATA CHECKS PASSED`，`('social', '6上')` `longest=24.5%` / `shortest=15.1%`，`('science', '6上')` `longest=8.0%` / `shortest=14.0%`。

---

## 2026-12-24（A31 選項品質加強：六上自然）

### 完成項目
- **六上自然（康軒）4 個單元共 50 題選擇題誘答選項全面強化**（	ools/q_sci_kh.py、data/questions/science.json）：
  - 原本「正確答案唯一最長」比例高達 50.0%（25/50），改寫過短與含「完全／全部／一定／永遠／所有」等極端誘答選項，改為小六自然常見迷思（如露與雲混淆、飽和與蒸發混淆、呼吸與運動機制誤解、電磁鐵極性與斷電特性混淆等）；所有題目、正確選項文字與解說均 100% 保留未改。
- **檢查程式升級**（	ools/check_data.py）：將 ('science', '6上') 納入唯一最長／唯一最短 ≤ 30% 檢查，至此 A31 全部 5 個科目／冊次皆已納入強制把關。

### 修改前後對照（5 題範例）
- **sc-kh-6a-u1-010**（天氣預報說「明日受東北季風影響，北部有短暫雨」，這主要是因為什麼？）
  - 修改前：['冷空氣南下，遇到地形抬升容易凝結降雨', '太陽照射太強', '地面溫度太高', '完全沒有風']
  - 修改後：['冷空氣南下，遇到地形抬升容易凝結降雨', '白天太陽輻射強，使地面對流作用特別旺盛', '南部海洋暖空氣北上，與陸地熱空氣交會', '海面氣壓過高，把雲層吹往平地集中降雨']
- **sc-kh-6a-u2-002**（在一杯固定水量的水中不斷加入砂糖並攪拌，最後杯底開始出現無法溶解的砂糖，這代表什麼？）
  - 修改前：['這杯糖水已經達到「飽和」狀態', '砂糖壞掉了', '水已經全部蒸發了', '需要換大一點的湯匙']
  - 修改後：['這杯糖水已經達到「飽和」狀態', '砂糖顆粒較大而無法通過水分子', '杯內的水分在攪拌過程中已蒸發', '需要換較長或較粗的攪拌棒攪拌']
- **sc-kh-6a-u3-001**（我們踢球時，身體靠什麼完成踢球的動作？）
  - 修改前：['骨骼、肌肉和關節一起合作', '只靠肌肉', '只靠骨骼', '只靠皮膚']
  - 修改後：['骨骼、肌肉和關節一起合作', '只靠大腿肌肉單獨收縮伸張', '只靠堅硬骨骼彼此互相碰撞', '只靠皮膚彈性與韌帶的拉扯']
- **sc-kh-6a-u3-012**（鯨魚生活在海裡，牠用什麼呼吸？）
  - 修改前：['肺，所以要浮出水面換氣', '鰓', '皮膚', '鰭']
  - 修改後：['肺，所以要浮出水面換氣', '鰓，可直接過濾海水中的氧', '皮膚，利用表皮直接氣體交換', '尾鰭，透過擺動吸收水中氧氣']
- **sc-kh-6a-u4-015**（廢鐵回收場用電磁鐵起重機吊廢鐵，有什麼好處？）
  - 修改前：['通電吸起、斷電就能放下', '可以吸起所有的垃圾', '不需要用電', '磁力永遠不會消失']
  - 修改後：['通電吸起、斷電就能放下', '可一併吸起塑膠與玻璃類垃圾', '不需接通電源就能產生超強磁力', '吸附廢鐵後磁極會自動固定鎖住']

### 測試結果
- python -I tools/make_questions.py data/questions：總題數 634 題不變（6上 378 題不變）。
- python -I tools/check_data.py：ALL DATA CHECKS PASSED，('science', '6上') 50 題選擇題 longest=4 (8.0%)、shortest=8 (16.0%)。
- 全部 A31 範圍彙總：
  - ('social', '6下')：40 題，longest=6 (15.0%)、shortest=3 (7.5%)
  - ('chinese', '6下')：30 題，longest=0 (0.0%)、shortest=3 (10.0%)
  - ('chinese', '6上')：46 題，longest=10 (21.7%)、shortest=4 (8.7%)
  - ('social', '6上')：53 題，longest=13 (24.5%)、shortest=8 (15.1%)
  - ('science', '6上')：50 題，longest=4 (8.0%)、shortest=8 (16.0%)

---

## 2026-12-24（A31 選項品質加強：六上社會）

### 完成項目
- **六上社會（翰林）5 個單元共 53 題選擇題誘答選項全面強化**（	ools/q_soc_hl.py、data/questions/social.json）：
  - 原本「正確答案唯一最長」比例高達 67.9%（36/53），改寫過短與含「全部／完全／一定／所有」等極端誘答選項，改為小六社會常見迷思（如理財概念混淆、戰後歷史背景誤判、再生能源與民主決策誤解等）；所有題目、正確選項文字與解說均 100% 保留未改。
- **檢查程式升級**（	ools/check_data.py）：將 ('social', '6上') 納入唯一最長／唯一最短 ≤ 30% 檢查。

### 修改前後對照（5 題範例）
- **so-hl-6a-u1-003**（購買商品前，先思考「這是真的『需要』還是只是『想要』」，最主要是為了什麼？）
  - 修改前：['避免衝動消費，把錢花在刀口上', '讓商店賺更多錢', '一定不能買任何想要的東西', '花光所有零用錢']
  - 修改後：['避免衝動消費，把錢花在刀口上', '比較各家商店的促銷折扣幅度', '節省結帳排隊與挑選商品的時間', '確保每樣買回來的東西都不會壞']
- **so-hl-6a-u2-001**（第二次世界大戰剛結束時（民國 30～40 年代初期），臺灣社會面臨了什麼嚴重的經濟問題？）
  - 修改前：['物資缺乏、物價飛漲（通貨膨脹）', '工廠太多找不到工人', '人人都開進口跑車', '農產品完全賣不出去']
  - 修改後：['物資缺乏、物價飛漲（通貨膨脹）', '高科技工廠過多卻找不到技術人員', '進口汽車與家電過剩導致價格暴跌', '糧食產量過高而使農產品無法出口']
- **so-hl-6a-u3-001**（下列哪一個做法最能保護自己的網路帳號安全？）
  - 修改前：['設定不容易被猜到的密碼，並且不告訴別人', '用生日當密碼最好記', '所有網站都用同一組密碼', '把密碼貼在電腦螢幕上']
  - 修改後：['設定不容易被猜到的密碼，並且不告訴別人', '用生日與手機號碼當密碼，方便記憶又好輸入', '不同網站共用同一組密碼，避免忘記密碼內容', '把帳號密碼寫在便利貼上，貼在電腦螢幕旁邊']
- **so-hl-6a-u4-006**（「受國民教育」對人民來說是什麼？）
  - 修改前：['既是權利，也是義務', '只是權利', '只是義務', '和憲法沒有關係']
  - 修改後：['既是權利，也是義務', '僅屬於人民的基本權利', '僅屬於人民的法定義務', '屬於地方政府的行政裁量']
- **so-hl-6a-u5-005**（提出自己的看法時，怎麼做最有說服力？）
  - 修改前：['說出理由，並舉出可靠的資料或例子', '說話越大聲越好', '一直重複自己的結論', '說別人都是錯的']
  - 修改後：['說出理由，並舉出可靠的資料或例子', '刻意提高說話的音量以壓過對方聲音', '不斷重複自己的結論直到對方停止反駁', '直接否定對方的立場並要求立刻投票']

### 測試結果
- python -I tools/make_questions.py data/questions：總題數 634 題不變（6上 378 題不變）。
- python -I tools/check_data.py：ALL DATA CHECKS PASSED，('social', '6上') 53 題選擇題 longest=13 (24.5%)、shortest=8 (15.1%)。

---

## 2026-12-24（A31 選項品質加強：六上國語）

### 完成項目
- **六上國語（康軒）4 個單元共 46 題選擇題誘答選項全面強化**（	ools/q_zh_kh.py、data/questions/chinese.json）：
  - 原本「正確答案唯一最長」比例高達 69.6%（32/46），改寫過短與不合理誘答選項後，平衡四個選項長度與語氣，移除絕對詞彙；所有題目、正確選項文字與解說均 100% 保留未改。
- **檢查程式升級**（	ools/check_data.py）：將 ('chinese', '6上') 納入唯一最長／唯一最短 ≤ 30% 檢查。

### 修改前後對照（5 題範例）
- **zh-kh-6a-u1-001**（在比賽或團隊合作中，為什麼「盡力完成賽程」比「只追求第一名」更可貴？）
  - 修改前：['展現不放棄的運動家精神與責任感', '因為第一名沒有獎品', '因為比賽不需要規則', '因為跑得慢比較輕鬆']
  - 修改後：['展現不放棄的運動家精神與責任感', '因為賽道長度對每個人都不太一樣', '因為裁判通常會依據造型給予加分', '因為跑在後面比較容易觀察到對手']
- **zh-kh-6a-u2-001**（寫作描寫食物的現代詩時，作者常運用「視覺、嗅覺、味覺」等描寫，這叫做什麼技巧？）
  - 修改前：['感官摹寫', '誇飾法', '設問法', '倒裝法']
  - 修改後：['感官摹寫', '誇飾修辭', '設問修辭', '倒裝句型']
- **zh-kh-6a-u3-001**（作者初到緬甸，發現當地人喜歡穿「小一號」的拖鞋。後來他明白原因是什麼？）
  - 修改前：['雨季很長，拖鞋太大容易把泥水甩到衣服上', '小一號的拖鞋比較便宜', '當地買不到大的拖鞋', '大家都喜歡腳跟露在外面比較好看']
  - 修改後：['雨季很長，拖鞋太大容易把泥水甩到衣服上', '當地製鞋尺碼標準與臺灣的換算方式不同', '小一號的拖鞋穿起來較緊，跑步時不易脫落', '鞋面設計較窄，穿合腳一點比較符合流行']
- **zh-kh-6a-u3-012**（「空城計」中，用計騙退敵軍的是誰？）
  - 修改前：['諸葛亮', '司馬懿', '曹操', '關羽']
  - 修改後：['諸葛亮', '司馬懿', '曹操', '關羽']
- **zh-kh-6a-u4-008**（巴利夫人知道戴安娜喝醉後，做了什麼事？）
  - 修改前：['禁止戴安娜和安妮來往', '稱讚安妮很會招待', '送安妮禮物', '請安妮再來家裡喝茶']
  - 修改後：['禁止戴安娜和安妮來往', '寫信要求安妮當面道歉', '幫戴安娜轉到別的班級', '邀請瑪麗拉來家裡商量']

### 測試結果
- python -I tools/make_questions.py data/questions：總題數 634 題不變（6上 378 題不變）。
- python -I tools/check_data.py：ALL DATA CHECKS PASSED，('chinese', '6上') 46 題選擇題 longest=10 (21.7%)、shortest=4 (8.7%)。

---

## 2026-12-24（A31 選項品質加強：六下國語）

### 完成項目
- **六下國語（康軒）3 個單元共 30 題選擇題誘答選項全面強化**（	ools/q_zh_kh_6b.py、data/questions/chinese.json）：
  - 移除「全部／完全／立刻／永遠／所有／極簡單」等極端與不合理誘答選項，改為小六語文常見迷思（如寫作手法混淆、修辭誤判、語氣或文意偏誤等），並平衡四個選項長度；所有題目、正確選項文字與解說均 100% 保留未改。
- **檢查程式升級**（	ools/check_data.py）：將 ('chinese', '6下') 納入唯一最長／唯一最短 ≤ 30% 檢查。

### 修改前後對照（5 題範例）
- **zh-kh-6b-u1-001**（「馬達加斯加」是位在非洲東南方外海的大型島嶼，在遊記體裁中，作者通常會如何安排文章順序？）
  - 修改前：['依照行進時間或空間移動描寫', '全部寫成沒有順序的日常流水帳', '只列出地名不寫感受與自然風景', '只寫回國以後在家裡的日常生活']
  - 修改後：['依照行進時間或空間移動描寫', '依照資料查詢的先後次序條列', '依照景點門票高低分段來介紹', '依照地圖方位由北向南逐一列舉']
- **zh-kh-6b-u1-007**（遊記《馬達加斯加，出發！》中提到的「猴麵包樹」，外觀最大特色是什麼？）
  - 修改前：['樹幹粗壯能儲水，枝葉長在頂端', '整棵樹都長在水底不會露出水面', '樹皮全都是透明的水晶結晶', '冬天會飛到南方避寒']
  - 修改後：['樹幹粗壯能儲水，枝葉長在頂端', '樹幹細長柔軟，常順著山坡攀爬', '葉片肥厚帶刺，只在寒冬時開花', '氣根垂入水中，靠浮力漂浮生長']
- **zh-kh-6b-u2-005**（在〈蚵鄉風情〉這類描寫家鄉產業的文章裡，作者為什麼要細心刻畫蚵農工作的畫面？）
  - 修改前：['表現勞動者的辛勞與對故鄉的敬意', '炫耀自己品嘗過很多昂貴的海鮮大餐', '抱怨海邊的太陽實在太大又太炎熱', '說明如何用工廠機器製造出人工貝殼']
  - 修改後：['表現勞動者的辛勞與對故鄉的敬意', '比較不同產地海產在市場上的價格', '說明潮汐漲退與海洋鹽度變化原理', '介紹冷凍貨車運送海鮮的保鮮流程']
- **zh-kh-6b-u3-001**（在寫「人物故事」或人物傳記時，作者通常會舉出人物實際做過的事例，主要是為了什麼？）
  - 修改前：['讓人物的性格與精神更有說服力', '為了把文章的字數湊滿兩千個字以上', '證明作者自己認識很多有名的公眾人物', '讓讀者背誦所有的出生年月日與地名']
  - 修改後：['讓人物的性格與精神更有說服力', '補足人物生長年代的歷史背景資料', '說明當時社會經濟與交通發展狀況', '方便讀者在筆記上背誦年代與地名']
- **zh-kh-6b-u3-010**（在「成為人生的開拓者」這類勉勵畢業生的單元裡，最適合送給小六畢業生的期許是什麼？）
  - 修改前：['勇敢探索未知、對自己的人生負責', '畢業後就停止學習任何新的知識與技能', '什麼事情都要依賴身邊大人幫你做決定', '只做自己早就已經學會的極簡單事情']
  - 修改後：['勇敢探索未知、對自己的人生負責', '先挑熟悉安全的道路以免遭遇失敗', '凡事多聽長輩安排以減少犯錯機會', '把重心放在維持目前的成績就好']

### 測試結果
- python -I tools/make_questions.py data/questions：總題數 634 題不變。
- python -I tools/check_data.py：ALL DATA CHECKS PASSED，('chinese', '6下') 30 題選擇題 longest=0 (0.0%)、shortest=3 (10.0%)（均遠低於 30% 上限）。

---

## 2026-12-24（A31 選項品質加強：六下社會）

### 完成項目
- **六下社會（翰林）4 個單元共 40 題選擇題誘答選項全面強化**（	ools/q_soc_hl_6b.py、data/questions/social.json）：
  - 移除「完全／全部／立刻／永遠／只有」等極端絕對詞，改為小六常見迷思概念（如相似經濟名詞混淆、因果顛倒、表面合理但與題幹不符等），並平衡四個選項字數。
  - 微調正確選項字數 1 題：so-hl-6b-u3-002（「地震次數大幅增加」→「地震次數增加」，語意不變）。
- **檢查程式升級**（	ools/check_data.py）：
  - check_questions() 新增依「科目 × 冊次」統計「正確答案唯一最長」與「正確答案唯一最短」比例，兩者皆須 ≤ 30%（目前已納入 ('social', '6下')）。

### 修改前後對照（5 題範例）
- **so-hl-6b-u1-002**（早期臺灣曾以農業與勞力密集加工業為主，近年來則積極發展半導體與綠能科技，這代表什麼？）
  - 修改前：['產業轉型與升級', '經濟全面倒退回農業', '停止與外國進行貿易', '完全淘汰所有服務業']
  - 修改後：['產業轉型與升級', '農業技術大幅衰退', '貿易往來逐漸減少', '服務業比重下降']
- **so-hl-6b-u2-001**（為什麼臺灣即使面臨外交挑戰，仍然積極參與國際組織、人道救援與醫療合作？）
  - 修改前：['善盡國際責任並拓展國際交流空間', '為了向其他國家要求免費禮物與資源', '想要直接去干涉別國的國內大小選舉', '避免任何外國的觀光客前來臺灣旅遊']
  - 修改後：['善盡國際責任並拓展國際交流空間', '為了統一各國的貨幣制度與稅率', '希望取代聯合國成為新的管理機構', '限制外國商品進入臺灣本地市場']
- **so-hl-6b-u3-001**（地球大氣層中某些氣體會吸收地表散發的熱量，使全球平均氣溫逐年升高，這稱為什麼危機？）
  - 修改前：['全球暖化與氣候變遷', '臭氧層突然變成兩倍厚', '地球自轉速度加快十倍', '所有海洋瞬間結成冰塊']
  - 修改後：['全球暖化與氣候變遷', '臭氧層空洞逐年擴大', '海洋鹽度突然大幅升高', '地殼板塊運動速度加快']
- **so-hl-6b-u3-002**（下列哪一個現象「不是」全球暖化可能帶來的影響？）
  - 修改前：['高山地震的次數大幅增加', '極地冰川融化導致海平面上升', '極端乾旱與強降雨變得更頻繁', '部分島國低窪地區面臨淹水威脅']
  - 修改後：['板塊擠壓造成地震的次數增加', '極地冰川融化導致海平面上升', '極端乾旱與強降雨變得更頻繁', '部分島國低窪地區面臨淹水威脅']
- **so-hl-6b-u4-004**（知名人士如環保少女桑伯格、人權行動者馬拉拉，或是臺灣在地的陳樹菊阿姨，他們的故事帶給我們什麼啟發？）
  - 修改前：['每個人無論年齡或身分都能發揮影響力', '一定要等到成年人以後才有資格關心社會', '一定要先當上大官才能夠去幫助別人', '做任何公益活動前必須先上電視新聞才算']
  - 修改後：['每個人無論年齡或身分都能發揮影響力', '必須先取得高學歷與社會地位才能助人', '小學生主要任務是讀書，長大再關心社會', '做公益一定要透過媒體報導才會有效果']

### 測試結果
- python -I tools/make_questions.py data/questions：總題數 634 題不變。
- python -I tools/check_data.py：ALL DATA CHECKS PASSED，('social', '6下') 40 題選擇題 longest=6 (15.0%)、shortest=3 (7.5%)（均遠低於 30% 上限）。

---

## 2026-12-24（A30 六下題庫第二批：國語＋社會）

### 完成項目
- **國語（康軒 6下）3 個單元、共 48 題原創題**（`tools/q_zh_kh_6b.py`、`tools/q_zh_kh.py`、`data/questions/chinese.json`）：
  - 第1單元 望見美麗的大地（16 題）
  - 第2單元 品味生活的點滴（16 題，含公共領域李白〈送友人〉古詩題）
  - 第3單元 向著明亮的那方（16 題）
- **社會（翰林 6下）4 個單元、共 64 題原創題**（`tools/q_soc_hl_6b.py`、`tools/q_soc_hl.py`、`data/questions/social.json`）：
  - 第1單元 永續的經濟發展（16 題）
  - 第2單元 促進社會永續發展（16 題）
  - 第3單元 環境永續的地球村（16 題）
  - 第4單元 改變世界的行動者（16 題）
- **品質控制**：16 單元全部五種題型齊全、排序題皆唯一順序、選項長度均衡。

### 測試結果
- `python -I tools/make_questions.py data/questions`：總計 634 題（6上 378 題不變＋6下 16 單元 256 題）。
- `python -I tools/check_data.py`：`ALL DATA CHECKS PASSED`（`6b_units=16`、`6b_choice=160`、`longest_ratio=8.8%`）。
- 第二批驗收修正（2026-12-24）：已依驗收表格修正國語第 1 單元 009／010 及社會第 3 單元 009／第 4 單元 001，重跑檢查通過並推送至 `main`。

### 需轉告 Claude Code 的事項
- A30 第二批已修正並推送至 `main`，接著進行 A31（選項品質加強，先從六下社會開始）。

---

## 2026-12-23（A30 六下題庫第一批：數學＋自然）

### 完成項目
- **數學（翰林 6下）6 個單元、共 96 題原創題＋6 個動態題產生器**（`tools/q_math_hl_6b.py`、`tools/q_math_hl.py`、`data/questions/math.json`、`src/quiz/generators.js`）：
  - 第1單元 小數與分數的四則運算（16 題＋`mixedOp6b`）
  - 第2單元 圓面積與扇形面積（16 題＋`circleArea6b`）
  - 第3單元 速率（16 題＋`speedGen6b`）
  - 第4單元 統計圖表（16 題＋`pieChart6b`）
  - 第5單元 怎樣解題（16 題＋`solveProblem6b`）
  - 第6單元 角柱與圓柱（16 題＋`prismCyl6b`）
  - 全部數學題以 Python `Fraction` 驗算；動態題各跑 500 次無無窮小數或重複選項。
- **自然（康軒 6下）3 個單元、共 48 題原創題**（`tools/q_sci_kh_6b.py`、`tools/q_sci_kh.py`、`data/questions/science.json`）：
  - 第1單元 簡單機械（16 題）
  - 第2單元 能量與生活（16 題）
  - 第3單元 地球的生態（16 題）
- **強化檢查程式**（`tools/check_data.py`）：新增 `check_questions()`，檢查舊 6上 378 題不變、六下各單元題數 ≥ 16 且五種題型齊全、無重複題目與重複選項、禁用以上皆是／非，以及「正確答案唯一最長」比例 ≤ 30%（實測僅 **14.4%**）。

### 測試結果
- `python -I tools/make_questions.py data/questions`：總計 522 題（6上 378 題不變＋6下 144 題）。
- `python -I tools/check_data.py`：`ALL DATA CHECKS PASSED`（`longest_ratio=14.4%`）。
- `node` 動態題驗算：6 個新產生器各隨機執行 500 次全部通過。
- 第一批驗收（Claude Code 2026-12-24）：`smoke-test` 16/16 通過；已依驗收意見修正數學第 3／4／5／6 單元與自然第 1／2／3 單元共 12 題，重跑檢查通過並已推送至 `main`。

### 需轉告 Claude Code 的事項
- A30 第一批（數學＋自然 6下）已依驗收意見修正並推送至 `main`，接著進行第二批（國語＋社會 6下）。

---

## 2026-12-22（A29 九種屬性資料與水屬性大型魔物／裝備）

### 完成項目
- **九種屬性資料全面補齊**（`tools/build_weapons.py`、`tools/build_gear.py`、`tools/build_creatures.py`、`data/creatures.json`）：
  - 為所有 156 隻小型／中型魔物加上 `element`（`fire`、`water`、`wood`、`earth`、`wind`、`thunder`、`ice`、`light`、`dark`）。
  - 為 `newItems` 內全部 57 把武器、10 面盾牌與全部防具補齊 `element`（包含恐龍牙、飛龍鱗、龍背甲等共用素材武器與同一套裝 4 件防具屬性一致）。
- **`data/bosses.json` 更新與新增水屬性大型魔物「潮汐海龍（`tidalserpent`）」**（`tools/build_bosses.py`、`data/bosses.json`）：
  - 既有 12 隻頭目與招式全面改用新九種屬性代號（`風冠龍王` wind、`古樹守衛` wood、`翠羽飛龍` wood、`黑曜魔像` earth、`暗影翼龍` dark、`晶核守衛` light 等）。
  - 新增第 13 隻大型頭目「**潮汐海龍**」（`tidalserpent`，50 部位原創水龍造型、`element: "water"`、5 種招式含水柱吐息與暴雨水彈、2 個可破壞部位 `潮汐角`/`海龍尾`），掉落新素材 `潮汐鰭`（`tidal_fin`）與 `海龍珠`（`tidal_pearl`）。
  - 新增一套水屬性裝備（`element: "water"`）：2 把武器（`潮汐騎士槍`、`潮汐魔法杖`）與 4 件防具（`潮汐頭盔`、`潮汐鎧甲`、`潮汐褲甲`、`潮汐護靴`，`set: "tidal"`），含 `forge` 配方與收購價。
- **強化檢查程式**（`tools/check_data.py`）：強制驗證 `creatures.json` 與 `bosses.json` 的屬性代號只能屬於九種屬性，且同套防具屬性須一致。

### 測試結果
- `python -I tools/build_bosses.py`、`python -I tools/build_creatures.py`、`python -I tools/check_data.py`：全部通過（`bosses=13`、`newItems=186`、`weapons=57`、`ALL DATA CHECKS PASSED`）。
- 瀏覽器與遊戲實測（由 Claude Code 驗收）：圖鑑屬性與弱點、鍛造台屬性標記、潮汐海龍皆正常、`smoke-test.html` **16 / 16 項全部通過**。

### 需轉告 Claude Code 的事項
- A29 已提交並推送至 `main`。

---

## 2026-12-22（A28 晶核守衛與終章收尾）

### 完成項目
- **新增終章頭目「晶核守衛（`crystalguardian`）」**（`tools/build_bosses.py`、`data/bosses.json`）：
  - 設定 `special: "temple"`、`biome: "grass"`、`size: "large"`、`flying: false`、`scale: 2.3`、`hp: 3200`、`fleeAt: 0`、`enrageAt: 0.5`。
  - 原創 52 部位白銀聖殿五色水晶石像外型：嵌入紅（國語胸核／額晶）、藍（數學右臂晶）、綠（自然左臂晶）、黃（社會皇冠）、紫（英語背環／膝甲）發光晶核。
  - 3 個可破壞部位：`crown`（晶核冠）、`armL`（左臂晶）、`armR`（右臂晶）；6 種招式包含 `bite`、`slam`、`charge`、`breath`、`rain`、`roar`；剝取物為 `wisdom_gem`、`diamond`、`gold_coin`。
- **終章事件與主線任務**（`src/game/story.js`、`data/story/finale.json`、`tools/check_data.py`）：
  - `story.js` 訂閱 `game.on('finale', d => ...)`，於 `d.what === 'clear'` 時推進 `{ type: 'finale', target: 'clear' }`。
  - `finale.json` 於 `fn-02`（淨化社會晶核）與 `fn-03`（榮耀凱旋青苔村）之間新增主線 `fn-02b`「打倒晶核守衛」，對話說明大地圖 💎 神殿標記與五晶核連答 3 題開門規則。
  - `check_data.py` 新增 `finale` 目標檢查與 `special === 'temple'` 數值驗證。

### 測試結果
- `python -I tools/build_bosses.py`、`python -I tools/check_data.py`、`node --check src/game/story.js`：全部通過（`bosses=12`、`ALL DATA CHECKS PASSED`）。
- 瀏覽器與神殿實測（由 Claude Code 驗收）：晶核守衛外型與招式正常、晶核冠可破壞、打倒後「打倒晶核守衛」任務完成並接到回報長老、`smoke-test.html` **16 / 16 項全部通過**。

### 需轉告 Claude Code 的事項
- A28 已提交並推送至 `main`。

---

## 2026-12-22（A26 第二～四章與終章劇情 ＋ A27 天氣與遺跡音效）

### 完成項目
- **A26 第二～四章與終章劇情**（`data/story/chapter2.json`、`chapter3.json`、`chapter4.json`、`finale.json`、`src/game/story.js`、`tools/check_data.py`）：
  - `chapter2.json`（雪原冰峰）：雪松鎮商隊失蹤、開啟雪原遺跡石門、討伐 `frostfang`、淨化 `shard_english`，含 4 主線 + 4 支線（含孵化夥伴）。
  - `chapter3.json`（幽暗洞窟）：深入洞窟、討伐 `thunderbeast`、淨化 `shard_science`，含 3 主線 + 4 支線（含遺跡寶箱與騎乘夥伴）。
  - `chapter4.json`（熔岩荒地）：赤岩堡守衛求援、破解熔岩遺跡機關、決戰 `moltendragon`、淨化 `shard_math`，含 3 主線 + 4 支線（含孵化夥伴與熔核褲甲）。
  - `finale.json`（晶核神殿終章）：神秘旅人揭曉晶核守護者身分、集齊 5 個遺跡寶箱、淨化 `shard_social`、榮耀凱旋青苔村，含 3 主線 + 3 支線。
  - `src/game/story.js` 載入全部 6 章並訂閱 `ruin`、`pet`、`core`（與 `biome` 區域 reach），支援新目標類型；`check_data.py` 新增對應驗證（含碎片不可放進獎勵）。
- **A27 天氣與遺跡音效**（`src/audio/sfx.js`、`src/game/audio.js`、`tools/sfx-test.html`）：
  - 新增 `game.audio.thunder()`（雙段低頻滾雷）、`game.audio.gate()`（沉重石門摩擦與共振音）、`game.audio.rain(level)`（`0～1` 連續雨聲漸變，0 時停止，並遵守音效音量與答題時自動降音）。
  - `tools/sfx-test.html` 加上 `thunder` 與 `gate` 試聽按鈕。

### 測試結果
- `python -I tools/check_data.py` 與 `node --check`（`story.js`、`audio.js`、`sfx.js`）：全部通過（`ALL DATA CHECKS PASSED`）。
- 瀏覽器檢查（由 Claude Code 實測）：`smoke-test.html` **16 / 16 項全部通過**、音效正常、第一章能順利接到第二章；並依建議將 `core` 事件進度改為每次 `+1`。

### 需轉告 Claude Code 的事項
- A26 與 A27 已提交並推送至 `main`。

---

## 2026-12-22（A25 村民對話資料與劇情任務接軌）

### 完成項目
- **新增 `data/villagers.json`**：
  - `names`：20 個兩字村民名字。
  - `chat`：10 種職業／角色（`村民`、`農夫`、`村長`、`牧場主人`、`學者`、`廚師`、`鐵匠`、`飼育員`、`商人`、`旅館老闆`），每種 6～7 句，融入生活與小六學科小知識。
  - `english`：32 句小六程度英語對話與中文翻譯，供城市外國商人使用。
- **接通劇情任務事件**（`src/game/story.js`）：
  - 訂閱 `game.on('talk', d => ...)`，在與村民／劇情 NPC（如 `elder`、`smith`）對話時自動呼叫 `markTalked(d.npc)`。
  - 訂閱 `game.on('town', d => ...)`，在實際走進青苔村（`d.id === 'spawn'`）時推進 `reach` 目標 `'village'`。
- **更新檢查程式**（`tools/check_data.py`）：新增 `check_villagers()` 檢查名字數、10 種角色句數與 30 句以上英語對話。

### 測試結果
- `python -I tools/check_data.py` 與 `node --check src/game/story.js`：全部通過（`villagers OK: 20 names, 10 roles, 32 english sentences`、`ALL DATA CHECKS PASSED`）。
- 瀏覽器檢查（由 Claude Code 實測）：`smoke-test.html` **16 / 16 項全部通過**、跟林長老說話可完成序章任務、進村事件與村民新對話皆正常。

### 需轉告 Claude Code 的事項
- A25 已提交並推送至 `main`。

---

## 2026-12-22（A24 野外植物擴充：42 種植物與料理食材採集）

### 完成項目
- **擴充 `data/plants.js` 至 42 種野外植物**（`tools/build_plants.py`、`data/plants.js`）：
  - 保留原 10 種範例，擴充為 **草原 12 種（總密度 0.215）**、**雪原 10 種（總密度 0.146）**、**熔岩 10 種（總密度 0.145）**、**洞窟 10 種（總密度 0.218）**，每區皆 ≤ 0.25。
  - **補齊所有植物類料理食材採集來源**：`wild_herb`（青草叢／香草芽／薄荷蕨／迴聲草）、`honey_pot`（蜜露花／蜜糖花）、`wheat_ear`（野麥叢／金燕麥）、`mushroom`（螢光菇／棕傘菇／琥珀菇／寒霜菇／熔岩菇）、`frost_berry`（冰莓叢／雪莓枝）、`chili_pod`（辣椒叢／烈焰椒／火仙掌），並覆蓋青苔傘、莓果、晨露珠、幸運草、日光粉、霜花粉、暖光粉、螢光粉、岩鹽等材料。
- **強化檢查程式與預覽頁**（`tools/check_data.py`、`tools/creature-preview.html`）：
  - `check_data.py` 新增 `check_plants`：驗證總數 40～120、各區數量與總密度 ≤ 0.25、三字名、16 格像素與色碼、掉落物品合法性，以及上述 6 項主要料理食材皆有植物可採。
  - `creature-preview.html` 新增「**🌿 植物**」分頁，支援 3D 交叉面片旋轉檢視與放大像素圖／掉落物資訊。

### 測試結果
- `python -I tools/check_data.py`：全部通過（`plants=42`、`ALL DATA CHECKS PASSED`）。

### 需轉告 Claude Code 的事項
- A24 已在本機完成並通過 `check_data.py`（尚未推送），請協助跑一次 `smoke-test.html` 與預覽頁「🌿 植物」分頁確認無誤後告知，我再提交推送。

---

## 2026-12-22（A23 魔法杖大擴充：四區共 10 把原創魔法杖）

### 完成項目
- **10 把原創魔法杖（`kind: "staff"`）**（`tools/build_weapons.py`、`tools/build_creatures.py`、`data/creatures.json`）：
  - **草原（2 把）**：`晨露魔法杖`（ice, 傷害 6）、`橡木魔法杖`（thunder, 傷害 9, 頭目自訂雙叉樹枝造型）。
  - **雪原（3 把）**：`霜花魔法杖`（ice, 傷害 10）、`極光魔法杖`（ice, 傷害 12）、`霜翼魔法杖`（ice, 傷害 14, 頭目自訂冰龍雙翼造型）。
  - **洞窟（2 把）**：`螢光魔法杖`（thunder, 傷害 11）、`紫晶魔法杖`（thunder, 傷害 14, 頭目自訂皇冠雷電造型）。
  - **熔岩（3 把）**：`餘燼魔法杖`（fire, 傷害 13）、`炎龍魔法杖`（fire, 傷害 15, 頭目自訂炎龍雙角造型）、`熔核魔法杖`（fire, 傷害 16, 頭目自訂黑曜巨晶造型）。
  - 全部皆為五字命名、`scale: {int}`、`req`（level＋int）、`look`、`forge` 鍛造配方與 `shop.sell` 收購價。
- **順手微調 A18 建議**：`翠羽獵人弓` 增加弓身弧形彎度；`餘燼大彈弓` 整體縮小至約 0.6 倍。
- **檢查程式與預覽頁**（`tools/check_data.py`、`tools/creature-preview.html`）：
  - `check_data.py` 支援 `staff`（至少 8 把，damage 6～16）與 `element`（`fire`/`ice`/`thunder`）驗證。
  - `creature-preview.html` 的「⚔️ 武器」分頁可預覽 10 把魔法杖 3D 模型並顯示火／冰／雷屬性。

### 測試結果
- `python -I tools/check_data.py`：全部通過（`weapons=55` 含 10 把魔法杖、`ALL DATA CHECKS PASSED`）。
- 瀏覽器檢查（由 Claude Code 實測）：`smoke-test.html` **16 / 16 項全部通過**、魔法杖預覽 10 把正常無錯誤。

### 需轉告 Claude Code 的事項
- A23 已提交並推送至 `main`。

---

## 2026-12-22（A19 裝備細分 ＋ A20 畜養標記 ＋ A21 動物產物 ＋ A22 裝備需求）

### 完成項目
- **A19 裝備細分**（`tools/build_gear.py`、`tools/build_creatures.py`、`data/creatures.json`、`tools/creature-preview.html`）：
  - 補齊 10 套現有防具的褲甲（`slot: "legs"`）：`樹皮褲甲`、`蟹殼褲甲`、`草鱗褲甲`、`石像褲甲`、`紫晶褲甲`、`冰晶褲甲`、`黑岩褲甲`、`龍甲褲甲`、`苔岩褲甲`、`熔核褲甲`。
  - 新增 10 面盾牌（圓盾 `草鱗圓盾`、`蟹殼圓盾`、`霜毛圓盾`；方盾 `石像方盾`、`龍甲方盾`、`玄岩方盾`；頭目自訂造型盾 `翠羽風盾`、`冰晶晶盾`、`熔核炎盾`、`雷角神盾`），並在 `creature-preview.html` 新增「🛡️ 盾牌」預覽分頁。
  - 新增 5 個背包（`葉毛背包` 9格、`青藤背包` 9格、`雪狐背包` 18格、`龍皮背包` 18格、`炎龍背包` 27格）。
  - 新增 12 個飾品（6 條項鍊 + 6 枚戒指），皆含 `forge` 配方與收購價。
- **A20 可以養的動物**（`tools/build_creatures.py`、`data/creatures.json`）：
  - 為不適合畜養的 26 種生物（精靈、石兵、菇怪、小蟲、蝸牛、蜥蜴、野狼／獵犬、迅猛龍、小飛龍等）加上 `"farm": false`。
  - 草原（10 種）、雪原（11 種）、熔岩（7 種）共 28 種可養動物皆於 `desc` 標註「可以用栓繩帶回家養」。
- **A21 動物產物**（`tools/build_creatures.py`、`data/creatures.json`、`data/cooking.json`）：
  - 為全部 28 種可養動物設定 `produce`（`every` 150～360 秒）。
  - 新增 `鮮牛奶`（`fresh_milk`）與 `鮮鳥蛋`（`bird_egg`）於 `newItems`（與收購價），並於 `data/cooking.json` 新增 3 道蛋奶料理（`鮮奶蛋塔`、`鮮奶燉蛋`、`甜心奶昔`，共 39 道）。
- **A22 裝備需求**（`tools/build_weapons.py`、`tools/build_gear.py`、`tools/build_creatures.py`）：
  - 草原普通裝備不加 `req`；雪原（level 6～10）、洞窟（level 9～14）、熔岩（level 13～18）與頭目素材裝備皆已加上 `level` 與主要素質（6～10）`req`。
- **檢查程式強化**（`tools/check_data.py`）：新增規格十二裝備檢查與 A20／A21／A22（`farm`、`produce`、`req`）驗證。

### 測試結果
- `python -I tools/check_data.py`：全部通過（`creatures=156`、`newItems=168`、`weapons=45`、`shields=10`、`packs=5`、`acc=12`、`cooking=39`、`ALL DATA CHECKS PASSED`）。
- 瀏覽器檢查（由 Claude Code 實測）：`smoke-test.html` **16 / 16 項全部通過**、盾牌預覽頁、遊戲內畜養產物與裝備需求皆正常。

### 需轉告 Claude Code 的事項
- A19～A22 已提交並推送至 `main`。

---

## 2026-12-21（A18 武器大擴充：14 類共 45 把武器與預覽）

### 完成項目
- **14 類共 45 把原創武器**（`tools/build_weapons.py`、`tools/build_creatures.py`、`data/creatures.json`）：
  - 14 個類別（單手劍 6 把、其餘 13 類各 3 把）合計 45 把，名稱皆為五個字（素材兩字＋類別三字）。
  - 每把皆含獨立 `look` 配色、`icon.color`、`forge` 鍛造配方與 `shop.sell` 收購價。
  - 14 把頭目／高階武器（`雷角單手劍`、`熔核雙刃刀`、`紫晶突刺劍`、`炎龍長刃刀`、`熔核雙手劍`、`黑曜重戰斧`、`熔岩重戰錘`、`雷角騎士槍`、`炎鱗長柄戟`、`雷電流星錘`、`炎核鐵拳套`、`翠羽獵人弓`、`暗影十字弩`、`餘燼大彈弓`）具自訂 `weapon.model` 3D 造型與 `req` 素質需求。
- **強化檢查程式與預覽頁**（`tools/check_data.py`、`tools/creature-preview.html`）：
  - `check_data.py` 驗證 14 類數量、五字命名、傷害／攻速範圍、`look` 色碼、`model` 部位數 ≤ 40、配方與收購價。
  - `creature-preview.html` 新增「⚔️ 武器」分頁，套用 `src/game/weapons.js` 的 `buildWeaponModel` 即時預覽 45 把武器 3D 模型。

### 測試結果
- `python -I tools/check_data.py`：全部通過（`creatures=156`、`newItems=129 (weapons=45)`、`bosses=11`、`cooking=36`、`ALL DATA CHECKS PASSED`）。
- `http://localhost:8000/tools/smoke-test.html`（由 Claude Code 實測）：**16 / 16 項全部通過**，武器模型檢查通過。

### 後續微調筆記
- 下次調整：`翠羽獵人弓` 弓身增加彎度；`餘燼大彈弓` 模型整體縮小至約 0.6 倍。

---

## 2026-12-20（A17 頭目外型區分、雙翼水平展開與亮色花紋調整）

### 完成項目
- **五隻飛龍完全分開設計**（`tools/build_bosses.py`、`data/bosses.json`，每隻皆為獨立骨架與比例，翅膀改由未旋轉根節點往兩側水平展開、翼膜寬大）：
  - `熔核方龍`（62 部位）：厚重四足重裝龍＋鋸齒橘紅火焰寬翼＋帶刺熔岩錘尾。
  - `霜翼冰龍`（54 部位）：修長長頸＋三叉冰晶皇冠＋階梯冰晶晶片翼＋雙刃冰斧尾＋雙足。
  - `翠羽飛龍`（55 部位）：鳥龍體型＋金色鳥喙與後掠雙羽冠＋五層翠黃羽翼＋孔雀展開扇尾＋雙足。
  - `風冠龍王`（50 部位）：前傾暴龍猛禽體型＋巨大鮮紅三片扇形頭冠＋疾風翼刃＋分岔雙鉤尾＋小前爪與強壯後足。
  - `暗影翼龍`（52 部位）：窄身夜行蝙蝠龍＋蝙蝠大耳與鼻角＋超寬指骨蝙蝠翼膜＋三叉毒刺尾＋雙足。
- **兩隻魔像完全分開設計**（`古樹守衛` 48 部位 vs `黑曜魔像` 52 部位）：
  - `古樹守衛`：圓柱樹幹、不對稱鹿角枝枒與綠葉、左藤盾臂＋右巨木錘臂、四向樹根下盤。
  - `黑曜魔像`：倒三角重裝寬肩、火山皇冠角、兩足方柱重腿、雙手熔岩重拳；主體調亮為 `#574b68 / #7a6b8f` 並加上胸口／雙肩／前臂／膝甲橘黃熔岩發光花紋。
- **雷角岩獸調亮與發光花紋**（50 部位）：主體調亮為 `#6d638a / #8e83b0`，加上體側金黃閃電紋、背甲電青亮紋與發光電球尾。

### 測試結果
- `python -I tools/build_bosses.py`、`python -I tools/check_data.py`：全部通過（`creatures=156`、`bosses=11`、`ALL DATA CHECKS PASSED`）。
- 瀏覽器檢查 `http://localhost:8000/tools/creature-preview.html`：關閉自動旋轉並從正面與側面截圖確認五隻飛龍、兩隻魔像與雷角岩獸，雙翼水平展開、造型區分明確、亮色與發光花紋清晰、主控台 0 錯誤。
- 瀏覽器檢查 `http://localhost:8000/tools/smoke-test.html`：**16 / 16 項全部通過**，主控台 0 錯誤。

### 需轉告 Claude Code 的事項
- A17 已完成並推送：11 隻頭目皆已分開設計骨架、雙翼往兩側大展開、雷角岩獸與黑曜魔像已調亮並加發光花紋，請協助驗收。

---

## 2026-12-20（A16 頭目與中型魔物外型精緻化）

### 完成項目
- **11 隻頭目外型全面升級至 48～55 部位**（`tools/build_bosses.py`、`data/bosses.json`，包含既有 `霜牙雪狼` 49 部位、`熔核方龍` 55 部位、`雷角岩獸` 48 部位，以及 8 隻新增頭目各 48～55 部位）：
  - 採用「方配圓」混搭風格，身體細分為胸腔、腹部、骨盆、肩關節與背脊晶刺；四肢細分為大腿、膝關節、小腿、腳掌與爪；頭部細分為額眉、口鼻、下顎、尖牙、雙角與發光眼部；尾巴為 4～5 節漸細結構。
  - 飛龍／翼龍類頭目（`熔核方龍`、`風冠龍王`、`翠羽飛龍`、`霜翼冰龍`、`暗影翼龍`）雙翼皆具備翼骨（肩臂、前臂、翼尖、翼爪）與多片寬薄方形翼膜（`box`），並保留可破壞部位標記。
- **32 隻中型魔物外型升級至 20～28 部位**（`tools/build_creatures.py`、`data/creatures.json`）：
  - 依體型補齊胸腹分層、肩關節、眉骨／顎部／尖牙／角、分段四肢與漸細尾節；鳥龍與飛蛾類補上翼骨與寬薄翼膜。
- **資料檢查強化**（`tools/check_data.py`）：
  - 強制檢查中型魔物部位數須在 `20～48` 之間，頭目部位數須在 `40～80` 之間。

### 測試結果
- `python -I tools/check_data.py`：全部通過（`creatures=156`、`bosses=11`、`newItems=90`、`cooking=36`、`ALL DATA CHECKS PASSED`）。
- 瀏覽器檢查 `http://localhost:8000/tools/creature-preview.html`：共 167 隻魔物與頭目正常繪製、多角度無散開、飛龍翅膀骨架與翼膜完整、主控台 0 錯誤。
- 瀏覽器檢查 `http://localhost:8000/tools/smoke-test.html`：**16 / 16 項全部通過**，主控台 0 錯誤。

### 需轉告 Claude Code 的事項
- A16 完成：11 隻頭目（48～55 部位）與 32 隻中型魔物（20～28 部位）已升級完畢，請協助驗收。

---

## 2026-12-20（擴充至 32 隻中型魔物與 11 隻大型／超大型頭目）

### 完成項目
- **中型魔物擴充至 32 隻**（`tools/build_creatures.py`、`data/creatures.json`，四區各 8 隻，`creatures.json` 總計 **156 隻**）：
  - 草原（8 隻）：`蒼翼龍`、`巨牙豬`、`翠冠龍`、`古木兵`、`琥珀蟹`、`荊棘龍`、`翠角鹿`、`翡翠蜂`
  - 雪原（8 隻）：`雪原鹿`、`冰甲獸`、`冰翼龍`、`雪牙豬`、`霜晶龍`、`凍殼蟹`、`霜尾蜥`、`極光鹿`
  - 熔岩（8 隻）：`炎翼龍`、`熔岩牛`、`火棘龍`、`熔岩兵`、`火殼蟹`、`焰尾蜥`、`灰燼蛾`、`爆炎犬`
  - 洞窟（8 隻）：`雷鐮蟲`、`巨石兵`、`晶甲龍`、`雷翼龍`、`紫晶蟹`、`暗窟蜥`、`岩牙豬`、`晶核怪`
- **大型／超大型頭目擴充至 11 隻**（`tools/build_bosses.py`、`data/bosses.json`，加上既有 `苔岩巨獸` 共 **12 隻**）：
  - 草原：`風冠龍王`（large）、`古樹守衛`（large）、`翠羽飛龍`（giant，會飛）、`雷角岩獸`（giant，夜晚）、`暗影翼龍`（large，夜晚會飛）
  - 雪原：`霜牙雪狼`（giant）、`冰牙巨熊`（large）、`霜翼冰龍`（giant，會飛）
  - 熔岩：`熔核方龍`（giant，會飛）、`爆岩巨龜`（large）、`黑曜魔像`（giant）

### 測試結果
- `python -I tools/build_creatures.py`、`python -I tools/build_bosses.py`、`python -I tools/check_data.py`：全部通過（`creatures=156`、`bosses=11`、`newItems=90`、`cooking=36`、`ALL DATA CHECKS PASSED`）。

### 需轉告 Claude Code 的事項
- 已依家長需求擴充至 **32 隻中型魔物**與 **11 隻大型／超大型頭目**（皆符合規格八與規格十，可直接於遊戲內生成與 preview 頁檢視）。

---

## 2026-12-20（A15 中型魔物與區域超大型頭目）

### 完成項目
- **8 種中型魔物**（`tools/build_creatures.py`、`data/creatures.json`，`size: "medium"`，四區各 2 種，參考魔物獵人中型體型與出招預兆）：
  - **草原**：`蒼翼龍`（兇猛，掉飛龍鱗）、`巨牙豬`（反擊，掉恐龍牙）
  - **雪原**：`雪原鹿`（反擊，掉冰岩核）、`冰甲獸`（兇猛，掉冰岩核）
  - **熔岩**：`炎翼龍`（兇猛，掉餘燼石）、`熔岩牛`（反擊，掉黑岩片）
  - **洞窟**：`雷鐮蟲`（兇猛，掉紫晶碎）、`巨石兵`（反擊，掉石像核）
  - `creatures.json` 總計 **132 種**（小型 124＋中型 8）。
- **區域超大型頭目**（`data/bosses.json`，`size: "giant"`，保留範例`霜牙雪狼`並新增 2 隻）：
  - **熔核方龍**（熔岩荒地，會飛 `flyHeight: 5`、`scale: 2.6`、`hp: 2200`，7 招含火球連射、烈焰龍息、火山隕石雨、龍威咆哮；可破壞龍角／龍翼／龍尾；剝取`熔核晶`、`炎龍鱗`、`火晶`）。
  - **雷角岩獸**（草原夜晚、`scale: 2.5`、`hp: 1850`，7 招含雷霆震地、電球連射、天降落雷、召喚`電光蟲`；可破壞雷角／背甲；剝取`雷獸角`、`雷晶`、`巨獸骨`）。
- **頭目與中型衍生素材武防**（`data/creatures.json`，`newItems` 共 **90 項**）：
  - 新增 `飛龍鱗`、`炎龍鱗`、`熔核晶`、`雷獸角` 4 種素材與 `飛龍戰劍`、`炎龍頭盔`、`熔核戰鎧`、`雷角戰劍` 4 件武防，並符合稀有素材 ≥ 2 種用途規範。
- **檢查與預覽更新**（`tools/check_data.py`、`tools/creature-preview.html`）：
  - `check_data.py` 加入 `medium` 分級檢查與規格十（`bosses.json`）檢查；`creature-preview.html` 新增「中型」與「頭目」篩選並支援 3D 模型與招式預覽。

### 測試結果
- `python -I tools/build_creatures.py` 與 `python -I tools/check_data.py`：全部通過（132 種生物、90 項 `newItems`、3 隻超大型頭目、36 道料理、`ALL DATA CHECKS PASSED`）。

### 需轉告 Claude Code 的事項
- A15 已完成並推送：`data/creatures.json`（含 8 種 `medium` 魔物與 90 項 `newItems`／配方）與 `data/bosses.json`（含 `霜牙雪狼`、`熔核方龍`、`雷角岩獸`）。可實測遊戲中雪原／熔岩／夜晚草原的頭目生成與中型魔物戰鬥。

---

## 2026-12-20（素材用途全面補齊與稀有素材多樣武防）

### 完成項目
- **稀有素材可製造多種武防**（`tools/build_creatures.py`、`data/creatures.json`）：
  - 新增 7 件衍生武器與防具（皆弱於或等於苔岩級，不超過鑽石裝備）：`石像頭盔`、`黑岩頭盔`、`黑岩戰劍`、`紫晶頭盔`、`龍牙戰劍`、`龍甲戰鎧`、`龍甲護靴`（`newItems` 共 **82 項**）。
  - 補齊全部 11 種 `rarity >= 3` 稀有素材的鍛造台配方，確保每種稀有素材至少能製作 **2 種以上**不同的武器、防具或護符。
- **資料檢查程式強化**（`tools/check_data.py`）：
  - 新增嚴格檢查：所有素材／食物不能只有收購價，必須有製造或料理用途；所有 `rarity >= 3` 稀有素材必須能做至少 2 種成品；所有可食用食材必須用於至少 2 道料理。

### 測試結果
- `python -I tools/build_creatures.py` 與 `python -I tools/check_data.py`：全部通過（124 種生物、82 項 `newItems`、36 道料理、`ALL DATA CHECKS PASSED`）。

### 需轉告 Claude Code 的事項
- `data/creatures.json` 新增了 7 件武防與對應 `forge` 配方／`shop.sell`，因遊戲啟動時直接讀取 `data/creatures.json`，重整遊戲即可在鍛造台看到。

---

## 2026-12-19（擴充料理與第一章支線任務）

### 完成項目
- **料理食譜擴充**（`data/cooking.json`）：
  - 新增 6 道四字料理（`香草蒸魚`、`焦糖布蕾`、`冰莓花茶`、`野菇餐包`、`香辣肉鍋`、`蜂蜜果盤`），料理總數達 **36 道**（皆附正確營養小知識）。
- **第一章支線任務擴充**（`data/story/chapter1.json`、`tools/check_data.py`）：
  - 新增 2 個支線委託：`營火小廚師`（`c1s-06`，烹煮野菇濃湯）與 `驅散喙冠龍群`（`c1s-07`，討伐 3 隻群毆個性喙冠龍），第一章支線達 7 個。
  - 更新 `tools/check_data.py` 讓劇情檢查可辨識 `creatures.json` 生物與 `cooking.json` 料理。

### 測試結果
- `python -I tools/check_data.py`：全部通過（124 種生物、36 道料理、序章與第一章劇情皆合格）。

### 需轉告 Claude Code 的事項
- A14（`check_data.py`、`creature-preview.html`、124 種生物方配圓模型、20 種 `pack` 群毆設定）已全部完成並推送，可請 Claude Code 驗收生物模型有沒有散掉與 `pack` 群毆行為是否正常。

---

## 2026-12-19（A14 外型調整：方配圓多重組合）

### 完成項目
- 依家長回饋「之前太圓，應為方配圓的多重組合」，調整 `tools/build_creatures.py` 全部 9 種體型範本並重新產生 `data/creatures.json`：
  - 主體（軀幹、頭顱、四肢、甲殼、翅膀、菌蓋）改回方塊（`box`）保留方塊獵人風格，搭配圓球（`sphere` 眼睛、吻鼻、核心、關節、斑點）、圓柱（`cylinder` 粗腿、長尾、眼柄）與圓錐（`cone` 背鰭、利角、耳朵、鳥喙、尾尖）做出層次。
  - 全 124 種生物部件統計：`box` 1026 個、`sphere` 459 個、`cone` 294 個、`cylinder` 122 個。

### 測試結果
- `python -I tools/build_creatures.py` 與 `python -I tools/check_data.py`：全部通過（`creatures=124`、`ALL DATA CHECKS PASSED`）。

### 需轉告家長／Claude Code 的事項
- 家長詢問「沒有看到中型與大型、甚至超大型怪物」：依 `HANDOFF_ANTIGRAVITY.md` 分工，小型生物以外的中型、大型、超大型魔物（含 `size` 擴充、生成與戰鬥邏輯、雪原／熔岩／洞窟大型魔物）屬於 **Claude Code 負責範圍**，Antigravity 未修改遊戲程式。

---

## 2026-12-19（A14 生物外型圓潤化、群毆個性與恐龍／企鵝擴充）

### 完成項目
- **資料檢查程式更新**（`tools/check_data.py`）：
  - 支援 `temper: "pack"`（群毆個性，要求 `damage > 0`）、`parts` 上限放寬至 32，並檢查 `shape`（`box` / `sphere` / `cylinder` / `cone`）、`top`（0～1）與 `rot`（3 維角度陣列）格式。
- **生物預覽頁更新**（`tools/creature-preview.html`）：
  - 與 `src/game/creatures.js` 同步支援 `sphere`、`cylinder`（含 `top` 縮徑）、`cone`、`rot` 旋轉與 `holder` 子部位結構，並新增「群毆」標籤樣式。
- **生物模型全面圓潤化與新增 24 種原創生物**（`tools/build_creatures.py`、`data/creatures.json`）：
  - 重新設計全部 8 種既有體型範本（改採球體、漸細圓柱、圓錐與旋轉角度混搭），大幅改善原本四四方方的外觀。
  - 新增第 9 種體型 `dino`（雙足恐龍／迷你哥吉拉型態，含背鰭、粗壯長尾與利爪）。
  - 將 20 種群居生物（草蜜蜂、荊棘犬、草原羊、風尾牙、金角獸、冰牙豬、霜冠龍、凍角羊、火星犬、炎冠龍、炭角羊、燼毛牙、鐵齒鼠、石皮豬、電羽鴉、幽影牙及 4 種迅猛龍）設為 `temper: "pack"`（群毆，`group: [2, 4]`）。
  - 新增 **12 種恐龍與企鵝**（草原`葉棘龍`、`草角龍`、`苔迅龍`；雪原`冰羽企`、`冰棘龍`、`霜迅龍`；熔岩`熔背龍`、`炎迅龍`、`燼角龍`；洞窟`晶背龍`、`影迅龍`、`礦甲龍`）與 **12 種參考動物外觀改編的原創奇幻異獸**（草原`棘紋獸`、`風尾牙`、`金角獸`；雪原`霜紋獸`、`冰斑靈`、`霜冠鵬`；熔岩`焰紋獸`、`燼毛牙`、`熔岩獸`；洞窟`晶背獸`、`幽影牙`、`暗晶獸`），合計 **124 種**（四區各 31 種）。
  - 新增 2 種恐龍素材（`恐龍牙`、`龍背甲`）與對應鍛造配方／雜貨攤收購價（合計 75 項 `newItems`）。

### 測試結果
- `python -I tools/build_creatures.py`：成功產生 124 種生物、75 項 `newItems`、30 道料理。
- `python -I tools/check_data.py`：全部通過（`ALL DATA CHECKS PASSED`，`creatures=124`、`tempers={'flee': 36, 'retaliate': 35, 'pack': 20, 'hostile': 33}`）。
- `http://localhost:8000/tools/smoke-test.html` 與 `creature-preview.html`：本次受限於本機 Chrome 未開啟遠端除錯（找不到 `DevToolsActivePort`），自動化瀏覽器無法連線執行，**暫未推送 `git push`**，待家長於瀏覽器跑完 `smoke-test.html` 確認通過後再推送。

### 需 Claude Code 配合的事
1. **怪物偶爾會施放技能**：家長希望怪物也會技能、偶爾會使用（例如衝刺、跳撲、吐息、咆哮震退等）。目前 `src/game/creatures.js` 與規格八尚未有小型生物技能欄位與施放邏輯，需請 Claude Code 新增技能機制與規格八定義。
2. **中型與大型生物／哥吉拉恐龍巨獸**：目前規格八與 `check_data.py` 限制 `data/creatures.json` 僅能製作 `size: "small"`（0.3～2 格），大型魔物僅有草原「苔岩巨獸」。家長希望遊戲中能遇到中型與大型怪物（特別是哥吉拉／恐龍型態的巨獸），請 Claude Code 評估開放 `size: "medium" | "large"` 或加速製作雪原／熔岩／洞窟的大型魔物。
3. **（前次續待辦）新增植物種類**（`src/engine/blocks.js`、`textures.js`、`worldgen.js`）與**武器造型區分**（`src/ui/icons.js` 與 3D 手持造型）。

---

## 2026-12-19（生物模型第一階段精細化＋待轉告 Claude Code 需求）

### 完成項目
- **原創生物模型精細化（先行版）**（`tools/build_creatures.py`、`data/creatures.json`）：
  - 在現行規格八（24 個 `parts` 上限、方塊組合）內，將 8 種生物體型範本（`quadruped`、`bird`、`crab`、`golem`、`lizard`、`slime`、`moth`、`hopper`）從原本 6～12 塊擴充至 **15～21 塊多層次部位**，補上吻部／鼻頭、胸甲／腹甲、頸部、雙層耳／觸角／眼柄、多段漸細尾巴、螯夾／拳頭、羽冠／尾扇、斑點與瞳孔等細節，並重新產生 `data/creatures.json` 內對應的 80 種生物模型（全數維持 100 種生物、73 項 `newItems`）。

### 測試結果
- `python -I tools/build_creatures.py`：成功重新產生 100 種生物與 73 項 `newItems`。
- `python -I tools/check_data.py`：全部通過（`ALL DATA CHECKS PASSED`）。

### 需 Claude Code 配合的事
1. **新增植物種類**：植物方塊定義、貼圖與群系生成屬於 `src/engine/blocks.js`、`src/engine/textures.js`、`src/engine/worldgen.js`、`data/items.json`（Claude Code 負責）。
2. **武器造型區分**：目前 `src/ui/icons.js` 僅有單一 `sword` 模板，且 `src/game/creatures.js` 第 35 行會將新單手劍圖示統一設為 `sword`，需請 Claude Code 為不同武器／材質設計獨立圖示與手持 3D 造型。
3. **怪物新增「群毆」個性**：需請 Claude Code 在 `src/game/creatures.js` 新增群體仇恨（例如 `temper: "pack"`，打其中一隻時附近同類一起進入 `angryT` 追擊玩家）並更新 `HANDOFF_ANTIGRAVITY.md` 規格八，之後 Antigravity 即可在 `data/creatures.json` 將狼群、野豬、鳥龍等設為群毆個性。
4. **怪物外觀擺脫純方塊**：目前 `src/game/creatures.js` 的 `buildModel` 僅支援無旋轉的 `BoxGeometry`。若要讓怪物更精細不四四方方，需請 Claude Code 擴充 `buildModel` 支援 `rot: [rx, ry, rz]` 與幾何形狀 `shape`（如 `sphere`、`cylinder`、`cone`）並更新規格八。

---

## 2026-12-19（第四批：A13 劇情與任務系統）

### 完成項目
- **A13 劇情與任務系統**（`src/game/story.js`、`src/ui/storyUI.js`）
  - 匯出 `setupStory(game)`，載入 `data/story/prologue.json` 與 `data/story/chapter1.json`，設定 `game.openStory` 供營火堆「📜 劇情與任務」按鈕呼叫。
  - 介面包含「任務日誌」（進行中任務進度、接取委託、回報領獎與已完成紀錄）、「村莊夥伴」（與林長老、鐵匠阿岩等 NPC 對話）及「對話畫面」（一句一句點擊「下一句」閱讀，支援 `{name}` 替換與 `choice` 選項分支）。
  - 透過 `game.on` 訂閱 `kill`、`craft`、`collect`、`answer`、`biome`、`level` 事件自動追蹤任務進度；完成主線自動推進章節，並以 `d.story` 支援存讀檔與新遊戲重置。

### 測試結果
- `python -I tools/check_data.py`：全部通過（`ALL DATA CHECKS PASSED`）。
- `node --check src/game/story.js` 與 `src/ui/storyUI.js`：語法檢查通過。
- Node.js 單元測試 `setupStory`：自動開啟 `p-01`、存讀檔 `d.story` 與 `craft` 事件追蹤進度皆通過。

### 需 Claude Code 配合的事
- 目前皆依規格九介面完成；後續若要讓玩家在村莊世界直接點擊 NPC 實體，只需在 NPC 互動時呼叫 `game.openStory()` 即可。

---

## 2026-12-19（第四批：A12 料理系統與介面）

### 完成項目
- **A12 料理系統**（`src/game/cooking.js`、`src/ui/cookingUI.js`）
  - 匯出 `setupCooking(game)`，讀取 `data/cooking.json` 並用 `registerItems` 註冊新食材與全部 30 道料理。
  - 設定 `game.openCooking` 供營火堆「🍳 料理」按鈕呼叫，介面包含「料理製作」（缺料標灰、只看可製作篩選、烹煮扣食材、直接吃一份）與「料理圖鑑」（未製作顯示 `？？？`，製作後顯示營養小知識）。
  - 吃下料理會恢復飽食度、生命值，並透過 `game.buff` 套用加成（`attack`、`defense` 同步呼叫 `game.updateArmor()`、`stamina`、`dig`、`xp`、`cold`、`heat` 及 `regen` 持續回血），時間到自動恢復；並以 `d.cooking` 支援存讀檔與新遊戲重置。

### 測試結果
- `node --check src/game/cooking.js` 與 `src/ui/cookingUI.js`：語法檢查通過。
- 瀏覽器測試受內建瀏覽器 `src/net/cloud.js` 舊快取影響（非本批檔案問題），待家長一般瀏覽器或清除快取後即可實測營火堆料理流程。

### 需 Claude Code 配合的事
- 無。

---

## 2026-12-19（第四批：A11 音效接入遊戲）

### 完成項目
- **A11 音效接入**（`src/game/audio.js`）
  - 保留原有 `Audio` 類別名稱、`ensure()`、`volume`（getter/setter 同步更新 `Sfx.setVolume`）與全部 16 個遊戲呼叫方法（`dig`、`breakBlock`、`place`、`hurt`、`hit`、`bigHit`、`pickup`、`eat`、`correct`、`wrong`、`click`、`swing`、`roll`、`ult`、`roar`、`craft`），內部改用 `src/audio/sfx.js` 的 `Sfx` 播放。
  - 依方塊 `key` 與工具類型對應 9 種材質並加入微幅隨機 `pitch`。

### 測試結果
- Node.js 模組匯入與介面檢查：`Audio` 類別與全部 17 個方法／屬性檢查通過。
- `http://localhost:8000/tools/smoke-test.html`：內建瀏覽器受舊版 `src/net/cloud.js` 快取影響未能跑完 iframe（檔案本身無誤）。

### 需 Claude Code 配合的事
- 無。

---

## 2026-12-19（第三批再擴充：合計 100 種原創生物＋料理＋篩選預覽）

### 完成項目
- **原創小型生物擴充至 100 種**（`tools/build_creatures.py`、`data/creatures.json`）：
  - 四個區域各再新增 20 種（草原 `grass` 25、雪原 `snow` 25、熔岩 `lava` 25、洞窟 `cave` 25），合計 **100 種**原創小型生物（兇猛 31、反擊 34、逃跑 35）。
  - 新增 **41 種新素材**、**5 件新衍生裝備**（`樹皮頭盔`、`草鱗鎧甲`、`冰甲頭盔`、`冰晶鎧甲`、`冰牙短劍`，數值皆弱於鑽石裝備），共 **73 項 `newItems`**，並補齊全部對應的工作台／熔煉爐／鍛造台配方與雜貨攤收購價。
- **新增 4 道新素材料理**（`data/cooking.json`）：
  - 新增 `青苔菌鍋`、`甜果蜜塔`、`晨露果飲`、`蜜汁烤肉`，料理總數達 **30 道**。
- **預覽頁區域篩選**（`tools/creature-preview.html`）：
  - 新增「全部／草原／雪原／熔岩／洞窟」篩選按鈕，方便快速瀏覽 100 種生物模型與動畫。

### 測試結果
- `python -I tools/check_data.py`：全部通過（`100 creatures, 73 newItems`、`30 recipes`、`ALL DATA CHECKS PASSED`）。
- `http://localhost:8000/tools/creature-preview.html`：100 種生物清單、四區篩選與 3D 模型動畫皆正常顯示，主控台 0 錯誤。
- `http://localhost:8000/tools/smoke-test.html`：因 Claude Code 正在修改中的 `src/net/cloud.js` 尚未匯出 `allowSelf`（`src/admin/admin.js:3`）與 `DB_URL`（`src/net/online.js:14`），導致遊戲與管理介面載入逾時；該部分為 Claude Code 檔案，Antigravity 未修改。

### 需 Claude Code 配合的事
- 請依 `data/creatures.json`（100 種生物、73 項 `newItems`、配方與 `shop.sell`）及 `data/cooking.json`（30 道料理）進行 C6／C7 接入。
- 目前 `src/net/cloud.js` 缺少 `allowSelf` 與 `DB_URL` 匯出導致遊戲與管理介面無法載入，待您完成該模組後即可重跑 `smoke-test.html`。

---

## 2026-12-19（第三批追加：擴充至 20 種原創生物）

### 完成項目
- 依家長建議參考《魔物獵人》與《艾爾登法環》的生態類型（成群鳥龍、陶罐精靈、飛鳥、狼群、火山蜥蜴、岩殼蝸牛、遺跡石兵、洞窟小蛙等）重新設計外型與原創名稱，於 `data/creatures.json` 再新增 **8 種原創小型生物**，全生物擴充至 **20 種**（四區各 5 種；兇猛 7、反擊 7、逃跑 6）：
  - **草原**：`喙冠龍`（兇猛，掉生肉、紅冠羽）、`陶罐靈`（反擊，掉古陶片）
  - **雪原**：`霜羽鴉`（兇猛／會飛，掉霜翼羽、生肉）、`冰原狼`（反擊，掉霜雪毛、生肉）
  - **熔岩**：`熔岩蜥`（兇猛，掉耐火鱗、餘燼石）、`炎殼蝸`（逃跑，掉熔岩蠟）
  - **洞窟**：`石像兵`（反擊，掉石像核、圓石）、`霧氣蛙`（逃跑，掉微光膠）
- 新增 6 種掉落素材（`紅冠羽`、`古陶片`、`霜翼羽`、`熔岩蠟`、`石像核`、`微光膠`）與 `堅守護符`（共 27 項 `newItems`），並補齊對應工作台、熔煉爐、鍛造台配方與雜貨攤收購價。

### 測試結果
- `python -I tools/check_data.py`：全部通過（`20 creatures, 27 newItems`、`ALL DATA CHECKS PASSED`）。
- `http://localhost:8000/tools/creature-preview.html`：全部 20 種生物模型與資訊正常顯示，主控台 0 錯誤。
- `http://localhost:8000/tools/smoke-test.html`：**16 / 16 項全部通過**，主控台 0 錯誤。

### 需 Claude Code 配合的事
- 同 A10，請依 `data/creatures.json` 進行 C7 接入（20 種生物、27 項 `newItems`、配方與收購價）。

---

## 2026-12-19（第三批：A10 原創生物與衍生素材）

### 完成項目
- **12 種原創小型生物**（`data/creatures.json`），四個區域各 3 種，且每個區域皆涵蓋「兇猛 hostile／被打反擊 retaliate／被打逃跑 flee」三種個性：
  - **草原（grass）**：`刺背豬`（兇猛，掉生肉、刺背針）、`鉗甲蟹`（反擊，掉鮮蟹肉、硬蟹殼）、`露角鹿`（逃跑，掉生肉、嫩枝角）
  - **雪原（snow）**：`霜爪貓`（兇猛，掉霜雪毛、生肉）、`雪球羊`（反擊，掉霜雪毛、冰晶）、`冰晶兔`（逃跑，掉碎冰晶、霜雪毛）
  - **熔岩（lava）**：`炭火犬`（兇猛，掉餘燼石、火晶）、`灰甲龜`（反擊，掉耐火鱗、煤炭）、`火羽蛾`（逃跑／會飛，掉暖光粉）
  - **地底洞窟（cave）**：`電光蟲`（兇猛，掉發光囊、雷晶）、`岩甲鼴`（反擊，掉硬岩皮、鐵礦石）、`晶鱗蜥`（逃跑，掉晶鱗石、智慧晶石）
- **新素材、衍生裝備與配方**（`data/creatures.json` `newItems`、`recipes`、`shop.sell`；`data/cooking.json`）：
  - 新增 12 種掉落素材（`刺背針`、`鮮蟹肉`、`硬蟹殼`、`嫩枝角`、`霜雪毛`、`碎冰晶`、`餘燼石`、`耐火鱗`、`暖光粉`、`發光囊`、`硬岩皮`、`晶鱗石`）與 8 種衍生裝備／護符（`荊棘護符`、`抗寒護符`、`抗熱護符`、`明光護符`、`蟹殼頭盔`、`霜毛護靴`、`灰鱗鎧甲`、`晶鱗短劍`），數值皆弱於鑽石裝備。
  - 新增工作台（`shaped` 3 個、`shapeless` 2 個）、熔煉爐（`smelting` 1 個）、鍛造台（`forge` 11 個）配方及雜貨攤收購價（`shop.sell`）。
  - 同步於 `data/cooking.json` 新增 2 道用 `鮮蟹肉` 做的料理（`鮮蟹濃湯`、`香辣炒蟹`），總料理數達 26 道。
- **資料檢查與模型預覽**（`tools/check_data.py`、`tools/creature-preview.html`）
  - `check_data.py` 已補齊規格八檢查；`creature-preview.html` 可切換 12 隻生物、拖曳旋轉與播放動畫。

### 測試結果
- `python -I tools/check_data.py`：全部通過（`12 creatures, 20 newItems`、`26 recipes`、`ALL DATA CHECKS PASSED`）。
- `http://localhost:8000/tools/creature-preview.html`：12 種生物模型、動畫與資訊切換正常，主控台 0 錯誤。
- `http://localhost:8000/tools/smoke-test.html`：**16 / 16 項全部通過**，主控台 0 錯誤。

### 需 Claude Code 配合的事
- 請依 `data/creatures.json` 進行 **C7 接入**：
  1. 依 `model.parts` 與 `anim` 生成 3D 方塊模型與動畫，並依 `temper`（`hostile` / `retaliate` / `flee`）、`biomes`、`time`、`flying` 實作生成與行為。
  2. 將 `newItems`（20 項）、`recipes` 與 `shop.sell` 合併至 `data/items.json`、`data/recipes.json`、`data/shop.json`，並將生物登錄至冒險圖鑑。

---

## 2026-12-19（第二批：A9 料理食譜資料）

### 完成項目
- **A9 料理與新食材資料**（`data/cooking.json`）
  - 依 `HANDOFF_ANTIGRAVITY.md` 規格七與 `docs/規劃書.md` 6.2 撰寫：
    - 共 **24 道料理**，名稱一律為四個字，皆含 `food`（1～10）、`heal`（0～8）、對應加成效果（`regen`、`attack`、`defense`、`stamina`、`cold`、`heat`、`dig`、`xp`，持續時間 30～240 秒），以及 40 字內的正確營養／食物科學小知識。
    - 新增 **10 項食材**（`newIngredients`，名稱皆為四個字）：`mushroom`（野生菇菇）、`wild_herb`（青翠香草）、`honey_pot`（野花蜂蜜）、`wheat_ear`（金黃麥穗）、`fresh_egg`（草原鳥蛋）、`river_fish`（清溪鮮魚）、`frost_berry`（雪原冰莓）、`chili_pod`（火紅辣椒）、`rock_salt`（礦洞岩鹽）、`fresh_milk`（香醇鮮奶）。

### 測試結果
- `python -I tools/check_data.py`：通過全部檢查（`cooking OK: 24 recipes, 10 newIngredients`、`ALL DATA CHECKS PASSED`）。
- `http://localhost:8000/tools/smoke-test.html`：**16 / 16 項全部通過**，主控台 0 錯誤。

### 需 Claude Code 配合的事
- M9 實作料理系統（C6）時，請將 `data/cooking.json` 的 `newIngredients` 10 項新食材加入 `data/items.json`（並配置採集／購買／掉落來源），即可與 24 道料理配方對接。

---

## 2026-12-19（第二批：A8 劇情與對話＋資料檢查程式）

### 完成項目
- **A8 序章與第一章劇情對話**（`data/story/prologue.json`、`data/story/chapter1.json`）
  - 依 `HANDOFF_ANTIGRAVITY.md` 規格六與 `docs/規劃書.md` 2.1～2.3 撰寫：
    - `prologue.json`（序章 青苔村的新獵人）：主線任務 4 個（`p-01`～`p-04`）、支線委託 4 個（`ps-01`～`ps-04`）、對話 17 段。
    - `chapter1.json`（第一章 草原上的巨獸足跡）：主線任務 5 個（`c1-01`～`c1-05`，追查並討伐苔岩巨獸、淨化國語晶核碎片）、支線委託 5 個（`c1s-01`～`c1s-05`）、對話 20 段。
  - 所有對白皆控制於 40 字內、每段對話不超過 8 句，使用既有物品與魔物 ID（無額外 `requests`）。
- **資料檢查程式**（`tools/check_data.py`）
  - 自動檢查 `data/story/*.json`（章節欄位、NPC/任務 ID 唯一性、對話長度與字數、跳轉目標、物品與魔物 ID 存在性）及 `data/cooking.json`。

### 測試結果
- `python -I tools/check_data.py`：通過全部檢查（`ALL DATA CHECKS PASSED`）。
- `http://localhost:8000/tools/smoke-test.html`：**16 / 16 項全部通過**，主控台 0 錯誤。

### 需 Claude Code 配合的事
- M7 實作對話系統與任務日誌時，可直接讀取 `data/story/prologue.json` 與 `data/story/chapter1.json`（`requests` 為空，無需新增物品）。

---

## 2026-12-19（第二批：A6 音效模組）

### 完成項目
- **A6 音效模組與試聽頁**（`src/audio/sfx.js`、`tools/sfx-test.html`）
  - 依 `HANDOFF_ANTIGRAVITY.md` 規格四實作 `Sfx` 類別，使用純 WebAudio 即時合成全部 **28 種**原創音效（16 種既有＋12 種新增），限制同時最多 6 個聲音（超過停止並移除最舊聲音），不碰 `localStorage`／DOM。
  - 支援 9 種材質（`stone`、`wood`、`dirt`、`sand`、`leaf`、`glass`、`snow`、`metal`、`ore`）與 `pitch`（0.8～1.2）微調；未知音效名稱安靜略過不報錯。
  - 建立 `tools/sfx-test.html` 試聽測試頁，可切換材質、音量與音高，並逐一試聽全部 28 種音效。

### 測試結果
- `http://localhost:8000/tools/sfx-test.html`：切換材質、依序播放全部 28 種音效及未知音效測試皆正常，主控台 0 錯誤。
- `http://localhost:8000/tools/smoke-test.html`：**16 / 16 項全部通過**，主控台 0 錯誤。

### 需 Claude Code 配合的事
- 遊戲端可於 C6 將音效改接 `src/audio/sfx.js` 的 `Sfx` 類別。

---

## 2026-12-19（第二批：A7 自動檢查工具）

### 完成項目
- **A7 自動檢查工具**（`tools/smoke-test.html`）
  - 依 `HANDOFF_ANTIGRAVITY.md` 規格五實作，僅透過 `/index.html?test` 的 `window.__test` 進行檢查，不碰觸孩子存檔或內部物件。
  - 自動測試項目共 16 項：遊戲載入、開始新冒險、出題並答對、出題並答錯、9 個介面開啟關閉（`bag`、`char`、`skill`、`camp`、`shop`、`forge`、`dex`、`pause`、`settings`）、存讀檔來回、遊戲主控台錯誤檢查、管理介面 `/admin.html` 載入錯誤檢查。
  - 結果以中文表格顯示（含最上方總結），並同步寫入 `window.smokeResult`。

### 測試結果
- 開啟 `http://localhost:8000/tools/smoke-test.html` 實測：**16 / 16 項全部通過**，遊戲與管理介面主控台皆 0 錯誤。

### 需 Claude Code 配合的事
- 無。

---

## 2026-12-19（第一次交付：A1、A2、A3、A4）

### 完成項目
1. **A3 題庫產生程式支援六下**（`tools/make_questions.py`）
   - 每個單元支援四元組 `(單元號, 單元名稱, 題目列表, 冊次)`，預設冊次為 `'6上'`。
   - 冊次 `'6上'` 對應編號 `6a`，`'6下'` 對應編號 `6b`。
   - 既有的 218 題編號完全未變動。
2. **A1 六上前段原創題庫**（`tools/q_zh_kh.py`、`tools/q_math_hl.py`、`tools/q_sci_kh.py`、`tools/q_soc_hl.py`、`data/questions/*.json`）
   - 依 C 槽電子書單元目錄與重點，改寫為小六適用的原創題（無抄錄課本原文），每題均附 `explain` 解說，且每個新單元皆包含 `choice`、`truefalse`、`fill`、`order`、`match` 五種題型：
     - 國語（康軒 6上）第1單元 擷取品格的珍寶：16 題
     - 國語（康軒 6上）第2單元 品嘗美食的滋味：16 題
     - 數學（翰林 6上）第1單元 最大公因數與最小公倍數：16 題（Python `assert` 驗算）
     - 數學（翰林 6上）第2單元 分數除法：16 題（Python `Fraction` 驗算）
     - 數學（翰林 6上）第3單元 小數除法：16 題（Python `Fraction` 驗算）
     - 數學（翰林 6上）第4單元 比與比值：16 題（Python `Fraction` 驗算）
     - 自然（康軒 6上）第1單元 探索天氣的變化：16 題
     - 自然（康軒 6上）第2單元 水溶液：16 題
     - 社會（翰林 6上）第1單元 消費選擇與理財規劃：16 題
     - 社會（翰林 6上）第2單元 戰後經濟轉型與生活轉變：16 題
   - 題庫總數由 218 題擴充至 **378 題**（國語 66、數學 131、自然 72、社會 79、英語 30）。
3. **A2 數學動態題產生器**（`src/quiz/generators.js`）
   - 新增 `gcdLcmGen`（最大公因數與最小公倍數）與 `decimalDivide`（小數除法）。
   - 於 `UNIT_GENERATORS` 登記第 1～4 單元（搭配既有的 `fractionDivide`、`fractionWord`、`ratioSimplify`、`ratioShare`）。
4. **A4 背景音樂模組與試聽頁**（`src/audio/music.js`、`tools/music-test.html`）
   - 實作 `MusicPlayer`（純 WebAudio 即時合成原創旋律，同時發聲數上限 8 個，不碰 DOM 與 `localStorage`，不載入外部音檔）。
   - 支援 9 種情境（`title`、`day`、`night`、`snow`、`lava`、`cave`、`boss`、`boss_rage`、`village`）、1.4 秒淡入淡出、未知情境維持原曲、`duck(on)` 答題降音量 15%、`setVolume`、`pause`、`resume`、`dispose`。
   - 建立 `tools/music-test.html` 試聽測試頁。

### 測試與驗證結果
- `python -I tools/make_questions.py data/questions`：通過全部格式檢查，總題數 378 題，舊有 218 題編號 0 遺失。
- `node` 動態題測試：全部 10 個產生器各隨機執行 500 次皆通過（答案正確、4 個選項不重複），且 `UNIT_GENERATORS` 8 個單元鍵名與 `data/questions/math.json` 完全一致。
- 本機伺服器 `http://localhost:8002` 瀏覽器實測：
  - `tools/music-test.html`：9 個情境切換、答題降音量、暫停/繼續、未知情境測試皆正常，主控台 0 錯誤。
  - `index.html`：標題畫面載入與進入 3D 遊戲畫面正常，主控台 0 錯誤。
  - `admin.html`：正常載入且主控台 0 錯誤（首次開啟需由家長設定 PIN 碼後才顯示題庫勾選樹）。

### 需轉告家長／Claude Code 的事項
- 提醒家長：若先前已在 `admin.html` 勾選過出題範圍，新加入的 10 個「6上第1～2／第1～4單元」預設不會被自動勾選，需至管理介面勾選後發布。
- A5（六下題庫與英語題庫）待家長提供六下電子書與學校英語教材照片後接續製作。
