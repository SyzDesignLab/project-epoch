# Permanent size registration — Batch 00

Base main 9387f980c15a66b4f5dc26e3b9757b1b4c9fd131; CI and Pages runs 47135911911/47135912104 success. Actual repository images inspected from base64 connector: basic 768×768, alert 1024×1024, combat 1536×1024. Current approved-by-user preference: alert appearance, not a new overall dimension. Its unchanged display size = 68×256/192 = 90.6666666667 world units per 256px cell, scale 0.3541666667 per source pixel; 0.5,248/256 foot origin. VIEW_WIDTH 800, VIEW_HEIGHT 450, backing1920×1080, camera zoom2.4. Screen px = world×viewport CSS width/800. No fixed screen pixel size independent of viewport.

|family|source/logical canvas|world display canvas size|source mapping|foot x,y|
|---|---|---|---|---|
|basic + existing baked walk|192|68|68/192|.42,186/192|
|alert (immutable)|256|90.6666667|68/192|.5,248/256|
|current landscape combat|640 padded|144|144/640=.225|.5,248/256|
|legacy square combat compatibility|256 nominal|90.6666667|68/192 nominal|.5,248/256|
|procedural tail|960 virtual source, raster320|216|216/960=.225|.5,.62|

Legacy art has different painted scale/padding. Manual comparison of actual alert vs running source anatomy shows combat head/torso larger in source pixels; .225 is a fixed candidate source ratio selected from approximate torso/head proportions and earlier reports, **not** a pixel-perfect measured anatomical match or accepted result. Basic stays at 68 because source proportions are close, not because canvas sizes must match. All frames in a family use same authored scale, no per-frame silhouette measurement, no runtime auto-calibration. Do not treat 144 or 216 as physical body size. If user still sees a mismatch, use actual lab screenshots and manually register source landmarks once, without altering alert. Do not change alert reference. New art will use approved body proportions on one shared canvas template (canvas and final anchor pending approval).

Collision radius17, attack distances and 3-bite/1-tail, HP/damage/knockback unchanged. Ground foot = actor y + radius×.7; lock center offset x=-8 (mirror +8), y=foot−26; card above foot79; bars actor y−62/−73. Fixed body lock size58, not tail extent. Ground projection guide only; existing world depth retained; no new shadow art this batch. Source-specific origins preserve soles; no dynamic auto-scaling. Actual screen comparison via Phaser lab #/raptor-lab, identical applyRaptorSprite used by EnemyEntity. Normal/alert/run pose comparison available after PR deployment, CI screenshots from actual browser, not fake game screenshot. User confirmation is required; do not generate new art before size gate.
