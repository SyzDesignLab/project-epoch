# Combat & bounded mastery — Batch 012

Pure combat state owns position, facing, health, enemy, cooldowns, windup and mastery. Scene renders it and sends event/health/mastery changes to React; UI queues one-shot J/K or touch actions. Movement base 135 (previously 180), max frame 100ms, shared collision. Player attack radial 65px, terrain line sampling, damage max(1,attack-defense), interval 650ms adjusted by mastery. Enemy range45, windup400ms, cooldown1200ms after resolution; orange warning. Dodge lasts200ms, 425px/s, cooldown1500ms, collision and temporary invulnerability, last facing if no directional input. Defeat disables actions and gathering; no rewards or penalties yet. Re-entry resets combat HP to saved character HP and enemy to full; gathering remains immediate.

Mastery: 0–100 integer per skill, linear percentage caps run25%, attack frequency25%, attack power40%. Attack interval =650/(1+bonus), attack floor(base*(1+bonus)); running 135–168.75. Earn 1 point per100 actual normal movement px, 1 attackSpeed per hit, 1 attackPower per nonfatal hit or 4 per killing hit. No training from missed attacks or stationary wall pushes. Dodge travel excluded. Absolute mastery snapshot manually persisted through existing CAS, componentwise max; no duplicate addition. Unsaved progress and fractional distance remainder lost on exit/retry. Optional Character.mastery validated and projected by codec, old schema2 accepted. Equipment and item modifiers not implemented; future independently capped layers, additional skills. All values provisional.

Manual acceptance: keyboard and touch, attack hit/miss/cooldown, enemy windup and damage, dodge collision, defeat/retry, gathering, mastery cap and explicit persistence/reload. Browser tests outstanding. No new dependencies.

## Batch 013

Dodge mastery 0–100, effective cooldown 1500*(1-0.2*points/100), speed 425*(1+0.1*points/100), duration200ms fixed. Dodge speed locked at action start. Award +1 only if actual enemy windup resolves during immunity and current or dodge-origin position is hittable. No empty dodge/ordinary escape award. Old 3-key mastery normalized to fourth key dodge:0. Canvas left mouse attack, solo Ctrl key release dodge, mobile buttons remain. Enemy chase100, windup500. Other rules and manual mastery checkpoint unchanged.

## Batch 014

Mastery now saved on confirmed withdrawal/defeat, not manual checkpoint. Both outcomes preserve earned mastery and restore HP. Orange windup progress bar exposes existing 500ms timing; dodge rule unchanged.
