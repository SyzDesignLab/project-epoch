# ART-02 部門執行規則｜2026-12-04

## 2026-12-04｜迅猛龍完整重新設計（最新，優先於所有舊造型保留要求）
使用者正式決定迅猛龍重新設計，不是舊造型改畫風。原文及執行門檻見 ART02_RAPTOR_REDESIGN_DECISION.md。舊圖只作歷史與錯誤案例；舊造型、配色、比例及設計特徵不再強制沿用，不作新正式造型或畫風基準。其他生物的一般改畫風保留規則不變。共用NPC原畫V1.0/存取V1.1維持；新造型待正式製作指令及使用者驗收後才鎖定。舊世界尺寸7/7、36狀態288方向欄位、八方向、動畫流程、戰鬥與技術規格保留，新圖尺寸重新核驗；現行runtime與歷史檔案不刪不覆蓋。正式八向0/8、動畫0/288，新圖0張。main d8a60fb8b94ad85fba2d9c187d1f9a1987761edd、PR74 draft HEAD 4fb9ec232f2b6e49aefe59f6810bfc71f8b8b483查詢時不變；只更新ART-02既有文件分支，其他開發分支尚未同步本決策，不代Merge。無新圖、無未保存成果、無runtime修改、無新PR、無實機測試。下一步等待正式指令；不得自動生成。

根規範 AGENTS.md、使用者最新指令及 ART02_MASTER_STANDARD.md 並行。原始25章指令的逐字元檔另存非公開檔案庫 Project Epoch/ART-02/ART02_MASTER_STANDARD_V1.0.md，SHA256 cb069ac9af0050e4161797aeeabf37a5eff06ca1e9b7c0c6d9c516f4c62b3ea0；本Repo版本為文字讀取轉存。
本分支僅獨立部門文件初始化（參照ART-01命名），不是遊戲開發批次或下一相依PR；不改main、PR74、runtime、不代Merge。每次先核對main、開啟PR、工作分支、CI及Pages、部門交接、共用原圖及專屬基準。
共用基準入口在 art/ART-01-initialization：docs/art/CHARACTER_CREATURE_MASTER_ART_REFERENCE.md、MASTER_ART_REFERENCE_ACCESS_STANDARD.md、MASTER_ART_REFERENCE_INDEX.json；V1.1存取規則、原畫V1.0。原圖與生成工具引用須分別驗證，未確認則不生成；不得公開私有原圖或識別碼。新對話不得要求重傳已可取得素材。
非人形生物由ART-02；人形ART-01、非生命機械ART-03、特效ART-07，遊戲開發負責實際整合、碰撞/AI/數值與實機驗收。新生物先Batch00核准造型、色票、比例、解剖、相機、光源、畫布、定位、世界尺寸與用途；八向母圖核准後才大量動畫。既有迅猛龍專屬六份規格優先沿用，不複製矛盾文件；見HANDOFF。每次產物保存後更新索引、QA、交接與變更記錄，不得假完成。未批准的新造型或能力不定案。

強制讀取 ART02_SHARED_STYLE_STANDARD.md 及 ART02_SHARED_STYLE_REFERENCE_INDEX.json；共用技法與物種身份分開驗收，舊生物轉畫風須保留原造型/特徵/解剖/配色/體型，新版候選經使用者明確批准才得取代專屬母圖；舊圖、已部署素材保留。
