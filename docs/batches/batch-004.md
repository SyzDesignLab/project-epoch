# Batch 004 — Save System

範圍：版本化 codec、合成 v1 遷移、IndexedDB 單槽、CAS、SaveService、啟動讀取、提交自動存檔、手動存檔、JSON 匯入匯出、錯誤提示、設定頁測試存檔入口及測試。排除正式角色建立、雲端同步、多槽、定時存檔與遊戲內容。

驗收：npm ci、typecheck、lint、test、build；人工以瀏覽器設定頁建立測試存檔，刷新頁面確認讀取，手動存檔、匯出、匯入，測試無效 JSON 不覆寫，兩分頁競爭後重新讀取。測試 codec、service、模擬 IndexedDB；未執行真實瀏覽器／手機測試。

實際驗證：前批 CI 成功，首輪 CI 46264669309（503f8b75）npm install、typecheck、lint、test、build 全通過，6 個測試檔共 43 項，新增 20 項。已提交 CI 生成的 lockfile 並恢復 npm ci；鎖定依賴後 CI 46264779683（8e3d7c56）全部成功：npm ci、typecheck、lint、test（43 項）、build。後續純文件提交仍以最新 PR Checks 為準。

下一批：使用者合併後才開始正式角色建立。
