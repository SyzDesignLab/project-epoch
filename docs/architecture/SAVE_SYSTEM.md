# Save System

單一槽位：IndexedDB project-epoch-local（資料庫版本 1）、saves store、primary key，值是 JSON 字串。資料庫版本與存檔 schemaVersion 分離。schemaVersion 2 envelope: format = project-epoch, savedAt = ISO UTC, state = GameState。v1 是合成測試格式，gameState 欄位改為 state；不代表已發行舊版。未知版本拒絕讀入；讀取遷移僅在記憶體，手動存檔或匯入時才寫新格式。

decodeSave 先檢查 UTF-8 1 MiB 上限、JSON、envelope、版本、時間及 GameState 參照，再投影到宣告欄位；不作安全簽章或防作弊。encodeSave 驗證資料及序列化結果。SaveSlot 分 empty / valid / invalid；損毀字串保留，正常提交拒絕覆寫，UI 明確確認後才允許匯入有效檔。若 IndexedDB record 非字串，回報儲存錯誤，無自動刪除。

SaveRepository.replace(expected, next) 在單一 readwrite transaction 比對原字串後寫入，transaction complete 才回報成功；競爭分頁需重新讀取。SaveService 不依賴瀏覽器；IndexedDbSaveRepository 實作儲存邊界。useLocalSave 於 App 啟動載入，所有已提交的狀態變更走 commitState（立即自動保存，不做定時或離頁存檔），成功後才更新畫面；manualSave 使用同一入口。未來系統需將操作後完整 GameState 交給此入口，而非繞過儲存層。Batch 005 正式建立使用 UUID v4 且僅空槽可建立；舊測試角色保留。

匯入以 JSON 檔案、檔案大小檢查、驗證與明確覆寫確認；匯出下載當前原始字串（含舊版或損毀備份）。瀏覽器儲存可能被清除，無跨裝置同步、無保證永久留存。單槽不代表線上玩家身分；禁止信任匯入資料為線上可交易資產。

Batch 005 新增選用 character.appearance.outfitId，schema 2 舊檔仍可讀；新 codec 保留該欄位，較早版本可能略去。不要用舊版程式覆寫新存檔。Pages 與 localhost 是不同 origin，需以匯出匯入搬移進度。

Batch 006 新增 mutateState(transform, success)：僅有效槽位且無進行中操作時，在 run 保護與 CAS 寫入內執行狀態變更，錯誤不更新畫面；新增選用 previewSuppliesClaimed: true，與物品同時保存。舊 schema 2 可讀；匯入領取前備份可重置補給標記。

## Batch 008 local reset

Current visitor mode is a single IndexedDB save, not authenticated login. ResetCharacterPanel requires a deliberate two-step action and exact text 刪除, recommends export first. SaveService.resetCharacter accepts valid slot and repository.replace(expected, null) atomically deletes only matching record; success returns empty slot. Existing invalid slots retain recovery path. No schema change, other origin storage clearing, server deletion or automatic reset. New character has a new UUID. Restore only via existing backup import. Future account binding and server asset validation are deferred.

## Batch 009

Optional gatheredResourceIds (unique resource.* strings) stored by schema 2 codec; absence means none gathered. Gather grants items and records depletion in one mutateState/CAS, no optimistic reward. Imports of earlier backups may roll back depletion; no trust in offline assets. Old clients may drop optional fields; avoid downgrade.

## Batch 010

mutateState accepts optional onCommitted callback, invoked only after successful CAS save. Targeted merge and renewal use existing atomic mutation path. Renewal removes only current primitive depletion IDs when all nine gathered; preserves inventory. No schema changes.

## Batch 012

Optional Character.mastery with three integer 0–100 fields; schema2 codec preserves, missing means zero. Explicit mastery save uses componentwise max and existing CAS; repeated save idempotent. Combat HP not persisted, unsaved mastery lost when leaving/retrying. Gathering retains immediate writes. Settlement pending Batch 013; do not downgrade older client.

## Batch 013

Schema2 mastery accepts previous three keys or all four validated keys; decode normalizes dodge to0 if absent in old mastery. No mastery object remains absent. Manual componentwise-max checkpoint includes dodge. Older clients may reject four keys, do not downgrade.

