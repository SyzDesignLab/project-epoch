# Batch 002 — Game Shell

範圍：響應式介面、八個頁面入口、設計 tokens、鍵盤操作及導航測試。排除：真實角色資料、背包、製造、戰鬥、交易、正式美術及部署。

驗收：npm run typecheck、npm run lint、npm test、npm run build。手動驗收：320px 與 1280px 檢查無水平溢出；八個入口可切換，重新整理與返回保留 hash，未知 hash 回首頁；Tab 可到達跳至內容、導航、入口，切換後主要內容取得焦點。每頁明確顯示開發預覽。

實際驗證：前批 PR CI 成功。本批未執行本機 npm（網路不可用）或瀏覽器測試，首次 CI run 46261511084 安裝及 lockfile 生成成功，typecheck 因 useRoute 型別過寬出現兩個 TS2322。已修正為明確 RouteId 型別；已提交 CI 生成的 lockfile（驗證 JSON 與版本），移除暫時輸出步驟並改用 npm ci。修正後程式版本 025e7b2 的 CI run 46261737656 全部成功（npm ci、typecheck、lint、test、build）；後續純文件提交仍以最新 PR Checks 為準。

下一批：使用者合併後才開始 Batch 003。
