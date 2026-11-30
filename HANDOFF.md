# 永久專案交接

## 專案與目標
Project Epoch：React/Phaser 網頁遊戲，日式賽博龐克、多時代、暗黑霓虹、2D手繪、即時動作、探索、經營、製造、NPC隱藏劇情、未來玩家交易；學習開發，美術由使用者以 Flow 製作。

## 批次狀態
Batch001–020已合併；main 1ded910a80faaf64fd965404c92a0af8b3c6c560，CI 46339130095、Pages 46339130139 成功。Batch021 分支 batch/021-smithing-mastery，PR #21，僅使用者 Merge。預覽 https://syzdesignlab.github.io/project-epoch/ 。

## 本次內容
插入鍛造熟練度，原021 NPC交易順延022，其後+1，總39批。獨立鍛造XP（GameState.smithingXp optional，舊檔0），0–500，100XP/級；Lv0初火學徒、1淬火匠人、2百鍊巧匠、3玄火名匠、4天工宗師、5造物神匠。成功每組+5、實驗失敗+3，技術存檔失敗不提交；烤肉不計鐵匠XP（未來料理職業）。角色與工坊顯示進度。recipe.smithingLevel 是無瑕門檻，裝備類預設1、可配置0–4；石刀初始練習門檻0（仍需學習原圖紙，不自動贈送）；石斧1。未達門檻基礎製造封鎖，進階可試作。距門檻XP>75必敗；51–75成功40%/殘工；1–50成功70%/粗製；達門檻100%無瑕；超出一級及以上匠心封頂。石刀初始可100%基礎練習，進階仍保留Batch020的實驗風險；非鍛造烤肉保留020。進階非初始鍛造成功率由熟練度決定，成功的稀有度條件分布由既有材料分數重加權，總100；追加效果與稀有度獨立。製造批量按開始境界定品相，完成後累計XP，基礎最多99、進階單組。失敗消耗所選材料，無成品，保留+3XP；全部扣料/產出/圖鑑/XP同CAS。
Workmanship optional metadata：殘工rough隨機一項現有攻擊/耐久/防禦−30%，粗製imperfect−15%，無瑕flawless原值，匠心masterwork所有基礎性能+10%，不隨更高境界成長。由workmanshipStats計算（小數至2位、最低1），附加效果另計，不改既有稀有度。為兩項缺陷可測，石刀原攻擊5另定耐久20，石斧原耐久20另定攻擊3；既有物品也顯示新增定義基礎屬性，舊物品不補寫工藝或重抽。物品詳情顯示工藝/瑕疵/調整後性能；實際裝備、耐久損耗、食用未實作，不能聲稱戰鬥已生效。驗證/codec/stackKey更新，schema2相容，無新依賴。舊製造歷史無法反推XP，不修改使用者實際存檔。
前批進階自訂名/手動選料/追加白名單/品質/效果仍保留；傳說異常未開放製造。圖鑑取得歷史及圖紙學習、樹脂測試、圖紙品質來源限制保留；正式寶箱/怪物圖紙/NPC/購買未接。1920×1080渲染、960×540邏輯世界、2x相機/文字，實際畫質/點擊/手機效能未驗收；探索4障礙9資源1迅猛龍，撤離100%、戰敗各物資50%向下取整、熟練度全保留、HP回滿；未結算刷新可遺失。七張石頭PNG校驗保留。

## 驗證與限制
前批202項；本批新增7項鍛造測試及CAS測試，既有石斧基礎測試設定Lv1。程式 commit 2d6854ab CI 46341256525 全成功：npm ci、typecheck、lint（2 warnings，0 errors）、26檔210項測試（新增8）、build、七張PNG SHA256。最後文件提交以最新PR Checks為準。人工驗收：舊角色XP0、初始石刀練習、石斧低境界試作失敗/缺陷、Lv1無瑕、Lv2–5同工藝上限、手動選料與追加、自訂名、圖鑑、品相與重讀、手機桌面、技術失敗與多分頁。未真實瀏覽器/手機驗收。稱號、XP、機率、基礎數值及失敗全損暫定；未有正式職業分工、保底、耐久/裝備啟用及市場可信伺服器。既有工程警告保留。

## 下一批
使用者合併PR #21且main CI/Pages成功後，Batch022 NPC商品交易（買賣規則、價格與庫存、貨幣及物品CAS），定價考量稀有度、工藝及效果；不提前開始。總39批；正式圖紙購買需符合來源政策。

## 文件索引
AGENTS.md、ROADMAP.md、CHANGELOG.md、README.md、docs/batches/batch-021.md、docs/design/GDD.md、docs/architecture/SMITHING.md、CRAFTING.md、ADVANCED_CRAFTING.md、CODEX.md、BLUEPRINTS_RECIPES.md、GAME_ENGINE.md、ASSET_PIPELINE.md、PROCEDURAL_MAP.md、EXPEDITION.md、COMBAT_MASTERY.md、ENEMY_AI.md、SAVE_SYSTEM.md、DATA_MODEL.md、ARCHITECTURE.md、GATHERING.md、INVENTORY.md。
