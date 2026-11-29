# 永久專案交接

## 專案與目標
Project Epoch：React/Phaser 網頁遊戲，日式賽博龐克、多時代、暗黑霓虹、2D手繪、即時動作、探索、經營、製造、NPC隱藏劇情、未來玩家交易。學習開發，美術由使用者以 Flow 製作。

## 批次狀態
Batch 001–014 已合併，main 136abe3c6da8b01ead3674cd10dd60a293de7ddb，CI 46282827219、Pages 46282827217 成功。Batch 015 分支 batch/015-procedural-maps，PR #15。僅使用者 Merge；預覽 https://syzdesignlab.github.io/project-epoch/ 。

## 本次內容
新增 game/maps/primitiveMap.ts，uint32 seed/LCG、有限候選點洗牌，每次進入新 seed，960×540固定世界、中心安全出生點、4個半徑34–50障礙圓、9個原始資源（原ID/產量不變）、1隻迅猛龍（角落出生與4巡邏路點），障礙與邊界、玩家及巡邏區保持間隔，資源可通行且間距>=70。地圖 snapshot 經 SceneBridge 共用，movement/enemyAI/combat/gathering/expedition 使用同一地形、敵人、資源資料。相同 seed 可重現當前演算法配置；seed 顯示於探索與結算，不持久化、無手動輸入。固定舊地圖仍供既有純規則測試。修正探索底部無條件返回連結；載入錯誤重試需確認放棄未結算成果，使用同seed重開，防止敵人重置而保留戰利品。未新增套件/schema，未改使用者實際存檔。
保留 Batch014 結算：撤離100%，戰敗每種類50%向下取整，全部熟練度保留、HP回滿，原有背包不扣除。迅猛龍肉4骨2，當次探索記憶體，確認後CAS。刷新/歷史返回/關閉/崩潰可能遺失未結算成果，無續玩或持久交易ID。閃避仍200ms，敵人蓄力500ms且橘色進度條。
使用者詢問圖片導入：建議交付透明PNG/WebP，物品圖示256×256、場景sprite512×512，原圖保留，使用者可聊天上傳或獨立素材分支上傳。public/assets/icons/items/primitive/ 與 public/assets/sprites/resources/primitive/ 新增 README 預留目錄；未實作圖片載入、未提交原圖，仍幾何圖形。後續逐步把素材連結到 item ID 及 Phaser texture。正式HUD尚未導入。

## 驗證與限制
前批157項通過。本批新增5項地圖測試（含256 seeds抽樣）並調整舊測試 callback 相容，初次 CI 46283697728 因舊 enemyAI 測試 callback 參數型別不合失敗，已修正。程式 commit e27fedd2 CI 46283844105 全成功：npm ci、typecheck、lint、test、build；19個測試檔162項通過（新增5，抽樣256組seed）。最後文件提交以最新 PR Checks 為準。未實際瀏覽器/手機驗收；固定尺寸、單一生態、固定資源數量、敵人無完整尋路，Vite大chunk及格式檢查非CI閘門仍存在。種子可能重複，非完整2^32測試。離線不可信任交易。

## 下一批
使用者合併PR #15且 main CI/Pages 成功後，Batch 016 圖紙與配方：資料模型、取得/學習、已解鎖配方與材料需求，不提前做017實際製造。總36批。

## 文件索引
AGENTS.md、ROADMAP.md、CHANGELOG.md、README.md、docs/batches/batch-015.md、docs/design/GDD.md、HUD_ASSET_SPEC.md、docs/architecture/PROCEDURAL_MAP.md、EXPEDITION.md、COMBAT_MASTERY.md、ENEMY_AI.md、GAME_ENGINE.md、SAVE_SYSTEM.md、DATA_MODEL.md、ARCHITECTURE.md、GATHERING.md、INVENTORY.md、PAGES_PREVIEW.md。
