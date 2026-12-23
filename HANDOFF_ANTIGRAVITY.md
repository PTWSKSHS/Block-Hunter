# 雙方協作交接文件：Claude Code × Google Antigravity

> 建立日期：2026-12-19　維護者：Claude Code（Antigravity 只讀，不要修改這份文件）
>
> 這份文件只寫「分工、檔案權限、對接規格」。
> 專案規則以 **`CLAUDE.md`**（需求書）為準，整體規劃以 **`docs/規劃書.md`** 為準。三份文件有衝突時，以 `CLAUDE.md` 優先。
> 家長全程用對話指揮、不看程式碼，所以雙方回報一律用**繁體中文白話**，不貼程式碼。

---

## 1. 已談好的規則與架構（摘要，細節見 CLAUDE.md）

### 1.1 技術棧（不可更動）

| 項目 | 規定 |
|---|---|
| 遊戲 | 網頁 3D 第一人稱方塊遊戲，Three.js r170（已放在 `vendor/`），原生 ES Modules |
| 建置 | **沒有建置步驟**，不用 npm 套件、不用打包工具，檔案直接被瀏覽器讀取 |
| 部署 | GitHub Pages（`main` 分支根目錄）：https://ptwskshs.github.io/Block-Hunter/ ，推上 `main` 約 1～10 分鐘生效 |
| 存檔 | 本機 `localStorage`，登入後同步到 Firebase（專案 `blockhunter-c4465`，Firestore 台灣區） |
| 音效／音樂 | 全部用 WebAudio 程式合成，**不放任何音檔或圖檔** |
| 貼圖 | Canvas 程式繪製 16×16 像素貼圖 |
| 本機測試 | 共用一個網址 **http://localhost:8000**（見 3.5） |
| 題庫產生 | Python（`tools/`）產生 `data/questions/*.json` |

### 1.2 必守規範

1. **介面文字一律繁體中文（台灣用語）**；程式註解也用繁體中文。
2. **命名字數一致**：同一類名稱字數相同（區域四個字、武器三個字、大絕招四個字、家具三個字，例如工作台、熔煉爐、雜貨攤）。
3. **版權**：
   - 不可使用其他遊戲的角色、魔物、名稱、圖、音樂；音樂不可模仿或改編既有遊戲配樂。
   - 課本、考卷、電子書的**原文不可放進儲存庫**（儲存庫是公開的），題目一律依單元重點**改寫成原創題**。
   - 家長的參考檔放 `materials/`（已在 `.gitignore`）。
4. **適合小學生**：沒有血腥；題目內容必須正確，數學答案用程式驗算，不確定的知識點上網查證。
5. **每題都要有 `explain` 解說**；每單元至少 15 題。
6. **儲存庫要精簡**：家長的 GitHub 帳號有其他用途，不用 LFS、Actions、Packages，加大型檔案前先問家長。
7. **機密**：GitHub Token 只存在家長瀏覽器，不可寫進檔案；家長的 Email 不可寫進程式或文件。
8. **效能**：中階 Android 平板 30 FPS 以上；觸控按鈕至少 56px。
9. **每次修改後要在瀏覽器實際跑過**，主控台不能有錯誤。

### 1.3 資料夾結構

```
/
├─ index.html / admin.html      遊戲入口／家長管理介面
├─ CLAUDE.md                    需求書（專案規則）
├─ HANDOFF_ANTIGRAVITY.md       本文件
├─ README.md                    給家長看的說明
├─ docs/規劃書.md                整體規劃與家長決定
├─ docs/antigravity-log.md      Antigravity 的工作紀錄（Antigravity 專用）
├─ data/
│  ├─ questions/*.json          題庫（由 tools/make_questions.py 產生，不可手改）
│  ├─ items.json / recipes.json / monsters.json / shop.json
├─ src/
│  ├─ main.js                   遊戲主程式
│  ├─ engine/                   渲染、chunk、世界生成、貼圖、特效
│  ├─ game/                     玩家、背包、合成、戰鬥、魔物、商店、存檔、音效
│  ├─ quiz/                     出題引擎、答題介面、數學動態題（generators.js）
│  ├─ ui/                       HUD、選單、觸控、背包介面
│  ├─ net/                      Firebase 登入與雲端同步
│  ├─ admin/                    管理介面
│  └─ audio/                    背景音樂（新資料夾，Antigravity 專用）
├─ tools/                       題庫產生程式（Antigravity 專用）
├─ vendor/three.module.js
└─ materials/                   家長教材（不上傳）
```

---

## 2. 目前進度（2026-12-19）

### 2.1 已完成、確認可用

| 功能 | 說明 |
|---|---|
| M1 世界雛形 | 無限方塊世界（草原、雪原、熔岩、洞窟）、移動碰撞、挖掘放置、電腦與觸控操作 |
| M2 生存合成 | 背包、快捷欄、2×2／3×3 合成、工具等級、熔煉爐、儲物箱、床、日夜、存檔 |
| M3 題庫答題 | 五種題型、謎題礦、錯題本、數學動態題 |
| M4 魔物狩獵 | 小型魔物、大型魔物「苔岩巨獸」、大絕量表答題、部位破壞、剝取、鍛造台 |
| M5 管理介面 | PIN、題目範圍勾選、出題設定、發布到 GitHub、學習報告 |
| 圖鑑與成就 | 提前完成 |
| M5.5 雲端帳號 | Google 或帳號密碼登入、存檔與答題紀錄雲端同步、家長遠端報告、自取名字、倒下懲罰三選一（遺落包） |
| 雜貨攤商店 | 買基本食物與耗材、賣身上物品（依稀有度定價） |
| M6 成長系統 | 經驗等級、六項素質、武器加成與強化、負重、護符、單手劍技能樹與三招大絕招、智慧之道、技能試煉、營火堆（升級、重生、傳送）、物品說明 |
| 背景音樂接入 | `src/game/bgm.js` 依情境呼叫 MusicPlayer；設定有音樂音量（2026-12-19） |
| 管理介面一鍵發布 | 「儲存並發布」按鈕，Token 第一次貼上後記住（2026-12-19） |
| 協作方式 | 改為共用資料夾 `E:\Block-Hunter` 與 http://localhost:8000（2026-12-19，見 3.5） |
| 題庫（六上期末） | 國語康軒第3～4單元、數學翰林第5～8單元、自然康軒第3～4單元、社會翰林第3～5單元，共 188 題；英語為通用範例 30 題 |

### 2.2 半成品

- **晶核解鎖順序**（固定／彈性）：開新冒險時可選，也會存檔，但要等 M7 劇情章節才真正生效。
- **技能樹**：單手劍與智慧之道已完成；重戰錘、獵人弓的技能樹要等武器加入。大絕招第 2 欄位等第二章劇情開放。
- **武器**：只有單手劍完整；重戰錘、獵人弓還沒做。
- **大型魔物**：只有苔岩巨獸，其餘三隻還沒做。

### 2.3 已知 bug 與限制

- **家長用 Google 登入看雲端報告**這一段沒有實測（Claude 的內建瀏覽器會擋登入彈窗），要請家長用一般瀏覽器試。
- **Google 登入只能用彈出視窗**：GitHub Pages 不是 Firebase 網域，整頁轉址登入在新版瀏覽器會失敗，所以已拿掉；瀏覽器擋彈窗時會提示改用帳號密碼。
- 帳號密碼登入沒有信箱，忘記密碼無法自己重設。
- Firebase 裡有一個測試帳號「測試小獵人」，家長試完可刪。
- M5.5 與雜貨攤還沒在 Android 平板實機測過。
- 本機測試時瀏覽器會快取舊的 JS 檔，改完看不到變化時要強制重新整理（Ctrl+F5）。
- 電子書只有六上；六下沒有電子書，但有康軒 114 下學期題庫可當國語、自然的參考（見規格十三）。英語是學校自編，要等家長拍照。

---

## 3. 工作分拆（嚴格避免撞檔）

### 3.1 總原則

1. **每個檔案只有一個主人**。不是自己的檔案**只能讀，不能改**。
2. 需要對方改檔案時，不要自己動手：寫在自己的回報裡，請家長轉告。
3. **兩邊共用同一個資料夾 `E:\Block-Hunter`、同一個網址 `http://localhost:8000`**。舊的 `E:\Block-Hunter-AG` 和 8002 埠**停用**。詳細做法見 3.5。
4. 提交只提交自己的檔案，推送前先同步 GitHub，詳細指令見 3.5。萬一出現衝突，**停下來回報家長**，禁止 `git push --force`。

### 3.2 Antigravity 負責

