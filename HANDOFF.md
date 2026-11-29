# 永久專案交接

## 專案與目標
Project Epoch：React/Phaser 網頁遊戲，日式賽博龐克、多時代、暗黑霓虹、2D手繪、即時動作、探索、經營、製造、NPC隱藏劇情與未來玩家交易；學習開發，美術由使用者以 Flow 製作。

## 批次狀態
Batch 001–012 已合併，main 09357ee6f931534b249a13bdd85b2f5880478e0a，CI 46277634630、Pages 46277634623 成功。Batch 013 分支 batch/013-combat-refinement，PR #13。僅使用者 Merge；預覽 https://syzdesignlab.github.io/project-epoch/ 。

## 本次內容
使用者確認方案B及閃避熟練度。迅猛龍巡邏55維持、追擊115→100、蓄力400→500ms，玩家135不變。電腦 canvas 滑鼠左鍵單擊攻擊（非瞄準），左右Ctrl單獨按下再放開觸發閃避，組合鍵不攔截；放開觸發是避免快捷鍵誤動作的折衷。WASD/方向鍵、E、手機按鈕保留，J/K移除。熟練度新增 dodge 0–100：攻擊實際結算且仍受閃避保護、當前或閃避起點可被命中時+1；空閃及普通逃離不計。免傷200ms固定；冷卻1500→1200ms，距離85→93.5px，速度在啟動時鎖定；其他三技能不變。schema2舊三欄補dodge:0，無mastery仍視為全零；驗證拒絕超限，手動保存以逐項max CAS合併。角色頁/探索顯示四技能，探索熟練度預設收合；未保存仍會失去。採集仍即時存檔、戰鬥HP暫時、無正式戰利品/結算。
HUD/石頭素材規格：docs/design/HUD_ASSET_SPEC.md。提案沉浸式探索、左上HP、右上小地圖、左下搖桿、右下情境互動/攻擊/閃避、取得通知在操作區上方。正式HUD尚未實作，採集通知位置未改。使用者兩張石頭圖為美術參考，不上傳、不修改原圖。正式資產路徑與透明輸出規格待整合。

## 測試及限制
前批146項測試通過。本批新增閃避上限、舊檔遷移、空閃/普通逃離、免傷過期測試；程式 commit 0c758676 CI 46280195089 成功：npm ci、typecheck、lint、test、build，17 個測試檔 150 項成功，新增 4 項。最後文件提交以最新 PR Checks 為準。真實瀏覽器、快捷鍵、手機、手感未人工驗收。無新依賴、無schema版本變更；舊版可能拒絕四欄熟練度，不應降版。Vite大chunk、格式檢查非CI閘門及敵人無完整尋路仍存在。未操作使用者實際存檔。

## 下一批
依使用者新增需求插入Batch013，原013及之後順延一批，暫定36批。PR #13合併且CI/Pages成功後，Batch014探索結算：撤離/戰敗、戰利品、熟練度與HP保存規則、既有存檔相容。原014隨機地圖為015，其他項目依序順延。正式死亡損失未定案，不提前開始。

## 文件索引
AGENTS.md、ROADMAP.md、CHANGELOG.md、README.md、docs/batches/batch-013.md、docs/design/GDD.md、HUD_ASSET_SPEC.md、docs/architecture/COMBAT_MASTERY.md、ENEMY_AI.md、GAME_ENGINE.md、SAVE_SYSTEM.md、DATA_MODEL.md、ARCHITECTURE.md、GATHERING.md、INVENTORY.md、PAGES_PREVIEW.md。
