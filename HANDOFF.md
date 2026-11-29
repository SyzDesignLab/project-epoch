# 永久專案交接

## 專案與目標
Project Epoch：React 網頁遊戲；學習開發，日式賽博龐克、多時代、暗黑霓虹、2D 手繪、即時動作、探索、經營、製造、NPC 隱藏故事與未來玩家交易。美術由使用者以 Flow 製作。

## 批次狀態
Batch 001–007 已合併；PR #7 CI 46268937503、main CI 46269194178、Pages 46269194165 均成功。main 基準 754e7bf6e29a3657ea1851af1da1115f868b90ef。Batch 008 分支 batch/008-movement-and-local-reset。僅使用者 Merge；CI、合併、部署以 GitHub 實況為準。預覽 https://syzdesignlab.github.io/project-epoch/ 。

## 本次內容
Phaser 玩家實體 PlayerEntity 使用已載入角色名稱、幾何圓形及方向標記；探索需有效角色。src/game/systems/movement.ts 純移動、斜向正規化、180 邏輯 px/s、100ms delta 上限、4px 子步進、軸分離圓形障礙碰撞與世界邊界。障礙與半徑集中 primitiveTerrain.ts。GameViewport 持有按鍵及觸控來源 Map，畫布聚焦後 WASD/方向鍵、方向按鈕可長按與多指；失焦、visibilitychange、pointercancel/丟失 capture、卸載清除。SceneBridge 讀取輸入，不逐幀更新 React。點擊座標檢視保留。每次進入由中心出生點開始，位置不存檔；未加入採集、戰鬥、行走動畫、正式素材。

依使用者詢問新增設定頁本機角色重置：訪客模式不是帳號登入，IndexedDB 單槽自動讀取。ResetCharacterPanel 提供匯出備份提醒、開啟確認、輸入「刪除」後才允許執行。SaveService.resetCharacter 僅有效槽位，透過同交易 CAS 將指定記錄刪除，成功才回空槽；失敗保留原檔，跨分頁衝突需重新讀取。可再建角色或匯入備份。不刪除其他網站資料、不自動刪除玩家存檔。無 schema 變更、無新套件、無帳號或雲端；正式帳號仍 Batch 026。建立角色畫面仍為暫時符號，角色立繪與 sprite 資產規格後續確認。

## 測試與限制
前批 87 項通過；本批新增純移動、存檔 reset 與模擬 IndexedDB CAS 刪除測試，程式 commit 23bb8fff 的 CI 46270601426 全部成功：npm ci、typecheck、lint、test、build，11 個測試檔 101 項成功，新增 14 項（移動 10、save reset 3、IndexedDB CAS 1）。最後純文件提交以最新 PR Checks 為準。尚未執行真實瀏覽器/觸控/畫布驗收；既有 Vite chunk >500 kB 警告及格式檢查非 CI 閘門保留。移動採自訂純 TS 碰撞，非 Arcade Physics；日後複雜物理需求再評估。

## 下一批
使用者合併且確認 CI 後 Batch 009 地圖互動與資源採集：資料驅動資源點、近距離判定、互動控制、與背包/存檔原子提交、資源重複領取規則及測試。先確認本批 Pages 部署。不提前進入 Batch 010。

## 文件索引
AGENTS.md、README.md、ROADMAP.md、CHANGELOG.md、docs/design/GDD.md、docs/architecture/ARCHITECTURE.md、DATA_MODEL.md、SAVE_SYSTEM.md、PAGES_PREVIEW.md、INVENTORY.md、GAME_ENGINE.md、docs/batches/batch-008.md。
