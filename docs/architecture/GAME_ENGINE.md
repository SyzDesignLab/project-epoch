# Phaser integration — Batch 007

Phaser 3.90.0 is loaded only on the exploration route through a dynamic import. React GameViewport owns a unique DOM host per effect; late async loads are ignored after cleanup, game.destroy(true) is called on unmount, callbacks are guarded by active flag. Scene ready and pointer inspection are passed through SceneBridge; React does not render every frame. Initialization timeout/retry is exposed. Browser validation remains required.

Logical world 960 × 540, grid 60, center spawn. Phaser AUTO renderer with FIT and CENTER_BOTH; responsive host 16:9. PrimitivePreviewScene draws provisional geometric terrain and a stationary spawn marker; a pointer press displays a marker and clamped logical coordinates. No character movement, physics, keyboard control, resource grants, or save writes. Batch 008 will add movement and collisions, keyboard and touch controls. Formal art not included.

Acceptance: repeated entry/exit should leave one canvas only, desktop/mobile resize should preserve aspect ratio and pointer mapping, ready/error states should be clear. No actual browser or device checks performed in this batch unless subsequently recorded.

Build warning: Vite reports a chunk exceeding 500 kB after minification. Dynamic loading isolates the engine from initial navigation; actual network and low-end mobile performance remain unmeasured.

## Batch 008

PlayerEntity renders a temporary circle, direction marker and saved character name. Exploration requires valid local character. Input source map preserves separate keyboard and pointer sources, normalizes direction vectors, clears on blur/visibility changes/unmount. Direction controls use pointer capture with cancellation; keyboard is scoped to focused viewport. SceneBridge reads directions and passes name. Movement is pure TS: 180 logical px/s, max 100ms delta, <=4px substeps, axis-separated circle collision and inset bounds with player radius. No Arcade Physics, combat, gathering, or position persistence. Character creation still uses a placeholder; final full-body preview and directional sprite assets remain planned. Browser and touch acceptance required.

## Batch 009

Circular VirtualJoystick replaces D-pad; normalized displacement with 22% dead zone and eight sectors feeds existing direction set, no variable speed. Pointer capture and reset on release, cancellation, blur and hidden tab. Keyboard retained. Previous screenshot showed only right button; exact browser rendering cause not verified. Scene emits current position and nearby node changes, reads persisted depletion list; ResourceEntity renders distinct temporary markers. Gathering details in GATHERING.md. Prominent return links top and bottom. No new physics.

## Batch 010

Resource HUD and loot notices are React overlays; scene bridge unchanged. Future proposal (not implemented): hand-drawn top-down terrain and player sprites, camera follow, immersive HUD with health/minimap, mobile joystick and attack/dodge/interact; current fixed 960x540 grid is placeholder. Enemy/combat/expedition/random-map batches precede formal asset integration and mobile optimization. User supplies Flow art.

## Batch 011

EnemyEntity and pure enemyAI/health systems add one juvenile raptor with patrol, chase, return and defeated mode, shared static terrain collisions and temporary health display. React receives mode transitions, shows stored player HP; no damage or enemy save writes. See ENEMY_AI.md. Future loot HUD anchored inside game viewport above right-side action buttons, not page bottom; current toast location stays provisional until HUD layout review.

## Batch 012

Scene owns pure combat step and entities render snapshots. J/K or buttons enqueue one-shot actions; HUD updates on health, mastery and event changes. Movement base135, mastery capped. Temporary combat HP and explicit mastery checkpoint; see COMBAT_MASTERY.md.

## Batch 014

Scene readPaused freezes combat after withdrawal/defeat. EnemyEntity renders windup progress above HP. Expedition-local loot and settlement in EXPEDITION.md. No final art, camera or procedural maps yet.

## Batch 015

SceneBridge passes one PrimitiveMap snapshot to scene, combat, AI and resource rules. Seeded placement, fixed world size. See PROCEDURAL_MAP.md.

## Batch 016

SceneArt preloads registered scene textures and draws aspect-fit bottom-centered images when available. ResourceEntity and terrain use deterministic seed variants. Collision unchanged, missing images use existing geometry. See ASSET_PIPELINE.md; all seven binaries uploaded and verified by CI; actual browser rendering pending.

## Batch 019 HD render

World stays 960×540, render buffer 1920×1080; main camera zoom2 centered on world center, text resolution2, antialias and smooth filtering. FIT CSS scale unchanged. Fixed 4x pixel count; no dynamic DPR, 4K, camera following, or GPU benchmark. Browser input/visual verification pending. See batch-019.md.
