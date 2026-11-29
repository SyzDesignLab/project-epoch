# 探索 HUD 與美術規格提案

本文件是 Batch 013 設計提案，並非正式介面已完成。目標為2D手繪俯視、鏡頭跟隨、探索頁沉浸式畫面，探索時隱藏大型網頁導覽，返回據點/撤離入口仍可見。現有工程格線與浮窗位置皆為預覽。

| 區域 | 建議 |
| --- | --- |
| 左上 | 頭像、HP、未來體力/Buff |
| 右上 | 小地圖、區域名、暫停 |
| 左下 | 手機虛擬搖桿 |
| 右下 | 攻擊、閃避、情境互動；冷卻狀態 |
| 右側操作區上方 | 物品通知，避免遮擋操作/導覽 |
| 暫停/背包 | 熟練度、設定、撤離、探索背包 |

情境互動依資源/NPC/寶箱切換；桌面可隱藏觸控控制，手機可規劃左右手、透明度與尺寸選項。必須驗收窄屏、橫直式、safe area、鍵盤/觸控、色彩之外的提示、文字大小；不假定玩家已確認最終布局。體力、小地圖、暫停及撤離目前不是已實作功能。

## 素材
使用者提供石頭單物件灰底手繪圖，以及 FRONT/SIDE/BACK 三視圖（草地、山谷、荒漠背景）作為參考。單物件圖供 UI icon；三視圖供地形/場景一致性參考，不把含背景整張圖當 sprite。原圖保留、不擅改；本批未上傳原圖或正式素材。
建議路徑 public/assets/icons/items/primitive/stone.webp、public/assets/sprites/resources/primitive/stone.webp，其他 characters/enemies/environments/ui/hud 分類。UI 輸出256×256透明 PNG/WebP，原始高解析另存；場景 sprite 獨立去背、統一俯視角與光源，落地錨點與碰撞範圍獨立，依小型採集物/大型障礙及環境變體管理。尺寸與視角須待實際素材及相機設定確認。美術由使用者製作，未提供授權的素材不提交。

## Batch 014 follow-up

Stone drawings remain references, no image imported yet. Incremental art integration before formal art batch is recommended as suitable transparent assets become available. Enemy windup bar is an implemented preview telegraph; navigation hidden in exploration for settlement flow, not final HUD. Loot notifications remain provisional.

## Batch 015 素材交付

使用者可在聊天上傳透明PNG/WebP並標示用途，或獨立GitHub素材分支上傳；預留 public/assets/icons/items/primitive/stone.png 與 public/assets/sprites/resources/primitive/stone.png。建議256×256圖示、512×512場景，保留原圖；實際尺寸待測。目錄README已建立，尚未導入圖片或載入器；上傳本身不會替換幾何圖示。

## Batch 016 石頭素材

五張使用者PNG已在工作容器整理成七張：Icon 256×256、場景stone-a/b/c/d與大型岩塊a/b（最長邊512，透明），保留原畫。七張PNG已上傳至 batch/016-stone-assets 並修正目錄，SHA256全數成功，檔案清單及校驗見 docs/assets/stone-sha256.txt。程式映射與回退見 ASSET_PIPELINE.md。最終HUD未修改；其他物品後續逐一補圖。
