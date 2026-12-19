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
| 本機測試 | `python -m http.server <埠號>`，瀏覽器開 `http://localhost:<埠號>` |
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
- 電子書只有六上；六下電子書還沒確認有沒有。英語是學校自編，要等家長拍照。

---

## 3. 工作分拆（嚴格避免撞檔）

### 3.1 總原則

1. **每個檔案只有一個主人**。不是自己的檔案**只能讀，不能改**。
2. 需要對方改檔案時，不要自己動手：寫在自己的回報裡，請家長轉告。
3. **提交時只加自己的檔案**（`git add <自己的路徑>`），**禁止** `git add -A`、`git add .`、`git commit -a`。
4. **推送前一定先** `git pull --rebase origin main`；因為檔案不重疊，不會有衝突。萬一出現衝突，**停下來回報家長**，不要強制推送（禁止 `git push --force`）。
5. **Antigravity 使用另一個資料夾**：`E:\Block-Hunter-AG`（從 GitHub clone 同一個儲存庫）。兩邊不在同一個資料夾裡同時操作 git。
6. 本機測試埠號：Claude Code 用 **8000／8001**，Antigravity 用 **8002**。

### 3.2 Antigravity 負責

| 工作 | 內容 | 完成標準 |
|---|---|---|
| A1 六上前段題庫 | 國語康軒第1～2單元（第1～6課）、數學翰林第1～4單元、自然康軒第1～2單元、社會翰林第1～2單元。單元名稱以電子書目錄為準 | 每單元至少 15 題、五種題型都有、每題有解說、數學答案用 Python 驗算 |
| A2 數學動態題 | 為 A1 的數學單元各寫至少 1 個動態題產生器，加進 `UNIT_GENERATORS` | 每個產生器隨機跑 500 次，答案都正確、四個選項不重複 |
| A3 題庫產生程式支援六下 | 讓 `tools/make_questions.py` 每個單元可以指定冊次（六上／六下），六下題目編號用 `6b` | 舊的 218 題編號完全不變 |
| A4 背景音樂模組（M5.7 前半） | 依 3.4 的規格寫 `src/audio/music.js`，加上試聽頁 `tools/music-test.html` | 試聽頁每個情境都能播、切換有淡入淡出、主控台沒有錯誤 |
| A5 六下題庫、英語題庫 | 等家長提供六下電子書與英語照片（放在 `materials/`）再做 | 同 A1 |

**Antigravity 可以修改的檔案（只有這些）：**

- `tools/**`（題庫產生程式、試聽頁、測試腳本）
- `data/questions/**`（只能用 `make_questions.py` 產生，不可手改）
- `src/quiz/generators.js`
- `src/audio/**`（新資料夾）
- `docs/antigravity-log.md`（自己的工作紀錄）

### 3.3 Claude Code 負責

| 工作 | 內容 |
|---|---|
| C1 背景音樂接入（M5.7 後半） | ✅ 已完成（2026-12-19，`src/game/bgm.js`）：標題、白天、夜晚、雪原、熔岩、洞窟、魔物戰、憤怒都會切換；答題降音量；設定有音樂音量；切分頁暫停。`village` 等村莊做好再用 |
| C2 M5.6 家庭連線（一） | 開房間、房間碼加入、看到彼此、共用世界同步 |
| C3 M6 成長系統 | ✅ 已完成第一版（2026-12-19） |
| C4 M7 之後的里程碑 | 劇情、夥伴騎乘、料理村莊、其他三個區域與大型魔物 |
| C5 修 bug、文件 | README、規劃書、CLAUDE.md、本文件 |

**Claude Code 可以修改的檔案：** 除了 3.2 列給 Antigravity 的檔案以外的**全部檔案**（`src/` 其他部分、`data/` 的非題庫檔、`index.html`、`admin.html`、`firestore.rules`、`README.md`、`CLAUDE.md`、`docs/規劃書.md`、本文件、`.claude/` 等）。Claude Code **不改** `tools/**`、`data/questions/**`、`src/quiz/generators.js`、`src/audio/**`、`docs/antigravity-log.md`。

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
- 遊戲端（Claude Code）會用 `new MusicPlayer(game.audio.ensure())` 建立，決定什麼時候切換哪個情境、處理音量設定與存檔。

