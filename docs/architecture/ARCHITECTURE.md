# 技術架構

現有：React、TypeScript strict、Vite、Vitest、ESLint、Prettier、Phaser 3.90.0。暫定後續：Zustand、React Router、CSS Modules、IndexedDB、Playwright；依功能需求與相容性再加入。

src/app 負責初始化、導航清單與 useRoute hash 訂閱；src/components/layout 與 ui 為共用布局與元件；src/pages 為頁面；src/core 為純 TypeScript 規則；src/styles/tokens.css 為設計 tokens，shell.css 為布局，global.css 為基礎樣式。當前用原生 hash 導航以支援靜態主機，暫不引入路由套件。九個頁面入口，角色、背包與設定已接入本機資料；探索提供 Phaser 測試場景，其他系統仍為預留。

未來按需求建立 src/features/{character,inventory,crafting,shop,market,civilization,npc,quests,housing}、game/{scenes,entities,systems,maps,effects}、data、stores、services、hooks、types、utils。各 feature 可細分 components、logic、hooks、services、types、tests。禁止為目錄而建立空檔案。

React 管理 UI，Phaser 管理逐幀遊戲與碰撞；透過明確事件介面傳遞狀態，避免每幀觸發 React 渲染。遊戲內容採資料驅動，物品定義與實例分離，存檔需版本遷移。未來市場以伺服器權威資產、原子交易及驗證為原則；本機存檔不可直接成為可交易資產。

素材放 public/assets 下依 characters、environments、items、audio 分類；記錄來源及授權。不得將秘密放進瀏覽器或 VITE_ 環境變數。

## Batch 003 資料層

src/core/model 為純 TypeScript 資料契約；src/core/validation 為驗證；src/data 為內容定義與 catalog 組合。核心層不依賴 React、Phaser 或 src/data，UI 未接入資料。詳細契約見 [DATA_MODEL.md](DATA_MODEL.md)。

## Batch 004 存檔層

純 TypeScript codec / service / repository 契約放 src/core/save；IndexedDB adapter 放 src/services/save；React hook 放 src/features/save，設定頁提供單槽操作。見 [SAVE_SYSTEM.md](SAVE_SYSTEM.md)。

## Batch 005 角色與預覽

src/features/character/logic 為純角色建立邏輯，components 為表單與檔案顯示，CharacterPage 組合存檔狀態。App 保持單一 useLocalSave，角色建立只允許空槽並透過 SaveService 原子寫入。新增選用 appearance.outfitId（舊檔可缺省）。GitHub Pages workflow 僅部署已合併 main；見 [PAGES_PREVIEW.md](PAGES_PREVIEW.md)。

## Batch 006 背包

src/core/inventory 提供純物品變更規則；features/inventory 包含預覽補給、篩選與介面，InventoryPage 接入 useLocalSave.mutateState。物品與一次性補給標記以單一 CAS 保存。詳見 [INVENTORY.md](INVENTORY.md)。

## Batch 007 引擎與介面回饋

src/game 提供 Phaser 建立、場景、座標與 bridge；GameViewport 非同步載入並管理生命週期。背包 ItemActionDialog 封裝物品詳情與數量操作；詳見 [GAME_ENGINE.md](GAME_ENGINE.md)、[INVENTORY.md](INVENTORY.md)。

## Batch 008

src/game/entities and systems separate PlayerEntity rendering from pure movement/collision rules; direction controls and GameViewport own input lifecycle. ResetCharacterPanel uses the existing single save hook with CAS delete, no authentication. See GAME_ENGINE.md and SAVE_SYSTEM.md.

## Batch 009

game/systems/joystick and gathering contain pure input and interaction rules; ResourceEntity renders resources, data/resourceNodes defines content, GameViewport bridges input and persistent mutations. See GATHERING.md and GAME_ENGINE.md.

## Batch 010

Targeted stack rules in core/inventory; useStackDrag handles pointer UI. ResourcePopup and LootNotifications separate from GameViewport; notification triggered by commit success. Expanded data catalog/resource definitions and gathering renewal. See INVENTORY.md and GATHERING.md.

## Batch 011

Enemy definition in data/enemies; game/systems/enemyAI and health hold transient rules, game/entities/EnemyEntity handles rendering, shared moveWithCollision preserves terrain constraints. ExplorationStatus renders saved player HP and scene mode. See ENEMY_AI.md.

## Batch 012

core/progression/mastery owns capped growth and derived stats; game/systems/combat owns pure preview state transitions; entities render, CombatControls and CharacterProfile display progress. Existing CAS saves optional mastery explicitly. See COMBAT_MASTERY.md.

## Batch 014

Pure expedition rules derive loot and settlement; React owns session and confirmed CAS commit. Scene receives pause flag, renders windup. Normal nav hidden during exploration. See EXPEDITION.md.

## Batch 015

game/maps/primitiveMap owns deterministic layout; shared snapshot passed across bridge and pure rules. Legacy fixed map defaults for old tests. See PROCEDURAL_MAP.md.

## Batch 017

core/recipes/operations owns pure acquisition, learning and material inspection; data/previewBlueprints temporary whitelist, WorkshopPage/RecipeCard UI and existing save CAS. See BLUEPRINTS_RECIPES.md.

## Batch 018

core/codex owns discovery and display projection, core/recipes/quality owns source policy, CodexPage reuses inventory presentation. No real source event integration yet.

## Batch 019

core/crafting owns deterministic plan and grant, CraftControls owns quantity input/preview/confirmation; game/config/renderResolution separates buffer from world units.

## Batch 020

core/crafting/advanced owns selection/validation/probabilities/result; data/craftingModifiers owns recipe-specific extras; AdvancedCraftControls preview and confirmation, Workshop save callback.

## Batch 022

core/trade/operations owns trade rules; data/npcShop static offers and prices; ShopPage UI. Workshop reuses exploration notice component. See NPC_TRADE.md.

## Batch 024

Data-driven NPC graph in data/npcs, conditions/projection in core/dialogue/rules, CAS-ready transitions in operations; home panel owns UI. Codex adds furniture tab.

## Batch 027

Data-driven technology graph in data/technologies, rules and operations in core/technology; CivilizationPage presents grouped cards and era eligibility. No switch yet.
