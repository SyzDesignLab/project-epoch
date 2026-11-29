# Batch 001 — Project Foundation

範圍：初始化 React、TS strict、Vite、最小啟動頁、品質工具、單元測試、CI、永久文件。排除：遊戲內容、Phaser、資料庫、部署、玩家交易。

驗收：npm install、npm run typecheck、npm run lint、npm test、npm run build；本機 npm run dev 顯示 Project Epoch。格式工具可執行 npm run format:check。

實際驗證：提交前未執行 npm 指令；等待 PR CI。缺少生成的 lockfile，需補齊後使用 npm ci。格式檢查不在本次 CI 閘門。不得將此文件視為測試通過證明。

下一批須等待使用者合併，並先確認本批品質問題已處理。
