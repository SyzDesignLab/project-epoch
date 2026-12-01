# Project Epoch

跨時代沙盒冒險 RPG；React 網頁遊戲，支援手機與桌面為目標。目前提供角色建立、角色屬性、背包操作、本機存檔與介面導航；另提供 Phaser 探索測試場景；可操控角色移動及測試碰撞；可採集資源並保存；戰鬥尚未開放。

## 開發方式

需 Node.js 22.12+ 與 npm。

```sh
npm ci
npm run dev
npm run typecheck
npm run lint
npm test
npm run build
```

`npm run preview` 預覽建置結果。`npm run format` 整理格式。

已提交 npm 實際生成的 package-lock.json；請使用 npm ci 重現依賴安裝。

## 文件入口

- [永久交接](HANDOFF.md)
- [協作規則](AGENTS.md)
- [路線圖](ROADMAP.md)
- [遊戲企劃](docs/design/GDD.md)
- [技術架構](docs/architecture/ARCHITECTURE.md)

- [核心資料模型](docs/architecture/DATA_MODEL.md)

- [存檔架構](docs/architecture/SAVE_SYSTEM.md)

首頁引導建立角色；設定頁可重新讀取、手動存檔及匯入匯出 JSON。存檔依網站來源與瀏覽器保存；請自行備份。

- [GitHub Pages 開發預覽](docs/architecture/PAGES_PREVIEW.md)

開發預覽網址：https://syzdesignlab.github.io/project-epoch/ 。Batch 005 部署工作已成功，每批合併後自動部署。Batch 006 部署成功；Batch 007 部署成功；Batch 008 部署成功；Batch 009 部署成功；Batch 010 部署成功；Batch 011 需合併後更新。

- [背包架構](docs/architecture/INVENTORY.md)

建立角色後可進入背包領取一次性預覽補給，搜尋、篩選、拆分、整理及確認丟棄。操作成功後自動存檔。

- [Phaser 引擎架構](docs/architecture/GAME_ENGINE.md)

點擊背包物品開啟詳情彈窗，手動輸入或 ±10 調整操作數量。探索頁可檢視測試場景及點擊座標。

探索頁點擊畫布後使用 WASD / 方向鍵，或拖曳虛擬搖桿。離開場景會重置位置。設定頁可先備份，再以文字確認刪除本機角色並建立新角色；沒有線上帳號或登出功能。

- [資源採集架構](docs/architecture/GATHERING.md)

靠近資源點按 E 或採集按鈕，獲得物品並保存耗盡標記；每區九處資源全部採完後可手動更新。綠色大圓仍為障礙；返回據點位於探索頁上下方。

背包可直接將指定堆疊拖曳至相容目標，或使用選擇兩堆模式。探索靠近資源會顯示詳情浮窗，採集成功後右下角短暫通知。

探索新增幼年迅猛龍巡邏、追蹤、返回領地及生命值顯示；暫不攻擊或扣血。見 [敵人 AI 技術規格](docs/architecture/ENEMY_AI.md)。

Batch 012: J 攻擊、K 閃避，手機使用按鈕；奔跑、攻速、攻擊力熟練度有上限，離開前使用「保存熟練度」。戰鬥HP只在本場景內，正式結算待開發。見 [戰鬥與熟練度](docs/architecture/COMBAT_MASTERY.md)。

Batch 013: 畫布滑鼠左鍵攻擊、單按Ctrl放開閃避，手機按鈕不變；迅猛龍追擊速度與蓄力調整，第四項閃避熟練度。見 [規格書](docs/batches/batch-013.md) 與 [HUD/素材提案](docs/design/HUD_ASSET_SPEC.md)。

Batch 014: 採集與擊敗敵人先加入當次探索背包，撤離/戰敗確認結算才存入永久背包與熟練度。戰敗暫定每種保留一半向下取整；未結算直接離開可能失去成果。敵人蓄力進度條接近填滿時閃避。見 [探索結算](docs/architecture/EXPEDITION.md)。

Batch 015: 每次探索生成新seed與地圖配置，現有結算規則不變。見 [隨機地圖](docs/architecture/PROCEDURAL_MAP.md) 與 [美術交付規格](docs/design/HUD_ASSET_SPEC.md)。

Batch 016 石頭素材：已建立載入程式及檔案校驗，七張PNG已上傳並修正路徑，完整CI與SHA256校驗成功；合併部署後待遊戲畫面驗收。見 [素材管線](docs/architecture/ASSET_PIPELINE.md) 與 [批次規格](docs/batches/batch-016.md)。

Batch 017: 工坊領取開發預覽圖紙、消耗一份學習、查看已學配方與永久背包材料，製造尚未開放。見 [圖紙與配方](docs/architecture/BLUEPRINTS_RECIPES.md)。

Batch 018：圖鑑四頁、物品取得歷史、圖紙學習與品質來源規則、匿名高階預留格、樹脂一次性測試。正式寶箱/怪物圖紙/NPC/購買待串接。見 [圖鑑](docs/architecture/CODEX.md)。

Batch 019：基礎製造、數量與扣料預覽、製作者及圖鑑、探索1920×1080畫布（世界仍960×540）。見 [製造架構](docs/architecture/CRAFTING.md)。

Batch 020：單組進階製造、自訂名稱、手動材料、追加效果與機率；基礎製造保留。見 [進階製造](docs/architecture/ADVANCED_CRAFTING.md)。

Batch 021：鍛造境界、初始圖紙練習、瑕疵、工藝上限、XP原子保存。見 [鍛造規格](docs/architecture/SMITHING.md)。

Batch 022：NPC買賣、有限庫存與工藝定價、製造成功品相彩色浮窗。見 [NPC交易](docs/architecture/NPC_TRADE.md)。

Batch 023：我的店鋪8×6格、家具擺放/移動/旋轉/收回、評分預覽。見 [店鋪裝飾](docs/architecture/SHOP_DECORATION.md)。

Batch 024：家具圖鑑第五頁、據點NPC對話、條件分支與進度保存。見 [NPC對話](docs/architecture/NPC_DIALOGUE.md)。

Batch 025：家具長按拿起及拖移預覽、NPC隱藏好感與一次性話題機會。見 [好感](docs/architecture/NPC_AFFINITY.md)。

Batch 026：NPC任務與一次性獎勵、史詩圖紙、家具鬆手自動放置。見 [任務](docs/architecture/QUESTS.md)。

Batch 027：文明科技樹、七研究節點、古文明解鎖資格。見 [科技樹](docs/architecture/TECHNOLOGY_TREE.md)。

Batch 028：文明頁紀元通道、原始與古文明自由往返、古文明遺跡測試探索。見 [跨時代](docs/architecture/ERA_TRAVEL.md)。

Batch 029：文明頁第一章階段性結局、任務條件與存檔；繼續遊玩。見 [章節結局](docs/architecture/CHAPTER_ENDINGS.md) 與 [競品及產品方向提案](docs/design/PRODUCT_DIRECTION.md)。

Batch 030：優先整合使用者 HUD、快捷欄與釘選。素材包上傳及自動匯入見 [HUD_UPLOAD](docs/assets/HUD_UPLOAD.md)，實作見 [EXPLORATION_HUD](docs/architecture/EXPLORATION_HUD.md)。
