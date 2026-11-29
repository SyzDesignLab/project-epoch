# 永久專案交接

## 專案與目標

Project Epoch：React 網頁遊戲，學習程式與遊戲開發；日式賽博龐克、多時代、暗黑霓虹、2D 手繪、即時動作、探索、經營、製造、NPC 隱藏故事及未來玩家交易。美術由使用者使用 Flow 製作。

## 批次狀態

Batch 001 PR #1 已合併（1c00b35608d60ca75467d7ec44e185d23a4f2f96），PR CI run 46260484910 成功。Batch 002 分支 batch/002-game-shell，合併與檢查結果以 GitHub 實況為準。不得代替使用者 Merge。

## 本次內容

八個頁面入口與 hash 導航、桌面側欄／手機底部導航、焦點與鍵盤操作、暗黑霓虹 tokens、首頁和預留系統頁。src/app/navigation.ts 為路由清單，useRoute.ts 訂閱 hashchange；components/layout、components/ui、pages、styles 各自分層。沒有實際玩家資料、存檔、戰鬥或交易。設計為暫定 UI，未使用正式素材。

## 測試與限制

Batch 001 CI 已通過。本批新增導航規則測試；本機無 npm 網路，未執行本機建置或瀏覽器測試。本批以 PR CI 結果為準。首次 CI run 46261511084 安裝成功，但 useRoute 回傳型別推論過寬造成 TS2322；已明確指定 RouteId 修正。已取回 CI 實際生成的 package-lock.json 並檢查 JSON 版本與 React 依賴，移除暫時輸出步驟、CI 改用 npm ci。修正後程式版本 025e7b2 的 CI run 46261737656 全部成功（npm ci、typecheck、lint、test、build）；後續純文件提交仍以最新 PR Checks 為準。格式檢查非 CI 閘門，先前格式技術債仍存在。手機觸控、實際視覺與無障礙仍需人工驗收。

## 下一批

本批合併後，Batch 003 核心遊戲資料模型：物品定義／實例、文明、角色等型別及資料規則；先確認本批檢查與 lockfile。不得開始未合併的下一批。

## 文件索引

AGENTS.md、README.md、ROADMAP.md、CHANGELOG.md、docs/design/GDD.md、docs/architecture/ARCHITECTURE.md、docs/batches/batch-001.md、docs/batches/batch-002.md。
