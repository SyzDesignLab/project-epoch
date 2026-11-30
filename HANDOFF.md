# 永久專案交接

## 專案與目標
Project Epoch：React/Phaser 網頁遊戲，日式賽博龐克、多時代、暗黑霓虹、2D手繪、即時動作、探索、經營、製造、NPC隱藏劇情、未來玩家交易；學習開發，美術由使用者以 Flow 製作。

## 批次狀態
Batch001–022已合併；main 8193c2c4b442860a6828fdfa1dca9f9125d7ca62，CI46343901697、Pages46343901715成功。Batch023 分支 batch/023-shop-decoration，PR #23（僅使用者Merge）。預覽 https://syzdesignlab.github.io/project-epoch/ 。

## Batch 023 本次內容
商店新增我的店鋪，單角色8×6格，入口(3,5),(4,5)零起算。選背包家具/已擺家具→點左上錨點→90度旋轉→青/紅框預覽→確認保存；取消不寫檔；收回回背包。支援滑鼠/觸控/鍵盤按鈕，不是拖曳或像素自由放置，沒有正式美術。原木長桌2×1、石製矮凳1×1、蕨類盆栽1×2，普通初始測試各1一次性免費（shopStarterClaimed），NPC另售20/12/16錢幣、庫存4/6/4、基礎收購8/5/6；可交易單件不可堆疊、已擺放須收回才能賣。購買新增材料/裝飾分類。家具持有同一個instance（shopLayout: item,x,y,rotation），擺放從背包移出，移動旋轉不換ID，收回原物品，跨背包與擺放驗證全域ID唯一、原子CAS、不允許出界/重疊/入口/非法角度或類型；codec精確保留metadata，圖鑑仍記錄。舒適/吸引力/風格由擺放家具資料加總/集合，暫不影響營收或NPC；未做完整尋路、正式角色來訪、店鋪擴建、牆面裝飾與多人。舊檔無配置即空店，schema2 optional fields，無新依賴。價格與尺寸及數值暫定。尚未操作真實瀏覽器或玩家存檔。

## Batch 022 既有系統（保留）
商店 route shop 由預覽改 ShopPage，旅人交易所開發版，買/賣頁、錢幣、單價、總價、庫存、數量手輸/±10/最大與確認。data/npcShop.ts 六種普通材料固定價與有限庫存；石/木5庫存30、纖維4庫存30、樹脂/燧石8庫存10、莓果5庫存15。出售依 baseSellValues、稀有度倍率100/125/160/220/300/400%、工藝60/80/100/120%（舊物無品相100%），加正附加效果數值總和（最高基礎價），向下取整最低1。不因自訂名定價。買賣僅明確定義且可交易物品，圖紙禁止買賣，本批沒有高階正式圖紙。貨幣仍初始0，先出售所得；每次1–99、精確堆疊出售、購買只普通素材，不補貨、出售不回流、無NPC資金上限/交易稅。購買依文明使用需求、餘額、庫存；出售防止超量與貨幣溢位。GameState.npcPurchased 可選購買歷史（每角色，已知offer及0–stock整數），schema2 codec保留，舊檔未購買；平衡變更若降低庫存需遷移。全部庫存/貨幣/物品/圖鑑透過原CAS一次提交。未接NPC對話、真正玩家經營、線上市場或可信伺服器；價格固定暫定。
使用者要求製造成功浮窗：復用 LootNotifications hook/元件及右下角CSS，最多4則、3.2秒自動消失、手機底部導航上方、非阻擋。Workshop 基礎/進階只在 mutateState onCommitted 回呼 notify；失敗/技術失敗不顯示成功，保留進階失敗訊息。基礎使用開始境界品相及總產量，進階使用實際結果及自訂名；格式「製造成功：石刀．無瑕 ×1」。品相文字/邊框色殘工#df8585、粗製#c5a17d、無瑕#7fb9aa、匠心#b48ee6，無品相使用既有稀有度色。探索原通知內容及時序不變。無新依賴/schema版本變更。

