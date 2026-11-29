# 永久專案交接

## 專案與目標

Project Epoch：React 網頁遊戲；學習開發，日式賽博龐克、多時代、暗黑霓虹、2D 手繪、即時動作、探索、經營、製造、NPC 隱藏故事與未來玩家交易。美術由使用者以 Flow 製作。

## 批次狀態

Batch 001 PR #1、Batch 002 PR #2 已合併；Batch 002 最新 CI 46261815730 成功，main 基準 1d16f6cede7addcaae95feeeecda7bcfa2743587。Batch 003 分支 batch/003-core-data-model；不得代替使用者 Merge，合併與 CI 以 GitHub 實況為準。

## 本次內容

src/core/model 提供 ID、角色、物品定義／實例、文明、配方、核心 GameState 與 Catalog。src/core/validation 提供 authored catalog 及未知 runtime state 的欄位與關聯檢查。src/data 提供六個暫定時代、五種材料、三種產物及其圖紙與配方樣本。tests/gameModel.test.ts 測試正常及錯誤資料。既有 UI 保持預覽，版本 0.0.3；尚未連接遊戲資料到 UI。樣本數值、時代順序均非最終玩法。

## 測試與限制

本批未執行本機 npm 或瀏覽器測試；程式版本 96a0d724 的 PR CI run 46263600652 全部成功（npm ci、typecheck、lint、test、build），共 3 個測試檔、23 項測試通過，其中 19 項為本批新增。純文件後續提交以最新 PR Checks 為準。既有格式檢查非 CI 閘門。驗證器檢查資料規則與關聯，不是完整存檔解析器或資產授權。ID 檢查格式及單一 inventory 唯一性，並非全域唯一性保證。線上市場必須由後端生成／驗證資產與交易。尚無背包操作、製作機率、存檔、戰鬥或交易。

## 下一批

確認 Batch 003 合併後才開始 Batch 004：持久化存檔、讀檔、schema version、遷移與損毀資料處理。沿用 GameState 與 validateGameState，定義明確版本邊界，不能把離線資料當成可信交易資產。

## 文件索引

AGENTS.md、README.md、ROADMAP.md、CHANGELOG.md、docs/design/GDD.md、docs/architecture/ARCHITECTURE.md、docs/architecture/DATA_MODEL.md、docs/batches/batch-001.md、batch-002.md、batch-003.md（均位於 docs/batches）。
