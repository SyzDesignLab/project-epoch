# 永久專案交接

## 專案與目標
Project Epoch：React/Phaser 網頁遊戲，日式賽博龐克、多時代、暗黑霓虹、2D手繪、即時動作、探索、經營、製造、NPC隱藏劇情、未來玩家交易；學習開發，美術由使用者以 Flow 製作。

## 批次狀態
Batch001–018已合併；main 88d0c1b729fe16d37b284e3776ca676477442259，CI 46294281628、Pages 46294281682 成功。Batch019 分支 batch/019-crafting-hd-render，PR #19，僅使用者 Merge。預覽 https://syzdesignlab.github.io/project-epoch/ 。

## 本次內容
core/crafting/operations.ts 基礎製造：inspectCraft檢查已學配方、文明（配方/圖紙/成品使用時代）、庫存與最大組數；planCraft 依材料定義、低品質優先、同品質依背包順序跨堆疊扣料，列出實例ID/品質/數量；craftItems重新檢查有效狀態及整數組數，先純函式扣料再發放，既有CAS一次保存，失敗不變更已提交庫存，重複舊存檔寫入拒絕。每次最多99組且符合addItems上限；石刀2石+1纖維、石斧2石+1木、烤肉1恐龍肉，各產出1。暫定100%成功、普通品質、無附加效果、craftedBy為角色ID；成品依既有堆疊相容性，裝備單件，消耗品同製作者可堆疊。發放自動記錄圖鑑，學圖紙不解鎖成品。CraftControls 顯示數量、±10、最大、預計扣除品質及數量、確認後自動保存。沒有手動指定材料堆疊、自訂名稱、追加材料、品質機率、製造失敗、裝備/食用效果或正式交易；留待後續。未更改使用者實際存檔、無新依賴/schema版本變更。
使用者反映畫面放大模糊：原Phaser畫布960×540固定FIT，改1920×1080 backing buffer、camera 2x zoom且centerOn原世界中心(480,270)，文字texture resolution 2、平滑取樣，世界仍960×540、原速度/碰撞/採集/敵人/結算不變。此為固定2x第一步，不是依裝置DPR自適應或4K，超大放大仍會模糊，像素數4倍可能增加GPU負荷。尚未真實桌面/手機驗證視覺、效能及點擊座標，測試僅純數值契約；若失配須原批修正。正式大地圖、鏡頭跟隨、HUD及其餘美術待後續。
Batch018 圖鑑四頁物資/武器/裝備/飾品（無正式飾品），discoveredItems記錄definitionId+rarity並補登目前背包，舊檔已失去歷史不能復原，圖紙依knownRecipeIds才亮，史詩以上未知格（匿名預留非正式物品），公開前端非安全保密。樹脂一次性測試1。圖紙石刀普通、烤肉優良、石斧稀有；普通優良寶箱、稀有怪物、高階NPC/任務/購買，grantBlueprint政策已建，實際事件及支付未接，三張低階免費預覽保留、舊實例品質不改。Batch016石頭七張PNG校驗保留，其他素材使用者逐一交付。
隨機世界960×540、4障礙9資源1迅猛龍；撤離100%、戰敗每物資50%向下取整、熟練度全保留、HP回滿、未結算刷新可能遺失。既有React hooks、Vite chunk、Actions runtime及尋路技術債仍存在。

## 驗證與限制
前批184項，本批新增7製造、1渲染契約、1 CAS測試。程式 commit f603365d CI 46337056219 全成功：npm ci、typecheck、lint（2 warnings，0 errors）、test（24檔193項，新增9）、build、七張石頭PNG SHA256校驗。最終文件提交以最新PR Checks為準。人工驗收：三配方、低品質先扣、跨堆疊、最大組數/無效輸入、失敗重試與多分頁、製作者ID、圖鑑與重讀；瀏覽器不同大小/縮放、手機DPR、同seed地形完整、指標四角中心對位、移動/碰撞/戰鬥/採集、GPU效能。未實際瀏覽器/手機測試。

## 下一批
使用者合併PR #19且main CI/Pages成功後，Batch020進階製造：自訂名稱、選擇材料與追加材料、品質與特殊效果、失敗機率及明確風險；不可提前開始。總38批；正式圖紙來源後續串接。

## 文件索引
AGENTS.md、ROADMAP.md、CHANGELOG.md、README.md、docs/batches/batch-019.md、docs/design/GDD.md、docs/architecture/CRAFTING.md、CODEX.md、BLUEPRINTS_RECIPES.md、GAME_ENGINE.md、ASSET_PIPELINE.md、PROCEDURAL_MAP.md、EXPEDITION.md、COMBAT_MASTERY.md、ENEMY_AI.md、SAVE_SYSTEM.md、DATA_MODEL.md、ARCHITECTURE.md、GATHERING.md、INVENTORY.md。