## Batch 021 與既有系統（保留）
插入鍛造熟練度，原021 NPC交易順延022，其後+1，總39批。獨立鍛造XP（GameState.smithingXp optional，舊檔0），0–500，100XP/級；Lv0初火學徒、1淬火匠人、2百鍊巧匠、3玄火名匠、4天工宗師、5造物神匠。成功每組+5、實驗失敗+3，技術存檔失敗不提交；烤肉不計鐵匠XP（未來料理職業）。角色與工坊顯示進度。recipe.smithingLevel 是無瑕門檻，裝備類預設1、可配置0–4；石刀初始練習門檻0（仍需學習原圖紙，不自動贈送）；石斧1。未達門檻基礎製造封鎖，進階可試作。距門檻XP>75必敗；51–75成功40%/殘工；1–50成功70%/粗製；達門檻100%無瑕；超出一級及以上匠心封頂。石刀初始可100%基礎練習，進階仍保留Batch020的實驗風險；非鍛造烤肉保留020。進階非初始鍛造成功率由熟練度決定，成功的稀有度條件分布由既有材料分數重加權，總100；追加效果與稀有度獨立。製造批量按開始境界定品相，完成後累計XP，基礎最多99、進階單組。失敗消耗所選材料，無成品，保留+3XP；全部扣料/產出/圖鑑/XP同CAS。
Workmanship optional metadata：殘工rough隨機一項現有攻擊/耐久/防禦−30%，粗製imperfect−15%，無瑕flawless原值，匠心masterwork所有基礎性能+10%，不隨更高境界成長。由workmanshipStats計算（小數至2位、最低1），附加效果另計，不改既有稀有度。為兩項缺陷可測，石刀原攻擊5另定耐久20，石斧原耐久20另定攻擊3；既有物品也顯示新增定義基礎屬性，舊物品不補寫工藝或重抽。物品詳情顯示工藝/瑕疵/調整後性能；實際裝備、耐久損耗、食用未實作，不能聲稱戰鬥已生效。驗證/codec/stackKey更新，schema2相容，無新依賴。舊製造歷史無法反推XP，不修改使用者實際存檔。
前批進階自訂名/手動選料/追加白名單/品質/效果仍保留；傳說異常未開放製造。圖鑑取得歷史及圖紙學習、樹脂測試、圖紙品質來源限制保留；正式寶箱/怪物圖紙/NPC/購買未接。1920×1080渲染、960×540邏輯世界、2x相機/文字，實際畫質/點擊/手機效能未驗收；探索4障礙9資源1迅猛龍，撤離100%、戰敗各物資50%向下取整、熟練度全保留、HP回滿；未結算刷新可遺失。七張石頭PNG校驗保留。

## 驗證與限制
前批220項；新增7裝飾及1 CAS測試。程式 commit edb66aa CI 46347904163 全通過：npm ci、typecheck、lint（2 warnings，0 errors）、29檔228項（新增8）、build及七張PNG SHA256。最終文件提交以PR Checks為準。人工驗收：免費家具、選擇/擺放/旋轉/移動/收回、邊界入口重疊拒絕、取消、重讀、買賣與圖鑑、評分、手機/桌面、多分頁及存檔失敗。未實際瀏覽器/手機或使用者存檔操作。既有工程警告、正式美術及效果啟用等限制保留。

## 下一批
使用者合併PR #23且main CI/Pages成功後，Batch024 NPC對話（商人及來訪者、資料驅動對話、好感與任務後續）；不提前開始。總39批。

## 文件索引
AGENTS.md、ROADMAP.md、CHANGELOG.md、README.md、docs/batches/batch-023.md、docs/batches/batch-022.md、docs/batches/batch-021.md、docs/design/GDD.md、docs/architecture/SHOP_DECORATION.md、NPC_TRADE.md、SMITHING.md、CRAFTING.md、ADVANCED_CRAFTING.md、CODEX.md、BLUEPRINTS_RECIPES.md、GAME_ENGINE.md、ASSET_PIPELINE.md、PROCEDURAL_MAP.md、EXPEDITION.md、COMBAT_MASTERY.md、ENEMY_AI.md、SAVE_SYSTEM.md、DATA_MODEL.md、ARCHITECTURE.md、GATHERING.md、INVENTORY.md。