## Batch 014

Settlement commits retained loot, mastery and restored HP together in one CAS, no schema changes. Pending expedition only in memory; refresh/history/crash may lose it. Failed CAS retains pending state while mounted. No durable settlement ID. Old inventory and depletion fields preserved. See EXPEDITION.md.

## Batch 017

Learning consumes one blueprint and adds knownRecipeIds in same CAS. Existing schema2/codec unchanged. Failed write preserves original; stale writes rejected.

## Batch 018

Optional discoveredItems list of unique definitionId/rarity pairs, validated and codec merges currently held inventory. Old missing field accepted, no schema bump. History kept on removal, CAS persists with inventory changes. Import/reset replaces whole history. See CODEX.md.

## Batch 019

Crafting computes all deductions/output/discovery before one existing CAS write; failed/stale write leaves committed state unchanged. No schema bump.

## Batch 020

Advanced result (including experiment failure) committed atomically via existing CAS; result published only on success. No schema bump.

## Batch 021

Optional smithingXp and item workmanship persisted through validated schema2 projection and existing CAS. Old saves begin with zero XP, old items unchanged.

## Batch 022

Optional npcPurchased stock history validated and preserved in schema2. Trade currency/inventory/stock/discovery one CAS. Craft notice published only on commit success.

## Batch 023

Optional shopLayout and shopStarterClaimed in schema2; exclusive ownership and layout atomic CAS, validate IDs across bag and placed items, metadata projection shared. Old saves empty shop.

## Batch 024

Optional npcDialogue progress array, validated known NPC/node/choice IDs and bounded completion counters, explicit codec projection; each choice/restart existing CAS. Old saves start at root.

## Batch 025

Optional dialogue hiddenAttempts/hiddenUnlocked projected and validated; roll and choice committed together via CAS. Furniture pickup preview is UI-only until confirmed move. Schema2 unchanged.

## Batch 026

Optional quests progress accepted/claimed validated with dialogue prerequisites; atomic delivery and grant via existing CAS. Furniture drag release commits valid move only.

## Batch 027

Optional researchedTechIds projected and validated against permanent prerequisites and unlocked eras; atomic material/currency deduction and research/era unlock via CAS. Legacy eras preserved.

Batch 029: optional chapterOneEndingId records a single chapter-one choice. Codec projects the ID; validates known ending and permanent unlocked-era/quest gates, not current era on reload. CAS write, no schema bump.


## Batch 050 更新
Batch050：前PR55已合併，main d96ba1c2c863388e7db29ac1effc7cc446c822da，CI46865232241、Pages46865232223成功。依使用者回饋，閃避鍵以共用dodgeReady判斷真實dodgeWait/dodgeLeft，冷卻時降低亮度/透明度、禁用按鍵且不發錯誤按鍵閃光，冷卻完成恢復，場景即時推送狀態轉換；鍵盤與觸控共用冷卻阻擋，原1.5秒基礎、滿熟練度1.2秒及戰鬥數值不變。資源、生物資訊框恢復原creature-alert/danger PNG（資源維持原青藍色相），保留EDEN EYE分區內容，移除內層獨立圓框；依原比例及較緊湊文字排版，缺素材才顯示fallback；背包終端不改。原定帳號第一階段實作本機訪客身分與獨立存檔槽：原primary資料不搬移、不覆蓋，最多8個本機訪客（暫定），設定頁可建立、切換，不提供刪除訪客；每個profile UUID對應IndexedDB獨立key及原CAS，切換重掛載遊戲，該分頁sessionStorage記住選擇，localStorage記錄本機訪客清單。沒有帳密、真實線上登入、跨裝置同步或可信交易身分，後端供應商及部署尚未配置，後續正式認證與伺服器資產需另行完成；同瀏覽器訪客不具安全隔離，清除瀏覽器資料可能遺失。依使用者大型更新與活動問題新增正式營運版本/活動規格建議：DEV/STAGING/LIVE分離、版本固定與回滾、跨版本存檔相容、伺服器時間與活動資料配置、結算安全及維護公告；本批僅文件設計，不修改Pages workflow或宣稱無停機部署/活動已上線。新增閃避、原框、訪客及槽位隔離測試，Chromium冷卻測試已更新。尚未取得本批CI與實機視覺驗收；無新素材、外部依賴或密鑰，不需上傳。僅使用者Merge。


