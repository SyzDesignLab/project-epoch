# Basic crafting — Batch 019
core/crafting/operations.ts exposes inspectCraft, planCraft, craftItems. Learned recipe and unlocked recipe/blueprint/output use era required. Max min(99, output grant cap, ingredient availability). Positive safe integer count; recipe ingredients distinct valid materials. Auto allocation low rarity first then inventory order; UI previews per-stack quantity/rarity. No material reservation, recompute on execution. Remove exact stacks then add output as immutable transition; old IDs cannot be reused for newly created output. Existing SaveService CAS and useLocalSave guard provide single committed change; stale/failed saves not published. Standard output common, no extra effects, craftedBy character ID, normal metadata stack rules and codex history. No costs besides listed ingredients; learned knowledge preserved. No optional/custom material/name/probabilities/equip/use. Offline data not trusted for future multiplayer.
Render improvement separate from gameplay: fixed backing buffer 2x, world dims unchanged; camera centered, text texture resolution2. Actual browser acceptance pending; not dynamic DPR/4K. See GAME_ENGINE.md.

## Batch 020

Advanced path separate from deterministic basic mode; exact material selection, optional modifier, chance preview, single atomic outcome. See ADVANCED_CRAFTING.md.

## Batch 021

Basic crafting now requires gear recipe threshold; skill snapshot determines workmanship and awards XP atomically. See SMITHING.md.

## Batch 022

Basic and advanced committed success use existing LootNotifications; label actual name/count and grade (rarity fallback), starting grade for basic batch. Failed trial or save produces no success notice.
