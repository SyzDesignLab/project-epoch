# 永久專案交接

## 專案與目標
Project Epoch：React/Phaser 網頁遊戲，日式賽博龐克、多時代、暗黑霓虹、2D手繪、即時動作、探索、經營、製造、NPC隱藏劇情、未來玩家交易；學習開發，美術由使用者以 Flow 製作。

## 批次狀態
Batch 001–016 已合併，main d7179495c6eefafd8f13cd0a6d9c940700bd2302，CI 46289770151、Pages 46289770080 成功。Batch 017 分支 batch/017-blueprints-recipes，PR #17，僅使用者 Merge。預覽 https://syzdesignlab.github.io/project-epoch/ 。

## 本次內容
沿用既有 recipeDefinitions：石刀（石頭2、植物纖維1）、石斧（石頭2、木材1）、烤恐龍肉（恐龍肉1），各產出1，原始時代、追加材料欄1、允許自訂名稱（後兩者預留）。不新增或改平衡數值。core/recipes/operations.ts 純規則：inspectRecipe 依 knownRecipeIds、文明 unlockedEraIds（配方及圖紙使用時代）與永久背包圖紙/材料計數，材料跨堆疊、稀有度合計。claimPreviewBlueprint 僅 data/previewBlueprints.ts 白名單，未學習且未持有、文明符合時免費給1份不可交易類型圖紙；已領或已學不重複給，丟棄未學圖紙可再次領取，暫定開發預覽供應，非正式探索掉落/任務/市場。既有補給石斧圖紙可直接使用。learnRecipe 指定物品實例 ID，核對配方與圖紙關係、文明、未知/未學、持有，消耗1張圖紙並寫入 knownRecipeIds，同一 CAS 保存；不扣製造材料或貨幣、不產出成品。重複學習、無圖紙、錯誤實例與未解鎖文明拒絕；額外圖紙保留。UI工坊取代 placeholder（crafting 路由），三張配方卡、全部/已學/未學篩選、已學數量、持有/需求/缺少材料、學習/領取、錯誤與重讀存檔。重用 ItemIcon，石頭正式圖示，其他尚為符號。背包圖紙詳情指向工坊操作。無新增依賴或 schema 變更；現有 knownRecipeIds 已由 codec 與驗證保存；既有存檔及庫存無需重置。
Batch016 七張PNG已於main正確 public/assets 路徑，SHA256 CI 閘門保留。石頭圖示/四場景變體/兩障礙岩塊，碰撞不變；尚未人工畫面驗收。其他素材使用者逐一交付。現有探索960×540、4障礙9資源1迅猛龍、隨機seed；撤離100%、戰敗各物資50%向下取整、熟練度全保留、HP回滿、未結算資料僅記憶體。戰鬥數值與規則未改。

## 驗證與限制
前批166項通過。新增9項配方純測試與1項CAS測試；程式 commit 8bbd8dab 的 CI 46290719885 全成功：npm ci、typecheck、lint（2 warnings，0 errors）、test（21檔176項，新增10）、build、七張石頭PNG SHA256校驗。最新文件提交以PR Checks為準。人工驗收：既有角色（含舊石斧圖紙）、領取/學習/重讀、重複拒絕、丟棄後重新領取、材料跨堆疊與短缺、篩選、圖示與窄屏、失敗重試/多分頁。未進行實際瀏覽器/手機及使用者存檔操作。免費圖紙為預覽，正式來源及經濟未定；離線存檔不可信任為線上市場資產。既有React hooks lint警告、Vite大chunk、Actions runtime、格式檢查非CI閘門及敵人尋路技術債仍待處理。

## 下一批
使用者合併PR #17且 main CI/Pages成功後，Batch018物品製造：已學配方/文明/材料校驗、指定材料扣除與製成品發放同一CAS、數量/堆疊、創作者識別及預覽品質規則；自定義追加材料、概率失敗、品質及特殊效果順延019。不得提前開始。總37批。

## 文件索引
AGENTS.md、ROADMAP.md、CHANGELOG.md、README.md、docs/batches/batch-017.md、docs/design/GDD.md、HUD_ASSET_SPEC.md、docs/architecture/BLUEPRINTS_RECIPES.md、ASSET_PIPELINE.md、PROCEDURAL_MAP.md、EXPEDITION.md、COMBAT_MASTERY.md、ENEMY_AI.md、GAME_ENGINE.md、SAVE_SYSTEM.md、DATA_MODEL.md、ARCHITECTURE.md、GATHERING.md、INVENTORY.md。
