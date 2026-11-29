# 永久專案交接

## 專案與目標
Project Epoch：React 網頁遊戲；學習開發，日式賽博龐克、多時代、暗黑霓虹、2D 手繪、即時動作、探索、經營、製造、NPC 隱藏故事與未來玩家交易。美術由使用者以 Flow 製作。

## 批次狀態
Batch 001–010 已合併；PR #10 CI 46274759802、main CI 46275047269、Pages 46275047391 均成功。main 基準 d3428c144e03f80efec08746ea61ccc7fb27a449。Batch 011 分支 batch/011-enemy-ai-and-health，PR #11。僅使用者 Merge；預覽 https://syzdesignlab.github.io/project-epoch/ 。CI、合併、部署以 GitHub 實況為準。

## 本次內容
新增資料驅動測試敵人幼年迅猛龍（Lv1、HP30、攻擊4、防禦1、巡邏55/追蹤115 px/s、感知140、失去目標210、領地240、停止距離38）。src/data/enemies.ts 定義；game/systems/enemyAI.ts 純狀態機 patrol/chase/return/defeated；巡邏四個路點、近距離追蹤、脫離範圍返回出生點、回程不重新鎖定；與玩家共用半徑17、邊界與障礙碰撞、100ms 上限及4px子步進。EnemyEntity 渲染紅色幾何標記、警戒色、名稱與血條；SceneBridge 僅回報模式變更；ExplorationStatus 顯示既有角色 HP 與敵人狀態。health.ts 純血量建立、傷害下限、死亡判定供下批使用。本批無實際攻擊、扣血、閃避、掉落、死亡損失或敵人持久化；退出場景重置敵人。簡單直線/軸分離避障不是完整尋路，可能被地形卡住；敵人不阻擋玩家移動，無正式素材。既有角色、背包、採集、通知、資源更新保留。無 schema 變更或新增套件。

## 使用者回饋與 HUD 規劃
使用者確認目前右下採集通知位置是否暫定：是。保留 Batch 010 網頁固定定位、3.2 秒消失；正式探索 HUD 提案將取得通知置於遊戲視窗內、右側互動/攻擊/閃避操作區上方，避免遮住按鈕、角色及底部導覽。左上 HP/頭像、右上小地圖、左下搖桿、右下動作；最終位置待使用者確認及桌面/手機驗收。本批不改通知位置，不宣稱正式 HUD 已實作。正式美術與沉浸式手機布局仍待後續整合。

## 測試與限制
前批 124 項測試通過。本批新增 AI、碰撞與血量測試；程式 commit 2a3d00f9 的 CI 46275664115 全通過：npm ci、typecheck、lint、test、build；16 個測試檔共 135 項成功，新增 11 項。最後純文件提交以最新 PR Checks 為準。未執行真實瀏覽器、觸控、Phaser 渲染驗收。Vite chunk >500 kB 警告與格式檢查非 CI 閘門保留。未修改使用者實際存檔。

## 下一批
確認 PR #11 已合併且 main CI/Pages 成功後，Batch 012 即時攻擊與閃避：玩家與敵人攻擊、距離/冷卻/傷害、閃避與狀態，明確處理臨時生命值和存檔規則；不可提前加入 Batch 013 結算。正式死亡與掉落規則仍待確認。

## 文件索引
AGENTS.md、README.md、ROADMAP.md、CHANGELOG.md、docs/design/GDD.md、docs/architecture/ARCHITECTURE.md、DATA_MODEL.md、SAVE_SYSTEM.md、PAGES_PREVIEW.md、INVENTORY.md、GAME_ENGINE.md、GATHERING.md、ENEMY_AI.md、docs/batches/batch-011.md。
