# Batch 005 — Character & Development Preview

範圍：新角色名稱驗證與本機 UUID、原始時代初始狀態、角色頁與首頁引導、選用外觀欄位、舊存檔不自動覆寫、設定移除測試角色入口、GitHub Pages main-only 部署流程與文件。排除戰鬥、經驗獲取、換裝、雲端帳號、背包操作與正式發行。

驗收：npm ci、typecheck、lint、test、build；手動用空存檔建立角色、刷新確認 ID/名稱不變，設定頁匯出匯入，舊測試角色保留。手機與桌面導航九個入口。Pages 設定 GitHub Actions 並合併後驗證部署、子路徑資源、hash 路由與存檔。不得將尚未部署視為上線。

實際驗證：前批 CI 46264861688 成功；程式 commit 517b6ef3 的 CI 46265666592 全成功：npm ci、typecheck、lint、test（56 項，新增 13 項）、build。後續文件提交以最新 PR Checks 為準。未執行實際瀏覽器或 Pages 部署。新增外觀欄位選用，現有 v2 可讀；舊版應用會略過此新欄位，避免使用舊版覆寫新資料。無新增套件。

下一批：使用者 Merge 後才開始 Batch 006。