## Batch 051 更新
Batch051：前PR56已合併，main 89ace6f27e53a87b9ba4d514e757042cba959165，CI46873030448、Pages46873030572成功。依使用者回饋，世界資源/生物框使用原PNG，僅顯示EDEN EYE標題與樣本區（圖示、ID、名稱、稀有度/分類/時代或生物等級、CLASS及測試標示），不顯示授權及採集狀態列；原採集/授權規則不變。提高字級及留白，修正生物框高優先度背景規則：素材載入後外層透明、無額外矩形底，內容裁切；素材缺失才用斜切fallback。探索背包及倉庫使用共用完整掃描卡：電腦滑鼠停留顯示浮窗，手機背包點擊開可關閉浮窗，倉庫點擊沿用原物品操作視窗並顯示掃描卡；保留拆分、丟棄、學圖紙、拖曳與快捷欄，新增25種現有物品專屬諷趣介紹，保留真實資料及暫定安全分級，不承諾未實作能力。發布基礎：DEV沿用main/原Pages網址與原IndexedDB及訪客索引，不要求使用者改分支流程。新增Vite staging/live模式、清楚的版本標籤及各自IndexedDB、localStorage、sessionStorage命名空間；新增手動Build release candidate workflow，從選定ref建置並上傳含commit SHA的測試/正式候選檔案，不部署網站、不自動發布、不建立正式環境/新分支，原Pages workflow不變。三個獨立網站與伺服器資料庫、正式帳號及活動後台仍需主機與配置；尚未選定供應商，不開通付費服務。新增單元與Chromium測試，最新CI與實機尚未驗證。依本次回饋正式認證與伺服器資產順延052、市場053、交易驗證054、平衡055，其餘依序順延。無新增美術/套件/密鑰，不需手動上傳。僅使用者Merge。


## Batch 053 更新
Batch053：前PR58已合併，main 9715136edfc67b72a382f926cd93ccc1c13c14e0，CI46890231251、Pages46890231196成功。使用者明確表示EVE外型晚點定，維持未定案及057/058相依順序，無須上傳素材。按原路線實作可選Supabase後端連接基礎（供應商選擇為開發提案，未建立外部專案、未開通付費）。設定頁新增線上渡界者帳號：只在有效HTTPS supabase.co專案origin及sb_publishable公開金鑰配置完成時提供管理者預先建立的電子郵件/密碼測試登入；以Auth token endpoint驗證，再向Auth user endpoint取得伺服器身分，使用Bearer JWT讀取個人伺服器貨幣及物資。只讀介面，帳號、資產資料與本機存檔分開，無自動匯入、同步、交易、付款或發獎；未配置時明示本機模式，不收集密碼。Session僅在設定頁記憶體，不持久化token，不實作refresh token、自助註冊、信箱驗證、忘記密碼、Google登入；離開設定頁/刷新需重登入，顯式登出嘗試撤銷該session，access JWT可能持續至到期。API失敗不信任本機值，檢查資產owner及非負安全整數、拒絕跨帳號/重複資料。Supabase SQL migration建立epoch_wallets及epoch_assets，Auth user trigger及既有使用者補建零餘額wallet；RLS與最小權限只允許authenticated SELECT自身資料，anon無權、authenticated不可新增/修改/刪除；不開放任何客戶端資產寫入，未實作權威戰鬥/結算服務。資產目前按item ID計數，品質、實例、交易帳本待市場階段正式建模。DEV Pages build接受兩個GitHub repository variables（公開URL及publishable key），staging/live不回退DEV，需各自配置專案，候選workflow尚未配置正式憑證。無真實金鑰入庫、無新依賴、無素材。新增mock HTTP單元測試及SQL權限驗收腳本，尚未執行本批CI、真實Supabase連線或SQL驗收，未宣稱正式認證已上線。先用專屬DEV測試專案，操作指南見docs/architecture/SUPABASE_SETUP.md。下一批054市場資料模型/伺服器交易規則前置（真實多人交易依賴後端配置、權威資產發放及權限驗收）；不可用本機物品冒充正式交易資產。僅使用者Merge。
