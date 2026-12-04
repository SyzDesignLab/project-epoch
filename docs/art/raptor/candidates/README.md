## 2026-12-04｜00a-2 候選圖處理與 DEV 預覽

## 2026-12-04｜00a-2 原畫退件（最新，優先於下方歷史）
使用者指出八向候選原畫將原有小手畫成翅膀。檢查原圖及候選圖可見前肢羽毛過度、手腕/手指/爪輪廓缺失，且頭眼比例與羽毛密度偏移；整套候選拒絕作為 Master，禁止上傳或匯入舊 ZIP（SHA256 3f9b28af895522fc7b418116b803859fd90e12f06bade8058b32a8eabbb15918），已存在的舊圖亦不得顯示為候選。保留原始參考 ZIP 與舊遊戲素材、已驗收尺寸7/7、現有戰鬥及HUD。下方舊上傳指示作廢；無需使用者重傳參考圖。新圖逐方向核對原始小型彎曲前肢、肘部/前臂/腕、原圖可辨識的手指與爪，羽毛僅覆於手臂，不得形成鳥翼或取代手；自然遮擋可接受，禁止缺失/額外肢體。保持頭眼、條紋、原羽毛密度及唯一尾巴。先以原始 master-multiview.webp 與 master-basic-poses.webp 逐方向修正並在分離/去背前確認結構及畫風，先小量驗證，不再批量處理錯誤原畫。Master 0/8、正式動畫0/288，A02後踹仍待Master批准。PR74保持draft，main/Pages v0.0.66不變。此次僅退件、匯入防護及文件更新；尚未重繪，最新CI待驗證。

PR74 draft，main d8a60fb8b94ad85fba2d9c187d1f9a1987761edd，已部署0.0.66，Batch00尺寸7/7通過。前一 HEAD 231bd3f22993c63f0cd43eda707630fb8d1501f7 CI 47255485529 success。實際讀取生成候選圖 1774×887 RGBA；八個獨立姿勢 N/NE/E/SE/S/SW/W/NW，沒有以鏡像補圖。已用實際淺/深背景檢視；分離八張、保留主要連通輪廓、去除低alpha殘邊、同一0.8等比縮放、512×512 RGBA、目視腳底錨點(256,384)，保留背面尾羽向下延伸，不用尾尖定位。各圖邊界透明、八個不同 SHA256；候選圖比原參考羽毛更密、眼形頭部比例有差異，未達最終角色一致性驗收，錨點/世界比例仍候選，禁止覆蓋既有遊戲圖或標示完成。
實際本地 ZIP docs/art/raptor/candidates/Project_Epoch_Raptor_Master_Candidates_00a.zip，1594493 bytes，SHA256 3f9b28af895522fc7b418116b803859fd90e12f06bade8058b32a8eabbb15918，含8PNG、candidate-index.json、原始candidate-source.png共10項，zip test通過。GitHub connector 不接受容器檔案或 source_file_ref，僅可寫文字/已提供Base64；二進位尚未入庫。使用者只需將此ZIP原樣一次上傳到本分支 docs/art/raptor/candidates/，commit message “Add Batch 00a raptor master candidate archive”，新增不覆蓋、不解壓、不刪舊檔。所有後續解壓、雜湊、RGBA尺寸檢查及DEV預覽由程式自動做。已提交 prepare-raptor-master.mjs，已於本地以實際ZIP執行 --require 成功並確認缺包 strict 失敗、draft missing 明示。新程式 CI 尚待查；無包時明示 missing，不能當成素材通過；入庫後必須 --require 和8方向瀏覽器圖像驗證。未做正式實機測試。
Master候選圖8/8已分離，正式批准0/8；正式動畫0/288；A02 walk後踹尚待Master批准後重繪。DEV候選面板程式已提交（候選靜止原畫，非正式動畫），尚待包入庫及新CI；PR保持draft，暫不合併。下一步先核對ZIP入庫與CI，檢查八向畫風/比例及腳底，必要重畫；再使用者Master確認、A01/A02。不可提前059d。

|方向|bytes|SHA256|透明範圍 bbox|
|---|---:|---|---|
|N|71932|5475a8e39921aceaf1e5d206f5f4960e07ebe5305500e8d4616e9c4c2204e883|192,134,322,451|
|NE|98788|fb4ccc853ac02bee0ef94d00d877d0f78ed5279338e291e22a6e3744f100563f|88,109,342,391|
|E|101654|f06d1e17bfeb7e4aff8f512ce8136f49ec7cb86f359bc6d4dd124aa4382115f8|59,122,389,390|
|SE|97326|afd078abf03be078e7a04f3ad42d6b123c71372f779f84e7414102f17bc87cf9|104,100,344,393|
|S|68257|e425e89541e080167fc735fff0ddd9982e86569434fff08ea8f0e4ce2c6e71e5|195,88,315,390|
|SW|98377|a352e4cf63737f0113ae23ef74b0d056864f58a411411f3cd8b2c02409410909|155,103,412,389|
|W|100502|c8bb08deca682b256d2cfd9dbda6d83c7a6972f9d094afaa9ebf1968a5f4b150|113,125,440,389|
|NW|98717|6325eb338d0b82c458f24ab50814eaaf04b1c7e9f6b4a6d30cf335bbe06b066c|94,123,362,389|
