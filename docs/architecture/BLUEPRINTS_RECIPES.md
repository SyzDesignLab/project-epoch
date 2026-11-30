# Blueprints and recipes — Batch 017
Existing RecipeDefinition binds recipe ID to blueprint ItemDefinitionId, requiredEra, ingredients, optional slots and output. Catalog validates bidirectional reference. No new schema. knownRecipeIds in GameState is permanent recipe knowledge, validated and serialized by existing codec. Existing blueprint items are nontradeable by definition; no market yet.
core/recipes/operations.ts: inspectRecipe returns learned/eraReady/copies/material counts. Era readiness requires both recipe and blueprint use era unlocked, not exact current era; counts aggregate all stacks and rarities by definition. claimPreviewBlueprint receives explicit whitelist of three provisional free recipes, checks validated state/known/ownership/era, adds a common blueprint. Not a permanent acquisition economy; can reclaim discarded unlearned copy, cannot accumulate via this source. Future NPC/exploration sources may grant using addItems with separate eligibility. learnRecipe checks validated state, correct catalog link, unlearned, era, exact owned instance; removes one and appends recipe ID in one immutable transition. No ingredients or currency deducted, extra copies untouched. useLocalSave.mutateState uses synchronous in-flight guard and SaveService CAS; failed writes preserve old state, stale writes rejected. No trusted server ownership.
WorkshopPage and RecipeCard display existing definitions, status/filters/requirements, reuse ItemIcon with stone artwork. No actual crafting, equipment, optional selection or custom naming yet. Next batch must recheck all eligibility in pure rules at execution, not trust UI. Material display is advisory and does not reserve inventory. No browser acceptance yet.

## Batch 018

RecipeDefinition.blueprintRarity governs new grants; source policy in core/recipes/quality.ts, grantBlueprint checks allowed source and era but real event/payment integration pending. Preview low-tier only; legacy instance rarity unchanged. Codex learned via knownRecipeIds, hidden high-tier projection. See CODEX.md.

## Batch 019

Learned recipes now support deterministic ordinary crafting with count, stock and era validation. See CRAFTING.md. Optional materials and probabilistic quality deferred.

## Batch 026

First real epic blueprint via quest reward, grantBlueprint enforces source. Bone blade recipe available after learning, anonymous until learned in codex/workshop. Existing preview supplies unchanged.
