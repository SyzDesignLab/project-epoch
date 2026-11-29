# 永久專案交接

## 專案與目標
Project Epoch：React/Phaser 網頁遊戲，日式賽博龐克、多時代、暗黑霓虹、2D手繪、即時動作、探索、經營、製造、NPC隱藏劇情、未來玩家交易；學習開發，美術由使用者以 Flow 製作。

## 批次狀態
Batch001–017 已合併；main 13713df7062ea72fe7d1d6baa49347657962a378，CI 46291095454、Pages 46291095467 成功。Batch018 分支 batch/018-codex-blueprint-quality，PR #18，僅使用者 Merge。預覽 https://syzdesignlab.github.io/project-epoch/ 。

## 本次內容
使用者確認插入圖紙品質與圖鑑。recipe.blueprintRarity 為圖紙定義的正式品質：石刀common、烤肉uncommon、石斧rare；沿用原材料及產出。core/recipes/quality.ts 集中來源規則：普通/優良只寶箱，稀有只怪物，史詩/傳說/異常只NPC/任務/購買。grantBlueprint 檢查來源及文明後給圖紙，尚未接實際事件或支付，呼叫端須驗證事件資格；正式寶箱、怪物圖紙掉落、NPC、任務、商店未實作。既有三種免費領取保留為明示開發模擬，發放指定品質，高階禁止預覽領取。既有物品實例品質不改（舊common石斧等仍可學），圖鑑顯示配方定義品質而非舊實例品質；已學配方不重置。學習消耗指定圖紙1，knownRecipeIds 保存，製造未開放。
新增 codex 路由與底部導航，手機現有5欄排列成2×5。CodexPage 四頁物資（材料、消耗品、裝飾）、武器、裝備（工具、防具）、飾品（新增accessory模型，尚無實際飾品定義）；圖紙依產出分類，未學高階歸物資以免透露類型。共用背包格子、圖示、原生下拉樣式、搜尋及分類/稀有度篩選；只用顯示名稱搜尋。非圖紙依取得紀錄亮起，即使丟棄仍亮；圖紙只依 knownRecipeIds 亮起，不連帶解鎖成品。高階未學在圖鑑及工坊隱藏名/圖/材料等，顯示未知及品質；預留史詩、傳說、異常各一匿名格，並非實際配方或可取得物品，待作者新增真實配方取代；本地公開前端不是防劇透安全邊界，未來真實秘密需要伺服器。舊背包圖紙現有名稱不改。材料依曾取得品質顯示最高與各品質，未取得先標普通預覽。
GameState.discoveredItems 可選欄，記錄 definitionId + rarity 唯一配對；addItems 與 removeItems 記錄，codec補登目前背包、驗證已知ID/品質及不重複，schema2相容。探索僅確認結算並存檔後才解鎖保留的物資；既有已消耗/丟棄歷史無法復原，回復舊備份可能回退進度。圖鑑樹脂 item.resin（原始材料、普通、最大堆疊99）一次性測試按鈕領取1，依取得歷史防重複，即使已領舊測試補給也可取得；無正式採集點，未來配方用途待定，預設圖示。舊存檔兼容，無新增依賴，沒有實際修改使用者存檔。
既有石頭7張PNG校驗閘門保留；隨機地圖960×540、4障礙9資源1迅猛龍，結算撤離100%、戰敗每物資50%向下取整、熟練度全保留、HP回滿。未結算記憶體資料刷新可遺失。戰鬥/探索/材質數值不變。

## 驗證及限制
前批176項通過；本批新增8項 codex 測試，導航更新為10路由。程式 commit 104bab2a 的 CI 46293905660 全成功：npm ci、typecheck、lint（2 warnings，0 errors）、test（22檔184項，新增8）、build、七張石頭PNG SHA256校驗。最後文件提交以最新PR Checks為準。人工驗收：四頁及篩選、樹脂暗→領取亮→丟棄亮→重讀亮、重複拒絕、取得圖紙仍暗/學習才亮、未知格僅品質、舊存檔/手機/桌面、失敗重試與多分頁。未實際瀏覽器/手機或使用者存檔操作。飾品頁無正式物品，未取得普通標示及預留格為預覽；正式圖紙取得事件、掉率、經濟未定。既有React hooks lint、Vite大chunk、Actions runtime及尋路技術債待處理。

## 下一批
依使用者新增需求插入018，總38批；使用者合併PR #18且 main CI/Pages成功後，Batch019基礎製造（已學配方/文明/材料校驗、指定材料扣除及製成品發放同一CAS、數量/堆疊、創作者ID）；Batch020自訂材料、機率、品質與特殊效果。正式寶箱/怪物圖紙掉落/NPC/任務購買需後續各系統串接來源規則，不提前實作。

## 文件索引
AGENTS.md、ROADMAP.md、CHANGELOG.md、README.md、docs/batches/batch-018.md、docs/design/GDD.md、docs/architecture/CODEX.md、BLUEPRINTS_RECIPES.md、ASSET_PIPELINE.md、PROCEDURAL_MAP.md、EXPEDITION.md、COMBAT_MASTERY.md、ENEMY_AI.md、GAME_ENGINE.md、SAVE_SYSTEM.md、DATA_MODEL.md、ARCHITECTURE.md、GATHERING.md、INVENTORY.md。
