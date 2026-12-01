# Gathering — Batch 009

Six fixed primitive resource nodes in src/data/resourceNodes.ts (2 wood x3, 2 stone x4, 2 fiber x3). Each has stable resource.* ID, reward, position and type. Existing green circles remain impassable obstacles; resource markers are not colliders. Interaction range is 70 logical px, requires a walkable position and primitive era; closest available node highlighted. Rewards use common rarity and existing addItems rules. No tool requirement.

PlayerEntity exposes position; scene publishes position to React ref and nearby node changes to state. React triggers gather via E (focused viewport, no repeat) or action button. gatherResource rechecks range, era and depletion and returns new GameState with both reward and gatheredResourceIds. useLocalSave.mutateState commits both using existing CAS, so failed writes leave the resource available and inventory unchanged. Only saved state drives depletion rendering. Refresh and re-entry do not reset gathered flags. Six finite nodes yield 20 units total; no respawn in this batch. Respawn/expedition reset and economy are later design decisions.

Optional gatheredResourceIds persists in schema 2 and validates unique resource.* IDs (not restricted to current catalog to support future IDs). Old files may omit it. Old clients may strip new fields when saving; no downgrade. Offline backup imports can roll back depletion and do not establish trusted online assets. Browser/device interaction not yet verified.

## Batch 010

Added flint x2, clay x3, wild berries x4; 9 nodes, 29 total units. Original six IDs and quantities unchanged. All current nodes must be exhausted before explicit manual renewal via renewPrimitiveResources. Only primitive node IDs removed from depletion, inventory and unrelated markers preserved; no automatic refresh or reset on entering. Temporary repeatable supply for preview, final expedition/economy rules deferred. ResourcePopup appears on nearest available node within existing 70px range (non-blocking, no automatic harvest). LootNotifications displays success after persisted commit only, 3.2s dismissal, max 4 visible, fixed lower-right with mobile nav spacing. Schema unchanged.

## Batch 014

Active exploration now uses expedition-local node depletion and temporary loot. No immediate permanent grant or manual renewal; new expedition resets nodes. Legacy saved flags retained but ignored by this scene. See EXPEDITION.md.

## Batch 015

Runtime proximity and collect use generated map resource positions and obstacles, same IDs/quantities. Legacy gatherResource remains fixed-map helper for regression tests.


## Batch 032 最新修正
Batch032：依使用者指定野生莓果更名「遠骨漿果」（非遠古漿果），保留 item.berries、原節點ID、交易、堆疊、追加配方與存檔；原始／古文明節點同步顯示新名。新增 item.fern_shoot 蕨類嫩芽，material、普通採集、堆疊99、原始時代可徒手採集×3、NPC售出基價2（暫定），新固定節點resource.primitive_fern_1 (350,430)，隨機原始地圖10資源點（原9不移除），古文明仍9點且不新增蕨芽。沿用採集、探索背包、撤離／戰敗、倉庫、取得圖鑑與存檔規則。暫用綠色蕨芽場景符號及物資預設圖示，無新PNG、無新依賴。料理、藥物、種植、食用效果未實作。動畫只提供美術及工程規格，不聲稱已導入角色或生物動畫：優先透明PNG精靈表，固定格512×512、固定腳底錨點、先測單方向再擴四／八向；可用Spine骨架輸出PNG幀，實時換裝視需求再評估授權與runtime；環境微動、HUD回饋由Phaser tween/CSS處理。詳細見docs/design/ANIMATION_SPEC.md。原帳號順延033、其餘路線順延；尚未採用大規模路線重排。CI待確認，使用者自行Merge。無素材上傳要求；日後上傳必列分支、目錄、檔名、連結與覆蓋/刪除規則。
