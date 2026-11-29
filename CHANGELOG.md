# Changelog

## 0.0.9 — Batch 009 (proposed)

- 八方向虛擬搖桿、返回據點按鈕式連結。
- 六個資源點、近距離採集、背包及耗盡狀態自動存檔。
- 舊存檔相容；待 CI 及使用者合併。

## 0.0.8 — Batch 008 (merged)

- 可操控玩家實體、WASD/方向鍵、觸控方向按鈕、斜向正規化及障礙/邊界碰撞。
- 本機角色刪除及重建：備份提醒、文字確認、原子刪除與錯誤保護。
- 無存檔 schema 變更或新增依賴；程式 CI 全通過（101 項），PR #8 已合併，PR/main CI 與 Pages 成功。

## 0.0.7 — Batch 007 (merged)

- 背包物品懸浮視窗、手動數量與 ±10、識別資訊說明及篩選箭頭內縮。
- Phaser 3.90.0、原始時代測試場景、React 生命週期與座標橋接。
- 首輪 CI 全通過（87 項測試），已鎖定 Phaser 依賴；鎖定依賴後 CI 再次全部通過（87 項測試），PR #7 已合併，PR/main CI 與 Pages 成功。

## 0.0.6 — Batch 006 (merged)

- 背包格子、搜尋、分類/稀有度篩選與物品詳情。
- 新增、拆分、移除、相容堆疊整理與自動存檔。
- 一次性開發預覽補給、舊存檔相容及測試。
- 程式 CI 全部成功（73 項測試），PR #6 已合併，PR/main CI 與 Pages 部署成功。

## 0.0.5 — Batch 005 (merged)

- 角色建立、名稱驗證、本機 UUID、角色屬性頁與首頁引導。
- 選用外觀欄位、舊存檔相容及自動保存。
- 提前加入 GitHub Pages 開發預覽工作流，已設定與合併，Pages 46265988706 部署成功。
- 程式 CI 全通過（56 項測試），PR #5 已合併，PR 與 main CI 通過。

## 0.0.4 — Batch 004 (merged)

- 版本化存檔 codec、合成舊版遷移、IndexedDB 單槽與原子衝突保護。
- 啟動讀取、提交即自動存檔、設定頁手動存檔、JSON 匯入匯出。
- 錯誤處理、測試角色入口、codec/service/模擬 IndexedDB 測試。
- 首輪 CI 全通過（43 項測試）；已補齊 lockfile，鎖定依賴後 npm ci 與全部 CI 檢查再次成功，PR #4 已合併，最新 CI 成功（43 項測試）。

## 0.0.3 — Batch 003 (merged)

- 角色、文明、物品定義與實例、配方及 GameState 核心模型。
- 資料驅動樣本 catalog、關聯驗證與錯誤資料測試。
- 更新技術架構、資料模型、永久交接與批次紀錄。
- PR #3 已合併，最新 CI 成功（23 項測試）。

## 0.0.2 — Batch 002 (merged)

- 響應式遊戲框架、八個頁面入口、hash 導航與焦點管理。
- 暗黑霓虹設計 tokens、共用 Panel、布局元件及預留頁。
- 新增導航單元測試、lockfile、npm ci 與交接紀錄。
- PR #2 已合併，最新 CI 成功。

## 0.0.1 — Batch 001 (merged)

- React / TypeScript / Vite 工程基礎與測試頁。
- ESLint、Prettier、Vitest、GitHub Actions CI 設定。
- 永久交接、開發規則、企劃、架構與路線文件。
- PR #1 已合併，CI 成功。
