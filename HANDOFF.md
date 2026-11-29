# 永久專案交接

## 專案與目標
Project Epoch：React 網頁遊戲；學習開發，日式賽博龐克、多時代、暗黑霓虹、2D 手繪、即時動作、探索、經營、製造、NPC 隱藏故事與未來玩家交易。美術由使用者以 Flow 製作。

## 批次狀態
Batch 001–011 已合併；main CI 46276365788、Pages 46276365805 均成功。main 基準 4ce0005b5dd4f9e0042b6f07cc01637c94f482b2。Batch 012 分支 batch/012-combat-and-mastery，PR #12。僅使用者 Merge；預覽 https://syzdesignlab.github.io/project-epoch/ 。以 GitHub 實況為準。

## 本次內容
依使用者需求，基礎移速180降至135邏輯px/s。core/progression/mastery.ts 三項熟練度 running/attackSpeed/attackPower 各0–100整數點，線性比例加成上限25%/25%/40%；移速最高168.75，攻擊間隔650→520ms（攻擊頻率+25%），基礎攻擊5→7（向下取整，低數值呈階梯）。實際普通移動每100px +1奔跑；命中+1攻速、+1攻擊力，擊敗的最後一擊攻擊力+4取代+1；空揮、撞牆、閃避位移不給奔跑或攻擊熟練度。裝備/道具加成尚未實作，將來與熟練度分層並另設總上限。所有數值暫定。
game/systems/combat.ts 單一純戰鬥步進，玩家 J/按鈕近距離65px環形攻擊，傷害max(1,攻擊-防禦)，冷卻650ms受熟練度影響；敵人45px攻擊範圍、400ms蓄力、1200ms攻擊後冷卻；K/按鈕200ms閃避，425px/s，1500ms冷卻，閃避期間免傷，沿目前方向，碰撞仍有效。命中檢查地形阻隔，玩家/敵人不互相阻擋。敵人蓄力變橘色、擊敗消失；玩家HP0停止移動與採集，可重新開始。Scene owns transient state，React透過bridge傳遞輸入並接收事件、血量及熟練度更新。敵人仍無完整尋路。
熟練度在當次探索即時生效；探索頁「保存熟練度」手動CAS保存絕對點數（逐項max合併，重複保存不重複計數）。未保存點數離開/重試會失去，未滿100px餘數不保存；角色頁顯示已保存熟練度。Character.mastery為選用欄，schema2相容，舊檔視為0，驗證及codec保留。戰鬥HP、敵人、位置、冷卻只在場景內，重進恢復存檔HP，不扣永久物資；採集仍立即存檔，尚未改成探索結算。無掉落、角色等級EXP、裝備、道具、正式死亡懲罰或自動熟練度存檔。無新增依賴。未修改使用者實際存檔。

## HUD 與使用者偏好
保留採集通知目前暫時網頁右下位置，正式探索HUD建議移入遊戲視窗右側操作區上方。現攻擊、閃避與熟練度面板為工程預覽；正式2D手繪、鏡頭跟隨、沉浸HUD待後續確認。使用者希望其他技能亦有受限熟練度與道具提升，後續採集、製造、防禦等應共用此成長概念而非無限疊加。

## 測試與限制
前批135項通過；本批新增combatMastery測試並調整移速測試。程式 commit 957500a3 的 CI 46277252395 全通過：npm ci、typecheck、lint、test、build；17個測試檔146項成功，新增11項。最後文件提交以最新 PR Checks 為準。真實瀏覽器、觸控、戰鬥手感、技能保存尚未人工驗收。Vite chunk >500 kB及格式檢查非CI閘門仍存在。離線資產不可信任為線上交易。

## 下一批
使用者合併PR #12且CI/Pages成功後，Batch 013探索結算：設計進出副本、成功撤離/戰敗、戰利品與熟練度的保存時機、HP與死亡代價，兼容既有立即採集及本地存檔。不可提前實作014隨機地圖。正式死亡損失仍待確認。

## 文件索引
AGENTS.md、README.md、ROADMAP.md、CHANGELOG.md、docs/design/GDD.md、docs/architecture/ARCHITECTURE.md、DATA_MODEL.md、SAVE_SYSTEM.md、GAME_ENGINE.md、ENEMY_AI.md、COMBAT_MASTERY.md、GATHERING.md、INVENTORY.md、PAGES_PREVIEW.md、docs/batches/batch-012.md。
