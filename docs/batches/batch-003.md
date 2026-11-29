# Batch 003 — Core Game Data Model

目標：建立可被存檔、背包、戰鬥與製造共用的純 TypeScript 資料模型，不依賴 React 或 Phaser。範圍為 IDs、character、civilization、item、recipe、GameState、catalog、資料驗證、樣本資料與測試。排除遊戲操作、存檔、網路、實際平衡與正式素材。

驗收：npm ci、npm run typecheck、npm run lint、npm test、npm run build；測試驗證定義引用、重複 ID、初始狀態、堆疊限制、稀有度、附加效果、角色屬性、文明與配方資料錯誤。既有 UI 不連接樣本資料，保持導覽預覽。

實際驗證：Batch 002 CI 46261815730 成功；本批未執行本機 npm 或瀏覽器測試，CI run 46263600652 全部成功（npm ci、typecheck、lint、test、build），3 個測試檔共 23 項通過，本批新增 19 項；程式 SHA 96a0d724。後續純文件提交以最新 PR Checks 為準。尚無全域 ID 生成、完整 JSON 存檔解析、交易權威、防作弊或製造運算。

下一批：使用者合併後才開始 Batch 004 存檔與遷移。
