# Project Epoch｜人物與生物永久美術風格基準 V1.0
2026-12-04｜使用者正式指定｜跨部門共用｜已批准畫風

**V1.1 存取規範補充（原始畫風 V1.0 不變）：** 所有美術部門與遊戲開發部門強制先讀 [MASTER_ART_REFERENCE_ACCESS_STANDARD.md](MASTER_ART_REFERENCE_ACCESS_STANDARD.md) 與 [MASTER_ART_REFERENCE_INDEX.json](MASTER_ART_REFERENCE_INDEX.json)。每批實際取得原圖、核對雜湊、另行確認生成器引用能力；未經同意不更新、替換、刪除或公開原圖。

## 使用者原文（最高依據）
我指定第零號旅人和莉瑟蕾角色的正常版及Q版原始美術，作為 Project Epoch 的永久角色美術風格基準（Master Art Reference）。

後續人物及生物美術均應延續其線稿技法、手繪筆觸、材質表現、色彩處理、光影方式及整體繪本風格。

正常版主要用於角色立繪、NPC對話及劇情演出。

Q版主要用於遊戲地圖內的玩家、NPC及適用的角色動畫。

其他角色及生物應延續相同繪畫技法，而非複製月季花角色的造型、配色或身體比例。

請將此項設定記錄為永久美術規範，供其他美術部門及遊戲開發部門共同使用。

## 母板範圍與執行
- HUM-0001 第零號旅人、HUM-0002 莉瑟蕾；兩位均為正式共同基準，使用者未指定主輔，不沿用先前主輔提案。正常版與Q版依用途分開參考；角色原圖及三視圖原樣保留。8張現用原圖均列入來源索引，4張完整圖為對應版本主要圖像參照，4張三視圖供同版外觀與技法核對。5張廢棄圖排除。
- 延續線稿技法、手繪筆觸、材質、色彩處理、光影、整體日式手繪繪本風格。依對應角色／物種保持各自造型、配色、比例、解剖、服裝、性格與身份；禁止把月季花角色特徵套給其他人或生物，也禁止複製旅人特徵至其他角色。共用風格不等同全體同色或同頭身。
- 正常版：立繪、NPC對話、劇情演出；Q版：地圖玩家、NPC及適用動畫。可移動地圖角色與生物保留既定八方向、共同相機、腳底、世界尺度及獨立原畫要求；生物依自身解剖，不照搬人形比例。角色三視圖不等於遊戲方向圖。
- 每批直接回到原始母板，不以上一批AI衍生稿或退件為唯一基準；QA分別核對風格及身份。舊迅猛龍原圖只保留其歷史設計/結構參考，不作全局最高風格母板；不因此擅改已確認的角色造型、戰鬥/尺寸、HUD、EVE、物資V4.1或其他部門獨立規範。
- 本批准是畫風來源指定，不是去背、方向、比例、骨架、動畫、runtime或公開發布批准。相機角度、畫布、錨點、各角色色票/比例仍須另行驗收。不得宣稱遊戲整合完成。

## 原始素材定位（私有）
原始素材包 ART01_Batch00_NPC_reference_V1.zip，位於使用者非公開檔案庫 Project Epoch/ART-01；SHA256 2c92441ec7f2a53a7e96cc9e94ef63d1592e5c866f4244fc6bac354fde49478a，29,640,192 bytes。以下為包內路徑及SHA256，已逐一重核8/8相符。原包內 awaiting_user_approval 等狀態屬歷史建檔快照，由本規範及最新登錄表取代；原始檔不覆蓋。未授權公開原圖，不將私有連結或私有ID寫入公開Repo。
|角色|版型|原始檔（包內）|SHA256|
|---|---|---|---|
|HUM-0001|normal|characters/HUM-0001/references/normal_illustration.png|b0b89e5dd3df5106886138aeb5d9a1ab17d2aa432d20cc8ca9ea528a7e1eba6e|
|HUM-0001|normal|characters/HUM-0001/references/normal_turnaround.png|a44fb7008344ffe7c6adb86ee71fcbd1079edfa2ac5a019a717906d7e7d10a63|
|HUM-0001|chibi|characters/HUM-0001/references/chibi_illustration.png|e7dd05316cc2000189b157de9aa97856063e4723aaf63777c5490d07fb25b166|
|HUM-0001|chibi|characters/HUM-0001/references/chibi_turnaround.png|7f17efd397e73575e0e9c9c98f6573bc73e83e6fa96cbca395f52842750b4083|
|HUM-0002|normal|characters/HUM-0002/references/normal_illustration.png|43f673feb8a63619585952be304db953e8b0e70486b312bcecd59f7c4aee2414|
|HUM-0002|normal|characters/HUM-0002/references/normal_turnaround.png|bbe2c9519aede7447350eb2d01af3f9087cee38a29f7cf9001b13fc8ef284dd8|
|HUM-0002|chibi|characters/HUM-0002/references/chibi_illustration.png|28c3ec8ee373993facd1a3574e574cd19b8a594f8feec90728e4215f49d522d8|
|HUM-0002|chibi|characters/HUM-0002/references/chibi_turnaround.png|802285792f92e3ad6d1046292c776c80644099ff4247d62831c09ef48142ff90|

## 跨部門讀取
本規範保存於 art/ART-01-initialization 分支的 docs/art/CHARACTER_CREATURE_MASTER_ART_REFERENCE.md。ART-01、ART-02及遊戲開發部門開始人物／生物製作前先讀本規範與原始圖；其他美術部門在需要人物／生物視覺一致時亦使用。若跨對話無法取得私有包，先查檔案庫再明示缺件，不以文字猜測代替原圖。ART-01登錄、製作與QA見 docs/art/humanoid/。現有PR74保留draft，不修改其分支或合併，不開相依開發PR；待遊戲開發部門依原AGENTS門檻整合到main。
