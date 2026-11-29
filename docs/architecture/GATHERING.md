# Gathering — Batch 009

Six fixed primitive resource nodes in src/data/resourceNodes.ts (2 wood x3, 2 stone x4, 2 fiber x3). Each has stable resource.* ID, reward, position and type. Existing green circles remain impassable obstacles; resource markers are not colliders. Interaction range is 70 logical px, requires a walkable position and primitive era; closest available node highlighted. Rewards use common rarity and existing addItems rules. No tool requirement.

PlayerEntity exposes position; scene publishes position to React ref and nearby node changes to state. React triggers gather via E (focused viewport, no repeat) or action button. gatherResource rechecks range, era and depletion and returns new GameState with both reward and gatheredResourceIds. useLocalSave.mutateState commits both using existing CAS, so failed writes leave the resource available and inventory unchanged. Only saved state drives depletion rendering. Refresh and re-entry do not reset gathered flags. Six finite nodes yield 20 units total; no respawn in this batch. Respawn/expedition reset and economy are later design decisions.

Optional gatheredResourceIds persists in schema 2 and validates unique resource.* IDs (not restricted to current catalog to support future IDs). Old files may omit it. Old clients may strip new fields when saving; no downgrade. Offline backup imports can roll back depletion and do not establish trusted online assets. Browser/device interaction not yet verified.

## Batch 010

Added flint x2, clay x3, wild berries x4; 9 nodes, 29 total units. Original six IDs and quantities unchanged. All current nodes must be exhausted before explicit manual renewal via renewPrimitiveResources. Only primitive node IDs removed from depletion, inventory and unrelated markers preserved; no automatic refresh or reset on entering. Temporary repeatable supply for preview, final expedition/economy rules deferred. ResourcePopup appears on nearest available node within existing 70px range (non-blocking, no automatic harvest). LootNotifications displays success after persisted commit only, 3.2s dismissal, max 4 visible, fixed lower-right with mobile nav spacing. Schema unchanged.

## Batch 014

Active exploration now uses expedition-local node depletion and temporary loot. No immediate permanent grant or manual renewal; new expedition resets nodes. Legacy saved flags retained but ignored by this scene. See EXPEDITION.md.

## Batch 015

Runtime proximity and collect use generated map resource positions and obstacles, same IDs/quantities. Legacy gatherResource remains fixed-map helper for regression tests.
