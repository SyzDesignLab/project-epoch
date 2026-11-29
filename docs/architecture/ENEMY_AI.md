# Enemy AI & health — Batch 011

One provisional enemy definition, juvenile raptor, in src/data/enemies.ts. Level 1, HP30, attack4, defense1, radius17, patrol55/chase115 logical px/s, detect140, lose210, leash240, stop38. Four waypoint patrol around spawn (575,80). Pure EnemyState holds position/mode/waypoint/health; tickEnemy selects patrol/chase/return/defeated. Return does not reacquire until arrival. Shared moveWithCollision uses existing player-radius terrain and world constraints, bounded delta and substeps. Direct movement may stall at obstacles; no pathfinding or dynamic actor collisions. Enemy stops approaching at 38px but does not prevent the player walking through it.

EnemyEntity owns transient state and renders temporary circle, name, health bar and alert color; scene reports only mode transitions to React. ExplorationStatus shows saved player HP and enemy mode. Health helpers validate integer bounds, clamp damage to zero and identify defeat; no damage caller in this batch. No combat, loot, persistence or new schema. Re-entering scene creates a fresh enemy. Attack/defense values are placeholders for Batch 012. Actual browser/device acceptance remains outstanding.

## Batch 013 balance

Juvenile raptor chase115→100px/s, patrol55 unchanged; combat windup400→500ms. Player base135 unchanged. Other stats unchanged. Provisional balance; actual playtest pending.
