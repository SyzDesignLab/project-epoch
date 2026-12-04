# ART-01 永久交接｜2026-12-04
## 最新：Batch00-B 共用參考圖存取規範 V1.1
- 使用者指示所有美術部門共用已確認原始Master；docs/art/MASTER_ART_REFERENCE_ACCESS_STANDARD.md、docs/art/MASTER_ART_REFERENCE_INDEX.json為強制入口，docs/art/CHARACTER_CREATURE_MASTER_ART_REFERENCE.md保留原版風格。V1.1只更新規範/存取，不換圖。四張完整原圖及四張三視圖均已批准風格來源，五張廢棄原圖排除。
- 私有檔案庫 Project Epoch/ART-01/ART01_Batch00_NPC_reference_V1.zip 已重新實際取回，ZIP SHA256/CRC及8/8圖像解碼、SHA256、與原NPC.zip逐位元組比對全通過。本次未生成，生成器能否直接引用原圖未測；換對話須再查實際原圖及生成器引用能力，成功後直接繼續、不重傳，受阻只補缺件。
- main d8a60fb8b94ad85fba2d9c187d1f9a1987761edd、PR74 draft HEAD 4fb9ec232f2b6e49aefe59f6810bfc71f8b8b483 查詢時不變；本分支僅規範及索引更新，不代Merge，不公開原圖，不修改其他部門分支。尚未合併main。
- 交接：持久保存已驗證；生成引用尚未驗證，不視為已可生成。新對話先讀規範/索引、取回原始圖及專屬造型基準，必要時確認工具引用。下一步仍Batch00-C獨立角色規範，不重畫、不重新批准共同畫風。

## 歷史紀錄（本次存取規範優先）
## 最新：Batch00-B 永久共同畫風基準正式鎖定
- 使用者明確指定第零號旅人及莉瑟蕾正常版與Q版原始美術共同作為人物及生物永久Master Art Reference，不指定主輔；正常版立繪/對話/劇情，Q版地圖玩家/NPC/適用動畫。延續技法而非複製角色造型、配色、比例。詳 docs/art/CHARACTER_CREATURE_MASTER_ART_REFERENCE.md（本分支）及登錄表；8張現用來源SHA256重新核對8/8。舊候選主輔及待批准狀態已失效。
- 原始私有包 ART01_Batch00_NPC_reference_V1.zip 保留，位於使用者檔案庫 Project Epoch/ART-01；原包內建檔狀態為歷史，讀取本分支最新規範/registry覆蓋舊狀態。無新圖、無公開圖提交、未批准runtime、八方向各0/8、動畫0。
- 本分支 art/ART-01-initialization；main d8a60fb8b94ad85fba2d9c187d1f9a1987761edd、PR74 draft HEAD 4fb9ec232f2b6e49aefe59f6810bfc71f8b8b483查詢時不變；僅ART-01與共用規範文件，不改其他部門分支/遊戲程式、不代Merge、不開新相依PR。其他部門可直接讀取此分支共同規範；尚未合併main。
- 下一步：Batch00角色各自色票/比例/結構與相機、畫布/腳底、世界尺度確認；依既有規範完成Batch01去背與素材校準，不重畫整套、不需重傳。正式遊戲素材、方向及動畫仍待製作/驗收。
- 安全：原始素材及已確認畫風規範均持久保存。新對話讀取本文件及共同規範與私有包；不必重新確認畫風。

