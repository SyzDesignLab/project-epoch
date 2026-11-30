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
