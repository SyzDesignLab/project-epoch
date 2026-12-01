# Inventory system — Batch 006

## Contracts

Core operations accept GameState, Catalog and typed identifiers. Each validates input and resulting state and returns a new state; no direct storage or React dependency. addItems fills compatible stacks and creates bounded stacks up to maxStack, with a 10000-unit per-call safety limit; splitStack uses a fresh ID and retains metadata; removeItems rejects overdraw; consolidateInventory fills earlier compatible stacks in order. Definition, rarity, exact customName, craftedBy and effect kind/value set must match. Effect order is ignored. Gear cannot stack. UUID-based instance IDs are local, checked against existing IDs, not global server identities.

## UI and persistence

InventoryPanel is rendered only for a valid local character. 24 slots per page, responsive columns, name/ID search, category/rarity filters, selected details, amount input, split, consolidate and confirmed discard. No fixed capacity yet; existing 1 MiB save limit remains. GameState updates use useLocalSave.mutateState with the latest captured valid slot, synchronous in-flight guard and SaveService CAS. No optimistic overwrite on failure; reload to resolve multi-tab conflict.

## Preview supplies

Explicit one-time local claim before gathering is implemented. Data in src/data/previewSupplies.ts, orchestration in features/inventory/logic/claimSupplies.ts. Eight definitions / 37 total units. Existing inventory preserved; same saved state commits both items and optional previewSuppliesClaimed: true. Old saves with absent marker remain valid, but importing a pre-claim backup may permit claim again. Not authenticated rewards. Earlier app versions may drop optional fields when rewriting; do not downgrade. Final game supply rules and retirement remain undecided.

No equipment, consumption, crafting, trading or item-use effects yet. Formal art supplied later; present category glyphs only.

## Batch 007 UX

ItemActionDialog uses native modal dialog, scrollable content, manual quantity plus ±10 clamped to 1..current quantity, validated split and two-step discard, visible save feedback. Close by X, ESC or backdrop when not busy; native modal focus isolation and explicit focus restoration. Both native selects use an inset CSS chevron (1rem from right edge; forced-colors fallback). Advanced IDs remain collapsed with plain-language explanation; no changes to item or save contracts. Actual browser validation required.

## Batch 010

mergeStacks transfers only the selected source into the selected compatible target, retaining target ID and overflow in source; validates and persists via CAS. useStackDrag uses pointer capture, 8px movement threshold, hit-testing visible tiles, ghost and target highlighting, suppresses click after drag; normal click opens details. Explicit two-stack selection mode supports keyboard/click and cross-page selection. Drag only between visible occupied tiles, no empty-slot move or reorder. Bulk consolidate remains separate. Browser/touch validation outstanding.

## Batch 016

Reusable ItemIcon maps stone definition to a decorative image with fallback; slots, detail, drag ghost, exploration popup, notification and report use it. Item names and interaction stay unchanged. PNG uploaded and checksum verified; browser acceptance pending.

## Batch 017

Blueprint item detail directs to workshop; learning consumes exact instance, not unrelated stacks or materials. Material inspection aggregates by definition. No manufacturing yet.

## Batch 018

Grants and removals preserve discovery history; codec backfills held items. Accessory category and shared codex filters. Resin test grant is separate, one per discovery history. See CODEX.md.

## Batch 019

Crafting auto allocates low rarity first then inventory order; removes exact quantities and grants output with craftedBy, ordinary rarity, normal stack rules, history retained. See CRAFTING.md.

## Batch 020

Advanced product metadata uses existing customName/rarity/craftedBy/effects stack contract and discovery; failed experiment grants no item. Effects stored, not activated.

## Batch 022

Trade exact stack with existing removeItems and common material grants through addItems; discovery retained. No blueprint sale. See NPC_TRADE.md.

## Batch 023

Placed furniture moves exact single instance out of bag; retrieval preserves metadata and ID. IDs globally unique including layout, discovery retained; must retrieve before sale.


## Batch 037 最新規則（覆蓋先前規格）
Batch037：顯示名稱原始時代→白堊紀（HUD、首頁、紀元通道、探索標題、物品來源共用catalog），內部primitive ID、舊存檔、時代門檻、地圖與配方不改。倉庫相容且原可堆疊的材料/消耗品單格99,990,000（9999萬），add/merge/consolidate/validation/UI一致；原maxStack留給探索（材料99、烤肉20、獨立裝備/工具/家具/圖紙1），不合併不同品質或個別屬性，1MiB存檔與單次新增10000安全門檻不變；已有舊堆疊可按整理倉庫合併，不強制改ID。探索背包將權威loot總量拆成不超過各物品上限的可見格，快捷欄最多顯示一格數量，同一物品仍可在背包中查看全部，不另計物資；尚無總格數容量限制（24格/頁），未新增掉落/負重。採集及敵人戰利品按取得先後自動分配至第一個null快捷格，已有同物品捷徑不重複，保留手動設定（即使未持有），十格滿時僅背包；自動配置只限本次探索，手動配置仍依原存檔流程保存；無物資提前入倉庫。B鍵開關探索背包並沿用暫停，文字輸入/設定視窗不誤觸，保留背包按鈕及其他快捷鍵。依截圖紅色方塊，將右側攻擊/閃避/採集整組重定位，中心約x80–89%、y66–79%，不移撤離、搖桿、背包、快捷欄；窄直式按可操作空間重新配置。原HUD素材不變。前PR42已合併，main 316732c8f4bf10e09309a5179d30884c38e60378，main CI與Pages成功（46722603742、46722603688）。本批新增上限、舊存檔、堆疊、快捷欄、B鍵及布局測試；最新CI/實機尚待確認。無新素材、無新依賴，不需上傳。原帳號順延038。
