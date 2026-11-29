# 永久專案交接

## 專案與目標
Project Epoch：React/Phaser 網頁遊戲，日式賽博龐克、多時代、暗黑霓虹、2D手繪、即時動作、探索、經營、製造、NPC隱藏劇情、未來玩家交易。學習開發，美術由使用者以 Flow 製作。

## 批次狀態
Batch 001–013 已合併，main 52db3c8228662c6c970cd00ef52da8ef3edf65b3，main CI 46281379908、Pages 46281379909 成功。Batch 014 分支 batch/014-expedition-settlement，PR #14。僅使用者 Merge；預覽 https://syzdesignlab.github.io/project-epoch/ 。

## 本次內容
game/systems/expedition.ts：每次進入獨立記憶體探索，9資源點各一次，採集與擊敗迅猛龍（恐龍肉4、恐龍骨2）僅加入當次探索背包，無永久即時發放。舊 gatheredResourceIds 不再控制本場景，但保留舊存檔欄位與原物資。撤離或HP0鎖定結果、暫停場景，ExpeditionPanel顯示取得/保留/損失/四項熟練度成長。玩家確認後單一CAS將物資加入永久背包、熟練度逐項max、HP回滿；撤離100%，戰敗每種物資50%向下取整（3→1、1→0），熟練度全保留，原有背包不扣除。數值為暫定提案，未經正式平衡確認。取消手動熟練度保存與全區手動刷新，重進新副本資源及敵人重置。結算失敗保留待結算記憶體、重試/重讀可用，UI防連點及CAS拒絕過期寫入；無持久結算ID與探索恢復。刷新/歷史返回/關閉/崩潰可失去未結算成果，beforeunload僅盡力提示；探索隱藏一般導覽、結算後返回據點，錯誤頁允許放棄。無新增套件、無schema變更，未操作使用者真實存檔。
敵人新增橘色蓄力進度條，500ms蓄力中接近填滿時單按放開Ctrl或手機閃避；免傷200ms須涵蓋實際命中，當前或閃避起點可命中才加點。原判定維持。使用者詢問石頭圖案：Batch013僅文件未導入；本批仍幾何圖形，原圖未改/上傳。可在核心功能完成期間逐步導入素材，不必全部等032；建議先取得透明圖示/場景sprite，正式HUD與資產規格見 HUD_ASSET_SPEC.md。

## 驗證與限制
前批150項測試成功。本批新增6項純結算與1項CAS保存測試，初次 CI 46282255970 因測試識別碼型別錯誤失敗，已修正。程式 commit 9c6934a3 的 CI 46282470317 全通過：npm ci、typecheck、lint、test、build；18 個測試檔共 157 項通過（新增7）。最後文件提交以最新 PR Checks 為準。未進行真實手機/瀏覽器驗收；Vite大chunk、格式檢查非CI閘門、敵人無完整尋路仍存在。暫定記憶體副本不適合可信交易，沒有斷線續玩、伺服器、裝備、正式經濟/死亡規則。正式HUD與美術尚未導入。

## 下一批
PR #14由使用者合併且CI/Pages確認後，Batch015隨機地圖：資料驅動地圖/種子、可通行出生點、資源/敵人分布、與探索結算串接，先保留既有結算規則。可規劃逐步素材整合，但不提前實作下一批。總36批。

## 文件索引
AGENTS.md、ROADMAP.md、CHANGELOG.md、README.md、docs/batches/batch-014.md、docs/design/GDD.md、HUD_ASSET_SPEC.md、docs/architecture/EXPEDITION.md、COMBAT_MASTERY.md、ENEMY_AI.md、GAME_ENGINE.md、SAVE_SYSTEM.md、DATA_MODEL.md、ARCHITECTURE.md、GATHERING.md、INVENTORY.md、PAGES_PREVIEW.md。
