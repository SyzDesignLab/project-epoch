# 永久專案交接

## 專案與目標
Project Epoch：React/Phaser 網頁遊戲，日式賽博龐克、多時代、暗黑霓虹、2D手繪、即時動作、探索、經營、製造、NPC隱藏劇情與未來玩家交易。學習開發，美術由使用者以 Flow 製作。

## 批次狀態
Batch 001–015 已合併。main 6a2860009447d4624b672b65bf0f539de9aca31a；CI 46287746884、Pages 46287746974 成功。Batch 016 分支 batch/016-stone-assets，待素材檔及驗證，保持草稿 PR；使用者自行 Merge。預覽 https://syzdesignlab.github.io/project-epoch/ 。

## 本次內容
使用者選聊天直接提供素材，先只導入石頭。已在工作容器實際檢查五張 PNG 的透明通道並整理七張 PNG：圖1物品Icon 256×256、圖2場景stone-a、圖3三視圖分切stone-b/c/d、圖4/5大型岩塊a/b，場景長邊512，保留比例及透明邊距，未重繪原圖。整理包 project-epoch-stone-assets.zip 包含 public/assets/ 內完整相對路徑。GitHub 工具無法直接取用容器檔案二進位資料，故七張圖尚未上傳；不得宣稱美術已導入完成。使用者只需將整理包解壓後 public 資料夾按原路徑上傳至 batch/016-stone-assets（不可上傳 ZIP 本身或改 main）。檔案清單及 SHA256 位於 docs/assets/stone-sha256.txt，CI 最後執行 sha256sum -c；缺檔或修改過的檔案會失敗，先保持 draft。
src/data/assets.ts 集中映射 item.stone、4 個資源 sprite 與2個障礙 sprite；Vite BASE_URL 相容 Pages；依地圖種子及節點ID/障礙索引決定外觀，不影響地圖生成或掉落。ItemIcon 元件用於背包、詳情、拖曳影子、資源浮窗、取得通知及探索背包/結算，缺圖回退既有符號。SceneArt preload 載入場景圖，保持比例、底部錨點，缺圖回退幾何圖形。原障礙碰撞圓、資源互動半徑、資源/敵人/熟練度/結算/存檔不改。非石頭資產保留符號，商店配方尚未實作。畫布尺寸及最終HUD不變。無新依賴或 schema 變更。
前批隨機地圖960×540，4障礙、9資源、1迅猛龍、seed決定配置。撤離100%、戰敗各物資保留50%向下取整、熟練度全保留、HP回滿；未結算記憶體資料刷新可能遺失。敵人簡易尋路、Vite大chunk與格式技術債仍存在。

## 驗證與限制
前批162項測試通過。本批新增4項素材映射/URL/決定性變體/比例測試；CI 46288490852：npm ci/typecheck/lint（2 warnings，0 errors）/test（20檔166項，新增4）/build 成功；最後SHA256閘門因七張PNG缺檔失敗，完整CI未通過。最新文件提交以PR Checks為準。未執行真實瀏覽器或手機驗收、未改使用者存檔。素材實際上傳及完整CI後才可開放PR審查。上傳後驗證各圖、透明度、缺圖回退、採集、堆疊拖曳、通知、岩塊碰撞與不同seed；若未完成，不開始下一批。

## 下一批
依使用者需求插入石頭素材批次，總37批。Batch 016 完整素材/CI驗證及使用者合併、Pages成功後，Batch 017 圖紙與配方（取得、學習、材料需求；不提前做018製造）。之後批次依序順延。

## 文件索引
AGENTS.md、ROADMAP.md、CHANGELOG.md、README.md、docs/batches/batch-016.md、docs/design/GDD.md、HUD_ASSET_SPEC.md、docs/architecture/ASSET_PIPELINE.md、docs/assets/stone-sha256.txt、PROCEDURAL_MAP.md、EXPEDITION.md、COMBAT_MASTERY.md、ENEMY_AI.md、GAME_ENGINE.md、SAVE_SYSTEM.md、DATA_MODEL.md、ARCHITECTURE.md、GATHERING.md、INVENTORY.md。
