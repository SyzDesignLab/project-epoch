# Batch 00a — Master 8方向原畫工作流程

## 2026-12-04｜00a-2 候選圖處理與 DEV 預覽
PR74 draft，main d8a60fb8b94ad85fba2d9c187d1f9a1987761edd，已部署0.0.66，Batch00尺寸7/7通過。前一 HEAD 231bd3f22993c63f0cd43eda707630fb8d1501f7 CI 47255485529 success。實際讀取生成候選圖 1774×887 RGBA；八個獨立姿勢 N/NE/E/SE/S/SW/W/NW，沒有以鏡像補圖。已用實際淺/深背景檢視；分離八張、保留主要連通輪廓、去除低alpha殘邊、同一0.8等比縮放、512×512 RGBA、目視腳底錨點(256,384)，保留背面尾羽向下延伸，不用尾尖定位。各圖邊界透明、八個不同 SHA256；候選圖比原參考羽毛更密、眼形頭部比例有差異，未達最終角色一致性驗收，錨點/世界比例仍候選，禁止覆蓋既有遊戲圖或標示完成。
實際本地 ZIP docs/art/raptor/candidates/Project_Epoch_Raptor_Master_Candidates_00a.zip，1594493 bytes，SHA256 3f9b28af895522fc7b418116b803859fd90e12f06bade8058b32a8eabbb15918，含8PNG、candidate-index.json、原始candidate-source.png共10項，zip test通過。GitHub connector 不接受容器檔案或 source_file_ref，僅可寫文字/已提供Base64；二進位尚未入庫。使用者只需將此ZIP原樣一次上傳到本分支 docs/art/raptor/candidates/，commit message “Add Batch 00a raptor master candidate archive”，新增不覆蓋、不解壓、不刪舊檔。所有後續解壓、雜湊、RGBA尺寸檢查及DEV預覽由程式自動做。已提交 prepare-raptor-master.mjs，已於本地以實際ZIP執行 --require 成功並確認缺包 strict 失敗、draft missing 明示。新程式 CI 尚待查；無包時明示 missing，不能當成素材通過；入庫後必須 --require 和8方向瀏覽器圖像驗證。未做正式實機測試。
Master候選圖8/8已分離，正式批准0/8；正式動畫0/288；A02 walk後踹尚待Master批准後重繪。DEV候選面板程式已提交（候選靜止原畫，非正式動畫），尚待包入庫及新CI；PR保持draft，暫不合併。下一步先核對ZIP入庫與CI，檢查八向畫風/比例及腳底，必要重畫；再使用者Master確認、A01/A02。不可提前059d。

以下為歷史紀錄，以上述最新狀態優先。


2026-12-04 使用者 Batch00 實機驗收：普通、警戒、奔跑追擊、嘶咬、甩尾、受傷尺寸、腳底定位及鎖定框七項全通過，明確指示「尺寸驗收通過，開始八方向 Master」。鎖定現有警戒顯示基準及全部已驗收登錄數值（basic68、alert90.6666666667、combat packed144、tail216）；是尺寸驗收，不是八向、行走連續性或整套動畫驗收。使用者回報：方向選單實際僅左/右顯示，缺真正上、下、左上、左下、右上、右下；walk 的抬腳看似向後踹。程式確認現有方向以 SW 原畫與鏡像代用，故 E/W 亦不計為新的獨立側面。walk 測試室播放舊圖集4–11格，舊姿勢問題在 A02 基礎行走重繪修正，禁止用額外位移/重複格假裝改善。先 Master 八向靜止姿勢，再 A02 以接觸→承重→抬腳前送→落地→蹬地的雙腿交替、全身連動及無後踹/滑步驗收。

## 生成前基準
使用實際 ZIP 內 master-multiview.webp（原圖上列正背、右後、側/左前、正面）及 master-basic-poses.webp；不採用錯誤雙尾案例作造型來源。圖示呈現俯視斜角、靜止、無表情，頭身比例、米白胸腹/灰綠身體/淺棕條紋、深窄不規則墨線、水彩紙質、長高翹羽尾。每方向同一角色，唯一尾巴、兩前兩後肢，合理遮擋。原圖紅/黃污染邊不複製。

## 子批 00a-1 候選圖
先生成 2列×4欄隔離候選姿勢：第一列 N NE E SE；第二列 S SW W NW。每格相同畫布、同角色，完整留白、透明背景、無字/框/UI/陰影特效。N 從背後看，S 正面，E/W 真正側面，NE/NW 背斜角，SE/SW 前斜角。正背及斜背不強求可見眼睛。八格不是最終交付，禁止切錯方向、鏡像冒充或僅旋轉整圖。

## 子批 00a-2 處理與整合
逐格確認方向/解剖/角色一致性；不合格重畫，獨立 PNG、精細 alpha、固定尺寸與腳底定位，用已驗收警戒比例作基準而非逐格輪廓最大值。目標路徑（待實際檔案建立後才寫入 manifest file）：public/assets/sprites/creatures/raptor/master/raptor_master_<n|ne|e|se|s|sw|w|nw>.png。最終畫布與錨點以實際候選圖及尺寸 QA 確定，不自行修改已驗收 runtime 比例。保留來源、哈希、QA、原始圖與優化圖；以獨立 Master 模式進 DEV lab，測試實際8張不同原畫和方向匹配，不替換尚未重建的動作。用戶批准後再逐批 A01/A02 等。未合格不得入正式遊戲。

## 狀態
尺寸 7/7 已驗收；Master 0/8，正式動畫 0/288。生成前記錄，待候選圖產生、精修及實際驗收。禁止在未完成前將 draft PR 標為可合併。
