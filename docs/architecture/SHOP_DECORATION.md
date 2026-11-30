# Shop decoration — Batch023
One fixed 8×6 grid per character. Decoration metadata in data/decorations.ts: dimensions, comfort, appeal, style, temporary symbol. Coordinates zero-based anchor; rotations 0/90/180/270; quarter turns swap dimensions. Reserved entrance cells (3,5),(4,5). Bounds, overlaps, entrance and integer coordinates validated by core/decoration/layout. Furniture definitions category decoration, maxStack1, tradeable. Wood table2×1 (comfort1 appeal2), stone stool1×1 (2,1), fern planter1×2 (2,3); all primitive natural style. One free set per character (shopStarterClaimed), NPC sells additional table20 stock4/stool12 stock6/planter16 stock4; base buyback8/5/6. No restock. Prices/metrics provisional.
GameState.shopLayout optional array {item:ItemInstance,x,y,rotation}; ownership exclusive between bag and placed. Place removes exact instance, move changes coordinates only, retrieve restores same metadata and ID. Validator checks combined item IDs and metadata; inventory grants and splits reserve placed IDs. Codec projects item metadata in both places, discovery merges placed items. CAS commits each edit, preview remains unsaved until confirmation. Old schema2 saves accepted, no new dependency. Layout not trusted server-side. UI grid buttons (mouse/touch/keyboard), no drag/free pixel placement. Comfort and appeal derived sums, style set; no actual visitor/revenue/comfort effect, no NPC pathfinding beyond entrance cells. No new art or actual browser test.

## Batch 025

Long press 450ms on placed cell using pointer capture, pre-hold movement tolerance10px, preserve grab offset; drag preview or release then tap new anchor, confirm drop to commit. Original position retained until save. Pointer cancellation, invalid positions, keyboard/list selection. No real browser test.

## Batch 026

Pointer release after long press automatically commits valid new anchor, invalid/cancel returns original; no separate confirmation for drag, click/rotation/keyboard confirmation preserved. Final position from release event, not stale state. Real pointer tests pending.
