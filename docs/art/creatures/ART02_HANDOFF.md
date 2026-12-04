# ART-02 永久交接｜2026-12-04

## 2026-12-04｜迅猛龍完整重新設計（最新，優先於所有舊造型保留要求）
使用者正式決定迅猛龍重新設計，不是舊造型改畫風。原文及執行門檻見 ART02_RAPTOR_REDESIGN_DECISION.md。舊圖只作歷史與錯誤案例；舊造型、配色、比例及設計特徵不再強制沿用，不作新正式造型或畫風基準。其他生物的一般改畫風保留規則不變。共用NPC原畫V1.0/存取V1.1維持；新造型待正式製作指令及使用者驗收後才鎖定。舊世界尺寸7/7、36狀態288方向欄位、八方向、動畫流程、戰鬥與技術規格保留，新圖尺寸重新核驗；現行runtime與歷史檔案不刪不覆蓋。正式八向0/8、動畫0/288，新圖0張。main d8a60fb8b94ad85fba2d9c187d1f9a1987761edd、PR74 draft HEAD 4fb9ec232f2b6e49aefe59f6810bfc71f8b8b483查詢時不變；只更新ART-02既有文件分支，其他開發分支尚未同步本決策，不代Merge。無新圖、無未保存成果、無runtime修改、無新PR、無實機測試。下一步等待正式指令；不得自動生成。


## 2026-12-04｜正式共用畫風及生物改版門檻
使用者本輪再次指定原始NPC正常版及Q版為永久共用Master，詳細原文與執行見 ART02_SHARED_STYLE_STANDARD.md、ART02_SHARED_STYLE_REFERENCE_INDEX.json。原畫V1.0、共用存取規範V1.1維持，不新增或更換原圖；本輪重新實際取回私人原ZIP並核驗CRC、8/8解碼及SHA256一致。生成工具引用尚未測試；下次生成前重新驗證。舊生物改畫風須保留原造型、解剖、配色、體型及特徵，新版候選另存並經使用者批准才能成為其專屬Master；不得將NPC造型移植至生物。迅猛龍新候選尚未製作、未批准；正式母圖0/8、動畫0/288。無新生成、無runtime變更、無新PR。原始素材保持私有。交接保存安全，生成能力仍需實際確認。

## 歷史初始化紀錄
階段 INIT：部門文件初始化，沒有生物生成、修改、動畫或遊戲整合。尚未正式開始任何新生物Batch00。
- main d8a60fb8b94ad85fba2d9c187d1f9a1987761edd；main CI [47252357574](https://github.com/SyzDesignLab/project-epoch/actions/runs/47252357574) success，Pages [47252357610](https://github.com/SyzDesignLab/project-epoch/actions/runs/47252357610) success，既有版本0.0.66。PR74 open draft，分支 batch/00a-raptor-master-eight-directions，HEAD 4fb9ec232f2b6e49aefe59f6810bfc71f8b8b483，CI 47278170729 success；暫勿合併，不改原分支；新部門僅文檔獨立分支 art/ART-02-initialization，無新開發PR。每次重新查HEAD。
- 已查main/PR74/ART01樹、AGENTS、HANDOFF、ROADMAP、GDD相關段落、迅猛龍專屬六規格、共用畫風與存取索引、過渡交接。現有公開Repo docs/art/raptor/保留，不建立重複迅猛龍專屬文件；遊戲已有三份舊圖集，歷史原始參考ZIP已入庫（本次未重新解壓該舊ZIP）。舊迅猛龍不再是共用畫風基準，保留歷史與結構參考。已驗收尺寸7/7，正式八方向0/8、動畫0/288，E/W僅替代、其他六向缺失；舊候選不批准，步態後踹仍待修。新造型未批准，保留原尺度、重新實際比對，禁止擅改戰鬥數值。沒有新色票、相機角度、定位或造型定案。
- ART01 art/ART-01-initialization HEAD 55e1eac5aa76516ff3f81a81748025640f92f8c1，共用風格V1.1（原畫V1.0）；第零號旅人、莉瑟蕾正常與Q版同等基準，四完整原圖、四三視圖補助、五廢棄排除。正常立繪/劇情，Q版地圖；生物不套人形比例。共用規範、索引、存取規範均在該分支 docs/art/。私有原ZIP Project Epoch/ART-01/ART01_Batch00_NPC_reference_V1.zip 本輪實際取回29640192 bytes，SHA256 2c92441ec7f2a53a7e96cc9e94ef63d1592e5c866f4244fc6bac354fde49478a，CRC正常、8/8原圖解碼及逐圖SHA256與索引吻合；沒有生成，生成工具引用 not_tested。下次須重新確認實際引用能力；不能引用時只補缺件。不公開母圖。
- 原始25章指令已逐字元保存於私有檔案庫 Project Epoch/ART-02/ART02_MASTER_STANDARD_V1.0.md；Repo轉存及執行索引、登錄、QA、路線、交接及九份模板同本目錄。沒有未保存新圖、設定或動畫。文件入庫後可切換對話；生成引用仍須核驗，安全僅指保存/交接，不代表可生成或對話容量。此次無需遊戲測試。
- 下一步 ART-02 Batch00：收到正式生物指令/素材後先查原圖與用途，辨識結構、確認專屬母圖、配色/比例/相機/畫布/定位。預計生成0張（先建檔及核准，缺件另規劃）。不要求重傳已取得NPC圖，不自動重畫迅猛龍，不開始舊風格迭代。跨部門交付見 ART02_DEVELOPMENT_HANDOFF.md；先使用本分支文件，遊戲開發整合時遵守根AGENTS與PR74門檻。
