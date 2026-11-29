# 永久專案交接

## 專案與目標

Project Epoch：React 網頁遊戲；學習開發，日式賽博龐克、多時代、暗黑霓虹、2D 手繪、即時動作、探索、經營、製造、NPC 隱藏故事與未來玩家交易。美術由使用者以 Flow 製作。

## 批次狀態

Batch 001–005 已合併；PR #5 CI 46265783357、main CI 46265988739、Pages 46265988706 均成功。main 基準 c9ddf9782cc2d357d62e57924cbe89d286ea42ce。Batch 006 分支 batch/006-inventory；不得替使用者 Merge。CI、合併、部署以 GitHub 實況為準。

Pages 開發預覽：https://syzdesignlab.github.io/project-epoch/ 。已確認 Batch 005 部署工作成功及輸出 URL；未執行真實瀏覽器操作。每批 main 合併後由 Pages workflow 建置。

## 本次內容

src/core/inventory/operations.ts 提供不可變新增、拆分、移除、整理及堆疊相容性。相同定義、稀有度、名稱、製作者與效果（順序無關）才可堆疊；裝備 maxStack=1；新 ID 驗證前綴與單背包唯一。src/features/inventory 分 UI 與邏輯；InventoryPage 接入 App 的單一 save hook。24 格分頁（不是容量上限）、搜尋、分類/稀有度、詳情、拆分、合併、明確確認丟棄。mutateState 在已載入有效槽位與同步操作鎖內計算及 CAS 保存，成功才顯示新資料。

採集前提供一次性、玩家主動領取的開發預覽補給（8 類樣本）。GameState 新增可選 previewSuppliesClaimed: true，schema 2 舊檔可讀，codec 保留；同一交易同時寫入物品與標記。匯入較舊備份或修改離線資料可能重置標記，不是防作弊。無自動改寫舊角色、無裝備/消耗/製造/實際交易。無新增依賴。

## 測試與限制

前批 56 項測試通過。本批新增背包規則、領取標記、過濾及 codec 測試；程式 commit ff8666b9 的 CI 46266666664 全部成功：npm ci、typecheck、lint、test、build；8 個測試檔共 73 項通過，本批新增 17 項。後續純文件提交以最新 PR Checks 為準。未執行真實瀏覽器或觸控測試；格式檢查非 CI 閘門。單次新增最多 10000 件，24 格是顯示分頁而非容量；保留既有 1 MiB 存檔上限。正式經濟、容量與補給退場規則尚未定案；離線 ID/物資不可作可信交易資產。

## 下一批

確認 Batch 006 已合併後才開始 Batch 007：Phaser 2D 引擎整合與 React 場景生命週期、畫布及縮放、預留鍵盤/觸控、無正式美術。Batch 008 才做角色移動和碰撞。應先檢查 Batch 006 Pages 部署及 CI。

## 文件索引

AGENTS.md、README.md、ROADMAP.md、CHANGELOG.md、docs/design/GDD.md、docs/architecture/ARCHITECTURE.md、DATA_MODEL.md、SAVE_SYSTEM.md、PAGES_PREVIEW.md、INVENTORY.md（架構目錄）、docs/batches/batch-006.md 及既有批次紀錄。
