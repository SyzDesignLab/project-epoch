# Batch00a — 八方向 Master

## 2026-12-04｜Batch00a-4 原圖保留與缺方向補繪（生成前）
唯一PR74 draft；前HEAD d45a8d2eee5c0053d8c0cd0799c724243991f1df 的CI [47259533931](https://github.com/SyzDesignLab/project-epoch/actions/runs/47259533931) success；main d8a60fb8b94ad85fba2d9c187d1f9a1987761edd / Pages 0.0.66不變，尺寸7/7通過。上一子批實際S/SW重繪樣稿 a_clean_cutout_illustration_on_a_transparent_backg.png，1774×887 RGBA，SHA256 5055dd1f4747095846cfc13be9ef1d992b9537a37f843447145f0ec198872a61；已在淺色背景檢視並與GitHub原始圖逐一對照。小手與指爪恢復，但腳掌、眼睛、頸部比例及紋理仍偏離原始，兩張均不批准作正式Master，不再用該圖衍生六向。此圖留在對話本地，未入庫，不要求上傳。
改採原圖優先：原始1619×971多視角第一排已有5個獨立靜止姿勢（暫標N/NE/W/SW/S；NE與W/SW實際相機角度需驗收）。保留原像素，不重繪、不鏡像、不旋轉；DEV另加原圖裁切比較區，5個原始裁切與E/SE/NW三個待補欄位明示，非正式PNG、未做去背/尺寸/錨點校準，不能視為5/8批准。原始參考 WebP 由Vite靜態URL讀取，使用SVG viewBox裁切顯示，正式遊戲與舊候選封鎖不變。新增PC/手機瀏覽器對照圖載入/裁切/三缺件測試；新CI未確認。原始第一排各格以x=0,324,648,972,1296、寬324（末格323）、y=0、高320為比較窗，無像素改寫。僅補E右側、SE右前、NW左後三個候選姿勢；若原圖五角度經審查不符，也需補畫。生成後先對照原畫，禁止用被退件的樣稿或翼狀圖作參考。先保存此交接再呼叫生成。Master批准0/8、動畫0/288、A02後踹待重繪。PR保持draft，暫不合併，不需上傳舊ZIP。


## 2026-12-04｜Batch00a-3 重繪樣稿（生成前交接）
main d8a60fb8b94ad85fba2d9c187d1f9a1987761edd，Pages v0.0.66 仍成功；唯一開啟 PR74 draft，原 HEAD 1fdf60009f48ed8a0ac3a368b3eb4c25f5bb33d8 的 CI 47258456630 全成功，69測試檔及 Chromium 桌機/手機均通過；兩次日誌明確 Rejected candidate blocked from preview。不是新圖驗收。此次從原始已驗證 ZIP 逐項解壓直接保留 master-multiview.webp（502904 bytes，Git blob bd525a568f68c38e1ceaeaa1aa9086e754b7451b）與 master-basic-poses.webp（204428 bytes，blob 86e0929d2650b8771908bc52af013e4e03294647）於 reference/original/，無轉碼、原ZIP不動。已重看兩張原圖：小圓純黑眼、短圓嘴、灰綠皮膚/細絨毛、米白胸、三至數道淺棕弧形背紋、短淡棕羽冠、單一長高翹羽尾；前肢為小型彎曲手臂、羽毛僅沿外緣，露出灰褐手腕/彎曲指爪，正面雙手清楚，不是覆蓋整手的鳥翼。拒用退件圖及規劃總覽作造型參考。先產生 S 正面、SW 左前斜角兩張獨立姿勢的2格樣稿（不是完整八向）；同一角色、普通無表情、雙腳自然著地、原始低飽和繪本畫風，原圖第一排第5、第4格與普通第一格為對照。禁止大眼、尖喙、全身鳥羽及翼狀前肢。樣稿出圖後逐一比對，必要時修正；品質確認才補其餘6向，之後去背/定位/打包/DEV整合/CI。此提交為生成前記錄，樣稿尚未取得或驗收，生成工具結束回覆後需查實際檔案。舊候選包仍被拒絕、不上傳。Master批准0/8，動畫0/288，尺寸7/7不變；A02行走後踹仍待重繪。無新遊戲功能或尺寸變更。下一步不得合併 PR74 或開相依批次。


## 2026-12-04｜00a-2 原畫退件（最新，優先於下方歷史）
使用者指出八向候選原畫將原有小手畫成翅膀。檢查原圖及候選圖可見前肢羽毛過度、手腕/手指/爪輪廓缺失，且頭眼比例與羽毛密度偏移；整套候選拒絕作為 Master，禁止上傳或匯入舊 ZIP（SHA256 3f9b28af895522fc7b418116b803859fd90e12f06bade8058b32a8eabbb15918），已存在的舊圖亦不得顯示為候選。保留原始參考 ZIP 與舊遊戲素材、已驗收尺寸7/7、現有戰鬥及HUD。下方舊上傳指示作廢；無需使用者重傳參考圖。新圖逐方向核對原始小型彎曲前肢、肘部/前臂/腕、原圖可辨識的手指與爪，羽毛僅覆於手臂，不得形成鳥翼或取代手；自然遮擋可接受，禁止缺失/額外肢體。保持頭眼、條紋、原羽毛密度及唯一尾巴。先以原始 master-multiview.webp 與 master-basic-poses.webp 逐方向修正並在分離/去背前確認結構及畫風，先小量驗證，不再批量處理錯誤原畫。Master 0/8、正式動畫0/288，A02後踹仍待Master批准。PR74保持draft，main/Pages v0.0.66不變。此次僅退件、匯入防護及文件更新；尚未重繪，最新CI待驗證。


## 2026-12-04｜00a-2 候選圖處理與 DEV 預覽
PR74 draft，main d8a60fb8b94ad85fba2d9c187d1f9a1987761edd，已部署0.0.66，Batch00尺寸7/7通過。前一 HEAD 231bd3f22993c63f0cd43eda707630fb8d1501f7 CI 47255485529 success。實際讀取生成候選圖 1774×887 RGBA；八個獨立姿勢 N/NE/E/SE/S/SW/W/NW，沒有以鏡像補圖。已用實際淺/深背景檢視；分離八張、保留主要連通輪廓、去除低alpha殘邊、同一0.8等比縮放、512×512 RGBA、目視腳底錨點(256,384)，保留背面尾羽向下延伸，不用尾尖定位。各圖邊界透明、八個不同 SHA256；候選圖比原參考羽毛更密、眼形頭部比例有差異，未達最終角色一致性驗收，錨點/世界比例仍候選，禁止覆蓋既有遊戲圖或標示完成。
實際本地 ZIP docs/art/raptor/candidates/Project_Epoch_Raptor_Master_Candidates_00a.zip，1594493 bytes，SHA256 3f9b28af895522fc7b418116b803859fd90e12f06bade8058b32a8eabbb15918，含8PNG、candidate-index.json、原始candidate-source.png共10項，zip test通過。GitHub connector 不接受容器檔案或 source_file_ref，僅可寫文字/已提供Base64；二進位尚未入庫。使用者只需將此ZIP原樣一次上傳到本分支 docs/art/raptor/candidates/，commit message “Add Batch 00a raptor master candidate archive”，新增不覆蓋、不解壓、不刪舊檔。所有後續解壓、雜湊、RGBA尺寸檢查及DEV預覽由程式自動做。已提交 prepare-raptor-master.mjs，已於本地以實際ZIP執行 --require 成功並確認缺包 strict 失敗、draft missing 明示。新程式 CI 尚待查；無包時明示 missing，不能當成素材通過；入庫後必須 --require 和8方向瀏覽器圖像驗證。未做正式實機測試。
Master候選圖8/8已分離，正式批准0/8；正式動畫0/288；A02 walk後踹尚待Master批准後重繪。DEV候選面板程式已提交（候選靜止原畫，非正式動畫），尚待包入庫及新CI；PR保持draft，暫不合併。下一步先核對ZIP入庫與CI，檢查八向畫風/比例及腳底，必要重畫；再使用者Master確認、A01/A02。不可提前059d。

以下為歷史紀錄，以上述最新狀態優先。


2026-12-04 使用者 Batch00 實機驗收：普通、警戒、奔跑追擊、嘶咬、甩尾、受傷尺寸、腳底定位及鎖定框七項全通過，明確指示「尺寸驗收通過，開始八方向 Master」。鎖定現有警戒顯示基準及全部已驗收登錄數值（basic68、alert90.6666666667、combat packed144、tail216）；是尺寸驗收，不是八向、行走連續性或整套動畫驗收。使用者回報：方向選單實際僅左/右顯示，缺真正上、下、左上、左下、右上、右下；walk 的抬腳看似向後踹。程式確認現有方向以 SW 原畫與鏡像代用，故 E/W 亦不計為新的獨立側面。walk 測試室播放舊圖集4–11格，舊姿勢問題在 A02 基礎行走重繪修正，禁止用額外位移/重複格假裝改善。先 Master 八向靜止姿勢，再 A02 以接觸→承重→抬腳前送→落地→蹬地的雙腿交替、全身連動及無後踹/滑步驗收。
Batch00 PR73 已合併；main d8a60fb8b94ad85fba2d9c187d1f9a1987761edd v0.0.66；PR CI 47251449525、main CI 47252357574（69檔440測試）、Pages 47252357610 success。新工作批次暫編 Batch00a，分支 batch/00a-raptor-master-eight-directions，以最新 main 為基礎，併入原分支文件專用交接 1fcf0524 的內容。工作範圍：Master 靜止八方向生成與分離、去背/比例/錨點/圖集 QA 及 DEV 測試室整合；本子批先記錄尺寸驗收、準備候選圖生成及方向顯示明確揭露，原素材及遊戲數值不變。已直接從 GitHub ZIP 解壓檢視 master-multiview.webp 與 master-basic-poses.webp：灰綠體、米白胸腹、淺棕背紋、淡棕羽冠、長而向上伸展的羽尾、圓黑眼、短嘴、兩羽毛前肢及兩後肢；多視角原圖存在紅黃邊緣污染，不得帶入新圖。原始 ZIP 雜湊已核對。新圖尚未生成/分離/驗收/整合；Master 0/8、正式動畫0/288。八向 Master 未核准前不得開始正式動畫或059d。舊版本仍在 Pages；本分支 [draft PR #74](https://github.com/SyzDesignLab/project-epoch/pull/74) 已建立，CI待查；不得合併未完成原畫批次。生成前提交 f05ce2f2，下一次須查當前 HEAD 與候選圖實際可取得狀態。

詳見 [工作流程](../art/raptor/RAPTOR_MASTER_DIRECTION_WORKFLOW.md)。候選圖生成後仍需逐格 QA、處理、整合、測試和使用者批准。本子批不改原遊戲素材與尺寸。
