# Batch00 — 尺寸基準與美術測試室

2026-12-04 使用者 Batch00 實機驗收：普通、警戒、奔跑追擊、嘶咬、甩尾、受傷尺寸、腳底定位及鎖定框七項全通過，明確指示「尺寸驗收通過，開始八方向 Master」。鎖定現有警戒顯示基準及全部已驗收登錄數值（basic68、alert90.6666666667、combat packed144、tail216）；是尺寸驗收，不是八向、行走連續性或整套動畫驗收。使用者回報：方向選單實際僅左/右顯示，缺真正上、下、左上、左下、右上、右下；walk 的抬腳看似向後踹。程式確認現有方向以 SW 原畫與鏡像代用，故 E/W 亦不計為新的獨立側面。walk 測試室播放舊圖集4–11格，舊姿勢問題在 A02 基礎行走重繪修正，禁止用額外位移/重複格假裝改善。先 Master 八向靜止姿勢，再 A02 以接觸→承重→抬腳前送→落地→蹬地的雙腿交替、全身連動及無後踹/滑步驗收。

以下為歷史紀錄，以上方驗收為準。


2026-12-04 部署查核：PR73 已由使用者合併，main d8a60fb8b94ad85fba2d9c187d1f9a1987761edd（v0.0.66），原工作分支最後程式提交 32033d484cdfcd97145147073e6be21fa69fdbdf。PR CI [47251449525](https://github.com/SyzDesignLab/project-epoch/actions/runs/47251449525)、main CI [47252357574](https://github.com/SyzDesignLab/project-epoch/actions/runs/47252357574)、Pages [47252357610](https://github.com/SyzDesignLab/project-epoch/actions/runs/47252357610) 均 success。main CI 69 測試檔、440 測試通過，typecheck/lint/build/素材及 Chromium 全通過；實際測試室桌面1366×900、手機932×430模擬視窗，固定圖集顯示尺寸68/90.6667/144及尾擊216、方向選單、尾擊12格逐幀/首尾/倒退/非循環均通過。這是畫布尺寸及索引測試，不是解剖比例或八方向獨立原畫的視覺驗收。瀏覽器成果 artifact [15802081983](https://github.com/SyzDesignLab/project-epoch/actions/runs/47252357574/artifacts/15802081983) 已存在，未逐張檢視；實機及使用者尺寸確認仍待完成。沒有開啟 PR，無需重傳原始素材。Manifest size=pending-user-acceptance、newArtAllowed=false、Master 0/8、正式動畫0/288。使用者「繼續下一批」不是尺寸合格證據。禁止先生成八方向或開相依批次。這次僅在原批次分支追加部署驗收交接，不改 main 或 runtime，不開重複PR；下一個合法工作分支以最新 main 為基準時須同步此文件紀錄（讀原分支與已合併PR最新說明），不要求使用者額外合併文件。

以下為歷史紀錄，以最新部署查核優先。


2026-12-04 CI #236/#237（47249953556、47250255997）均通過 npm ci/typecheck/lint/68個測試檔/build/stone/HUD/terrain，但 Chromium 於 lab 下一幀斷言失敗（NW 尾擊 frame 12→12）。根因：將整數預覽幀轉為浮點 windup/recovery 再 floor，i=1 可回到0；另舊播放累積時間使手動步進邊界不直觀。修正 lab 專用整數圖集索引（tailAimRow×12+i）與步進時鐘；循環首尾雙向回繞、非循環停於端點、可倒退，實際 sprite.frame.name 作瀏覽器斷言。新增單測及 PC/手機 Chromium 12幀順序、回繞、非循環、倒退驗證，保留原驗收且不變更戰鬥模擬、圖像、尺寸、HUD/EVE。新 HEAD CI 待查，尚未合併/部署/真機/尺寸驗收。

2026-12-04 CI 補修：PR73 原 HEAD 3aaae127，CI 47248541974 typecheck 失敗（6個錯誤），後續步驟跳過。RaptorLabPage key:string、packCombatComponent size:number，僅修字面型別推斷，保留既有數值及測試。已確認參考ZIP於原HEAD入庫（1,411,514 bytes；blob 9ed4fac319c780d308035a0be52405f5d5c7ac07），不需重傳；2026-12-04：直接讀取 Git blob 9ed4fac319c780d308035a0be52405f5d5c7ac07 的 ZIP 二進位並解壓，6個項目均成功解壓；4張原始 WebP 的 SHA256 全部符合 MASTER_REFERENCE_SHA256.md（4/4），ZIP SHA256 c0ce653dc100383c117172b8f3c51af72c5e6a2a806116648c0b1948aab98a4b。原始檔完整性已驗證，圖像畫風/結構及新動畫仍未實際視覺驗收。新CI/部署/實機/尺寸驗收尚未確認。AGENTS整合永久V2.0；仍待CI成功→本人合併→Pages→尺寸驗收→八方向Master。

詳見 HANDOFF.md 最新快照及 AGENTS.md 八區交付。無新圖或數值修改。測試前置 CI 綠、本人 Merge、Pages；PC/手機橫向測試 #/raptor-lab 普通/警戒/run/bite/tail/hurt、逐幀、指南、實際探索尺寸及鎖框；錯誤回報截圖/錄影與方向、裝置、seed。下一步原批補修，無需再上傳ZIP。

以下為歷史原批紀錄：

Batch00 — 依使用者2026-12-04強制修正，停止生成新圖。main 9387f980c15a66b4f5dc26e3b9757b1b4c9fd131，上一批PR72/main CI及Pages成功。現有圖集原始Git blob已直接讀取，警戒1024×1024/256格、90.6667世界單位保留。普通192格68，戰鬥640透明格144（固定來源倍率.225，人工近似解剖比對候選，尚未視覺驗收），尾擊960虛擬格216同倍率。移除動態輪廓校準，統一共享渲染函式，固定腳底及身體鎖定錨點，原碰撞、攻擊、HUD/EVE規則不變。DEV #/raptor-lab 使用實際貼圖並列普通、警戒、選定動作，可播放/暫停/逐幀/循環/速度/方向/背景/指南；方向缺件仍為舊鏡像替代，非八方向美術完成。新增單測及PC/手機Chromium比較與截圖。完整36動作、288方向欄位、五階段與QA門檻、尺寸及美術規範已寫入docs/art/raptor；現有原始遊戲圖三個blob永久快照，使用者原始參考ZIP已本地整理但因無跨容器二進位匯入工具尚未入庫，須一次上傳；不需再傳遊戲素材。未執行本批完整CI/實機，未取得真實新截圖。尺寸須使用者確認後才八方向標準圖，之後逐批A/B/C/D/E；禁止大量生成、假完成或提前059d。

詳見 [永久尺寸](../art/raptor/RAPTOR_SIZE_STANDARD.md)、[驗收與下一批](../art/raptor/RAPTOR_DEVELOPMENT_PROGRESS.md)。
