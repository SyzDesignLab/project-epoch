# 永久專案交接

## 專案與目標

Project Epoch：React 網頁遊戲，學習程式與遊戲開發；日式賽博龐克、多時代、暗黑霓虹、2D 手繪、即時動作、探索、經營、製造、NPC 隱藏故事及未來玩家交易。

## 目前批次

Batch 001 工程基礎，分支 batch/001-project-foundation。前一批：無。合併狀態請查 GitHub PR，不得以本檔推定已合併。main 初始 README 是空 Repo 啟動 PR 流程的唯一例外。

## 本次內容

React、TypeScript strict、Vite、ESLint、Prettier、Vitest、CI 設定及最小啟動畫面。src/app 為介面、src/core 為共用規則入口、src/styles 為樣式；tests 為基礎測試。尚無遊戲功能。

## 測試與限制

已撰寫測試及 CI；建立時尚未執行 npm 安裝、型別、lint、測試、建置。以 PR Checks 實際結果為準。未生成 package-lock.json，現用固定直接套件版本及 npm install，仍有傳遞依賴漂移風險。應在驗收前或本批修正時提交真正生成的 lockfile，切換 npm ci。格式檢查指令已提供，未列為本次 CI 閘門。

## 下一批

確認 Batch 001 合併後，Batch 002 遊戲介面框架與響應式版面：手機與桌面布局、導航、設計 tokens、鍵盤操作；不實作遊戲經濟與戰鬥。若本批檢查失敗先修正。

## 文件索引

AGENTS.md、README.md、ROADMAP.md、CHANGELOG.md、docs/design/GDD.md、docs/architecture/ARCHITECTURE.md、docs/batches/batch-001.md。
