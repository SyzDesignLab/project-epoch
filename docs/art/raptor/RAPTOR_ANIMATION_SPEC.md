# Animation rebuild specification

The new A/B/C/D IDs supersede legacy A01–A15 naming only for the rebuild; existing runtime and atlas slots remain intact until validated replacements. All directional animations use N NE E SE S SW W NW; reused assets explicitly indexed. No new animations before size and master gate.

| ID | Name | Frames/direction | Playback | Reuse |
|---|---|---|---|---|
|A01|普通待機 (idle)|12|loop|—|
|A02|普通行走 (walk)|8–12|loop|—|
|A03|環境觀察 (look)|20|once|—|
|A04|眨眼 (blink)|4–6|random|—|
|A05|方向轉換 (turn)|4–8|once|—|
|A06|開始行走 (walk_start)|4–6|once|—|
|A07|停止行走 (walk_stop)|4–6|once|—|
|B01|察覺異常 (notice)|6–8|once|—|
|B02|警戒啟動與炸毛 (alert_start)|10–12|once|—|
|B03|警戒待機 (alert_idle)|12|loop|—|
|B04|威嚇 (intimidate)|12–16|once|—|
|B05|警戒觀察 (alert_look)|12–16|once|—|
|B06|解除警戒 (alert_end)|8–12|once|—|
|B07|表情過渡 (expression_transition)|6–8|once|—|
|C01|奔跑起步 (run_start)|6–8|once|—|
|C02|追擊奔跑 (chase_run)|10–12|loop|—|
|C03|奔跑急停 (run_stop)|6–8|once|—|
|C04|嘶咬蓄力 (bite_windup)|6–8|once|—|
|C05|嘶咬攻擊 (bite_attack)|8–12|once|—|
|C06|嘶咬收招 (bite_recovery)|6–8|once|—|
|C07|甩尾蓄力 (tail_windup)|6–8|once|—|
|C08|甩尾攻擊 (tail_attack)|10–12|once|—|
|C09|甩尾收招 (tail_recovery)|6–8|once|—|
|C10|輕度受傷 (hit_light)|6–8|once|—|
|C11|重度受傷 (hit_heavy)|8–12|once|—|
|C12|受傷恢復 (hit_recovery)|6–8|once|—|
|C13|戰鬥待機 (combat_idle)|12|loop|—|
|C14|戰鬥移動 (combat_move)|8–12|loop|—|
|D01|搜尋目標 (search_target)|12–16|once|—|
|D02|失去目標 (lost_target)|8–12|once|—|
|D03|返回活動區域 (return)|共用|loop|A02/C02|
|D04|巡邏 (patrol)|共用|loop|A02|
|D05|死亡倒地 (death)|12–16|once|—|
|D06|屍體狀態 (corpse)|1|static|—|
|D07|屍體消失 (despawn)|6–8|once|—|
|D08|重生 (spawn)|依機制|event|—|

Phase A: direction logic, transparent art, actual movement sync, no foot sliding, coordinate sync. Phase B: notice→look→focused eyes→raised feathers→alert→threat→calm restoration; HUD/lock/card colors sync. Phase C: windup, impact once, recovery, inertia, cooldown, separate detect/chase/attack/hit ranges. Bite forward, tail aligned with actual sweep, dodge and death priority; no damage during windup, no repeated damage on animation loop. Preserve current 3 bites + 1 tail, 4/8 attack and slower tail, no attack text until explicit change. Phase D: random spawn, patrol, territory, notice, search/lost, return, combat release, death/corpse, drops, despawn/respawn cooldown and cap; world/biosafety rules; no unapproved new drops. Phase E: actual PC/mobile landscape, all directions/continuity/state/alert/chase/attack/dodge/lock/collision/death/drop/respawn/HUD/EVE/FPS/memory/map preload/multi-creature tests; no invented data. Manifest lists every motion and direction, all rebuild slots not started until actual work. Use existing renderer; index frame count/coords/fps/loop/anchor/offset/impact/transition/next state after art accepted. No repeat poses to pad frame count.
