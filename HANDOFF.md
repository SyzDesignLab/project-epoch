# 永久專案交接

## 專案與目標
Project Epoch：React 網頁遊戲；學習開發，日式賽博龐克、多時代、暗黑霓虹、2D 手繪、即時動作、探索、經營、製造、NPC 隱藏故事與未來玩家交易。美術由使用者以 Flow 製作。

## 批次狀態
Batch 001–008 已合併；PR #8 CI 46270766233、main CI 46271436269、Pages 46271436307 均成功。main 基準 263f1feb6fe504734901f1d91f67ab162dc82e46。Batch 009 分支 batch/009-gathering-and-joystick，PR #9。僅使用者 Merge；CI、合併、部署以 GitHub 實況為準。預覽 https://syzdesignlab.github.io/project-epoch/ 。

## 本次內容
使用者截圖顯示原方向鍵只有右箭頭可見、返回據點文字連結不夠明顯；未在真實瀏覽器重現根因。以固定圓形佈局 VirtualJoystick 取代原方向鍵格線（沿用 DirectionControls.tsx 檔案），支援八方向、22% 死區、拇指位移限制、pointer capture、取消、失焦、visibilitychange、放手回中。保留 WASD/方向鍵，速度仍固定 180 px/s，非類比速度。探索頁上下皆新增清楚的返回據點按鈕式連結。
綠色大圓為原有不可穿越碰撞障礙；另新增六個暫時資源標記（木材 2 處各 3、石頭 2 處各 4、植物纖維 2 處各 3）。src/data/resourceNodes.ts 為資料定義，game/systems/gathering.ts 檢查原始時代、距離 70 邏輯 px、可行走位置及耗盡狀態，透過 addItems 更新背包。ResourceEntity 渲染圖示/文字、近距離高亮及耗盡淡化。SceneBridge 傳玩家位置及附近 ID，React 只在鄰近狀態變更時更新，E/按鈕由 React 發動 mutateState 單一 CAS 寫入。採集結果及耗盡標記原子保存，失敗不發放也不耗盡。探索仍重置玩家位置，沒有採集動畫、工具要求、敵人或正式美術。

## 存檔與規則
GameState 新增選用 gatheredResourceIds（resource.* 唯一字串，允許後續資源 ID），codec 保留，schema 2 舊檔缺欄仍可讀。每資源點在目前角色存檔中只能採一次；離開、刷新不重生。重生/探索副本與資源供應為後續設計，暫定規則並非最終經濟。匯入舊備份/手改離線存檔可重置標記，不是防作弊；舊版應用可能捨棄新欄位，不應降版覆寫。無新增套件。

## 測試與限制
前批 101 項通過；本批新增搖桿方向、死區、限制與採集範圍、耗盡、獎勵、存檔測試；程式 commit d06d0751 的 CI 46272369019 全部成功：npm ci、typecheck、lint、test、build，13 個測試檔共 118 項通過，新增 17 項（採集 7、搖桿 10）。最後純文件提交以最新 PR Checks 為準。未執行真實瀏覽器及手機觸控驗收；Vite chunk >500 kB 警告與格式檢查非 CI 閘門仍需處理。使用者現有存檔未被操作。

## 下一批
確認 PR #9 已合併、main CI 與 Pages 成功後，Batch 010 原始時代內容與物資：擴充資料驅動內容、採集供應/重生或新探索場景規則、原始物資平衡。正式敵人 AI 仍 Batch 011。不要提前開始下一批。

## 文件索引
AGENTS.md、README.md、ROADMAP.md、CHANGELOG.md、docs/design/GDD.md、docs/architecture/ARCHITECTURE.md、DATA_MODEL.md、SAVE_SYSTEM.md、PAGES_PREVIEW.md、INVENTORY.md、GAME_ENGINE.md、GATHERING.md、docs/batches/batch-009.md。
