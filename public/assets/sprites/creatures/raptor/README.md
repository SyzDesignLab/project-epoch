# Raptor painted atlas
Add (not replace) basic-sw.webp here. Game atlas: 768×768 transparent WebP, 4×4 cells 192×192, 16 frames row-major.
0–3 idle/breath/blink, 4–11 alternating walk, 12–15 observe/turn head. Same scale and foot baseline y=186. Left three-quarter view and mirror only; N/S and distinct side/back angles remain pending. No attack/alert art yet. The loader intentionally reports missing instead of pretending art is present. Keep original high-resolution source separately. Do not delete older assets until acceptance.


Alert atlas: alert-sw.png (original uploaded Git blob). A square 4×4 sheet at least 768px across, row-major, same normalized foot anchor (0.5, 248/256). Frames 0–7 raise, 8–11 alert idle, 12–15 threat. CI requires actual decoded atlas, not a missing-art fallback. Angry running remains pending.