---

## 4. 給 Antigravity 的開工指令（整段複製貼上）

```text
你好，你要加入「方塊獵人：小六學習冒險」這個網頁遊戲專案，和另一位 AI（Claude Code）分工合作。家長全程用對話指揮、不看程式碼。

【第一步：準備資料夾】
1. 如果 E:\Block-Hunter-AG 不存在，執行 git clone https://github.com/PTWSKSHS/Block-Hunter.git E:\Block-Hunter-AG。已經存在就進去執行 git pull --rebase origin main。
2. 之後所有工作都在 E:\Block-Hunter-AG 進行，不要動 E:\Block-Hunter（那是 Claude Code 的資料夾）。

【第二步：先讀規則】
依序完整閱讀：HANDOFF_ANTIGRAVITY.md、CLAUDE.md、docs/規劃書.md。規則有衝突時以 CLAUDE.md 為準。特別注意：
- 你只能修改 HANDOFF_ANTIGRAVITY.md 第 3.2 節列出的檔案（tools/**、data/questions/**、src/quiz/generators.js、src/audio/**、docs/antigravity-log.md）。其他檔案只能讀。需要改別的檔案時，寫在回報裡請家長轉告 Claude Code。
- 第 3.4 節的對接規格不可擅自修改。
- 課本、電子書、考卷的原文絕對不能寫進儲存庫，題目要依單元重點改寫成原創題。

【第三步：工作內容（依序）】
A1 六上前段題庫：國語康軒第1～2單元、數學翰林第1～4單元、自然康軒第1～2單元、社會翰林第1～2單元。電子書在 C 槽（康軒：C:\康軒電子教科書\，單元目錄在 Resource\SystemResource\knsh_book\SystemResource\Config\config_page.json；翰林：C:\翰林電子教科書\115翰林國小{數學,社會}6上-{1,2}\resources\app\entry\ebook\files\教學資源\）。仿照 tools/ 裡現有的 q_*.py 寫法新增題目，每單元至少 15 題、每題都有解說，數學答案用 Python 驗算，自然與社會不確定的知識點上網查證。
A2 為 A1 的每個數學單元在 src/quiz/generators.js 加至少 1 個動態題產生器，並登記到 UNIT_GENERATORS。
A3 讓 tools/make_questions.py 每個單元可以指定冊次（6上／6下，六下編號用 6b），舊題目編號完全不能變。
A4 依第 3.4 節規格三寫 src/audio/music.js 背景音樂模組，並做 tools/music-test.html 試聽頁（每個情境一個按鈕，可調音量、可測試答題降音量）。

【第四步：完成後自己測試驗證】
1. 執行 python -I tools/make_questions.py data/questions，必須通過格式檢查，並確認舊的 218 題編號沒有變。
2. 每個動態題產生器用 node 隨機跑 500 次，檢查答案正確、選項不重複。
3. 在 E:\Block-Hunter-AG 執行 python -m http.server 8002，用瀏覽器開 http://localhost:8002 開始新冒險，挖謎題礦或放大絕招確認新題目會出現、主控台沒有錯誤；開 http://localhost:8002/admin.html 確認新單元出現在勾選樹。
4. 開 http://localhost:8002/tools/music-test.html 逐一試聽每個情境，確認切換有淡入淡出、主控台沒有錯誤。
5. 全部通過才提交：只用 git add 加入自己負責的檔案（禁止 git add -A、git add .、git commit -a），提交訊息用繁體中文；推送前先 git pull --rebase origin main，有衝突就停下來回報，禁止強制推送。
6. 把做了什麼、測試結果、遇到的問題寫進 docs/antigravity-log.md（附日期），一起提交。

【回報方式】
只用繁體中文白話回報給家長，不要貼程式碼。內容包含：完成了哪些工作、每個單元出了幾題、測試結果（通過／沒通過及原因）、需要家長決定或提供的事、需要轉告 Claude Code 的事。一次做完一項就回報一次。
```
