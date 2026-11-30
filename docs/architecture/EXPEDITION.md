# Expedition settlement — Batch 014

Expedition (game/systems/expedition.ts) owns player ID, gathered node IDs, one enemy-victory flag. Loot derived from definitions; no client-entered quantities. Nine fixed nodes each once per run, fresh on entry, old global markers ignored by this scene but preserved on save. Raptor reward 4 meat/2 bone once; temporary bag and acquisition notice, no persistent reward until settlement. Defeat retention floor(total*0.5) by item type; withdrawal all. All earned mastery merges by max, HP restored to max, existing inventory retained and addItems respects metadata/stack limits. Single CAS save, React holds a frozen outcome/ref and prevents double-submit; failure retains pending memory and permits explicit reload/retry if same player/era. CAS protects stale writes; no durable idempotency key, no persistent expedition resume. Separate simultaneous tabs may run independent expeditions; not an authoritative multiplayer system. Old schema2 unchanged.
Scene pauses via readPaused, avoids combat after outcome. Normal nav hidden in exploration, explicit return after settlement or error escape. Browser close/refresh/back/crash can discard pending state; beforeunload only best effort. No permanent item deduction on defeat. Numbers provisional. No map randomization or final HUD yet.

## Batch 015

Expedition stores generated PrimitiveMap in memory; loot derived from its own resource nodes. One seed per entry, error reload same seed resets pending expedition after confirmation. No durable seed/resume.

Batch 028: settlement checks the expedition map era against active and unlocked era; victory loot depends on map era. See ERA_TRAVEL.md.