## 歷史紀錄（其中母板待批准及主輔提案已失效）
## 最新：Batch00 NPC 原始素材建檔
- 來源 NPC.zip 已實際解壓、CRC及13張原圖完整性檢查通過。已登錄兩角色；8張現用、5張廢棄。私有素材包已保存，重新開對話可在使用者檔案庫 Project Epoch/ART-01 查找 ART01_Batch00_NPC_reference_V1.zip；29,640,192 bytes，SHA256 2c92441ec7f2a53a7e96cc9e94ef63d1592e5c866f4244fc6bac354fde49478a。13張原始圖位元組完整保留，未將圖片上傳公開Repo。詳 ART01_BATCH00_NPC_INTAKE.md 和包內manifest/角色文件。
- 當前母板候選：莉瑟蕾正常版與Q版主參考、第零號旅人正常版與Q版補充參考；待使用者確認，角色外觀與風格分離。正式母板、相機/比例/色票/畫布/定位均未鎖定。正常三視圖一張不透明，五張透明圖低alpha邊緣待精修。兩角色正式方向各0/8，正式動畫0，未重畫。
- 本分支 art/ART-01-initialization；main d8a60fb8b94ad85fba2d9c187d1f9a1987761edd、PR74 draft HEAD 4fb9ec232f2b6e49aefe59f6810bfc71f8b8b483保持不變。僅部門文件保存；無新PR、無runtime修改、無實機測試。
- 下一步：請使用者確認雙母板候選策略；之後完成Batch00色票、比例與相機等正式規範，Batch01優先處理現有四圖透明與一致性。無需重新上傳可取得的NPC圖。不可把前置素材視為正式遊戲素材。
- 交接安全：已取得素材與本批資料實際保存在非公開檔案庫及GitHub索引；尚未取得使用者母板核准，不是假稱已鎖定。無未保存新生成素材。新對話先讀本文件、索引、MASTER_STANDARD並取得私有素材包，再繼續；重新查main與PR74。

## 歷史初始化紀錄（以下待原圖說明已被最新建檔取代）
- 階段：初始化文件；無已開始的角色製作或圖像生成。基準 main d8a60fb8b94ad85fba2d9c187d1f9a1987761edd。保存分支 art/ART-01-initialization，提交後核對分支 HEAD。無ART-01整合PR，main不改。
- 開發部門 PR74 draft/open，HEAD 4fb9ec232f2b6e49aefe59f6810bfc71f8b8b483；CI 47278170729 success；不合併，不修改。轉換交接：該分支 docs/art/CHARACTER_CREATURE_ART_TRANSITION.md 及 HANDOFF.md。舊 raptor 0/8 正式Master與0/288動畫不屬ART-01進度；保留其歷史。
- 已查 main/工作分支樹：未有 docs/art/humanoid；GDD、ASSET_PIPELINE、ANIMATION_SPEC、NPC_DIALOGUE、src/data/npcs.ts、EXPLORATION_V2、AGENTS、ROADMAP、HANDOFF 已讀取相關內容；尚無可識別正式NPC圖像檔。現有程式NPC npc.merchant（朔）、npc.wanderer（澪）為暫定資料及文字頭像，未與使用者自創角色建立身份對應。登錄為既有程式候選，非已確認角色設計。
- 使用者指令原文保存在 ART01_MASTER_STANDARD.md。雙母板：正常立繪（對話）、地圖Q版（玩家及NPC），風格與身份獨立；真正圖像尚未提供，未鎖定。色票、比例、視角、畫布、腳底及世界渲染尺寸均待 Batch00 實際核對。無美術資產、動畫、QA合格圖、待上傳生成圖；不虛構。
- 已保存文件、角色登錄與八份模板。初始化文件核對後可換對話並從此分支讀取。素材生產仍待輸入，不能宣稱雙母板已永久保存。未確認的母圖不公開上傳；確認來源及發布範圍再存入適當位置。
- 下一步 ART-01 Batch00：使用者提供同一代表性NPC正常立繪與Q版原圖（已有三視圖/透明PNG可沿用）；核對是否同一角色、風格、正/背/方向、實際檔案和可用素材，再建立雙風格母板、角色專屬規範、登錄及索引。圖片生成數量0（先分析/核准）；必要補圖按缺件另列。不要求重傳可取得的已保存原圖。
- 交接至開發：ART01_DEVELOPMENT_HANDOFF.md；未完成/非正式動畫明確標示。初始化不需遊戲實機測試，不改部署。
- 安全狀態：初始化文件可持久保存；尚缺NPC原圖（尚未取得，不是已生成未保存）。新對話先讀此分支全部ART-01文件，重新查main及PR74狀態。
