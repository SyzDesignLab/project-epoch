# Raptor painted atlas
Add (not replace) basic-sw.webp here. Game atlas: 768×768 transparent WebP, 4×4 cells 192×192, 16 frames row-major.
0–3 idle/breath/blink, 4–11 alternating walk, 12–15 observe/turn head. Same scale and foot baseline y=186. Left three-quarter view and mirror only; N/S and distinct side/back angles remain pending. No attack/alert art yet. The loader intentionally reports missing instead of pretending art is present. Keep original high-resolution source separately. Do not delete older assets until acceptance.


Alert atlas: alert-sw.png (original uploaded Git blob). A square 4×4 sheet at least 768px across, row-major, same normalized foot anchor (0.5, 248/256). Frames 0–7 raise, 8–11 alert idle, 12–15 threat. CI requires actual decoded atlas, not a missing-art fallback. Angry running remains pending.

## Combat atlas A07–A10 (Batch059c)
Add combat-sw.png, not a replacement for basic or alert. Transparent square 4×4 equal cells, at least 768×768 (prefer 1024 or 2048), row-major. Left-facing SW three-quarter view, same proportions/feather colors and scale as alert-sw.png; anchor x=50%, y=96.875% of cell. Each cell contains a complete subject, no shadows extending beyond cell, no labels or grid lines.
0–3 A07 angry run loop: left contact, passing, right contact, passing. 4–7 A08 bite: crouch, jaws open and neck retract, impact jaws close and neck extend, return. 8–11 A09 tail: coil, opposite twist, tail sweeps out at impact, return. 12–15 A10 hurt: recoil, peak recoil, regain balance, settle. Each action has 4 original poses, not merely rotated/scaled copies. Impact cells 6 and 10 match actual simulation impact. Real eight-direction art is not included: same left view and existing mirror only. CI requires the actual PNG and all 16 cells. Do not merge before file upload and CI pass.


Delivered landscape compatibility (1536×1024): separate 16 alpha components, pack at fixed pixel scale and foot anchor into 640 cells; run source row 2, bite row 3, tail source 12/13/14/3, hurt source 15 held. This is provisional art mapping, not four unique hurt or verified tail poses. Original square format remains supported. No change to original PNG.

原生成圖alpha輪廓本機檢查16個主體，最長尾羽相對最低腳底中心延伸311px；因此使用640px透明格（非縮放原畫），避免512格裁切。遠端PNG雜湊不同仍須實際CI確認。


## Batch059c2
Batch059c2 補修：PR70已合併，main cb5f2f946a346276fc67a5749973aa238f55ec49，CI47116388383、main CI/Pages47117624122/47117624609成功；使用者實測戰鬥龍異常放大、尾擊像抽搐、受傷太短。原640透明格被換算為226.67世界單位，導致原畫像素密度高於普通192px素材；改固定68/192×0.6世界單位/源像素（640格136世界單位），以本機參考姿勢校準，不逐格拉伸或改顏色，正常/警戒尺寸維持，實際身形仍需玩家驗收。A09採上傳原畫第13格，分離尾羽及軀幹、尾根固定、12個烘焙姿勢，預備反向蓄力→大角度掃出→收回，軀幹小幅重心轉動，命中第7格與原800ms前搖/500ms後搖同步，非新手繪原畫或完整3D旋身；保留原PNG。A10反應180→420ms，受擊向遠離玩家方向在140ms內碰撞限制後退12世界單位（ease-out），剩餘時間短暫停止主動追擊/新攻擊，已承諾攻擊繼續判定但位置隨實際後退；仍用原單受傷姿勢，未冒充四格獨立原畫。攻擊3/1循環、4/8攻擊力及其餘冷卻/移速、HUD與EVE不變，無招式文字。新增尺度、尾擊節奏、後退單測與瀏覽器實際烘焙至少8個不同透明輪廓檢查；目前未執行新CI/真機，不宣稱美術完成。無需上傳素材；使用者合併。下一批059d正式撤離/戰敗結算，前置本次驗收；八向及正式獨立逐幀仍待補。
