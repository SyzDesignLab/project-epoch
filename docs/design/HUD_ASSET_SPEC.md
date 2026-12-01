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

## Batch 029 使用者參考方向（提案）
日式賽博龐克、青色資訊、洋紅警戒/裝飾、深色半透明背景、切角細框、中央世界保持可見。參考圖為第三人稱3D構圖，僅借鑑HUD語言；遊戲仍為2D手繪俯視三分之四視角，Phaser場景與React DOM HUD分層。
桌面橫式：左上頭像/HP，頂部區域/方向（有真實資料才顯示），右上任務/小地圖，左下掃描或小地圖（與右上擇一），底部快捷欄，右側通知，右下撤離/操作提示。手機橫式：左下搖桿、右下攻擊閃避互動，縮小HP/地圖，任務掃描收合，快捷欄4–6格可切換；直式需專用布局或引導橫式，非等比縮整圖。留 safe area，按鈕建議44–48 CSS px以上、拇指區不重疊，觸控按鈕不觸發世界攻擊，桌面可隱藏觸控；顏色另搭文字/符號。
素材不要做單張1920×1080整畫面。獨立透明PNG/WebP或SVG：四角/邊線、面板九宮格、狀態條底/填充/框、頭像框、快捷槽常態/選中、按鈕常態/按下/禁用、掃描鎖定框、圖示；文字/數字/進度由程式動態渲染。九宮格或CSS border-image保護切角，固定角與可伸縮邊。裝飾層 pointer-events:none；互動層才接收事件，safe-area-inset與響應式規則。現有1920×1080渲染與960×540邏輯世界不是螢幕尺寸規定。驗收桌面1920×1080、1366×768、手機橫向及直向/瀏海、觸控與滑鼠、性能與文字；尺寸皆暫定。
HP與目前敵人、掉落、熟練度可接實際資料；體力、飽食、水分、體溫、掃描、座標/方位、小地圖、快捷裝備、天氣與動態任務HUD須實作再顯示。未加入假數據，未改現有HUD或正式素材。

## Batch 030 已確認規格（取代早期HUD位置提案）
依使用者確認先插入HUD批次030，帳號等原030–039順延031–040。探索HUD以React DOM覆蓋Phaser，電腦與手機共用；左上頭像/名稱/ID/職業/等級及可收合五數值，HP接真實戰鬥，體力/飽食/水/體溫未開放顯示未開放；職業未開放、預設符號頭像。左側上方快捷欄標籤向右展開十格，背包獨立懸浮格狀視窗（搜尋/分類/稀有度/24格分頁），原永久背包改倉庫，既有存檔inventory與結算不搬移。捷徑只能在當次探索持有物資時設定，保存物品定義ID而非複製物品，未持有顯示0，按鍵檢視；真正裝備、食用、倉庫出發攜帶及獨立實體轉移未實作。釘選最多5，接受或完成任務可釘選/取消、可收合、內容依原任務規則及倉庫持有。近距離小地圖以玩家為中心半徑240世界單位，固定北向，敵紅/中立綠/NPC紫；不顯示資源/撤離點，只有實際敵人，無假中立或NPC。最近生物範圍160、NPC90（暫定，可調整）；敵人AI警戒/追擊顯示，未有中立/場景NPC。圖5按鍵：左攻擊紅劍、左閃避、旁綠手採集；右下搖桿，外圈及中心圓；上方設定開啟暫停、遮罩模糊及暫停文字，關閉清空輸入；背包懸浮也暫停（暫定安全操作）。不放奔跑鍵，物資取得通知原樣，正負狀態/撤離點/資源點不做。手機橫式覆蓋、窄直式精簡排列；未實機驗收。quickbarIds/pinnedQuestIds optional，schema2精確保存與驗證，原CAS，不增依賴。
介面圖5為主要布局；角色與任務欄可收放。沒有實際鎖定攻擊規則變更，不另做鎖定框。
