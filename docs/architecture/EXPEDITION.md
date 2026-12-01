# Expedition settlement — Batch 014

Expedition (game/systems/expedition.ts) owns player ID, gathered node IDs, one enemy-victory flag. Loot derived from definitions; no client-entered quantities. Nine fixed nodes each once per run, fresh on entry, old global markers ignored by this scene but preserved on save. Raptor reward 4 meat/2 bone once; temporary bag and acquisition notice, no persistent reward until settlement. Defeat retention floor(total*0.5) by item type; withdrawal all. All earned mastery merges by max, HP restored to max, existing inventory retained and addItems respects metadata/stack limits. Single CAS save, React holds a frozen outcome/ref and prevents double-submit; failure retains pending memory and permits explicit reload/retry if same player/era. CAS protects stale writes; no durable idempotency key, no persistent expedition resume. Separate simultaneous tabs may run independent expeditions; not an authoritative multiplayer system. Old schema2 unchanged.
Scene pauses via readPaused, avoids combat after outcome. Normal nav hidden in exploration, explicit return after settlement or error escape. Browser close/refresh/back/crash can discard pending state; beforeunload only best effort. No permanent item deduction on defeat. Numbers provisional. No map randomization or final HUD yet.

## Batch 015

Expedition stores generated PrimitiveMap in memory; loot derived from its own resource nodes. One seed per entry, error reload same seed resets pending expedition after confirmation. No durable seed/resume.

Batch 028: settlement checks the expedition map era against active and unlocked era; victory loot depends on map era. See ERA_TRAVEL.md.


## Batch 037 最新規則（覆蓋先前規格）
Batch037：顯示名稱原始時代→白堊紀（HUD、首頁、紀元通道、探索標題、物品來源共用catalog），內部primitive ID、舊存檔、時代門檻、地圖與配方不改。倉庫相容且原可堆疊的材料/消耗品單格99,990,000（9999萬），add/merge/consolidate/validation/UI一致；原maxStack留給探索（材料99、烤肉20、獨立裝備/工具/家具/圖紙1），不合併不同品質或個別屬性，1MiB存檔與單次新增10000安全門檻不變；已有舊堆疊可按整理倉庫合併，不強制改ID。探索背包將權威loot總量拆成不超過各物品上限的可見格，快捷欄最多顯示一格數量，同一物品仍可在背包中查看全部，不另計物資；尚無總格數容量限制（24格/頁），未新增掉落/負重。採集及敵人戰利品按取得先後自動分配至第一個null快捷格，已有同物品捷徑不重複，保留手動設定（即使未持有），十格滿時僅背包；自動配置只限本次探索，手動配置仍依原存檔流程保存；無物資提前入倉庫。B鍵開關探索背包並沿用暫停，文字輸入/設定視窗不誤觸，保留背包按鈕及其他快捷鍵。依截圖紅色方塊，將右側攻擊/閃避/採集整組重定位，中心約x80–89%、y66–79%，不移撤離、搖桿、背包、快捷欄；窄直式按可操作空間重新配置。原HUD素材不變。前PR42已合併，main 316732c8f4bf10e09309a5179d30884c38e60378，main CI與Pages成功（46722603742、46722603688）。本批新增上限、舊存檔、堆疊、快捷欄、B鍵及布局測試；最新CI/實機尚待確認。無新素材、無新依賴，不需上傳。原帳號順延038。


## Batch 038 最新規格
Batch038：依使用者回饋降低玩家基礎移速135→90、滿熟練112.5，迅猛龍巡邏55→35、追擊100→70；古文明守衛原速度明確保留55/100。攻擊、閃避、熟練度比例、地圖、HUD、存檔不改。角色旁菱形為選取持有物品的hud-held-item及缺Icon的◆替代符號，非鎖定或警示；本批保留。新增探索副本V2規格：環境受控的大型圓形隨機副本、有限且可換升級背包、鏡頭跟隨、固定北朝上且真實線條的掃描小地圖；見docs/design/EXPLORATION_V2.md。039優先鏡頭與座標分離，040圓形副本，041背包，042掃描小地圖，043獨立植被；3600直徑、24格均暫定提案，未實作。前PR43已合併，main 44f2e6f7f5e0b0443ca47c452bff35e462cdfd2e，CI46726054326與Pages46726054381成功。當前CI與實際手感待確認。無新素材/依賴，不需手動上傳。


## Batch 041 最新規則
Batch041：前PR46已合併，main 8a7d7785c6e7b9442f29854d08c5db15261d7e7c，CI/Pages 46740370910、46740371046成功。出售上限改為該堆疊實際持有量，移除舊99件限制，仍檢查數量、貨幣安全整數、庫存、CAS；購買維持原庫存、貨幣、1.5倍規則。白堊紀圓形副本目標12–16隻幼年迅猛龍（種子決定，找不到合法點寧可較少），領地中心距至少440、出生點安全半徑300、各自AI/HP/攻擊/重生，死亡120–180秒有效遊戲時間後，離玩家至少480及其他領地至少440的有效點隨機再生，無合法位置5秒再試；不改原速度、領地、單次攻擊最近/面向優先。小地圖顯示附近全部敵人，頭頂框跟最近存活敵人，戰利品以單次探索累計擊殺數去重並按原規則結算。古文明單敵不變。地形由同幀批量製作改為每影格最多1塊、預載96、重用scratch、最多12張快取、初始區塊就緒才開始遊戲，保留畫風、解析度及接縫羽化；不是worker，仍須實測卡頓。岩石遮住玩家時依前景圖像邊界判定，平滑淡至28%不透明度，離開恢復；物理碰撞不變，未有樹木素材，未實作所有未來植被。手機嘗試原生橫向鎖定；直式時遮罩並暫停，提供使用者觸發全螢幕再鎖定；不支援（如部分iOS）須手動轉橫向，離開探索解除鎖定；不強制旋轉整個DOM、不影響桌面與其他頁。新增單元及瀏覽器回歸，最新CI、實際幀率及真機方向鎖尚未驗證。無新素材/依賴，不需上傳。有限背包順延042、掃描小地圖043、植被044、帳號045。
