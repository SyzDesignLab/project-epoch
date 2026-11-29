# Batch 006 — Inventory & Item Management

Scope: pure immutable add/remove/split/consolidate rules; strict stack compatibility and local IDs; inventory UI with search/category/rarity, 24 slots per page, details, split, consolidate, discard confirmation; one-time explicit preview supply grant and codec preservation; single save hook mutation entry.

Acceptance: npm ci, typecheck, lint, test, build. Manual: create/load a character, claim preview supplies, refresh and verify no repeat claim, search/filter, split, consolidate, discard with confirmation and refresh. Old save imports remain valid; no silent overwrite on errors. No equipment/consumption/crafting/real trading, capacity limit or final art.

Actual verification: Batch 005 PR CI 46265783357 and main CI 46265988739 succeeded; Pages deployment 46265988706 succeeded (URL https://syzdesignlab.github.io/project-epoch/). Program commit ff8666b9 CI 46266666664 succeeded: npm ci, typecheck, lint, test (73 tests across 8 files; 17 new), build. Latest documentation-only commit checks should be verified before merge; no actual browser or touch test. No new dependencies. Format check is not a required CI gate.

Next: after user merges, Batch 007 Phaser integration.
