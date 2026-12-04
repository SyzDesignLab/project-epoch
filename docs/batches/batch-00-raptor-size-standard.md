# Batch00 — 尺寸基準與美術測試室

2026-12-04 CI #236/#237（47249953556、47250255997）均通過 npm ci/typecheck/lint/68個測試檔/build/stone/HUD/terrain，但 Chromium 於 lab 下一幀斷言失敗（NW 尾擊 frame 12→12）。根因：將整數預覽幀轉為浮點 windup/recovery 再 floor，i=1 可回到0；另舊播放累積時間使手動步進邊界不直觀。修正 lab 專用整數圖集索引（tailAimRow×12+i）與步進時鐘；循環首尾雙向回繞、非循環停於端點、可倒退，實際 sprite.frame.name 作瀏覽器斷言。新增單測及 PC/手機 Chromium 12幀順序、回繞、非循環、倒退驗證，保留原驗收且不變更戰鬥模擬、圖像、尺寸、HUD/EVE。新 HEAD CI 待查，尚未合併/部署/真機/尺寸驗收。

2026-12-04 CI 補修：PR73 原 HEAD 3aaae127，CI 47248541974 typecheck 失敗（6個錯誤），後續步驟跳過。RaptorLabPage key:string、packCombatComponent size:number，僅修字面型別推斷，保留既有數值及測試。已確認參考ZIP於原HEAD入庫（1,411,514 bytes；blob 9ed4fac319c780d308035a0be52405f5d5c7ac07），不需重傳；2026-12-04：直接讀取 Git blob 9ed4fac319c780d308035a0be52405f5d5c7ac07 的 ZIP 二進位並解壓，6個項目均成功解壓；4張原始 WebP 的 SHA256 全部符合 MASTER_REFERENCE_SHA256.md（4/4），ZIP SHA256 c0ce653dc100383c117172b8f3c51af72c5e6a2a806116648c0b1948aab98a4b。原始檔完整性已驗證，圖像畫風/結構及新動畫仍未實際視覺驗收。新CI/部署/實機/尺寸驗收尚未確認。AGENTS整合永久V2.0；仍待CI成功→本人合併→Pages→尺寸驗收→八方向Master。

詳見 HANDOFF.md 最新快照及 AGENTS.md 八區交付。無新圖或數值修改。測試前置 CI 綠、本人 Merge、Pages；PC/手機橫向測試 #/raptor-lab 普通/警戒/run/bite/tail/hurt、逐幀、指南、實際探索尺寸及鎖框；錯誤回報截圖/錄影與方向、裝置、seed。下一步原批補修，無需再上傳ZIP。

以下為歷史原批紀錄：

Batch00 — 依使用者2026-12-04強制修正，停止生成新圖。main 9387f980c15a66b4f5dc26e3b9757b1b4c9fd131，上一批PR72/main CI及Pages成功。現有圖集原始Git blob已直接讀取，警戒1024×1024/256格、90.6667世界單位保留。普通192格68，戰鬥640透明格144（固定來源倍率.225，人工近似解剖比對候選，尚未視覺驗收），尾擊960虛擬格216同倍率。移除動態輪廓校準，統一共享渲染函式，固定腳底及身體鎖定錨點，原碰撞、攻擊、HUD/EVE規則不變。DEV #/raptor-lab 使用實際貼圖並列普通、警戒、選定動作，可播放/暫停/逐幀/循環/速度/方向/背景/指南；方向缺件仍為舊鏡像替代，非八方向美術完成。新增單測及PC/手機Chromium比較與截圖。完整36動作、288方向欄位、五階段與QA門檻、尺寸及美術規範已寫入docs/art/raptor；現有原始遊戲圖三個blob永久快照，使用者原始參考ZIP已本地整理但因無跨容器二進位匯入工具尚未入庫，須一次上傳；不需再傳遊戲素材。未執行本批完整CI/實機，未取得真實新截圖。尺寸須使用者確認後才八方向標準圖，之後逐批A/B/C/D/E；禁止大量生成、假完成或提前059d。

詳見 [永久尺寸](../art/raptor/RAPTOR_SIZE_STANDARD.md)、[驗收與下一批](../art/raptor/RAPTOR_DEVELOPMENT_PROGRESS.md)。
