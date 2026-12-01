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


## Batch 031 最新修正
Batch031：依使用者12/1要求插入單人製造／圖鑑修正，原031–040順延032–041（未採用其他未確認的大規模路線改動）。生物資訊框改為世界物件頭頂的獨立DOM overlay（不隨直式HUD移到下方）；依固定960×540世界與生物radius、血條高度投影，每次既有combat更新跟隨，維持最近生物/距離/死亡隱藏。未來跟隨鏡頭需改用相機world-to-screen；邊緣及實機待驗收。四類石製配方（石頭/遠古木/植物纖維/燧石）：石刀2/1/1/1、石斧3/2/2/1、石鏟3/2/2/1、石鎬4/2/2/2。石鏟優良、鍛造0；石鎬稀有、鍛造1；測試圖紙可於工坊領取，正式掉落遵循既有政策，暫無真寶箱/怪物掉落接線；新工具屬tool，屬性暫定，未實作挖掘/採礦及裝備生效。骨鳴刃維持骨製原配方與史詩來源；倉庫全部持有圖紙可在詳情學習，原子消耗一張、永久學習、已學/文明未達禁用，工坊高階已持有顯示真名。圖鑑不收圖紙或匿名格；有配方的成品必須親手製造才顯示，非配方天然物資/現有家具曾取得才顯示（合理例外），保留稀有度與永久紀錄。新增可選craftedItems歷史，舊schema2相容；舊檔從仍持有且craftedBy自己之物品回補，已丟棄/出售的舊製造品如無來源證明不推定。購買/測試贈送成品不算自己製造。舊圖紙與知識不刪除。原木長桌→遠古木桌，木材→遠古木，ID不變。白堊紀資源研究：早白堊紀已存在小型肉質果實及部分莓果類（https://pmc.ncbi.nlm.nih.gov/articles/PMC2838257/），晚白堊紀亦有肉質果實證據（https://doi.org/10.1126/science.adw9457），保留野生莓果，其他資源改名/新增待使用者確認；建議史前小漿果、針葉樹球果、樹皮、恐龍皮/牙、蛋殼、琥珀等。歷史植物可參考https://www.nhm.ac.uk/discover/the-cretaceous-period.html 。世界觀是跨時代科幻而非嚴格考古；工具為玩家製造，不是白堊紀本土人類。無新PNG、無新依賴；原HUD ZIP保留。每次新素材交付明示分支/目錄/檔名/新增或覆蓋/上傳連結；本批不用上傳。CI待查，不操作使用者實際存檔，不代Merge。
