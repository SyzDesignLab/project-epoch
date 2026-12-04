# Mandatory QA gate

Batch00 size gate approved by user on 2026-12-04 (7/7); existing scales immutable. New master and animation QA remain separate. Reject mirrored substitute directions and A02 backward-kick / foot sliding / non-alternating gait; independently painted poses required.

以下為歷史紀錄，以上方驗收為準。


Each direction and frame: original style/palette, head/body/feather proportions, identity, actual world body scale, single head/neck/torso/tail with correct tail root, two fore and two hind limbs (natural occlusion only), correct joint anatomy and perspectives, no duplicated/merged/missing limbs, whole-body dynamics, anticipation/impact/recovery/inertia, continuity/foot planting, no size jump, true alpha, no fringe/red/green artifacts, no clipping/overlap, correct loop and state transition, hit timing once, safe dodge, HUD/EVE regressions. Reject any failing frame; do not integrate as approved.

Progress per direction: not started → generated → art QA → anatomy QA → alpha & size QA → atlas → integrated → tested. All required true before completed. Legacy procedural animations and user screenshot examples do not establish final QA. Current size pass pending actual CI and user visual review; master directions not approved. Verify actual browser screenshot/artifacts with run IDs. Do not report FPS/memory without actual test data. Lab Batch00 has existing sprite playback, frame step, speed/loop/background/size/anchors/collision/lock; full master comparisons, exact source-size mode, hit markers, multi-creature & locomotion test remain future work, not passed.
