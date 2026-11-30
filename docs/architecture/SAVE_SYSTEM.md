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
