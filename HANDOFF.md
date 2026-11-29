# 永久專案交接

## 專案與目標

Project Epoch：React 網頁遊戲；學習開發，日式賽博龐克、多時代、暗黑霓虹、2D 手繪、即時動作、探索、經營、製造、NPC 隱藏故事與未來玩家交易。美術由使用者以 Flow 製作。

## 批次狀態

Batch 001–004 已合併；PR #4 最新 CI 46264861688 成功，main 基準 d533d0d191194fe12ffc27c3ff4086e85bbad6c2。Batch 005 分支 batch/005-character-and-preview。不得代替使用者 Merge；合併與 CI 以 GitHub 實況為準。

## 本次內容

新增角色頁、首次建立名稱驗證、crypto.randomUUID 本機角色 ID、初始生命與攻防、經驗、時代及貨幣顯示。首頁空槽引導建立；建立走既有 commitState 並只允許空槽。原 Batch 004 測試角色保持原 ID/資料，不自動覆寫。Character.appearance 為可選 outfitId 預留欄位，codec 保留且驗證；舊 schema 2 無此欄位仍可讀，沒有 schema 變更。外觀僅符號，尚無換裝或成長操作。

應使用者希望提前預覽，Batch 005 加入 .github/workflows/pages.yml；僅 main push 或 main 手動觸發，建置檢查通過後以官方 Pages Actions 部署 dist。Vite 相對 base 與 hash 路由已適用子路徑。Repo Settings > Pages > Build and deployment > Source 必須由使用者設成 GitHub Actions；連接工具無法確認或改此設定。預計網址 https://syzdesignlab.github.io/project-epoch/，尚未部署或驗證。正式上架與 PWA 留 Batch 035。

## 測試與限制

前批 43 項測試通過；本批新增角色驗證、UUID、初始狀態、外觀 codec、舊存檔相容測試及路由更新，無新增套件。尚未執行真實瀏覽器或 Pages 部署；程式 commit 517b6ef3 的 CI run 46265666592 全通過（npm ci、typecheck、lint、test、build），7 個測試檔共 56 項通過，本批新增 13 項。後續文件提交以最新 PR Checks 為準。既有格式檢查非 CI 閘門。存檔是瀏覽器同 origin 本機資料，localhost 與 Pages 不共享；可匯出匯入。UUID 非線上帳號授權，離線資料不可作可信交易資產。

## 下一批

確認 Batch 005 合併後才開始 Batch 006：背包與物品管理、堆疊規則、使用物品的後續契約及資料驗證，走 commitState 保存。Pages 若部署失敗須先檢查 Settings 與 workflow。

## 文件索引

AGENTS.md、README.md、ROADMAP.md、CHANGELOG.md、docs/design/GDD.md、docs/architecture/ARCHITECTURE.md、DATA_MODEL.md、SAVE_SYSTEM.md、PAGES_PREVIEW.md（架構目錄）、docs/batches/batch-005.md 及既有批次紀錄。
