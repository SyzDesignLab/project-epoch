# Batch 008 — Movement & Local Character Reset

Scope: controllable player entity linked to valid local character, focused keyboard WASD/arrows, pointer capture direction controls, normalized diagonal movement, bounded timestep, circular terrain collisions and world bounds. User-requested local reset with backup prompt, typed confirmation, atomic CAS delete, return to empty slot. No schema change or new dependencies.

Acceptance: npm ci, typecheck, lint, test, build. Manual: create/load character, open exploration, click/focus canvas, hold WASD/arrows, diagonal movement, collide with four obstacles and world edges, release keys, blur/switch tab, use touch controls and cancel pointer, navigate away/back, confirm spawn reset. Settings: export backup, cancel reset, enter incorrect confirmation, confirm on disposable character, reload, recreate with new UUID, restore backup; conflict must not delete newer record. Do not test deletion on actual player progress without explicit consent.

Actual verification: prior PR CI 46268937503, main CI 46269194178, Pages 46269194165 succeeded. Program commit 23bb8fff CI 46270601426 succeeded: npm ci, typecheck, lint, test (101 across 11 files, 14 new), build. Latest documentation-only checks should be verified before merge. No actual browser or device tests, no user data deleted. Existing Vite chunk warning and formatting debt remain.

Next: user merges then Batch 009 resource interaction and gathering.
