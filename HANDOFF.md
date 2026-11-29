# 永久專案交接

## 專案與目標
Project Epoch：React 網頁遊戲；學習開發，日式賽博龐克、多時代、暗黑霓虹、2D 手繪、即時動作、探索、經營、製造、NPC 隱藏故事與未來玩家交易。美術由使用者以 Flow 製作。

## 批次狀態
Batch 001–009 已合併；PR #9 CI 46272568391、main CI 46273575509、Pages 46273575502 均成功。main 基準 54b02b5200e01790a9b65d2df93c1dd25b864185。Batch 010 分支 batch/010-primitive-content-and-ux，PR #10。僅使用者 Merge；CI、合併、部署以 GitHub 實況為準。預覽 https://syzdesignlab.github.io/project-epoch/ 。

## 本次內容
依使用者需求，背包加入 mergeStacks 純規則，只合併指定來源/目標，保留目標 ID，超過 maxStack 的數量保留來源，拒絕不相容、已滿、重複或不存在的 ID。useStackDrag 使用 pointer capture、8px 拖曳門檻、命中測試、拖曳影子與目標高亮；支援滑鼠/觸控、一般點擊詳情、選擇兩堆合併的替代模式。拖曳限同時可見格子，跨頁可使用選擇模式；無交換格位或空格移動。仍走 mutateState/CAS，保留整理全部功能。
探索畫布右上角 ResourcePopup 非阻塞浮窗，於 70 邏輯 px 互動範圍內顯示最近可採集資源名稱、數量、普通稀有度、分類、來源與操作提示；離開範圍或採完消失。保留 E/採集按鈕，非自動採集。LootNotifications 於成功提交後才顯示右下角已採集通知，3.2 秒自動消失、最多四則；手機位置預留底部導覽。useLocalSave.mutateState 增選用 onCommitted callback，失敗/忙碌不觸發。未真實瀏覽器驗證。
擴充原始材料燧石、黏土、野生莓果，三個新節點，合計 9 處 29 件；原六處數值/ID 不變。全部採完後可手動重新整理本區資源，清除本區耗盡標記而非物品，保留其他資源標記，CAS 保存。非自動重生、不需等待；僅開發預覽供應規則，後續副本/經濟再平衡。原始時代以外拒絕。無新套件或 schema 變更，舊存檔不需重建；既有 depleted flags 保留。

## 探索畫面方向
現為 960×540 固定格線工程測試，非正式美術。提案：2D 手繪俯視，角色 sprite、地形、鏡頭跟隨、手機沉浸式 HUD（左搖桿、右攻擊/閃避/互動、HP 與小地圖）、桌面鍵盤。正式素材由使用者提供；方向仍待確認，不聲稱已實作。Batch 011–014 優先敵人、戰鬥、結算、隨機地圖；美術與手機優化正式批次 031–035。

## 測試與限制
前批 118 項測試通過。本批新增指定合併與資源更新測試、擴充現有資源測試；程式 commit f1e8c057 的 CI 46274527813 全部成功：npm ci、typecheck、lint、test、build；15 個測試檔共 124 項通過，新增 6 項（指定合併 3、資源更新 3）。最後文件提交以最新 PR Checks 為準。未實際操作真實手機/瀏覽器、拖曳、浮窗或通知。Vite chunk >500 kB 與格式檢查非 CI 閘門保留。未修改使用者實際存檔。離線資料不是可信交易資產。

## 下一批
使用者合併 PR #10 並確認 CI/Pages 後，Batch 011 敵人 AI 與生命值：暫定敵人實體、巡邏/追蹤、生命值狀態與可測試規則，攻擊/閃避留 Batch 012。不得提前開始。

## 文件索引
AGENTS.md、README.md、ROADMAP.md、CHANGELOG.md、docs/design/GDD.md、docs/architecture/ARCHITECTURE.md、DATA_MODEL.md、SAVE_SYSTEM.md、PAGES_PREVIEW.md、INVENTORY.md、GAME_ENGINE.md、GATHERING.md、docs/batches/batch-010.md。
