# Batch 012 — Real-time Combat & Bounded Mastery

Scope: slower movement, bounded run/attack-speed/attack-power mastery, actual movement and hits train skills, character page and exploration progress, explicit save, real-time attack/dodge, enemy windup and damage, temporary HP/defeat. Existing gathering and inventory unchanged. No equipment modifiers, loot, final expedition settlement, level XP or schema version bump.

Acceptance: npm ci, typecheck, lint, test, build. Manual: compare slower movement, hit and miss, cooldown, dodge, enemy warning, HP and defeat, blocked actions, re-entry; verify wall pushing and misses do not train; save mastery then reload character page; unsaved mastery lost on exit; old saves work. Verify touch/desktop and no duplicate grants.

Actual verification: previous main CI 46276365788 and Pages 46276365805 succeeded. Program commit 957500a3 CI 46277252395 succeeded: npm ci, typecheck, lint, test (146 across 17 files, 11 new), build. Verify final documentation-only checks before merge. No browser or touch verification; build size and format debt remain.

Next: after user merges, Batch 013 expedition settlement, revisit save timing, loot and defeat rules.
