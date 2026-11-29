# Phaser integration — Batch 007

Phaser 3.90.0 is loaded only on the exploration route through a dynamic import. React GameViewport owns a unique DOM host per effect; late async loads are ignored after cleanup, game.destroy(true) is called on unmount, callbacks are guarded by active flag. Scene ready and pointer inspection are passed through SceneBridge; React does not render every frame. Initialization timeout/retry is exposed. Browser validation remains required.

Logical world 960 × 540, grid 60, center spawn. Phaser AUTO renderer with FIT and CENTER_BOTH; responsive host 16:9. PrimitivePreviewScene draws provisional geometric terrain and a stationary spawn marker; a pointer press displays a marker and clamped logical coordinates. No character movement, physics, keyboard control, resource grants, or save writes. Batch 008 will add movement and collisions, keyboard and touch controls. Formal art not included.

Acceptance: repeated entry/exit should leave one canvas only, desktop/mobile resize should preserve aspect ratio and pointer mapping, ready/error states should be clear. No actual browser or device checks performed in this batch unless subsequently recorded.

Build warning: Vite reports a chunk exceeding 500 kB after minification. Dynamic loading isolates the engine from initial navigation; actual network and low-end mobile performance remain unmeasured.

## Batch 008

PlayerEntity renders a temporary circle, direction marker and saved character name. Exploration requires valid local character. Input source map preserves separate keyboard and pointer sources, normalizes direction vectors, clears on blur/visibility changes/unmount. Direction controls use pointer capture with cancellation; keyboard is scoped to focused viewport. SceneBridge reads directions and passes name. Movement is pure TS: 180 logical px/s, max 100ms delta, <=4px substeps, axis-separated circle collision and inset bounds with player radius. No Arcade Physics, combat, gathering, or position persistence. Character creation still uses a placeholder; final full-body preview and directional sprite assets remain planned. Browser and touch acceptance required.
