# Batch 051 — Compact scanner, item inspection and release foundation

Batch051：前PR56已合併，main 89ace6f27e53a87b9ba4d514e757042cba959165，CI46873030448、Pages46873030572成功。依使用者回饋，世界資源/生物框使用原PNG，僅顯示EDEN EYE標題與樣本區（圖示、ID、名稱、稀有度/分類/時代或生物等級、CLASS及測試標示），不顯示授權及採集狀態列；原採集/授權規則不變。提高字級及留白，修正生物框高優先度背景規則：素材載入後外層透明、無額外矩形底，內容裁切；素材缺失才用斜切fallback。探索背包及倉庫使用共用完整掃描卡：電腦滑鼠停留顯示浮窗，手機背包點擊開可關閉浮窗，倉庫點擊沿用原物品操作視窗並顯示掃描卡；保留拆分、丟棄、學圖紙、拖曳與快捷欄，新增25種現有物品專屬諷趣介紹，保留真實資料及暫定安全分級，不承諾未實作能力。發布基礎：DEV沿用main/原Pages網址與原IndexedDB及訪客索引，不要求使用者改分支流程。新增Vite staging/live模式、清楚的版本標籤及各自IndexedDB、localStorage、sessionStorage命名空間；新增手動Build release candidate workflow，從選定ref建置並上傳含commit SHA的測試/正式候選檔案，不部署網站、不自動發布、不建立正式環境/新分支，原Pages workflow不變。三個獨立網站與伺服器資料庫、正式帳號及活動後台仍需主機與配置；尚未選定供應商，不開通付費服務。新增單元與Chromium測試，最新CI與實機尚未驗證。依本次回饋正式認證與伺服器資產順延052、市場053、交易驗證054、平衡055，其餘依序順延。無新增美術/套件/密鑰，不需手動上傳。僅使用者Merge。

驗收：原資源及生物PNG外框、世界框兩區、背景不外溢；電腦滑過倉庫/背包物品、手機點擊、介紹與授權、關閉後仍可管理物品；原DEV存檔保留、候選模式隔離、版本標籤、手動建置產物（未發布）。CI尚未取得結果。

Batch051 CI補修：PR57 原CI 46879773768，套件安裝成功，typecheck因ItemScanPopover.tsx:22 TS2352失敗（原生MouseEvent錯誤轉型為React PointerEvent），後續lint、Vitest、Build、Chromium未執行。以原生事件pointerType屬性存在性檢查取代不相容轉型，保留觸控與hover:none備援判斷，不改UI、存檔或發布規則。原分支補修，最新CI及實機尚待驗證。

Batch051第二次CI補修：CI 46880711544，typecheck、lint、51個Vitest測試檔、Build、石頭/HUD/地形驗證通過，Chromium原HUD流程跑完後在新增倉庫hover驗收（scripts/hud-browser-check.py:334）失敗，找不到tooltip；未確認手機倉庫測試。發現原浮窗在所有scroll事件一律清空、只靠pointerenter，可能因補給面板移除/自動捲動的事件次序而遺失預覽；改成仍hover時重定位、離開才清除、pointermove補回、touch浮窗內捲動不清除，保留拖曳與觸控原有流程。瀏覽器測試先確認補給面板已移除、捲入可視範圍、移開後真實hover，仍要求tooltip及介紹可見，增加移開消失、點擊詳情與手機關閉檢查，失敗截圖；不跳過任何測試。另合併倉庫拖曳與浮窗的pointermove handler，避免後方spread蓋掉浮窗事件，按下清除浮窗。未在本地重現，確切事件次序仍屬推測，新CI待確認。
