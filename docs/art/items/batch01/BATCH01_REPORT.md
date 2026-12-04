# ART-04 Batch01｜既有物品資料整理
2026-12-04；main d8a60fb8b94ad85fba2d9c187d1f9a1987761edd；PR74 draft 4fb9ec232f2b6e49aefe59f6810bfc71f8b8b483；比較 PR 變更28檔，不包含物品/配方/商店/安全/地圖/任務/科技資料。已讀現行 items、itemDescriptions、recipes、resourceNodes、npcShop、previewSupplies、previewBlueprints、edenEye、eras、decorations、assets、expedition、resourceYield、eraMap、primitiveMap、craftingModifiers、quests、technologies、GDD、ROADMAP、EDEN_EYE、部門登錄與排除規範。
25/25資料卡，25唯一遊戲ID/名稱、18唯一預留美術ID、6現行配方、無新正式ID。9可進下一批美術前置、9待審、7排除；此為美術初審，不是正式安全回收或世界觀/數值批准。原始資源10筆（含被排除、待審），加工/製造9筆，圖紙6筆；植物纖維按目前直接採集歸原始資源，後續若企劃改加工再更新，不改runtime。古文明遺跡石材、陶土堆、殘存木料沿用同ID，不另建重複品。現行僅石頭有獨立圖示映射，不刪舊檔。現行測試白名單9項為CLASS0，其餘X，不能等同正式世界觀。歷史完整流水未核實，新版命名獨立；目前新提案0，正式素材0。
## 可先進美術前置（9）
| 物品 | ID | 注意 |
|---|---|---|
| 石頭 | item.stone | 初步美術可行；不是正式世界觀安全分級或功能確認。 |
| 遠古木 | item.wood | 初步美術審查只畫非活體木料、不附活苔；正式安全等級及處理仍由企劃確認。 |
| 樹脂 | item.resin | 初步美術只畫離體樹脂、不附活體植物或昆蟲；不宣稱正式回收許可。 |
| 燧石 | item.flint | 初步美術可行；不是正式世界觀安全分級或功能確認。 |
| 黏土 | item.clay | 初步美術可行；不是正式世界觀安全分級或功能確認。 |
| 遠古木桌 | item.wood_table | 僅物品圖示；場景造型與尺寸另由ART05協調。 |
| 石製矮凳 | item.stone_stool | 僅物品圖示；場景造型與尺寸另由ART05協調。 |
| 石刀 | item.stone_blade | 現有武器非ARK替代採集工具；可先畫非活體成品，植物纖維的正式取得/回收待審，不改配方。 |
| 石刀圖紙 | item.blueprint_blade | 初步美術可行；不是正式世界觀安全分級或功能確認。 |
## 暫停（9）
| 物品 | ID | 原因 |
|---|---|---|
| 恐龍骨 | item.bone | 骨骼須確認非活體、污染處理及可回收狀態。 |
| 植物纖維 | item.fiber | 現行可直接採集，歸原始資源；正式回收需確認是否非活體及處理方式，不擅改為加工品。 |
| 恐龍肉 | item.dinosaur_meat | 生肉回收/污染處理未有正式批准。 |
| 遠骨漿果 | item.berries | 可能含可繁殖種子；不把測試白名單當批准。 |
| 蕨類盆栽 | item.fern_planter | 活體植物家具的來源及合法性未確定；不擅改為仿真盆栽。 |
| 烤恐龍肉 | item.roasted_meat | 依賴待審恐龍肉；料理安全及來源待定。 |
| 骨鳴刃 | item.bone_blade | 依賴待審恐龍骨、纖維；先保留資料，不進本輪美術。 |
| 骨鳴刃圖紙 | item.blueprint_bone_blade | 對應骨鳴刃待審，先暫停美術；圖紙本身不等同生物風險。 |
| 烤肉配方 | item.blueprint_roast | 對應烤恐龍肉待審，先暫停美術；圖紙本身不等同生物風險。 |
## 排除（7）
| 物品 | ID | 原因 |
|---|---|---|
| 蕨類嫩芽 | item.fern_shoot | 使用者排除清單優先，測試白名單不構成正式回收批准。 |
| 石斧 | item.stone_axe | 舊採集工具或圖紙不再新增美術，保留現行ID供遷移。 |
| 石鏟 | item.stone_shovel | 舊採集工具或圖紙不再新增美術，保留現行ID供遷移。 |
| 石鎬 | item.stone_pickaxe | 舊採集工具或圖紙不再新增美術，保留現行ID供遷移。 |
| 石斧圖紙 | item.blueprint_axe | 舊採集工具或圖紙不再新增美術，保留現行ID供遷移。 |
| 石鏟圖紙 | item.blueprint_shovel | 舊採集工具或圖紙不再新增美術，保留現行ID供遷移。 |
| 石鎬圖紙 | item.blueprint_pickaxe | 舊採集工具或圖紙不再新增美術，保留現行ID供遷移。 |
其他11種歷史排除物品仍由 ART04_REJECTED_ITEMS.json 管理，不復活、不重傳。保留現有遊戲所有ID、數值、配方、價格、取得方式及存檔，並在資料卡分開記錄現行數據及美術建議。Batch02以9項優先，剩餘最多41新提案依自主企劃權限先查重、安全、用途、關聯及資料卡，合法不足不湊。生成前必須實際取回V4.1原圖及確認生成器引用能力；本批僅資料整理未生成或測試引用。無遊戲測試、部署、新PR或正式替換。
