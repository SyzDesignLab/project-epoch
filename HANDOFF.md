# 永久專案交接

## 專案與目標

Project Epoch：React 網頁遊戲；學習開發，日式賽博龐克、多時代、暗黑霓虹、2D 手繪、即時動作、探索、經營、製造、NPC 隱藏故事與未來玩家交易。美術由使用者以 Flow 製作。

## 批次狀態

Batch 001–003 已合併；PR #3 最新 CI 46263730202 成功，main 基準 a5f4ae4dee4521d156c741a4509f1a7321095dae。Batch 004 分支 batch/004-save-system。不得代替使用者 Merge；合併與 CI 以 GitHub 實況為準。

## 本次內容

src/core/save 定義版本化 JSON codec、SaveRepository 與 SaveService；src/services/save 提供 IndexedDB 單槽與交易內 compare-and-swap；src/features/save/useLocalSave.ts 於 App 啟動讀檔，提供 commitState 自動存檔入口、手動存檔、匯入匯出、衝突與錯誤提示；設定頁可建立測試角色並自動存檔。資料版本 2，版本 1 是測試用的假設舊格式（未有正式舊存檔）。讀取舊檔不自動覆寫。保留損毀字串原檔，只有明確確認匯入才可替換。暫定單槽、1 MiB UTF-8 上限、離線本機資料；不可信任為線上資產。

## 測試與限制

前批 23 項測試通過。本批新增 codec、service、fake-indexeddb 模擬交易測試；首輪 CI 46264669309（503f8b75）npm install、typecheck、lint、test、build 全通過，6 個測試檔 43 項成功，本批新增 20 項。已提交 CI 實際生成的 lockfile（fake-indexeddb 6.2.2，僅開發依賴），移除輸出並恢復 npm ci；鎖定依賴後 CI 46264779683（8e3d7c56）全部成功：npm ci、typecheck、lint、test（43 項）、build。後續純文件提交仍以最新 PR Checks 為準。尚未執行本機或真實瀏覽器驗收；模擬 IndexedDB 不能取代手機／瀏覽器測試。沒有雲端、多人角色、定時／離頁存檔；未來遊戲變更需呼叫 commitState，只有持久化成功才提交狀態。格式檢查仍非 CI 閘門。

## 下一批

確認 Batch 004 合併後，Batch 005 角色建立與屬性：以 SaveService／useLocalSave 的已載入狀態為基礎，設計正式角色建立與名稱驗證、唯一 ID、角色頁及屬性顯示，移除或明確區隔測試角色入口。不得自動覆寫既有玩家存檔。

## 文件索引

AGENTS.md、README.md、ROADMAP.md、CHANGELOG.md、docs/design/GDD.md、docs/architecture/ARCHITECTURE.md、DATA_MODEL.md、SAVE_SYSTEM.md（架構目錄）、docs/batches/batch-004.md 及既有批次紀錄。