| 工作 | 內容 | 完成標準 |
|---|---|---|
| A1 六上前段題庫 | 國語康軒第1～2單元（第1～6課）、數學翰林第1～4單元、自然康軒第1～2單元、社會翰林第1～2單元。單元名稱以電子書目錄為準 | 每單元至少 15 題、五種題型都有、每題有解說、數學答案用 Python 驗算 |
| A2 數學動態題 | 為 A1 的數學單元各寫至少 1 個動態題產生器，加進 `UNIT_GENERATORS` | 每個產生器隨機跑 500 次，答案都正確、四個選項不重複 |
| A3 題庫產生程式支援六下 | 讓 `tools/make_questions.py` 每個單元可以指定冊次（六上／六下），六下題目編號用 `6b` | 舊的 218 題編號完全不變 |
| A4 背景音樂模組（M5.7 前半） | 依 3.4 的規格寫 `src/audio/music.js`，加上試聽頁 `tools/music-test.html` | 試聽頁每個情境都能播、切換有淡入淡出、主控台沒有錯誤 |
| A5 英語題庫 | 等家長提供英語教材照片（放在 `materials/`）再做；六下題庫改由 A30 進行 | 同 A1 |
| **A6 音效模組**（第二批） | 依 3.4 規格四寫 `src/audio/sfx.js`，重做現有 16 種音效、加 12 種新音效；做試聽頁 `tools/sfx-test.html` | 試聽頁 28 種都能播、各種材質聽得出差別、主控台沒有錯誤 |
| **A7 自動檢查工具**（第二批） | 依 3.4 規格五做 `tools/smoke-test.html`：一鍵自動跑遊戲的主要流程並列出通過／失敗 | 在 http://localhost:8000/tools/smoke-test.html 按一下就跑完、結果用中文表格顯示、不會動到孩子的存檔 |
| **A8 劇情與對話文字（M7）**（第二批） | 依 3.4 規格六寫 `data/story/prologue.json`（序章）與 `data/story/chapter1.json`（第一章），含村民對話、主線任務、支線委託；寫 `tools/check_data.py` 檢查格式 | 檢查程式通過；序章主線 3～4 個任務、第一章主線 4～5 個、支線委託每章至少 4 個 |
| **A11 音效接入遊戲**（第四批） | 改寫 `src/game/audio.js`：保留現有的類別名稱、`ensure()`、`volume` 和所有方法名稱（見規格九），內部改用 `src/audio/sfx.js` 播放，讓遊戲裡的聲音換成你做的 28 種音效 | smoke-test 通過；遊戲裡挖掘、受傷、答題、打擊都有新音效，音效音量滑桿有效 |
| **A12 料理系統（M9）**（第四批） | 新增 `src/game/cooking.js`（匯出 `setupCooking(game)`）與 `src/ui/cookingUI.js`：依 `data/cooking.json` 做料理畫面、扣食材、得到料理、吃了套用加成、料理圖鑑；存讀檔 | smoke-test 通過；營火堆出現「🍳 料理」可以做菜和吃，加成有效、存檔後還在 |
| **A13 劇情與任務（M7 前半）**（第四批） | 新增 `src/game/story.js`（匯出 `setupStory(game)`）與 `src/ui/storyUI.js`：依 `data/story/*.json` 做對話畫面、任務日誌、任務進度（用遊戲事件）、獎勵；存讀檔 | smoke-test 通過；營火堆出現「📜 劇情與任務」，序章任務能從頭做到完成 |
| **A14 生物外型與群毆**（第五批，2026-12-19） | Claude Code 已在 `creatures.js` 支援規格八新增的 `shape`（sphere／cylinder／cone）、`top`、`rot` 與 `temper: "pack"`，parts 上限改 32。請更新 `tools/check_data.py`（允許 pack、parts ≤ 32、檢查 shape／top／rot 格式）與 `tools/creature-preview.html`（畫出新形狀與旋轉），再用新形狀把生物做得不那麼方，並把成群的生物（狼、野豬、鳥龍等）改成 pack | `check_data.py` 通過；預覽頁看得到圓形部位；smoke-test 通過 |
| **A15 中型魔物與區域頭目**（第五批，2026-12-20） | 依規格八（新的 medium 體型與數值分級表）在 `data/creatures.json` 做中型魔物（每區至少 2 種，例如小恐龍、大野豬、雪原巨鹿）；依**規格十**在 `data/bosses.json` 做各區域超大型頭目：雪原（可改良範例霜牙雪狼）、熔岩荒地的熔核方龍（會飛、噴火）、雷角岩獸（晚上出現，放電、落雷），每隻 6 招以上；頭目素材與用途寫進 newItems／recipes；更新 check_data.py 與預覽頁 | `check_data.py` 通過；smoke-test 通過；預覽頁看得到頭目模型 |
| **A16 頭目與中型外型精緻化**（第五批，2026-12-20，Claude Code 驗收 A15 後的意見） | A15 的招式與數值都能正常運作（11 隻頭目實測，招式幾乎全部出現、部位都能破壞）。但**外型太簡單**：多數頭目只有約 13 個部位、像方塊拼成的小動物，飛龍的翅膀只是兩根細棍。請以苔岩巨獸（66 個部位：圓胖軀幹、青苔毯、背上尖岩、岩角、獠牙、爪、一節節變細的尾巴）為最低品質標準，每隻頭目用 **40～80 個部位**：身體分胸／腹／肩，腳分大腿／小腿／腳掌加爪，翅膀用多片薄板（骨架＋翼膜，翼膜用寬而薄的 box）張開，頭有下顎、牙、角、眉骨，尾巴 3～5 節漸細，加上花紋、鱗片、發光晶體等細節；可破壞部位要明顯、大塊。中型魔物也提升到 20～40 個部位。完成後在預覽頁截圖確認 | `check_data.py`、smoke-test 通過；每隻頭目 parts ≥ 40 |
| **A17 頭目外型區分**（第五批，2026-12-20，驗收 A16 的意見） | A16 功能全部正常（部位數 48～55、可破壞部位都打得壞、中型 20～28 部位）。但：① 五隻飛龍（熔核方龍、霜翼冰龍、翠羽飛龍、風冠龍王、暗影翼龍）用的是**同一個骨架只換顏色**（部位數、破壞部位完全相同），家長要求每隻要看得出不同：體型比例、頭冠／角的形狀、翅膀形狀（蝙蝠翼、羽翼、晶片翼、火焰翼）、尾巴（錘、刃、扇、分岔）、四足或兩足都要有差異；黑曜魔像與古樹守衛也是同一骨架，要分開設計。② 翅膀從正面看是兩根往上豎的細棍，請讓翼骨往兩側展開（rot 的 z 軸約 ±60～80 度）、翼膜做大做寬。③ 雷角岩獸、黑曜魔像顏色太暗，在遊戲光線下看不清楚，主體顏色亮度要提高，加發光花紋。 | 每隻頭目的部位結構都不同；預覽頁正面看得到展開的翅膀 |
| **A18 武器大擴充**（第六批，2026-12-21） | 依**規格十一**，在 `data/creatures.json` 的 newItems 用魔物素材做各類武器：14 個類別每類至少 3 把（不同素材、不同區域），共 **42 把以上**，每把都要有 `look` 配色，名稱五個字（素材兩字＋類別三字，例如「霜牙騎士槍」）；頭目素材做的武器可以用 `weapon.model` 自訂造型（例如龍翼形大劍、雷角形長槍），讓高級武器一看就不一樣；每把都要有 forge 配方與收購價；數值照規格十一的類別範圍，高級武器加 `req` 素質需求。更新 check_data.py（kind 合法、look 顏色格式、model 部位 ≤ 40、數值範圍）與預覽頁（能看武器模型） | `check_data.py`、smoke-test 通過；預覽頁看得到每把武器 |
| **A19 裝備細分：褲甲、盾牌、背包、飾品**（第七批，2026-12-21） | 依**規格十二**，在 `data/creatures.json` 的 newItems：① 每一套現有防具套裝都補一件**褲甲**（`slot: "legs"`），名稱四個字；② 用魔物素材做**盾牌** 8 面以上（各區域、圓盾／方盾／自訂造型都要有）；③ **背包** 4 個以上（9～27 格，越大越難做）；④ **飾品**（項鍊、戒指）10 個以上，效果用 `bonus`；每件都要有 forge 配方或商店價格。更新 check_data.py（type、slot、bonus 欄位與數值範圍）與預覽頁（能看盾牌模型） | `check_data.py`、smoke-test 通過；預覽頁看得到盾牌 |
| **A20 可以養的動物**（第七批，2026-12-22） | 遊戲已經有畜養系統（`src/game/husbandry.js`）：用栓繩牽溫和動物回家、綁在原地，同種 2 頭以上會自己生寶寶，寶寶慢慢長大，飼料加速。目前規則是「溫和、不會飛、不是中型、不是洞窟生物」的都能養（共 56 種）。請檢查 `data/creatures.json`：不適合養的（例如幽靈、精靈、太小的蟲）加 `"farm": false`；每個區域至少留 2 種可以養、像家畜的動物（如果沒有就新增），並在 desc 寫一句「可以用栓繩帶回家養」。更新 check_data.py（farm 只能是 false 或省略） | `check_data.py`、smoke-test 通過 |
| **A21 動物產物**（第七批，2026-12-22） | 養的動物會定時產出東西（`src/game/husbandry.js`），空手對牠按右鍵就收。沒寫的話，遊戲會用掉落物裡第一個不是肉的東西、每 180 秒一個。請在 `data/creatures.json` 幫可以養的動物加 `"produce": { "id": "物品id", "count": 1, "every": 180 }`（every 是秒，120～480）：像雞的生蛋、像羊的長毛、像牛的擠奶等。需要新物品（蛋、牛奶、羊毛…）就新增並放進 items.json 與料理配方（料理歸你）。check_data.py 檢查 produce.id 存在、every 在 60～600 | `check_data.py`、smoke-test 通過 |
| **A22 裝備需求**（第七批，2026-12-22） | 遊戲已支援物品層級的 `"req": { "level": 8, "str": 6 }`（level＝等級，其他是素質 id）：防具、盾牌、飾品、背包不夠就**不能裝**；武器（`req` 或 `weapon.req`）不夠就傷害打七折。請幫 `data/creatures.json` 的裝備加需求：第一區（草原）不加；雪原 level 5～8；洞窟 level 9～12；熔岩 level 13～16；頭目素材裝備再 +2 並加一項主要素質 6～10。武器沿用 weapon.req 也可以，再加 level。check_data.py 檢查 req 的 key 只能是 level 或素質 id、數字 1～30 | `check_data.py`、smoke-test 通過 |
| **A23 魔法杖**（第八批，2026-12-22） | 遊戲新增第 15 種武器類別 `staff`（魔法杖，family `magic`）：左鍵發射魔力彈（用魔力），`weapon.element` 可填 `fire`／`ice`／`thunder`（燃燒、短暫停住、機率暈眩），`scale` 建議用 `int`。請在 `data/creatures.json` 的 newItems 用魔物素材做 **8 把以上**魔法杖（每區至少 2 把、頭目素材的可以用 `weapon.model` 自訂造型），名稱五個字（素材兩字＋魔法杖），damage 6～16、加 `req`（level＋int）、look（blade＝杖頭寶珠顏色）、forge 配方與收購價。更新 check_data.py（kind 接受 staff、element 只能是 fire/ice/thunder）與預覽頁 | `check_data.py`、smoke-test 通過；預覽頁看得到魔法杖 |
| **A24 野外植物**（第九批，2026-12-22） | 遊戲新增植物系統，資料在 **`data/plants.js`**（從這批起歸 Antigravity 維護；用 JS 檔是因為地形 Worker 也要讀，請保持 `export const PLANTS = [...]` 的寫法）。欄位見檔案開頭註解：id、name（三個字）、biome（grass／snow／lava／cave）、density、light、16×16 pattern＋palette、drops、self。目前有 10 種範例。請擴充到 **40 種以上**（每區至少 8 種、洞窟至少 6 種），每區 density 合計不超過 0.25；drops 只能用已存在的物品 id（料理食材 mushroom、wild_herb、honey_pot、wheat_ear、frost_berry、chili_pod 等要都有植物可以採到）。總數不可超過 120 種。在 check_data.py 加上植物檢查（可用正規表示式或 node 讀取），並在預覽頁加「🌿 植物」分頁顯示像素圖 | `check_data.py`、smoke-test 通過；預覽頁看得到植物 |
| **A25 村民對話與劇情接軌**（第九批，2026-12-22） | 遊戲新增 5 個村鎮（青苔村、風車鎮、雪松鎮、赤岩堡、河灣村）和走來走去的村民。① 新增 **`data/villagers.json`**（歸 Antigravity）：`{ "names": [16 個以上兩字名字], "chat": { "村民": [...], "農夫": [...], "村長": [...], "牧場主人": [...], "學者": [...], "廚師": [...], "鐵匠": [...], "飼育員": [...], "商人": [...], "旅館老闆": [...] }（每種 6 句以上，可以順便教生活或學科小知識）, "english": [{ "en": "...", "zh": "..." }]（城市外國商人說的簡單英語，30 句以上，小六程度） }`。② `src/game/story.js`：訂閱 `game.on('talk', d => …)`（d.npc 是劇情 NPC id，例如 elder、smith，或一般村民的角色名）呼叫 markTalked；訂閱 `game.on('town', d => …)`（d.id：spawn＝青苔村）讓 reach 目標 'village' 在走進青苔村時完成 | smoke-test 通過；在青苔村跟林長老說話能完成對話任務 |
| **A26 第二～四章與終章劇情**（第十批，2026-12-22） | 遊戲新增：遺跡（每種地形 8 座，機關門連答 3 題、遺跡寶箱答對 1 題）、天氣、夥伴系統（拿蛋→青苔村孵化所孵化→騎乘）。依 `docs/規劃書.md` 第三節章節表，照 `chapter1.json` 的格式新增 **`data/story/chapter2.json`（雪原：雪山商隊失蹤，霜牙雪狼 frostfang，雪松鎮）、`chapter3.json`（洞窟：地底雷聲、礦工受困，雷角岩獸 thunderbeast）、`chapter4.json`（熔岩：火山噴發，熔核方龍 moltendragon，赤岩堡）、`finale.json`（終章：神秘旅人揭曉身分、晶核復原）**；每章主線 3～5 個、支線 3 個以上，每章至少一個「遺跡」任務、一個「夥伴」任務。② `src/game/story.js` 訂閱新事件並支援新目標：`game.on('ruin', d => …)`（d：`{ id, what: 'enter'｜'gate'｜'chest' }`；用 `game.ruins.find(r => r.id === d.id).biome` 取地形 0 草原、1 雪原、2 熔岩）→ 目標 `{ "type": "ruin", "target": "gate"｜"chest"｜"enter", "biome": "grass"｜"snow"｜"lava"｜"any", "count": 1 }`；`game.on('pet', d => …)`（d：`{ what: 'egg'｜'hatch'｜'ride', key, ability }`）→ 目標 `{ "type": "pet", "target": "egg"｜"hatch"｜"ride", "key": 頭目 key 或 "any" }`；`game.on('weather', d => …)`（d.kind：clear／rain／storm，可不用）。③ 晶核碎片已做好（`src/game/cores.js`）：打倒頭目自動得到（苔岩→`shard_chinese`、霜牙→`shard_english`、雷角→`shard_science`、熔核→`shard_math`，開 5 個遺跡寶箱→`shard_social`），在青苔村圖書館找學者「💎 淨化晶核」答對 5 題該科題目淨化；事件 `game.on('core', d => …)`（d：`{ what: 'get'｜'purify', id, count }`）→ 可用目標 `{ "type": "core", "target": "get"｜"purify", "id": 碎片 id 或 "any" }`。碎片不要放進任務獎勵（會重複） | `check_data.py` 加檢查並通過；smoke-test 通過；章節主線能從第一章接到第二章 |
| **A27 天氣與遺跡音效**（第十批，2026-12-22） | `src/game/audio.js`（或 `src/audio/sfx.js`）新增：`game.audio.thunder()`（遠方雷聲，WebAudio 合成）、`game.audio.rain(level)`（level 0～1 的持續雨聲，0 時停止；遊戲會在下雨時每秒呼叫，雷雨傳 1、下雨傳 0.5、室內或晴天傳 0）、`game.audio.gate()`（機關門打開的石門聲）。遵守音效音量設定，答題時降低音量 | 試聽頁能聽；smoke-test 通過 |
| **A28 晶核守衛與終章收尾**（第十一批，2026-12-22） | ① `data/bosses.json` 新增一隻 `"id": "crystalguardian"`、`"name": "晶核守衛"`、**`"special": "temple"`**（有這個欄位就不會放巢穴，只在晶核神殿出現）、`"biome": "grass"`、`"size": "large"`、`"flying": false`、hp 約 3000～3400、`"fleeAt": 0`（不逃跑）、`"enrageAt": 0.5`。外型：原創的水晶石像守衛，五色（紅國語、藍數學、綠自然、黃社會、紫英語）發光晶核嵌在身上，scale 約 2.3，不可像任何既有遊戲角色。招式用現有 attacks 欄位，至少要有 slam／charge／breath 其中三種；breakable 部位 3 個（例如 晶核冠、左臂水晶、右臂水晶）；carve 給 `wisdom_gem`、`diamond`、`gold_coin`。② `src/game/story.js`：訂閱 `game.on('finale', d)`（d.what === 'clear'，打倒晶核守衛時發出），新增目標類型 `{ "type": "finale", "target": "clear" }`。③ `data/story/finale.json`：把「打倒晶核守衛」加成主線（放在 fn-02 淨化社會晶核之後、fn-03 回報長老之前），對話提到神殿在地圖上的 💎 標記、大門要五塊晶核再連答 3 題 | check_data 通過；遊戲裡晶核守衛外型與招式正常；打倒後任務完成 |
| **A29 屬性資料**（第十二批，2026-12-22） | 規則與程式在 `src/game/elements.js`（Claude Code 維護，不要改）。九種屬性代號：`fire` 火、`water` 水、`wood` 木、`earth` 土、`wind` 風、`thunder` 雷、`ice` 冰、`light` 光、`dark` 暗。① `data/items.json`：每件魔物素材做的武器、防具加 `"element"`（武器也可寫在 `weapon.element`）；鐵、石、木等一般裝備不要加。同一套防具四件屬性要一樣。目前程式會依配方素材自動猜，但恐龍牙、飛龍鱗、龍背甲、巨獸骨這些多隻魔物共用的素材猜不出來，請以魔物設計為準補上。② `data/creatures.json`：小型魔物加 `"element"`（可以沒有）。③ `data/bosses.json`：把 element 改成新代號（rock→earth、poison→wood；黑曜魔像 earth、暗影翼龍 dark、晶核守衛 light、翠羽飛龍 wood、風冠龍王 wind、古樹守衛 wood），招式的 element 也要跟著改。④ 新增一隻**水屬性大型魔物**（湖泊或海邊、原創外型、名字四個字），連同牠的素材與一套水屬性裝備（武器 1～2 把、防具 4 件）。⑤ `tools/check_data.py` 檢查 element 只能是這九種 | check_data 通過；圖鑑顯示屬性與弱點；鍛造台裝備名稱旁出現屬性標記 |
| **A30 六下題庫**（第十三批，2026-12-23，取代 A5 的六下部分） | 國語康軒、數學翰林、自然康軒、社會翰林六下共 16 單元，每單元至少 16 題，數學每單元至少 1 個動態題。單元名稱、出題重點、參考資料與品質要求見 **規格十三** | check_data 與 make_questions 通過；舊 378 題的編號與內容不變；smoke-test 通過；管理介面勾選樹出現「6下」 |
| **A31 選項品質加強**（第十四批，2026-12-24） | 只改選擇題的錯誤選項，讓它們是學生真的會搞混的觀念，並消除「選最長／最短就對」的捷徑。見 **規格十四** | check_data 新增的長度檢查通過；編號、題幹、答案不變；smoke-test 通過 |
| **A32 新地形的動植物**（第十五批，2026-12-24） | 四種新地形（茂密森林、黃沙大漠、蔚藍海岸、沼澤濕地）的植物、生物、素材與背景音樂。見 **規格十五** | check_data、smoke-test 通過；四種地形各有自己的植物與生物；預覽頁看得到 |
| **A10 原創生物與衍生素材**（第三批） | 依 3.4 規格八寫 `data/creatures.json`：新的小型生物（兇猛、被打會反擊、被打會逃跑三種個性）、方塊模型、掉落素材、素材的合成／鍛造／熔煉配方與雜貨攤收購價 | `check_data.py` 通過；至少 12 種生物、四個區域都有、三種個性都有；每種新素材至少有一個用途 |
| **A9 料理食譜資料（M9）**（第二批） | 依 3.4 規格七寫 `data/cooking.json`：料理與新食材 | 至少 24 道料理、檢查程式通過、營養小知識都查證過 |

