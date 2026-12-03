# Raptor painted atlas
Add (not replace) basic-sw.webp here. Game atlas: 768×768 transparent WebP, 4×4 cells 192×192, 16 frames row-major.
0–3 idle/breath/blink, 4–11 alternating walk, 12–15 observe/turn head. Same scale and foot baseline y=186. Left three-quarter view and mirror only; N/S and distinct side/back angles remain pending. No attack/alert art yet. The loader intentionally reports missing instead of pretending art is present. Keep original high-resolution source separately. Do not delete older assets until acceptance.


Alert atlas: alert-sw.png (original uploaded Git blob). A square 4×4 sheet at least 768px across, row-major, same normalized foot anchor (0.5, 248/256). Frames 0–7 raise, 8–11 alert idle, 12–15 threat. CI requires actual decoded atlas, not a missing-art fallback. Angry running remains pending.

## Combat atlas A07–A10 (Batch059c)
Add combat-sw.png, not a replacement for basic or alert. Transparent square 4×4 equal cells, at least 768×768 (prefer 1024 or 2048), row-major. Left-facing SW three-quarter view, same proportions/feather colors and scale as alert-sw.png; anchor x=50%, y=96.875% of cell. Each cell contains a complete subject, no shadows extending beyond cell, no labels or grid lines.
0–3 A07 angry run loop: left contact, passing, right contact, passing. 4–7 A08 bite: crouch, jaws open and neck retract, impact jaws close and neck extend, return. 8–11 A09 tail: coil, opposite twist, tail sweeps out at impact, return. 12–15 A10 hurt: recoil, peak recoil, regain balance, settle. Each action has 4 original poses, not merely rotated/scaled copies. Impact cells 6 and 10 match actual simulation impact. Real eight-direction art is not included: same left view and existing mirror only. CI requires the actual PNG and all 16 cells. Do not merge before file upload and CI pass.


Delivered landscape compatibility (1536×1024): separate 16 alpha components, pack at fixed pixel scale and foot anchor into 640 cells; run source row 2, bite row 3, tail source 12/13/14/3, hurt source 15 held. This is provisional art mapping, not four unique hurt or verified tail poses. Original square format remains supported. No change to original PNG.

原生成圖alpha輪廓本機檢查16個主體，最長尾羽相對最低腳底中心延伸311px；因此使用640px透明格（非縮放原畫），避免512格裁切。遠端PNG雜湊不同仍須實際CI確認。
