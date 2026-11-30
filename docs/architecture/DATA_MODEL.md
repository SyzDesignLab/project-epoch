# 核心資料模型

Batch 003 定義資料契約，不代表玩法定案。

- ItemDefinition：固定內容資料；來源時代與使用所需時代分離，避免跨時代材料失去價值。tradeable 僅為企劃資格。
- ItemInstance：個別物品／堆疊 ID、definitionId、quantity、rarity、customName、craftedBy、effects。基礎效果屬定義，附加效果屬實例。裝備 maxStack 為 1。合併堆疊規則留待背包系統，不能只比較 definitionId。
- RecipeDefinition：圖紙雙向連結、必需材料、附加材料槽位、產物與自訂名稱開關。CraftingRequest 是預留契約，未計算成功率、未扣材料。
- Character：玩家 ID、名稱、等級、經驗及生命／攻防。CivilizationProgress：當前時代必須已解鎖，原始時代必須存在；不強制線性科技樹。
- GameState：角色、文明、背包實例、已學配方、貨幣。createInitialGameState 建立獨立的預設資料，不保存也不自動啟動。
- Catalog：用 Map 索引內容，重複 ID 或缺少已知時代會拋出錯誤；validateCatalog 檢查編寫者提供的定義與參照。validateGameState 接受 unknown 並回傳路徑化問題，不改寫資料。

ID 使用 player.*、item.*、instance.*、recipe.* 前綴，後綴小寫英數、底線、連字號，最長 80 字元。角色與自訂商品名稱暫定 48 Unicode code points；這不是線上內容審核。稀有度及數值只是可調整範例。單一背包不允許重複 instance ID，跨玩家全域唯一及授權由未來後端確立。未指定跨時代購買與使用的實際判定；資料欄位已分離。

Batch 004 需建立版本化存檔 envelope、解析與遷移，驗證不能代替信任邊界。市場須以伺服器管理的資產為準，不可匯入未受信任的離線資產。

## Batch 005

Character 新增選用 appearance.outfitId（outfit.* 格式，尚無素材目錄及穿戴規則）；新角色預設 outfit.primitive_default，舊檔可缺省。新建名稱 trim/NFC、48 Unicode code points、拒絕控制及格式字元。player.* 以本機 UUID v4 產生，非線上身分驗證；現有 preview ID 不改寫。等級與屬性只顯示，成長公式後續確認。

## Batch 006

GameState 可選 previewSuppliesClaimed: true，缺省代表未領取；codec 保存，schema 2 相容。相容堆疊需比對 definitionId、rarity、customName、craftedBy 與效果集合，裝備不可堆疊。詳見 INVENTORY.md。舊版程式可能丟失選用欄位，不應降版覆寫。

## Batch 009

Optional GameState.gatheredResourceIds records unique resource.* IDs. Prefix/duplicate validation, codec projection, old saves accepted. Data-driven primitive resource definitions live in src/data/resourceNodes.ts. See GATHERING.md.

## Batch 010

Three additional primitive material definitions (flint, clay, berries) and corresponding stable resource IDs; old IDs retained. No shape/schema change. Renewal removes current resource IDs from gatheredResourceIds only, after full depletion.

## Batch 012

Character.mastery?: {running, attackSpeed, attackPower} each integer0–100. Caps and derived stats in core/progression/mastery.ts; no permanent base stat mutation. Optional field maintains schema2 compatibility.

## Batch 013

Mastery adds dodge integer0–100; codec upgrades legacy three-key values without discarding existing points. No save schema version bump.

## Batch 017

Existing RecipeDefinition, blueprint item and knownRecipeIds activated without schema changes. Knowledge is distinct from owned blueprint instance; materials advisory. See BLUEPRINTS_RECIPES.md.

## Batch 018

RecipeDefinition.blueprintRarity, accessory item category, optional GameState.discoveredItems (unique definitionId/rarity pairs). No schema bump; old instance rarity unchanged. See CODEX.md.

## Batch 021

Optional recipe smithingLevel, GameState.smithingXp, ItemInstance.workmanship grade/defect; see SMITHING.md.

## Batch 023

PlacedDecoration stores exact item plus integer anchor x/y and rotation; optional shopLayout/shopStarterClaimed, see SHOP_DECORATION.md.

## Batch 024

DialogueProgress stores npcId/nodeId/seenChoices/completed. Optional GameState.npcDialogue. See NPC_DIALOGUE.md.

## Batch 025

DialogueChoice optional affinity/hidden; DialogueProgress optional hiddenAttempts/hiddenUnlocked. No stored numeric affinity, derived from seenChoices.

## Batch 026

QuestDefinition/QuestProgress and optional GameState.quests; live requirement projection, see QUESTS.md.

## Batch 027

TechnologyDefinition and optional GameState.researchedTechIds; authored prerequisite graph, live requirement projection and unlocked era grant. See TECHNOLOGY_TREE.md.
