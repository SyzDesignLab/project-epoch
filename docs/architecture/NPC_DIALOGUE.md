# NPC dialogue — Batch024
data/npcs.ts defines stable NPC, node and choice IDs, branch destinations, text, optional conditions. core/dialogue/rules projects currently available choices; conditions use unlocked era, smithing XP, derived shop appeal. Merchant 朔 and wanderer 澪 at home panel (provisional story and name, not world entities). Ancient branch requires unlocked ancient, smith branch XP100, shop branch appeal3. No reward or affinity yet. Each NPC independently stores optional GameState.npcDialogue entry {npcId,nodeId,seenChoices,completed}. Missing entry starts at root; valid IDs, unique NPC and seen choices, completed0..10000. Choose checks current node and live conditions, increments completion entering terminal, retains unique choice history; restart only at terminal, retains history; close is UI-only. No chronological transcript. Each mutation uses existing CAS, stale writes rejected. Codec projects explicit fields; old saves accepted. Client-side conditions not secret or trusted; future authored node changes need migration. No true visitation or random dialogue. UI uses text badges, accessible buttons; no new art or dependencies.

## Batch 025

Optional hiddenAttempts/hiddenUnlocked and hidden choice visibility; affinity derived from unique authored choice weights. See NPC_AFFINITY.md.

## Batch 026

Completed dialogue choice history unlocks quests; NPC panel shows visible quests. See QUESTS.md.
