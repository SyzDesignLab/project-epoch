# 永久專案交接

## 專案與目標

Project Epoch：React 網頁遊戲；學習開發，日式賽博龐克、多時代、暗黑霓虹、2D 手繪、即時動作、探索、經營、製造、NPC 隱藏故事與未來玩家交易。美術由使用者以 Flow 製作。

## 批次狀態

Batch 001–006 已合併；PR #6 CI 46266778451、main CI 46267227079、Pages 46267227076 均成功。main 基準 e4c97b076268c1e5443796c8e1e51ab21636eb7d。Batch 007 分支 batch/007-phaser-and-inventory-ui。不得代替使用者 Merge；CI、合併與部署以 GitHub 實況為準。預覽 https://syzdesignlab.github.io/project-epoch/ 。

## 本次內容

依使用者回饋，點擊物品以原生 dialog.showModal 開啟置中可捲動視窗，詳細資料及手動數量、±10、拆分、丟棄二次確認、ESC/遮罩/關閉按鈕（忙碌時禁止關閉），保存成功後顯示更新。數量快捷鍵限制 1 到現有數量，拆分不得等於全堆疊。保留 ID 底層，角色和物品進階識別資訊預設收合並說明非密碼。兩個篩選 select 保持原生功能，CSS 自訂箭頭右側內縮 1rem，高對比模式恢復原生箭頭。存檔 schema 不變。

Phaser 3.90.0 整合：src/game/config、bridge、scenes、createGame；ExplorePage 與 GameViewport 以非同步 import 於探索頁啟動，卸載時清理 game 及獨立 host，FIT 16:9 縮放，WebGL/Canvas AUTO。測試場景繪製格線、地形及靜止角色出生點，點擊/觸控回傳世界座標，沒有角色移動、碰撞、資源、戰鬥或存檔修改。未使用正式美術。

## 測試與限制

前批 73 項測試通過。本批新增數量規則與座標契約測試。程式 commit 767a0adc 的 CI 46268644318 全通過：npm install、typecheck、lint、test、build，10 個測試檔 87 項通過，新增 14 項。已提交 CI 真正生成的 Phaser 3.90.0 lockfile，恢復 npm ci；鎖定後 CI 46268841736（ee3419f4）npm ci、typecheck、lint、test（87 項）、build 全通過。最後純文件提交以最新 PR Checks 為準。Vite 提示 chunk 大於 500 kB（非失敗）；Phaser 已動態載入，後續需評估下載與低階手機效能。未進行真實瀏覽器、手機、畫布生命週期或圖2視覺驗收；格式檢查仍非 CI 閘門。離線存檔不可信任為線上資產。

## 下一批

確認 Batch 007 合併與 Pages 部署後，Batch 008 角色移動與碰撞：沿用場景/bridge/viewport，鍵盤 WASD/方向鍵、手機控制、世界邊界及障礙碰撞，尚不加入採集。每批更新永久交接，不直接修改 main。

## 文件索引

AGENTS.md、README.md、ROADMAP.md、CHANGELOG.md、docs/design/GDD.md、docs/architecture/ARCHITECTURE.md、DATA_MODEL.md、SAVE_SYSTEM.md、PAGES_PREVIEW.md、INVENTORY.md、GAME_ENGINE.md、docs/batches/batch-007.md 及既有批次紀錄。
