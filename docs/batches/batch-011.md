# Batch 011 — Enemy AI & Health

Scope: data-driven juvenile raptor, patrol/chase/return/defeated state, terrain collision, enemy health contract and bar, player HP and warning text. No attacks or damage, no rewards, no new dependency or save schema changes. Record user feedback that lower-right gathering notice is temporary; future in-game HUD notice above action buttons, no position change now.

Acceptance: npm ci, typecheck, lint, test, build; manually verify patrol, approaching within range triggers chase, moving away returns enemy to territory, no damage, enemy bar and player HP, obstacle collision, re-entry resets enemy, existing gathering unaffected. Test keyboard/mobile and small screen HUD. Direct movement has no pathfinding and may stall on obstacles.

Actual verification: previous PR CI 46274759802, main CI 46275047269 and Pages 46275047391 succeeded. Program commit 2a3d00f9 CI 46275664115 succeeded: npm ci, typecheck, lint, test (135 across 16 files, 11 new), build. Verify final documentation-only PR checks before merging. No real browser or device checks. Vite large chunk warning and formatting debt remain.

Next: user merges then Batch 012 real-time attacks and dodge.
