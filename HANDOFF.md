# 永久專案交接

## 專案與目標
Project Epoch：React/Phaser 網頁遊戲，日式賽博龐克、多時代、暗黑霓虹、2D手繪、即時動作、探索、經營、製造、NPC隱藏劇情、未來玩家交易；學習開發，美術由使用者以 Flow 製作。

## 批次狀態
Batch001–019已合併；main 19a06706809a040c807de803032abc4440e33323，CI 46337456124、Pages 46337456174 成功。Batch020 分支 batch/020-advanced-crafting，PR #20，僅使用者 Merge。預覽 https://syzdesignlab.github.io/project-epoch/ 。

## 本次內容
保留Batch019基礎製造（100%普通、最多99組、低品質優先），另增單組進階製造。AdvancedCraftControls 折疊區、可選自訂名稱（trim/NFC、1–48字、配方允許）、自動或手動指定分堆數量、追加材料1、機率/效果/實際消耗預覽、確認失敗風險。core/crafting/advanced.ts 重新驗證已學配方、文明、庫存、精確需求、正整數、無重複ID、追加材料白名單與餘量、名稱；先驗證再抽一次，扣料與發放同一CAS；結果僅於成功存檔後顯示。實驗失敗消耗全部選定材料、無成品，不改貨幣及已學配方；技術存檔失敗則保留原提交狀態。重新嘗試技術失敗可重新抽取，離線存檔非可信任市場。
暫定品質分數為選定全部材料（含追加）的稀有度序位按數量加權平均向下取整，上限3。分數s；未追加機率 failure 5/common 55-8s/uncommon 25+3s/rare 12+3s/epic 3+2s；追加時 failure+3、common-10、uncommon+4、rare+3，epic不額外變動。總100。傳說及異常暫未開放製造；圖紙品質來源不變。追加材料資料在data/craftingModifiers.ts：石刀燧石攻擊+2/骨攻擊+1/樹脂耐久+5；石斧樹脂耐久+5/骨耐久+3/燧石耐久+2；烤肉莓果治療+5。成功必附指定效果，失敗無；效果只儲存顯示，不啟用裝備、攻擊、食用。成品保留craftedBy及名稱、品質、效果、正常堆疊、圖鑑歷史。無新依賴/schema變更，不改既有材料配方、使用者實際存檔。
前批圖鑑、樹脂測試、圖紙來源限制保留；正式寶箱/怪物圖紙/NPC獎勵/購買仍未接，匿名高階格非正式配方。Batch019 1920×1080渲染、960×540邏輯世界、2x相機、文字解析度2，實際畫質/點擊/手機效能未驗收；既有探索4障礙9資源1迅猛龍，撤離100%、戰敗各物資50%向下取整、熟練度全保留、HP回滿；未結算刷新可遺失。七張石頭PNG校驗保留。其他美術由使用者逐一交付。

## 驗證與限制
前批193項；新增8項進階測試及CAS測試，程式 commit fc451cf7 CI 46338504612 全成功：npm ci、typecheck、lint（2 warnings，0 errors）、test（25檔202項，新增9）、build、七張PNG SHA256。最後文件提交以最新PR Checks為準。人工驗收：學習配方、切換基礎/進階、手動拆分、追加與名稱、機率總和、確認取消、成功品質與效果、失敗扣料、存檔重讀、圖鑑、手機桌面、失敗/多分頁。未實際瀏覽器/手機及使用者存檔驗收。機率、失敗全損、追加規則、單組限制均為暫定平衡；未設保底/配方探索/交易/名稱審核/可信伺服器。既有React hooks、Vite chunk、Actions runtime及尋路技術債保留。

## 下一批
使用者合併PR #20且main CI/Pages成功後，Batch021 NPC商品交易（買賣規則、價格與庫存、貨幣及物品CAS），不提前開始。總38批；正式圖紙購買需符合來源政策。

## 文件索引
AGENTS.md、ROADMAP.md、CHANGELOG.md、README.md、docs/batches/batch-020.md、docs/design/GDD.md、docs/architecture/CRAFTING.md、ADVANCED_CRAFTING.md、CODEX.md、BLUEPRINTS_RECIPES.md、GAME_ENGINE.md、ASSET_PIPELINE.md、PROCEDURAL_MAP.md、EXPEDITION.md、COMBAT_MASTERY.md、ENEMY_AI.md、SAVE_SYSTEM.md、DATA_MODEL.md、ARCHITECTURE.md、GATHERING.md、INVENTORY.md。