**Antigravity 可以修改的檔案（只有這些）：**

- `tools/**`（題庫產生程式、試聽頁、測試腳本）
- `data/questions/**`（只能用 `make_questions.py` 產生，不可手改）
- `src/quiz/generators.js`
- `src/audio/**`（新資料夾）
- `docs/antigravity-log.md`（自己的工作紀錄）
- `data/story/**`（第二批起，劇情與對話資料）
- `data/cooking.json`（第二批起，料理資料）
- `data/creatures.json`（第三批起，生物資料）
- `src/game/audio.js`（第四批起，A11）
- `src/game/cooking.js`、`src/ui/cookingUI.js`（第四批起，A12，新檔）
- `src/game/story.js`、`src/ui/storyUI.js`（第四批起，A13，新檔）
- `tools/creature-preview.html`（第三批起，生物模型預覽頁，屬於 tools/**）

### 3.3 Claude Code 負責

| 工作 | 內容 |
|---|---|
| C1 背景音樂接入（M5.7 後半） | ✅ 已完成（2026-12-19，`src/game/bgm.js`）：標題、白天、夜晚、雪原、熔岩、洞窟、魔物戰、憤怒都會切換；答題降音量；設定有音樂音量；切分頁暫停。`village` 等村莊做好再用 |
| C2 M5.6 線上世界（✅ 2026-12-19） | 不分房間：名單上的帳號登入後進同一個線上世界，看到彼此、方塊同步、快捷訊息；帳號由家長在管理介面建立（`src/net/online.js`、`database.rules.json`） |
| C3 M6 成長系統 | ✅ 已完成第一版（2026-12-19） |
| C4 M7 之後的里程碑 | 劇情、夥伴騎乘、料理村莊、其他三個區域與大型魔物 |
| C5 修 bug、文件 | README、規劃書、CLAUDE.md、本文件 |
| C7 接入生物（✅ 2026-12-19，`src/game/creatures.js`；資料在遊戲啟動時直接讀 `data/creatures.json` 合併，不另外複製到 items／recipes／shop.json） | 讀 `data/creatures.json` 產生生物：依模型資料組出方塊模型、依個性做行為（兇猛主動攻擊／被打反擊／被打逃跑）、依區域與時間出現；把 `newItems`、`recipes`、`shop` 合併進遊戲（`data/items.json`、`data/recipes.json`、`data/shop.json` 仍由 Claude Code 維護），圖鑑也會顯示 |
| C6 接入第二批成果 | 遊戲改用 `src/audio/sfx.js` 的音效；依 `data/story/*.json` 做對話系統、任務日誌、村民（M7）；依 `data/cooking.json` 做料理系統與料理圖鑑（M9），並把 `requests`／`newIngredients` 列的新物品加進 `data/items.json` |
| ✅ 自動測試介面 | 網址加 `?test` 進入測試模式（不存檔、不連雲端），提供 `window.__test`（規格五），2026-12-19 完成 |

**Claude Code 可以修改的檔案：** 除了 3.2 列給 Antigravity 的檔案以外的**全部檔案**（`src/` 其他部分、`data/` 的非題庫檔、`index.html`、`admin.html`、`firestore.rules`、`README.md`、`CLAUDE.md`、`docs/規劃書.md`、本文件、`.claude/` 等）。Claude Code **不改** `tools/**`、`data/questions/**`、`src/quiz/generators.js`、`src/audio/**`、`docs/antigravity-log.md`。

#### 規格八：原創生物（`data/creatures.json`，A10）

```json
{
  "creatures": [
    {
      "id": "thornboar", "name": "刺背豬", "size": "small",
      "temper": "hostile",
      "hp": 14, "damage": 2, "speed": 3.0,
      "attack": { "range": 1.6, "cooldown": 1.4, "windup": 0.4 },
      "aggroRange": 10, "calmAfter": 8, "fleeSpeedMul": 1.5,
      "biomes": ["grass"], "time": "any", "spawnWeight": 4, "group": [1, 2],
      "flying": false,
      "model": {
        "radius": 0.45, "height": 0.9,
        "parts": [
          { "id": "body", "size": [0.6, 0.5, 0.9], "pos": [0, 0.45, 0], "color": "#7a5a3a" },
          { "id": "head", "size": [0.45, 0.4, 0.4], "pos": [0, 0.55, 0.55], "color": "#6a4a2a", "anim": "headLook" },
          { "id": "legFL", "size": [0.15, 0.3, 0.15], "pos": [-0.2, 0.15, 0.3], "color": "#4a3a2a", "anim": "legSwing", "phase": 0 },
          { "id": "eyeL", "size": [0.07, 0.07, 0.02], "pos": [-0.1, 0.6, 0.76], "color": "#ffdd33", "glow": true, "parent": null }
        ]
      },
      "drops": [ { "id": "raw_meat", "min": 1, "max": 2, "chance": 1 }, { "id": "boar_spine", "min": 1, "max": 1, "chance": 0.5 } ],
      "desc": "圖鑑說明（40 字內）：長相、習性、要小心什麼"
    }
  ],
  "newItems": [
    { "id": "boar_spine", "name": "刺背針", "type": "material", "rarity": 2, "desc": "一句話：是什麼、可以做什麼", "icon": { "shape": "horn", "color": "#c8b080" }, "edible": false }
  ],
  "recipes": {
    "shaped": [], "shapeless": [], "smelting": [], "forge": []
  },
  "shop": { "sell": { "boar_spine": 4 } }
}
```

**個性 `temper`（四選一，一定要有）：**

| 值 | 中文 | 行為（由 Claude Code 實作） | 會用到的欄位 |
|---|---|---|---|
| `hostile` | 兇猛 | 看到玩家（`aggroRange` 格內）就主動追上來攻擊 | `attack`、`aggroRange` |
| `retaliate` | 被打反擊 | 平常悠閒走動；被打之後追著玩家反擊，`calmAfter` 秒沒再被打就冷靜下來 | `attack`、`calmAfter` |
| `flee` | 被打逃跑 | 平常悠閒走動；被打之後用 `fleeSpeedMul` 倍速逃開 | `fleeSpeedMul`（`damage` 填 0） |
| `pack` | 群毆（2026-12-19 新增） | 平常悠閒走動；打其中一隻，12 格內**同種**的會一起衝上來，`calmAfter` 秒沒再被打就冷靜。適合成群出現的（`group` 設 [2, 4]） | `attack`、`calmAfter`（`damage` 要大於 0） |

**欄位說明：**
- `id`：英文小寫加底線，不能和 `data/monsters.json`、`data/items.json` 已有的重複。`name`：小型生物一律**三個字**（例如現有的絨角兔、泥團怪、暗影蝠）。
- `size`：`small`（小型）或 `medium`（中型，2026-12-20 開放）。大型／超大型寫在 `data/bosses.json`（規格十）。
- **各體型數值範圍（強弱要明顯分級，不可重疊）：**

| 體型 | hp | damage | 模型整隻大小（格） | parts 上限 | group | 其他 |
|---|---|---|---|---|---|---|
| `small` | 4～40 | 0～4（草原兇猛最多 2） | 0.3～2 | 32 | 1～4 | — |
| `medium` | 60～150 | 3～7 | 1.5～4 | 48 | 1～2 | 必須有 `attack.windup` ≥ 0.5（給孩子閃避時間）；`spawnWeight` 1～3（比小型少見）；被打時畫面上方顯示血條；掉落至少一種 rarity ≥ 2 的素材 |
- 數值範圍（玩家生命 20）：`hp` 4～40、`damage` 0～5、`speed` 1.5～5、`attack.range` 1～3、`attack.cooldown` 0.8～3、`attack.windup`（出手前的預兆時間，讓孩子來得及閃）0.3～1。兇猛的不要太強：草原的 `damage` 最多 2，其他區域最多 4。
- `biomes`：`grass` 草原平野、`snow` 雪原冰峰、`lava` 熔岩荒地、`cave` 地底洞窟（可以多選）。`time`：`day`、`night`、`dark`（夜晚或地底）、`any`。`spawnWeight` 1～10（越大越常見）。`group`：一次出現幾隻 [最少, 最多]，最多 4。
- `flying`：會飛的生物設 true（會在離地 2～4 格的高度飛）。
- **模型 `model`**：用方塊組合。單位是「格」（1 = 一個方塊大小）；`pos` 是方塊中心，相對於生物腳底中心；**臉朝 +z**（往前）。`parts` 最多 32 個；整隻大小在 0.3～2 格之間。`color` 用 `#rrggbb`；`glow: true` 會發光（眼睛、晶體）。`parent` 可以填另一個 part 的 id，表示跟著它動（`pos` 改成相對於 parent 中心）。
- **形狀與旋轉（2026-12-19 新增，選填）**：`shape` 可填 `box`（方塊，預設）、`sphere`（球）、`cylinder`（圓柱）、`cone`（圓錐，尖端朝上 +y）；`size` 一樣是 [寬, 高, 深]，球和圓柱會被拉成這個大小（例如 [0.4, 0.4, 0.6] 是橢圓球）。圓柱可加 `top`（0～1，上面半徑占下面的比例，0.5 就是上細下粗的腳）。`rot` 是 [x, y, z] 旋轉角度（度數，例如 [90, 0, 0] 讓圓錐尖端朝前 +z、[0, 0, 30] 往側邊歪 30 度）；旋轉是部位繞自己的中心轉，不影響 anim。建議：身體、頭用 sphere 或 box 混搭，腳用 cylinder 加 top，角、爪、牙、尾巴尖用 cone 加 rot。
- `anim` 只能用：`none`、`legSwing` 走路擺腿（`phase` 填 0 或 0.5，讓左右腳交錯）、`wingFlap` 拍翅膀、`bob` 上下彈跳、`tailWag` 搖尾巴、`headLook` 轉頭。
- `drops`：`id` 可以是現有物品或 `newItems` 裡的新素材；`chance` 0～1。每種生物至少一種掉落。
- `newItems`：新素材名稱一律**三個字**（和現有的兔絨毛、黏液球、蝠翼膜一致）。`type`：`material` 素材或 `food` 食物（食物要加 `"food": 1～8`）。`rarity` 1～4（1 普通、4 稀有）。`icon.shape` 只能用現有的：`lump`、`ingot`、`gem`、`crystal`、`apple`、`meat`、`bread`、`coin`、`scale`、`horn`、`stick`、`charm`；需要新形狀寫在紀錄裡請 Claude Code 加。也可以當料理食材（在 `data/cooking.json` 的料理裡使用，id 用這裡的新素材）。
- **素材衍生的製造（`recipes`）**：格式和 `data/recipes.json` 完全一樣（先讀它的 `_說明` 和現有例子），四種：`shaped` 工作台有形狀、`shapeless` 不限位置、`smelting` 熔煉爐、`forge` 鍛造台（魔物素材做裝備、護符）。成品可以是現有物品，也可以是 `newItems` 裡的新東西（例如新的護符、箭、食物）；新裝備的數值（`weapon`、`armor`、`weight`）參考 `data/items.json` 的同級物品，不能比鑽石裝備強。
- **販售（`shop.sell`）**：新素材在雜貨攤的收購價（金幣），依稀有度：rarity 1 約 1～2、2 約 3～6、3 約 8～15、4 約 20～40。要比用它做出來的成品便宜，避免「買材料做東西再賣」賺錢。
- **每種新素材至少要有一個用途**（配方、料理或收購價），說明（`desc`）裡寫清楚用途。
- 原創規則：外型和名字都要自己設計，不能參考或改名自其他遊戲的生物。適合小六，可愛或帥氣，不血腥、不恐怖。
- `tools/check_data.py` 要加檢查：格式、id 不重複、數值範圍、名稱字數、parts 數量、drops 和 recipes 用到的 id 都存在、每個新素材有用途、收購價範圍。
- 另做 `tools/creature-preview.html`：用 Three.js（`vendor/three.module.js`）把每隻生物的模型畫出來、可以轉動、播放 anim，方便檢查外型（只讀 `data/creatures.json`，不改遊戲程式）。

#### 規格十：大型／超大型魔物（`data/bosses.json`，A15，2026-12-20）

每個區域的頭目都是**超大型**，難度高、**招式要多種**。遊戲程式（`src/game/bigmonster.js`，Claude Code）負責行為；你只寫資料。範例：`data/bosses.json` 裡的「霜牙雪狼」（Claude Code 示範，你可以改它、做得更好）。苔岩巨獸在 `data/monsters.json`（Claude Code 的檔案，不要改）。

```json
{ "bosses": [ {
  "id": "frostfang", "name": "霜牙雪狼", "size": "giant",
  "biome": "snow", "time": "any", "scale": 2.4,
  "hp": 1500, "speed": 3.6, "aggroRange": 26, "element": "ice", "rageColor": "#5a8cff",
  "enrageAt": 0.5, "fleeAt": 0.15, "respawnDays": 2, "nestDistance": [160, 420],
  "flying": false, "flyHeight": 5,
  "model": { "radius": 1.1, "height": 2.9, "parts": [ ...同規格八，可加 "breakable": "fangs"... ] },
  "breakable": { "fangs": { "name": "冰牙", "hp": 180, "drop": "ice_crystal" } },
  "attacks": [ { "type": "breath", "name": "寒冰吐息", "element": "ice", "damage": 2, "range": 10, "angle": 28, "duration": 2.2, "windup": 1.0, "cooldown": 8, "maxDist": 10 } ],
  "carve": [["ice_crystal", 0.6], ["beast_bone", 0.4]], "carveTimes": 3,
  "desc": "圖鑑說明（50 字內）"
} ] }
```

**欄位：**
- `name` 一律**四個字**（苔岩巨獸、霜牙雪狼、雷角岩獸、熔核方龍）。`size`：`large` 大型或 `giant` 超大型。`biome`：`grass`／`snow`／`lava`（地底洞窟的頭目先用地表區域加 `"time": "night"` 只在晚上出現）。`id` 不能和其他魔物、物品重複。
- `scale`：整隻放大倍率。`model` 用「scale = 1 時」的大小設計（整隻 1.5～4 格），遊戲會再乘 `scale`。`radius`、`height` 也是 scale = 1 時的值。
- `model.parts` 同規格八（可用 shape、top、rot、anim、parent、glow），上限 **80**；眼睛的 id 要以 `eye` 開頭（出招預兆時會變色）。可破壞的部位加 `"breakable": "部位代號"`，子部位會跟著一起壞掉消失。
- `breakable`：每個部位代號的中文名（2～3 字）、要打多少傷害才壞 `hp`、壞掉掉落 `drop`（物品 id）。
- `element`：`none`、`rock`、`ice`、`fire`、`thunder`、`poison`、`water`、`light`（決定預兆和特效顏色；招式也可以各自填）。
- `flying: true` 會在離地 `flyHeight` 格的高度追玩家（適合飛龍）。
- `carve`：剝取素材 [物品 id, 機率權重]；`carveTimes` 可剝幾次。新素材寫在 `data/creatures.json` 的 `newItems`（規格八），也要有用途。
- **數值範圍：**

| 體型 | hp | 單招 damage | scale | 招式數 |
|---|---|---|---|---|
| `large` | 400～900 | 4～9 | 1.5～2.2 | 至少 4 招，其中 1 招以上 `enragedOnly` |
| `giant` | 1500～3000 | 5～12 | 2.2～3.5 | 至少 6 招，其中 2 招以上 `enragedOnly` |

**招式 `attacks`（type 只能用下面這些；遊戲會在出招前讓整隻一閃一閃，並在地上畫紅圈）：**

| type | 效果 | 常用欄位 |
|---|---|---|
| `bite` | 咬／拍前方 | `range` 距離、`angle` 扇形半角（度） |
| `slam` | 前方地面重擊，跳起來可躲 | `radius`、`offset`（離身體多遠） |
| `stomp` | 以自己為中心震地，跳起來可躲 | `radius` |
| `tailSwipe` | 360 度橫掃（尾巴、翅膀），要拉開距離或翻滾 | `radius` |
| `charge` | 朝玩家衝刺，撞牆會暈 | `speed`、`duration` |
| `leap` | 跳起來砸向玩家位置 | `radius`、`duration` |
| `projectile` | 丟出 1～多顆彈（石塊、冰錐、火球） | `count`、`spread`、`radius`、`size` |
| `breath` | 前方扇形持續吐息（每 0.3 秒扣一次 `damage`） | `range`、`angle`、`duration` |
| `rain` | 在玩家附近降下多個延遲落點（落石、冰雹、落雷、隕石） | `count`、`spread`、`radius`、`delay` |
| `roar` | 怒吼把玩家震飛 | `radius`、`knock` |
| `summon` | 叫出小型生物助陣 | `creature`（creatures.json 的 id）、`count`（最多 3） |

每招共同欄位：`name` 招式中文名（出招時畫面會寫「準備使出『名字』！」；常用的普通攻擊可加 `"announce": false` 不顯示）、`damage`、`windup` 預兆秒數（0.5～1.5）、`cooldown` 冷卻秒數、`minDist`／`maxDist`（離魔物身體表面幾格內才會用）、`weight` 被選中的機率權重、`recover` 出招後的破綻秒數（0.6～2，給孩子反擊）、`enragedOnly: true` 生氣後才會用、`needPart` 這個部位被破壞後就不能用（例如尾巴斷了不能尾掃）、`element`、`knock` 擊退力道。

**設計建議：** 每隻至少要有近距離、中距離、遠距離各一招；生氣後多 2 招大招；要有明顯破綻可以反擊；跳躍可躲的招和要翻滾的招混搭。原創外型與名稱，不能參考或改名自其他遊戲的魔物。

`tools/check_data.py` 要加規格十的檢查（格式、數值範圍、type 合法、名稱字數、物品 id 存在）；`tools/creature-preview.html` 要能預覽 bosses.json 的模型。

#### 規格十一：武器類別與外型（`data/creatures.json` 的 newItems，A18，2026-12-21）

遊戲端（`src/game/weapons.js`，Claude Code 維護）定義 14 個武器類別，**類別決定攻擊手感與特效**，各把武器只填資料：

| kind | 類別 | 手感 | damage 範圍 | speed |
|---|---|---|---|---|
| `sword` | 單手劍 | 快、連段 | 4～14 | 0.38～0.42 |
| `dual` | 雙刃刀 | 一次砍兩下，每下 0.6 倍 | 3～10 | 0.28～0.32 |
| `rapier` | 突刺劍 | 直刺、距離 4.4、爆擊率高 | 4～12 | 0.32～0.36 |
| `katana` | 長刃刀 | 前方 80 度扇形 | 5～14 | 0.43～0.47 |
| `greatsword` | 雙手劍 | 可蓄力 2.2 倍、100 度扇形 | 10～24 | 0.75～0.85 |
| `waraxe` | 重戰斧 | 劈砍、容易暈眩 | 9～20 | 0.6～0.7 |
| `hammer` | 重戰錘 | 可蓄力 2.5 倍、最容易暈眩 | 10～22 | 0.75～0.85 |
| `spear` | 騎士槍 | 距離 5.4、直線穿透 | 7～17 | 0.5～0.6 |
| `halberd` | 長柄戟 | 距離 5、110 度橫掃 | 9～20 | 0.65～0.75 |
| `flail` | 流星錘 | 距離 4.6、會暈眩 | 8～18 | 0.65～0.75 |
| `fist` | 鐵拳套 | 超快、距離 2.6 | 3～8 | 0.2～0.24 |
| `bow` | 獵人弓 | 按住拉弓、放開射；用 `arrow` | 5～14 | 0.33～0.37 |
| `crossbow` | 十字弩 | 不用蓄力、快又直、穿透；用 `arrow` | 7～18 | 0.85～0.95 |
| `sling` | 大彈弓 | 射得快、會暈眩；用 `iron_shot`／`stone_shot` | 3～9 | 0.26～0.3 |

`speed` 可省略（用類別預設）。彈藥 `arrow`、`stone_shot`、`iron_shot` 已在 `data/items.json`（1 份材料做 100 個、一格最多 999）；要做新彈藥可以在 newItems 加 `"stack": 999, "ammo": { "damage": 加成 }`，但目前只有上面三種會被武器使用。

**外型欄位（寫在 `weapon` 裡）：**

```json
"weapon": {
  "kind": "spear", "damage": 12, "scale": { "str": "C", "dex": "B" }, "req": { "dex": 6 },
  "look": { "blade": "#bfe8ff", "handle": "#3a4a66", "guard": "#e0f4ff", "gem": "#4ad0ff", "variant": 0 },
  "model": [ ["box", 0.1, 0.3, 0.03, 0, 1.48, 0, "a"], ["cone", 0.1, 0.2, 0.03, 0, 1.72, 0, "c"] ]
}
```

- `look`：`blade` 刃（主色，也是刀光與命中火花的顏色）、`handle` 柄、`guard` 護手／金屬配件、`gem` 寶石（會發光，可省略）、`variant` 單手劍 0 標準、1 寬刃、2 護手有尖角。圖示會依類別自動畫，**不用寫 icon.shape**（寫 `icon.color` 即可）。
- `model`（可省略，省略就用類別模板）：自訂 3D 造型，每個部位 `[形狀, 寬, 高, 深, x, y, z, 顏色, 旋轉x, 旋轉y, 旋轉z, 標籤]`；形狀 `box`／`cyl`／`cone`／`sphere`；握把在原點、武器往 **+Y** 延伸，單手武器總長約 1～1.4、長柄約 1.8～2.2；顏色可寫 `a`（刃）`b`（刃暗）`c`（刃亮）`h`（柄）`d`（護手）`g`（寶石發光）或直接寫 `#hex`；旋轉是弧度；標籤 `string`（弓弦，拉弓時往後）／`ammo`（箭或彈丸，射出時隱藏）只有遠程武器需要。每把最多 40 個部位。
- 名稱五個字：素材兩字＋類別三字（例：苔岩重戰錘、霜牙雙刃刀、熔核獵人弓）。
- 數值：同一區域的武器 damage 差不多，越後面的區域越強；頭目素材武器在範圍上限附近，並加 `req`。



#### 規格十二：裝備欄、盾牌、背包、飾品（`data/creatures.json` 的 newItems，A19，2026-12-21）

裝備欄現在有：右手（快捷欄選中的武器）、頭盔 `head`、胸甲 `body`、褲甲 `legs`、腿甲 `feet`、左手 `offhand`、背包 `back`、項鍊 `neck`、戒指 `ring`。

| 種類 | type | slot | 專用欄位 | 數值範圍 |
|---|---|---|---|---|
| 防具 | `armor` | head／body／legs／feet | `armor` 減傷比例、`set` 套裝、`weight` | 每件 armor 0.04～0.18；褲甲大約是胸甲的七成 |
| 盾牌 | `shield` | offhand | `shield: { block, stamina, look, model }`、`armor`、`weight` | block 0.4～0.85（舉盾時擋掉的傷害比例）、stamina 8～22（每擋一下扣的體力）、armor 0～0.06、weight 2～8 |
| 背包 | `backpack` | back | `bag` 多出的格數 | 9、18 或 27 |
| 飾品 | `accessory` | neck 或 ring | `bonus: { attack, defense, hp }` | attack 0.03～0.15、defense 0.02～0.1、hp 2～10；一件最多兩種加成 |

- 套裝：同一個 `set` 穿滿 **3 件**（頭、胸、褲、腿任選）就發動，所以舊套裝不會失效。
- 盾牌外型：`shield.look` 同武器（blade 盾面、guard 邊框、handle 把手、gem 中間寶石、`variant` 0 圓盾、1 方盾）；`shield.model` 可自訂（格式同規格十一，盾面朝 −Z、中心在原點、寬高約 0.6～0.9）。
- 圖示 shape 可用：`shield`、`backpack`、`necklace`、`ring`、`leggings`。
- 名稱都四個字（例：霜牙褲甲、熔核方盾、龍皮背包、雷角戒指）。
- 範例已在 `data/items.json`：iron_legs、wood_shield、iron_shield、fur_pack、travel_pack、power_necklace、guard_ring、life_ring。

#### 規格九：給 Antigravity 模組用的遊戲介面（A11～A13，寫死不可改）

Claude Code 已經在遊戲裡接好下面這些介面；你的模組**只能透過它們**和遊戲互動，不要改 `src/main.js`、`src/game/modules.js` 或其他 Claude Code 的檔案。需要新介面就寫在紀錄裡請家長轉告。

**載入方式：** `modules.js` 會在遊戲啟動時試著 `import('./cooking.js')` 呼叫 `setupCooking(game)`、`import('./story.js')` 呼叫 `setupStory(game)`（可以是 async）。檔案不存在就略過；你的模組丟出錯誤也不會讓遊戲掛掉，但主控台會有警告，smoke-test 要通過。

**入口按鈕：** 你在 setup 裡設定 `game.openCooking = () => {...}`、`game.openStory = () => {...}`，營火堆畫面就會自動出現「🍳 料理」「📜 劇情與任務」按鈕。

**可以用的 `game` 介面：**
| 介面 | 用法 |
|---|---|
| `game.on(type, fn)` | 訂閱事件，回傳取消函式。事件：`kill` {key, name, boss}、`collect` {id}（第一次拿到某物品時）、`craft` {id}、`answer` {correct, subject, entry}、`level` {level}、`biome` {biome: grass/snow/lava} |
| `game.inv` | `add(id, n)`、`count(id)`、`remove(id, n)`、`changed()` |
| `registerItems(list)`、`ITEMS` | 從 `src/game/items.js` 匯入；新料理、新食材用 `registerItems` 加進遊戲（格式同 `data/items.json`，食物要有 `"type":"food","food":數字`） |
| `openPanel(html, opts)`、`confirmBox(msg)`、`esc(text)` | 從 `src/ui/panel.js` 匯入；畫面一律用它開，`p.close()` 關閉 |
| `iconURL(id)` | 從 `src/ui/icons.js` 匯入，物品圖示 |
| `game.hud.toast(text, 'good'|'warn'|'big')`、`game.hud.pickup(id, n)` | 提示訊息 |
| `game.saveHandlers.push(d => { d.cooking = ... })`、`game.loadHandlers.push(d => ...)`、`game.newGameHandlers.push(() => ...)` | 存讀檔：只能用自己的欄位名稱（料理用 `d.cooking`，劇情用 `d.story`） |
| `game.addUpdater((dt) => ...)` | 每幀呼叫（dt 秒） |
| `game.player.hp`、`game.player.maxHp`、`game.player.food` | 回血、補飽食度可以直接改（不要超過上限） |
| `game.buff` | 料理加成，數值是比例（0.2 = 提升 20%）：`attack`、`defense`（改完要呼叫 `game.updateArmor()`）、`stamina`、`dig`、`xp`，`cold`／`heat` 是 true/false。時間到要改回 0／false |
| `game.growth.addXp(n, '原因')`、`game.stats` | 任務獎勵經驗值 |
| `game.audio` | 播音效（A11 之後就是你的音效） |
| `game.testMode` | 測試模式（網址 `?test`）時不要寫 localStorage |

**A11 音效：** `src/game/audio.js` 目前被遊戲呼叫的方法（名稱與參數都要保留）：`ensure()`、`volume`（0～1，音量滑桿會改它）、`dig(mat)`、`breakBlock(mat)`、`place()`、`pickup()`、`hit()`、`bigHit()`、`hurt()`、`swing()`、`roll()`、`roar()`、`ult()`、`craft()`、`eat()`、`click()`、`correct()`、`wrong()`；動手前用搜尋確認 `src/` 裡所有 `audio.` 的呼叫，一個都不能少。背景音樂 `game.bgm` 是另一套，不要動。

**A13 劇情：** 這一批先做對話、任務日誌、任務進度和獎勵，從營火堆的按鈕進入（村莊和 NPC 走進世界之後由 Claude Code 做）。`reach` 類任務用 `biome` 事件，`answer` 用 `answer` 事件，`talk` 在你的對話畫面裡完成。

#### 規格十三：六下題庫（A30，2026-12-23）

單元名稱以 115 學年度各校公開的課程計畫核對過，**請一字不差照抄**（單元代號會用到，發布後不可改）。冊次一律 `6下`，編號用 `6b`。

| 科目｜版本 | 單元名稱（`unit` 欄位） | 涵蓋內容（出題重點，不是題目） |
|---|---|---|
| 國語｜康軒 | 第1單元 望見美麗的大地 | 第1課〈馬達加斯加，出發！〉、第2課〈沉睡的天空之城〉、第3課〈走進太陽之城〉：遊記與景物描寫、字形字音、詞義、修辭、句型 |
| 國語｜康軒 | 第2單元 品味生活的點滴 | 第4課〈送友人〉（古詩）、第5課〈蚵鄉風情〉、第6課〈童年‧夏日‧棉花糖〉：古詩基本認識、借景抒情、生活記敘 |
| 國語｜康軒 | 第3單元 向著明亮的那方 | 第7課〈我的少年夢〉、第8課〈如何張開追夢的翅膀〉、第9課〈成為人生的開拓者〉：人物事例、演講與說明的結構、說話技巧 |
| 數學｜翰林 | 第1單元 小數與分數的四則運算 | 小數四則、分數四則、小數與分數混合、簡化計算 |
| 數學｜翰林 | 第2單元 圓面積與扇形面積 | 圓面積、扇形面積、複合圖形（圓周率用 3.14，題目要寫明） |
| 數學｜翰林 | 第3單元 速率 | 認識速率、距離＝速率×時間、秒速分速時速換算、平均速率（全程距離÷全程時間，不是速率相加除以 2） |
| 數學｜翰林 | 第4單元 統計圖表 | 報讀與繪製圓形圖（百分率、圓心角）、可能性 |
| 數學｜翰林 | 第5單元 怎樣解題 | 追趕問題、年齡問題、平均問題 |
| 數學｜翰林 | 第6單元 角柱與圓柱 | 柱體體積＝底面積×高、體積應用、表面積 |
| 自然｜康軒 | 第1單元 簡單機械 | 槓桿原理、輪軸與滑輪、齒輪鏈條等傳送動力的機械 |
| 自然｜康軒 | 第2單元 能量與生活 | 能量互相轉換、生活中的能源、再生與非再生能源、節能 |
| 自然｜康軒 | 第3單元 地球的生態 | 生物間的關係（食物鏈、競爭、寄生等）、不同生態系、維護生物多樣性、外來種 |
| 社會｜翰林 | 第1單元 永續的經濟發展 | 第1課 全球經濟發展的趨勢與轉變、第2課 臺灣經濟如何邁向永續發展 |
| 社會｜翰林 | 第2單元 促進社會永續發展 | 第1課 臺灣為什麼要參與國際事務、第2課 臺灣社會如何落實人權保障 |
| 社會｜翰林 | 第3單元 環境永續的地球村 | 第1課 全球正面臨哪些生存危機、第2課 臺灣為什麼要推動環境永續、第3課 如何善盡世界公民責任 |
| 社會｜翰林 | 第4單元 改變世界的行動者 | 主題探究：認識採取行動改變世界的人、不同觀點與立場、自己可以做的事 |

**數量**：每單元至少 16 題，五種題型都要有；選擇題 10～12 題，其餘是非、填空、排序、配對各至少 1 題。難度 1／2／3 大約 4：4：2（六上的國語、社會幾乎沒有難度 3，這次要補足）。

**參考資料（只看重點，題目一律自行改寫；原文、圖片、整題都不可放進儲存庫）**
- 國語、自然：`C:\knsh\國小_114下_題庫試卷_6年級_…\…\輔助試卷\{國語\第 12 冊,自然\第 8 冊}`，有 Word 檔。這是 114 學年度版本，課次以本表為準；兩者不同時以本表為準。
- 數學、社會：電腦上沒有翰林六下，同一資料夾裡的數學、社會是**康軒**版，單元不同，只能參考題型。請依本表重點與 108 課綱自行出題。
- 有密碼的資料庫檔（`Examine.mdb`）**不可破解或嘗試開啟**。

**正確性**
1. 數學答案全部用 Python 驗算（分數用 `Fraction`），填空要列出所有合理寫法（例：`1.5`、`3/2`、`1又1/2`）。
2. 自然、社會的事實要查證。會隨時間改變的數字（會員國數、排名、比例、票價）不要出題；真的需要就在題目寫明年份。
3. 國語不可引用課文原句（課名可以提到），例句自己寫。〈送友人〉是唐代李白的詩，屬公共領域，可以引用詩句。
4. 社會牽涉國際與政治的內容只問課綱層級的事實與觀念，保持中立。

**選項品質**：目前六上 256 題選擇題有 98 題（38%）的正確答案是「唯一最長的選項」，孩子會學到選最長的就好。A30 的新題這個比例要在 **30% 以下**，四個選項長度相近、錯誤選項要是真的常見錯誤；不使用「以上皆是」「以上皆非」（遊戲會打亂選項順序）。`check_data.py` 請加上：每單元題數與題型齊全、題目不重複、選項不重複、六下「正確答案唯一最長」比例不超過 30%。

**數學動態題**：六個單元各至少 1 個，加進 `GENERATORS` 與 `UNIT_GENERATORS`（鍵：`math|翰林|6下|第3單元 速率` 等）。每個隨機跑 500 次，答案正確、四個選項不重複、數字不出現算不完的小數。

**分批交付**：數學＋自然先做完、驗收推送，再做國語＋社會，避免一次改太多。

**第一批（數學＋自然）驗收結果（Claude Code，2026-12-24）**：smoke-test 16/16、check_data 通過，144 題逐題看過，管理介面的勾選樹依題庫的 `volume` 自動產生，`6下` 會自己出現。請先改好下面幾題，**重跑檢查後就可以直接推送**，不必再等驗收，接著做第二批（國語＋社會）。

| 題目 | 問題 | 改法 |
|---|---|---|
| 數學第5單元 006 | 題目說前三次平均 88 分，但 85、90、87 的平均是 87.33，前後矛盾 | 拿掉「平均是 88 分」那句，或改數字；答案重新驗算 |
| 數學第5單元 015、第6單元 015 | 排序題前兩步對調也算對，孩子會被誤判答錯 | 改成只有一種合理順序的步驟 |
| 自然第1單元 015 | 2 公尺斜坡和動滑輪一樣省一半的力，順序不唯一 | 拿掉動滑輪，改成 4、2、1.5 公尺斜坡和直接抱 |
| 數學第4單元 008、009、010、014 | 要孩子算出機率的分數，這是國中內容；108 課綱六年級（D-6-2）只談「可能性」 | 改成比較可能性：很有可能、不太可能、哪個比較可能 |
| 數學第3單元 015 | 選項括號裡已經寫出換算後的秒速，等於直接給答案 | 拿掉括號，換算寫在解說 |
| 數學第3單元 006 | 步道上山時速 20 公里不合理 | 改成騎腳踏車或開車 |
| 自然第2單元 015 | 「太陽能手搖電筒」帶動小馬達，題意不通 | 改成「太陽能小風扇」 |
| 自然第3單元 015 | 解說「被吃者 → 吃人者」 | 改成「被吃的生物 → 吃牠的生物」 |

第二批請一併注意：排序題只能有一種正確順序；題目給的數字和敘述要互相對得起來。`check_data.py` 驗不出這兩種錯，請自己逐題讀過一遍。

**第一批複驗（2026-12-24）**：12 題都改對了，`18d6f7d` 通過。

**第二批（國語＋社會）驗收結果（Claude Code，2026-12-24）**：smoke-test 16/16（題庫 634 題）、check_data 通過、舊題沒有變動，112 題逐題看過。請改好下面 4 題，**重跑檢查後直接推送**，不必再等驗收。

| 題目 | 問題 | 改法 |
|---|---|---|
| 國語第1單元 009 | 題目問「爬山渡水」，答案「翻山越嶺」只有山沒有水 | 答案改成「跋山涉水」，解說一起改 |
| 國語第1單元 010 | 答案寫「定點換景」，解說寫「移步換景」，前後矛盾；從山腳走到山頂是移步換景 | 答案改成「移步換景與視角轉換」 |
| 社會第3單元 009 | 「垃圾費隨袋徵收」只有部分縣市實施，題目寫成全臺灣 | 改成「臺灣推動資源回收分類，部分縣市並實施垃圾費隨袋徵收後」 |
| 社會第4單元 001 | 選項「完全不管別人死活」用詞不適合小學生 | 改成「不關心別人的需要」 |

推送後接著做 **A31**。

#### 規格十四：選項品質加強（A31，2026-12-24）

題數不增加，只改**選擇題的錯誤選項**（必要時微調正確選項的字數）。題目編號、題幹、正確答案的意思、解說都不變。

**為什麼要做**
1. 六下的社會、國語有不少錯誤選項一看就很荒謬（例如「魚群會立刻學會使用塑膠袋」「海水三天內全部蒸發」「把文章抄滿成語字典」），孩子不用懂內容也會答對，學不到東西。
2. 猜答案有捷徑：六上「正確答案是唯一最長」的比例是國語 32/46、社會 36/53、自然 25/50；六下則反過來變成「唯一最短」，社會 18/40、國語 11/30。

**做法**
- 錯誤選項要寫成**六年級學生真的會搞混的觀念**：相近的名詞、因果顛倒、只對一半、適用在別的情況。例：問「循環經濟」，錯誤選項用「綠色消費」「公平貿易」「共享經濟」的例子。
- 避免「完全、全部、立刻、永遠、只有」這類一看就錯的極端用語。
- 錯誤選項必須**確定是錯的**，不能變成有兩個答案都說得通。自然、社會的事實照規格十三查證。
- 四個選項語氣、長度相近。

**順序**：六下社會 → 六下國語 → 六上國語、社會、自然。數學不用改。每完成一科就提交推送一次。

**完成條件**
- `check_data.py` 加上：各科各冊「唯一最長」和「唯一最短」都不超過 30%。
- 原本檢查六上 378 題不變的規則，改成檢查編號、題幹、答案文字不變（微調字數的列在紀錄檔）。
- smoke-test 通過；在 `docs/antigravity-log.md` 每科列出 5 題修改前後對照，方便驗收。

**A31 驗收結果（Claude Code，2026-12-24）**：通過。比對過 634 題，編號、題幹、解說都沒動；172 題的錯誤選項改得很好，都看過一遍。只剩 2 題要改，改完重跑檢查後直接推送：

| 題目 | 問題 | 改法 |
|---|---|---|
| 自然六上第4單元 012 | 錯誤選項「電磁鐵沒有固定的 N 與 S 極」其實是對的（改變電流方向，兩極就會對調），變成有兩個答案 | 換成確定錯的，例如「電磁鐵不通電也能吸住鐵釘」 |
| 社會六上第3單元 003 | 「容易收到較多廣告傳單」也是公開住址會發生的事，算說得通 | 換成確定錯的，例如「手機的電池會比較快沒電」 |

#### 規格十五：新地形的動植物（A32，2026-12-24）

地形、方塊、大樹（巨木、紅傘巨菇、仙人掌、椰子樹、紅樹林、珊瑚）已由 Claude Code 做好。這批請補上**花草、生物、素材、音樂**。沒有資料時，森林和沼澤先借草原的植物；四種地形都先借草原的生物。某地形只要有一種自己的植物（或陸地生物），就不再借用，所以**同一個地形請一次補齊再推送**。

| 地形 | 代號 | 環境 | 生態重點（可寫進說明） |
|---|---|---|---|
| 茂密森林 | `forest` | 巨木、巨菇，地面是草 | 分解者（菇類）、樹棲動物、涵養水源 |
| 黃沙大漠 | `desert` | 沙丘、綠洲，地面是沙 | 耐旱、夜行性、儲水 |
| 蔚藍海岸 | `coast` | 沙灘、小島、水深 3～6 格的淺海 | 潮間帶、珊瑚礁、濱海植物 |
| 沼澤濕地 | `swamp` | 淺水、濕泥、紅樹林，地面是草或泥 | 濕地淨化水質、候鳥、兩生類 |

**① 植物 `data/plants.js`**
- 每種地形至少 **8 種**，`biome` 用上面的代號。全部植物合計不可超過 120 種；每種地形的 density 合計不超過 0.25（沙漠、海岸請控制在 0.08 以下，才不會長滿）。
- 新欄位 **`"water": true`**：浮在水面上的植物（睡蓮、浮萍）。只會長在海岸和沼澤的水面，沼澤至少 2 種。不要做長在水底的植物。
- 名稱三個字。drops 沿用 A24 的規則，每種地形至少有 2 種能採到料理食材。

**② 生物 `data/creatures.json`**
- 每種地形至少 **10 種**，格式與規格八相同，`biomes` 可以填新代號。三種個性都要有，兇猛的不超過三成。
- 新欄位 **`"swim": true`**：水裡的生物，會在水中生成、不會上岸。海岸至少 5 種（魚群、海龜、水母、章魚類），沼澤至少 1 種。這種生物 `flying` 填 false，身高 0.8 以下，模型中心照一般生物從 y=0 往上長，用 `tailWag`、`wingFlap` 當尾巴和鰭。沼澤的水只有 1～2 格深，水中生物身高請在 0.5 以下。
- 不寫 `swim` 的只會出現在陸地上（螃蟹、海鳥、青蛙請不要寫）。
- 可以飼養的至少 4 種（四種地形各一），產出和規格八相同。
- 沙漠至少 3 種 `"time": "night"`（夜行性）。
- 每種新素材至少有一個用途。武器、防具要有 `element`（建議森林 wood、沙漠 earth、海岸 water、沼澤 dark 或 wood）。
- 原創設計，不可像任何既有遊戲的角色。

**③ 背景音樂 `src/audio/music.js`**
- 新增情境 `forest`、`desert`、`coast`、`swamp`，並加上靜態方法 `static hasScene(name)`（回傳有沒有這個情境）。遊戲看到有這個方法才會切換，沒做之前照舊播白天、夜晚的音樂。

**④ `tools/check_data.py`、預覽頁**
- biome 接受四個新代號；檢查 `water` 只能用在 coast／swamp、`swim` 只能用在 coast／swamp；檢查上面的數量下限。

**不要做**：大型魔物先不要用新地形代號（巢穴位置照原本三種地形計算，會找不到巢穴）。

**順序**：森林 → 海岸 → 沙漠 → 沼澤 → 音樂。每完成一種地形就提交推送一次，不必等驗收。

**怎麼看**：開 `http://localhost:8000/`，要開**新的冒險**（舊冒險走過的地方不會變）。村民閒聊會說新地形在哪個方向，都在青苔村附近 100～300 步內。

### 3.5 共用資料夾的工作方式（2026-12-19 起，雙方都要遵守）

因為每個檔案只有一個主人，兩邊在同一個資料夾工作不會互相改到。好處是：任何一方存檔，另一方和家長在同一個網址馬上看得到合併後的樣子，不必再等推送或拉取。

**資料夾與網址**
- 工作資料夾：`E:\Block-Hunter`（唯一一份）。
- 本機網址：家長和雙方都只看這三個：
  - 遊戲：http://localhost:8000/
  - 家長管理介面：http://localhost:8000/admin.html
  - 音樂試聽頁：http://localhost:8000/tools/music-test.html
- 測試伺服器：先開 http://localhost:8000/ 看看；**已經開著就直接用，不要再開第二個**。沒開才在 `E:\Block-Hunter` 執行 `python -m http.server 8000`。
- 正式網站（GitHub Pages）：https://ptwskshs.github.io/Block-Hunter/ ，推送後 1～10 分鐘更新。

**git 指令（照抄，不要改）**
1. 提交只提交自己的檔案，用「路徑限定」的寫法，這樣就算對方有暫存的檔案也不會被一起提交：
   `git add <自己的檔案…>` 然後 `git commit -m "繁體中文說明" -- <同樣那些檔案…>`
2. 推送前同步 GitHub（家長管理介面會直接改 GitHub 上的 `settings.json`，所以仍要同步）：
   `git pull --rebase --autostash origin main`，然後 `git push origin main`。
3. **絕對禁止**會動到別人未存檔工作的指令：`git add -A`、`git add .`、`git commit -a`、`git stash`（自己手動下）、`git checkout -- .`、`git restore .`、`git reset --hard`、`git clean`、`git push --force`。
4. 看到 `index.lock` 之類「另一個 git 程序正在執行」的訊息：等 10 秒再試，**不要自己刪鎖定檔**；一分鐘後還在就回報家長。
5. 只要碰到衝突或看不懂的 git 錯誤，就停下來回報家長，不要自己想辦法硬解。

**同步，不讓家長自己發現問題**
1. **開工前**：讀 `git log --oneline -10`、這份文件第 2、3 節，以及對方的紀錄（Claude Code 讀 `docs/antigravity-log.md`；Antigravity 讀這份文件第 2 節）。知道對方剛做了什麼再開始。
2. **做完後**：在 http://localhost:8000 測**合併後的整個遊戲**（不只測自己的部分），主控台沒有錯誤才提交。
3. **寫下紀錄**：Antigravity 寫進 `docs/antigravity-log.md`；Claude Code 更新這份文件第 2 節。內容包含做了什麼、測試結果、需要對方配合的事。
4. **需要對方配合**：寫在紀錄裡，並在給家長的回報中寫一句「請轉告 Claude Code／Antigravity：……」。
5. 給家長的回報**只用上面那三個網址**，不要出現其他埠號或資料夾。
6. 家長交代的事如果屬於對方的分工，**先直接說「這是對方負責的」**，不要自己做。


**看到對方檔案的錯誤時（2026-12-19 補充）：** 兩邊共用同一個資料夾，對方可能正改到一半（還沒提交）。主控台出現對方檔案的錯誤時：
1. 先按 Ctrl+F5 強制重新整理（瀏覽器常會用到舊的快取檔案）。
2. 再跑一次 `git status`：那個檔案如果是「已修改、未提交」，代表對方正在改，等幾分鐘再試。
3. 已經提交的版本還是錯，才寫進紀錄請家長轉告。

### 3.4 對接規格（寫死，雙方都不可擅自改；要改先經家長同意）

#### 規格一：題目格式（`data/questions/<科目>.json`）

```json
{ "subject": "math", "questions": [ {
  "id": "ma-hl-6a-u3-007",
  "subject": "math", "version": "翰林", "volume": "6上", "unit": "第3單元 分數的除法",
  "type": "choice", "difficulty": 2,
  "question": "……", "options": ["…","…","…","…"], "answer": 1,
  "explain": "……"
} ] }
```

- 科目代號（檔名與 `subject`）：`chinese`、`math`、`science`、`social`、`english`。
- 編號：`{科目縮寫}-{版本代號}-{冊次代號}-u{單元號}-{三位序號}`。科目縮寫和版本代號沿用 `make_questions.py` 現有設定；冊次代號：六上 `6a`、六下 `6b`。**已發布的編號不可改**（錯題本與學習紀錄用編號對應）。
- 版本：國語、自然＝`康軒`；數學、社會＝`翰林`；英語＝`通用`（等學校教材後再定）。
- 冊次：`6上`、`6下`。
- 單元名稱格式：`第N單元 單元名稱`（英語用 `Unit N 名稱`）。
- 題型與欄位：
  - `choice`：`options`（4 個）＋`answer`（正確選項的索引，從 0 起算）
  - `truefalse`：`answer` 為 true／false
  - `fill`：`answer` 為字串陣列（所有可接受的寫法）
  - `order`：`items` 為正確順序的陣列
  - `match`：`pairs` 為 `[左, 右]` 配對陣列
- `difficulty`：1 基本、2 中等、3 應用。
- `explain`：必填，用小學生看得懂的話。
- 遊戲與管理介面用「科目｜版本｜冊次｜單元」組成單元代號（例：`math|翰林|6上|第5單元 兩量關係`），新單元會自動出現在管理介面的勾選樹。**注意**：家長若已經勾選過範圍，新單元預設不會被選到，要提醒家長去勾。

#### 規格二：數學動態題（`src/quiz/generators.js`）

- `GENERATORS` 物件：`名稱: () => 題目物件`。回傳的題目物件與規格一相同，但**不含** `id`、`subject`、`version`、`volume`、`unit`（由出題引擎補上）。
- `UNIT_GENERATORS` 物件：`'科目|版本|冊次|單元名稱': ['產生器名稱', ...]`，單元名稱必須和題庫一字不差。
- 檔案只能 `export` 這兩個名稱，不可 `import` 其他遊戲檔案。
- 出題引擎（Claude Code 的 `src/quiz/quizEngine.js`）抽到有產生器的單元時，約 35% 機率改出動態題。

#### 規格三：背景音樂模組（`src/audio/music.js`）

```js
export class MusicPlayer {
  constructor(audioContext)  // 由遊戲傳入共用的 AudioContext；只連到自己的 GainNode 再接到 destination
  start()                    // 開始播放（遊戲保證在使用者點擊後才呼叫）
  setScene(name)             // 切換情境，1～2 秒淡入淡出；同一情境重複呼叫要忽略
  duck(on)                   // true：答題時降到原音量的 15%；false：恢復
  setVolume(v)               // 0～1，音樂總音量
  pause()                    // 切到背景時暫停（停止排程新音符）
  resume()
  dispose()                  // 停止並釋放所有節點
}
```

- 情境名稱（固定這 9 個）：`title`（標題）、`day`（草原白天）、`night`（夜晚）、`snow`（雪原冰峰）、`lava`（熔岩荒地）、`cave`（幽暗洞窟）、`boss`（大型魔物戰）、`boss_rage`（魔物憤怒）、`village`（村莊）。收到不認識的名稱就維持目前的音樂、不報錯。
- 曲風依 `docs/規劃書.md` 7.0。原創旋律、隨機變化聽久不膩；同時發聲數要有上限（建議 8 個以內），不影響平板效能。
- 不可讀寫 `localStorage`、不可碰 DOM（試聽頁除外）、不可 `import` 其他遊戲檔案、不可載入任何音檔或外部網址。

#### 規格四：音效模組（`src/audio/sfx.js`，A6）

```js
export class Sfx {
  constructor(audioContext)   // 用遊戲給的 AudioContext，自己建一個 GainNode 接到 destination
  setVolume(v)                // 0～1
  play(name, opts = {})       // 播一個音效；不認識的 name 安靜略過、不報錯
}
```

- `name` 固定以下 28 個（名稱不可改，可以只做聲音不同）：
  - 現有 16 個：`dig` 挖一下、`break` 方塊碎掉、`place` 放方塊、`hurt` 玩家受傷、`hit` 打中、`bigHit` 重擊或大絕命中、`pickup` 撿東西、`eat` 吃東西、`correct` 答對、`wrong` 答錯、`click` 按鈕、`swing` 揮空、`roll` 翻滾、`ult` 大絕發動、`roar` 魔物吼叫、`craft` 合成完成
  - 新增 12 個：`levelup` 升級、`learn` 學會技能、`camp` 在營火堆休息、`enhance` 強化成功、`coin` 買賣金幣、`shield` 守護劍陣張開、`thrust` 疾風連刺一下、`whirl` 旋風迴斬、`deathbag` 撿回遺落包、`door` 機關門開啟、`splash` 落水、`step` 腳步
- `opts.mat`（只對 `dig`、`break`、`place`、`step` 有用）：`stone` 石頭、`wood` 木頭、`dirt` 泥土、`sand` 沙子、`leaf` 樹葉、`glass` 玻璃、`snow` 雪、`metal` 金屬、`ore` 礦石。沒給就當 `stone`。
- `opts.pitch`：0.8～1.2，音高微調（讓連續打擊不單調）。
- 限制：同時最多 6 個聲音（超過就略過最舊的）；每個音效 1.2 秒內，`roar`、`levelup` 可到 2 秒。其他限制同規格三（不碰 localStorage／DOM、不 import、不載音檔）。
- 遊戲端（Claude Code）會在音效音量改變時呼叫 `setVolume`。

#### 規格五：自動測試介面（`window.__test`，A7 使用）

用網址 `http://localhost:8000/index.html?test` 打開遊戲就是**測試模式**：不寫存檔、不寫答題紀錄、不連雲端，不會動到孩子的進度。測試模式提供 `window.__test`，**自動檢查工具只能用它，不可直接碰 `window.__game` 或其他內部物件**。需要新功能時寫在紀錄裡請 Claude Code 加。

| 函式 | 作用 | 回傳 |
|---|---|---|
| `ready()` | 遊戲載入完了沒 | `true/false` |
| `await newGame({ seed, name })` | 開始新冒險，等世界和營火堆就緒 | `state()` |
| `state()` | 目前狀態 | `{ running, scene, hp, maxHp, food, pos:{x,y,z}, level, xp, gold, itemKinds, panelOpen, questions }` |
| `step(n)` | 讓遊戲前進 n 格畫面 | — |
| `await quiz({ entry, correct })` | 出一題並自動答對或答錯 | `{ shown, correct, recorded }` 或 `{ shown:false, error }` |
| `await open(name)` | 打開畫面看會不會出錯，`name`：`bag`、`char`、`skill`、`camp`、`shop`、`forge`、`dex`、`pause`、`settings` | `{ ok }` |
| `roundTrip()` | 存檔再讀回，比較等級、生命上限、物品數 | `{ ok, before, after, bytes }` |
| `give(id, count)` | 給物品 | 放不下的數量 |
| `closeAll()` | 關掉所有畫面 | — |
| `errors` | 從開啟到現在主控台的錯誤（陣列） | — |

- 測試頁用 `<iframe src="/index.html?test">` 載入遊戲（同網域，可以讀 `iframe.contentWindow.__test`）。
- 另外用 iframe 載入 `/admin.html`，確認沒有主控台錯誤（不用輸入 PIN）。
- 結果用中文表格顯示每一項「通過／失敗＋原因」，最上面一行總結；也把結果放在 `window.smokeResult` 讓 AI 可以讀。

#### 規格六：劇情與對話（`data/story/*.json`，A8）

每章一個檔案：`prologue.json`（序章）、`chapter1.json`（第一章），之後的章節同格式。內容依 `docs/規劃書.md` 2.1～2.3 的世界觀、角色與章節。

```json
{
  "chapter": 0,
  "title": "序章　青苔村的新獵人",
  "npcs": [
    { "id": "elder", "name": "林長老", "role": "青苔村長老", "where": "village", "desc": "一句話介紹" }
  ],
  "dialogues": {
    "elder_hello": [
      { "who": "elder", "text": "歡迎你，{name}！" },
      { "who": "player", "text": "請多指教！" },
      { "choice": [ { "text": "我想幫忙", "next": "elder_help" }, { "text": "我先逛逛", "next": null } ] }
    ]
  },
  "quests": [
    {
      "id": "p-01", "type": "main", "title": "第一把工具", "giver": "elder",
      "desc": "任務日誌裡顯示的說明（一兩句）",
      "goal": { "type": "craft", "target": "wood_pickaxe", "count": 1 },
      "reward": { "items": [ { "id": "bread", "count": 3 } ], "gold": 10, "xp": 20 },
      "requires": [], "start": "elder_quest1", "done": "elder_quest1_done"
    }
  ],
  "requests": [ { "kind": "item", "id": "moss_letter", "name": "長老的信", "why": "p-03 要用" } ]
}
```

- `who`：`npcs` 的 id、`player` 或 `narrator`（旁白）。`{name}` 會換成孩子取的名字。
- 每句 `text` 最多 40 個字；一段對話最多 8 句。
- `goal.type` 只能用：`talk`（找某人說話，target 填 npc id）、`collect`（身上有某物品）、`craft`（做出某物品）、`kill`（打倒魔物，target 填魔物 id）、`reach`（走到某地點：`village`、`nest_moss`、`camp`）、`answer`（答對題目 count 題，target 填科目或 `any`）、`level`（升到某等級）。
- `type`：`main` 主線、`side` 支線委託（村民委託）。
- 物品、魔物 id 必須是 `data/items.json`、`data/monsters.json` 已有的；**需要新的物品就寫在 `requests`**，由 Claude Code 加進遊戲（`requests` 裡的 id 可以在任務中使用）。
- NPC 名字照規劃書 2.2，不要自己改（家長可能會和孩子一起改名）。
- 內容要適合小六：沒有血腥、不嚇人；不可用其他遊戲的角色、名稱或台詞。
- 可以自然帶入一點知識（例如長老講到季風、苔蘚喜歡潮濕），但知識要正確，不確定就上網查證。
- `tools/check_data.py` 要檢查：JSON 格式、id 不重複、`next`／`start`／`done` 指到存在的對話、`who` 存在、物品與魔物 id 存在（或在 `requests` 裡）、字數上限。

#### 規格七：料理（`data/cooking.json`，A9）

內容依 `docs/規劃書.md` 6.2。

```json
{
  "recipes": [
    {
      "id": "cook_mushroom_soup", "name": "野菇濃湯",
      "ingredients": [ { "id": "mushroom", "count": 2 }, { "id": "apple", "count": 1 } ],
      "station": "campfire",
      "food": 6, "heal": 4,
      "effects": [ { "type": "regen", "value": 1, "duration": 30 } ],
      "rarity": 1, "unlock": "discover",
      "desc": "背包裡顯示的一句話說明",
      "dex": "料理圖鑑的介紹，附一個正確的營養或食物小知識（40 字內）"
    }
  ],
  "newIngredients": [
    { "id": "mushroom", "name": "野生菇菇", "desc": "一句話", "source": "gather", "biome": "grass", "edible": false }
  ]
}
```

- 料理名稱**一律四個字**；食材名稱一律四個字（命名守則：同類字數相同）。
- `station`：`campfire`（營火堆）或 `pot`（料理鍋，之後做）。
- `effects.type` 只能用：`regen` 慢慢回血、`attack` 攻擊提升（value 是百分比）、`defense` 防禦提升（百分比）、`stamina` 體力回復加快（百分比）、`cold` 抗寒、`heat` 抗熱、`dig` 挖掘加速（百分比）、`xp` 答題經驗提升（百分比）。`duration` 單位是秒，最多 300。
- `food` 1～10、`heal` 0～10。效果要平衡：越稀有的食材效果越好，但不能比武器強化還強。
- `unlock`：`start`（一開始就會）、`discover`（第一次做出來才登錄圖鑑）、`shop`（跟廚娘學）、`quest`（任務獎勵）。
- 食材 id 必須是 `data/items.json` 已有的；新的寫在 `newIngredients`，由 Claude Code 加進遊戲。`edible` 表示能不能直接生吃。
- 營養小知識要正確，查證過再寫。
- `tools/check_data.py` 同時檢查這個檔案。
- 遊戲端（Claude Code）會用 `new MusicPlayer(game.audio.ensure())` 建立，決定什麼時候切換哪個情境、處理音量設定與存檔。

---

## 4. 給 Antigravity 的開工指令（整段複製貼上）

```text
你好，你和另一位 AI（Claude Code）一起開發「方塊獵人：小六學習冒險」網頁遊戲。家長全程用對話指揮、不看程式碼。從現在起改用新的協作方式，請照做：

【一、改用共用資料夾和網址】
1. 停止使用 E:\Block-Hunter-AG 和 8002 埠。先確認 E:\Block-Hunter-AG 沒有還沒推送的修改（git status 和 git log origin/main..HEAD 都是空的）；如果有，先依舊規則提交推送，再回報家長。關掉你在 8002 開的伺服器。
2. 之後所有工作都在 E:\Block-Hunter 進行（和 Claude Code 同一個資料夾）。
3. 本機網址只用這三個：遊戲 http://localhost:8000/ 、家長管理介面 http://localhost:8000/admin.html 、音樂試聽頁 http://localhost:8000/tools/music-test.html 。先打開看看，已經能開就直接用；開不了才在 E:\Block-Hunter 執行 python -m http.server 8000，不要開第二個伺服器。

【二、先讀規則】
完整閱讀 HANDOFF_ANTIGRAVITY.md（特別是 3.1、3.2、3.4、3.5 節）、CLAUDE.md、docs/規劃書.md。重點：
- 你只能修改：tools/**、data/questions/**、src/quiz/generators.js、src/audio/**、docs/antigravity-log.md。其他檔案只能讀。HANDOFF_ANTIGRAVITY.md 也只能讀。
- 家長交代的事如果不屬於你的分工，先直接告訴家長「這是 Claude Code 負責的」，不要自己做。
- 第 3.4 節的對接規格不可擅自修改。課本、考卷原文絕對不能寫進儲存庫，題目要改寫成原創題。

【三、git 規則（照抄，不要改）】
- 提交：git add <自己的檔案> 然後 git commit -m "繁體中文說明" -- <同樣那些檔案>
- 推送：git pull --rebase --autostash origin main，再 git push origin main
- 絕對禁止：git add -A、git add .、git commit -a、自己下 git stash、git checkout -- .、git restore .、git reset --hard、git clean、git push --force。這些會毀掉 Claude Code 還沒存的工作。
- 看到 index.lock 或「另一個 git 程序正在執行」：等 10 秒再試，不要刪鎖定檔；一分鐘後還在就回報家長。碰到衝突或看不懂的錯誤就停下來回報。

【四、每次工作的流程】
1. 開工前：看 git log --oneline -10 和 HANDOFF_ANTIGRAVITY.md 第 2 節，了解 Claude Code 最近做了什麼。
2. 做你被交代的工作（目前的工作項目見 HANDOFF_ANTIGRAVITY.md 第 3.2 節）。
3. 做完後在 http://localhost:8000 測合併後的整個遊戲（開始新冒險、挖謎題礦或放大絕招出題、管理介面勾選樹、音樂試聽頁），主控台不能有錯誤。題庫改過要執行 python -I tools/make_questions.py data/questions 通過格式檢查；動態題用 node 隨機跑 500 次驗算。
4. 把做了什麼、測試結果、需要 Claude Code 配合的事寫進 docs/antigravity-log.md（附日期），和你的檔案一起提交推送。

【回報方式】
只用繁體中文白話回報家長，不貼程式碼。內容：完成了什麼、測試結果、需要家長決定的事、「請轉告 Claude Code：……」（如果有）。回報裡只出現上面那三個網址，不要出現其他埠號或資料夾。

第一件事：完成【一】和【二】後，回報家長「已改用共用資料夾 E:\Block-Hunter 和 http://localhost:8000」，以及 E:\Block-Hunter-AG 有沒有未推送的東西。
```

## 5. 第二批工作的提示詞（A6～A9，整段複製貼上）

```text
你好，接下來是「方塊獵人」第二批工作。請先照 HANDOFF_ANTIGRAVITY.md 第 3.5 節的方式工作：資料夾只用 E:\Block-Hunter，網址只用 http://localhost:8000（如果你還在用 E:\Block-Hunter-AG 或 8002，先依第 4 節的提示詞切換過來）。

【開工前】
1. 在 E:\Block-Hunter 執行 git pull --rebase --autostash origin main，再看 git log --oneline -10。
2. 重新閱讀 HANDOFF_ANTIGRAVITY.md：3.2（你的工作與可改的檔案，這次多了 data/story/** 和 data/cooking.json）、3.4 規格四～七（這次的格式，寫死不可改）、3.5（共用資料夾與 git 規則）。也讀 docs/規劃書.md 的 2.1～2.3（劇情）、6.2（料理）、7.0（音效）。

【工作內容，依序做，每做完一項就提交並回報一次】
A7 自動檢查工具 tools/smoke-test.html（先做，之後每項都用它檢查）：依規格五，只能使用 window.__test。至少檢查：遊戲載入、開始新冒險、出題答對與答錯、九個畫面都打得開、存讀檔來回、主控台沒有錯誤、管理介面載入沒有錯誤。結果用中文表格顯示，也放在 window.smokeResult。
A6 音效模組 src/audio/sfx.js 與試聽頁 tools/sfx-test.html：依規格四，28 種音效、九種材質聽得出差別。全部原創合成，不模仿其他遊戲的音效。
A8 劇情與對話 data/story/prologue.json、data/story/chapter1.json，以及檢查程式 tools/check_data.py：依規格六。序章主線 3～4 個任務、第一章主線 4～5 個（追查苔岩巨獸），支線委託每章至少 4 個。適合小六、原創、知識正確。
A9 料理 data/cooking.json：依規格七，至少 24 道料理，名稱一律四個字，營養小知識要查證。check_data.py 也要檢查這個檔案。

【每項完成後】
1. 執行 python -I tools/check_data.py（A8、A9）。
2. 開 http://localhost:8000/tools/smoke-test.html 跑一次，全部通過才提交。
3. 依 3.5 的 git 規則提交推送：git add <自己的檔案>、git commit -m "繁體中文說明" -- <同樣那些檔案>、git pull --rebase --autostash origin main、git push origin main。禁止 git add -A、git add .、git commit -a、git stash、git reset --hard、git clean、git checkout -- .、強制推送。
4. 寫進 docs/antigravity-log.md：做了什麼、測試結果、需要 Claude Code 配合的事（例如 requests、newIngredients 列了哪些新物品）。

【規則提醒】
- 你只能改：tools/**、data/questions/**、src/quiz/generators.js、src/audio/**、data/story/**、data/cooking.json、docs/antigravity-log.md。
- 家長交代的事不屬於你的分工，就直接說「這是 Claude Code 負責的」，不要自己做。
- 規格不夠用或需要新的測試功能，寫在紀錄裡並在回報中寫「請轉告 Claude Code：……」，不要自己去改遊戲程式。

【回報方式】
只用繁體中文白話回報家長，不貼程式碼：完成了什麼、檢查結果、需要家長決定的事、請轉告 Claude Code 的事。網址只寫 http://localhost:8000 開頭的。
```

## 6. 第三批工作的提示詞（A10 原創生物，整段複製貼上）

```text
你好，接下來是「方塊獵人」第三批工作：設計原創生物。照 HANDOFF_ANTIGRAVITY.md 第 3.5 節的方式工作（資料夾 E:\Block-Hunter、網址 http://localhost:8000）。

【開工前】
1. 執行 git pull --rebase --autostash origin main，看 git log --oneline -10。
2. 讀 HANDOFF_ANTIGRAVITY.md 的 3.2（這次你多了 data/creatures.json）、3.4 規格八（生物格式，寫死不可改）、3.5（git 規則）。也讀 data/monsters.json（現有生物）、data/items.json（現有物品）、data/recipes.json（配方格式）、data/shop.json（收購價）、docs/規劃書.md 的 5.2.1～5.2.2（各區域魔物構想）與 6.1（物品說明）。這些檔案你只能讀。

【工作內容：A10】
1. 在 data/creatures.json 設計至少 12 種原創小型生物：
   - 四個區域（草原 grass、雪原 snow、熔岩 lava、地底洞窟 cave）每個至少 3 種。
   - 三種個性都要有，而且每個區域最好三種都有：兇猛 hostile（看到就主動攻擊）、被打反擊 retaliate（平常溫和，被打才追著反擊）、被打逃跑 flee（被打就逃）。
   - 每隻都要有方塊模型（parts，最多 24 塊，臉朝 +z）、動畫、掉落素材、40 字內的圖鑑說明。名字三個字。
2. 設計這些生物掉落的新素材（newItems，名字三個字），以及素材衍生的東西：
   - 合成、熔煉、鍛造配方（recipes，格式和 data/recipes.json 一樣），成品可以是現有物品或新東西（新護符、新食物、新裝備……），數值不能比鑽石裝備強。
   - 雜貨攤收購價（shop.sell），依稀有度定價，素材要比成品便宜。
   - 可以吃的素材也能拿來當料理食材：可以同時在 data/cooking.json 加幾道用新素材做的料理。
   - 每種新素材至少一個用途。
3. 在 tools/check_data.py 加上規格八的檢查。
4. 做 tools/creature-preview.html：把每隻生物的模型畫出來、可以旋轉、播放動畫，讓家長也能先看外型。

【完成後】
1. python -I tools/check_data.py 通過。
2. 開 http://localhost:8000/tools/creature-preview.html 逐隻檢查外型和動畫；開 http://localhost:8000/tools/smoke-test.html 跑一次，全部通過。
3. 依 3.5 的 git 規則提交推送（git add <自己的檔案>、git commit -m "繁體中文說明" -- <同樣那些檔案>、git pull --rebase --autostash origin main、git push origin main；禁止 git add -A、git add .、git commit -a、git stash、git reset --hard、git clean、git checkout -- .、強制推送）。
4. 寫進 docs/antigravity-log.md：每種生物的名字、區域、個性、掉落，新素材與用途，需要 Claude Code 做的事。

【規則提醒】
- 你只能改：tools/**、data/questions/**、src/quiz/generators.js、src/audio/**、data/story/**、data/cooking.json、data/creatures.json、docs/antigravity-log.md。data/monsters.json、data/items.json、data/recipes.json、data/shop.json 和遊戲程式都是 Claude Code 的，只能讀。
- 生物的行為、出現在世界裡、素材加進遊戲，由 Claude Code 依你的資料去做（C7）。你不用改遊戲程式。
- 外型和名字要原創，不可參考或改名自其他遊戲的生物；適合小六，不血腥、不恐怖。
- 家長交代的事不屬於你的分工，就直接說「這是 Claude Code 負責的」。

【回報方式】
繁體中文白話，不貼程式碼：做了哪些生物（名字、區域、個性）、新素材和能做什麼、檢查結果、預覽頁網址 http://localhost:8000/tools/creature-preview.html、請轉告 Claude Code 的事。
```

## 7. 第四批工作的提示詞（A11～A13，整段複製貼上）

```text
你好，接下來是「方塊獵人」第四批工作：這次你要直接寫遊戲模組。照 HANDOFF_ANTIGRAVITY.md 第 3.5 節的方式工作（資料夾 E:\Block-Hunter、網址 http://localhost:8000）。

【開工前】
1. git pull --rebase --autostash origin main，看 git log --oneline -10。
2. 讀 HANDOFF_ANTIGRAVITY.md 的 3.2（你這次多了哪些檔案）、3.4 規格九（遊戲介面，寫死不可改）、3.5（git 規則與「看到對方檔案的錯誤時」）。也讀 src/game/audio.js、src/audio/sfx.js、data/cooking.json、data/story/*.json、src/ui/panel.js、src/game/items.js、src/ui/growthUI.js 的營火堆畫面（只讀）。

【工作內容】依序做，每做完一項就測試、提交推送一次：
A11 音效接入：改寫 src/game/audio.js，保留所有方法名稱和 volume、ensure()，內部改用你的 Sfx。
A12 料理系統：新增 src/game/cooking.js（export async function setupCooking(game)）和 src/ui/cookingUI.js。設定 game.openCooking；料理畫面列出食譜（缺的食材標灰）、做菜扣食材、吃料理套用 effects（用 game.buff、回血、補飽食度，時間到恢復）、料理圖鑑、存讀檔用 d.cooking。新食材和料理用 registerItems 加進遊戲。
A13 劇情與任務：新增 src/game/story.js（export async function setupStory(game)）和 src/ui/storyUI.js。設定 game.openStory；對話畫面（一句一句點下一句）、任務日誌、用 game.on 的事件追蹤任務進度、完成給獎勵、存讀檔用 d.story。

【完成後】
1. python -I tools/check_data.py 通過；http://localhost:8000/tools/smoke-test.html 全部通過；在 http://localhost:8000/ 實際玩：營火堆按「🍳 料理」做一道菜並吃掉、按「📜 劇情與任務」把序章第一個任務做完、存檔後重新整理再讀檔，進度都還在；主控台沒有錯誤。
2. 依 3.5 的 git 規則提交推送（只 add 自己的檔案）。
3. 寫進 docs/antigravity-log.md：做了什麼、怎麼測的、需要 Claude Code 加的介面。

【規則提醒】
- 你只能改：tools/**、data/questions/**、src/quiz/generators.js、src/audio/**、data/story/**、data/cooking.json、data/creatures.json、docs/antigravity-log.md，以及這次的 src/game/audio.js、src/game/cooking.js、src/ui/cookingUI.js、src/game/story.js、src/ui/storyUI.js。
- 只能透過規格九的介面和遊戲互動；不要改 src/main.js、src/game/modules.js 或其他 Claude Code 的檔案。缺介面就寫在紀錄裡，不要自己繞過去。
- 程式註解用繁體中文；畫面文字是給小六學生看的白話繁體中文。

【回報方式】
繁體中文白話，不貼程式碼：做了什麼、怎麼試（網址都用 http://localhost:8000）、檢查結果、請轉告 Claude Code 的事。
```

