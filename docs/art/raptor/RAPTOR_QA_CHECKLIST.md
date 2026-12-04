# Mandatory QA gate

## 2026-12-04｜00a-2 原畫退件（最新，優先於下方歷史）
使用者指出八向候選原畫將原有小手畫成翅膀。檢查原圖及候選圖可見前肢羽毛過度、手腕/手指/爪輪廓缺失，且頭眼比例與羽毛密度偏移；整套候選拒絕作為 Master，禁止上傳或匯入舊 ZIP（SHA256 3f9b28af895522fc7b418116b803859fd90e12f06bade8058b32a8eabbb15918），已存在的舊圖亦不得顯示為候選。保留原始參考 ZIP 與舊遊戲素材、已驗收尺寸7/7、現有戰鬥及HUD。下方舊上傳指示作廢；無需使用者重傳參考圖。新圖逐方向核對原始小型彎曲前肢、肘部/前臂/腕、原圖可辨識的手指與爪，羽毛僅覆於手臂，不得形成鳥翼或取代手；自然遮擋可接受，禁止缺失/額外肢體。保持頭眼、條紋、原羽毛密度及唯一尾巴。先以原始 master-multiview.webp 與 master-basic-poses.webp 逐方向修正並在分離/去背前確認結構及畫風，先小量驗證，不再批量處理錯誤原畫。Master 0/8、正式動畫0/288，A02後踹仍待Master批准。PR74保持draft，main/Pages v0.0.66不變。此次僅退件、匯入防護及文件更新；尚未重繪，最新CI待驗證。


Batch00 size gate approved by user on 2026-12-04 (7/7); existing scales immutable. New master and animation QA remain separate. Reject mirrored substitute directions and A02 backward-kick / foot sliding / non-alternating gait; independently painted poses required.

以下為歷史紀錄，以上方驗收為準。


Each direction and frame: original style/palette, head/body/feather proportions, identity, actual world body scale, single head/neck/torso/tail with correct tail root, two fore and two hind limbs (natural occlusion only), correct joint anatomy and perspectives, no duplicated/merged/missing limbs, whole-body dynamics, anticipation/impact/recovery/inertia, continuity/foot planting, no size jump, true alpha, no fringe/red/green artifacts, no clipping/overlap, correct loop and state transition, hit timing once, safe dodge, HUD/EVE regressions. Reject any failing frame; do not integrate as approved.

Progress per direction: not started → generated → art QA → anatomy QA → alpha & size QA → atlas → integrated → tested. All required true before completed. Legacy procedural animations and user screenshot examples do not establish final QA. Current size pass pending actual CI and user visual review; master directions not approved. Verify actual browser screenshot/artifacts with run IDs. Do not report FPS/memory without actual test data. Lab Batch00 has existing sprite playback, frame step, speed/loop/background/size/anchors/collision/lock; full master comparisons, exact source-size mode, hit markers, multi-creature & locomotion test remain future work, not passed.
