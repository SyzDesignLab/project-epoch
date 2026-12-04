# ART-03 永久交接｜2026-12-04
## 最新｜Batch00 既有EVE/ARK母圖入庫
已實際保存兩張使用者確認的原始WebP至非公開私人檔案庫，重新取回、解碼、逐位元組相符。原始檔：EVE 伊甸之眼：水彩科幻設計稿(1).webp；私人庫 Project Epoch/ART-03/EVE/references/EVE 伊甸之眼：水彩科幻設計稿(1).webp；1448×1086 RGB WebP，575104 bytes；SHA256 9a554ed6802db8da58d97578773306fe823857e157f6a20070f003d1f9dfd412。上傳成功，從私庫重新取回，逐位元組一致且解碼成功。使用者本輪批准原始設計；不等於批准公開、透明素材、動畫或runtime。原圖不覆蓋、不重存、不公開。 原始檔：ARK紀元採集器設計概念板.webp；私人庫 Project Epoch/ART-03/ARK/references/ARK紀元採集器設計概念板.webp；1536×1024 RGB WebP，441010 bytes；SHA256 bdf8914ff5bf16acdec9880d8af14fee03db8fd566d375d6b0bc94d32a8628eb。上傳成功，從私庫重新取回，逐位元組一致且解碼成功。使用者本輪批准原始設計；不等於批准公開、透明素材、動畫或runtime。原圖不覆蓋、不重存、不公開。
設備 Master V1.0 原圖造型批准；不批准公開、推定機械結構、新HEX（EVE）、方向、拆件、動畫、runtime。共用原始NPC ZIP 8/8解碼、CRC、SHA256與最新ART01索引相符並檢視，生成器引用未測（不生成）。ART03分支只提交文字索引及規範，不含私有原圖/私有分享URL/ID。沒有新圖片或處理版本。
main d8a60fb8b94ad85fba2d9c187d1f9a1987761edd；ART03原HEAD a5e6bf748a9e1dd39437684fc71f9417d2cc2629；開啟PR74（迅猛龍，draft依其交接），已比較其文件變更，未發現EVE/ARK程式變更；不開新相依PR、不合併、不修改main/runtime。已讀現行EVE skin/animation/renderer/interaction/companion/systems/lab、GDD、ROADMAP、052/055/057及相關歷史。ARK專屬實裝/完整世界觀未核實，不能以搜尋或路線推定全部存在/不存在。EVE舊WebP仍存在已查blob，現行程式原型不冒充正式素材。沒有執行CI、部署或實機。
EVE/ARK獨立專屬規範、素材完整性逐項檢查、parts、animation、progress、交接、ARK模組及EVE皮膚初步規範均見 eve/、ark/。正式透明PNG/八向/拆件/動畫均0，概念圖內容按來源分開記；物理環/裝甲片及關節數待核，不猜。ART-01穿戴及Q版尺度、ART-07特效接口、ART-04圖示、開發事件/相機/尺寸待合作，不擅改他部門。
下一批建議 EVE Batch01A（優先現行原型需要替換，僅建議優先順序，ARK保留獨立進度）：首先取回EVE原始圖及必要共用NPC圖並確認生成器可實際引用。先單張獨立透明完整本體候選，原始姿態/陶瓷/環/眼保持，先QA及使用者驗收；六面下一子批。預計1張候選；未過引用門檻不生成，僅補最少必要原圖。ARK Batch01獨立排程，不同時大量生成。正式六面/八向/狀態/拆件/動畫尚待確認；N/A依用途判定。
交接安全：綠（已完成的兩張原圖、資料索引、規範、進度均持久保存且原圖實際取回驗證；可換對話續做）；生成引用與推定結構門檻仍未通過，不代表可直接生成。無尚未保存成果、無需本人操作、無需Merge、無需實機。新對話先讀此文件與REGISTRY、各設備規範與索引，依私庫路徑核驗SHA256，再查生成引用；不要求重傳已取得原圖。
---
## 歷史初始化（等待原圖部分已失效）
# ART-03 永久交接｜2026-12-04
初始化（僅文件）。基準 main d8a60fb8b94ad85fba2d9c187d1f9a1987761edd；獨立分支 art/ART-03-initialization；開啟 PR74（迅猛龍），不得干涉或合併；無新開發PR、無runtime/美術改動、無生成。遊戲 https://syzdesignlab.github.io/project-epoch/。
已查 main AGENTS/HANDOFF/ROADMAP/GDD、ASSET_PIPELINE、054–057批次、EVE現行程式與DEV lab；比較 ART-01/02 與 batch/00、00a 工作分支，查共用索引、ART-01/02交接及00a最新交接。舊 main 文件中 PR73 快照不當最新，當前 PR74。世界觀以 GDD、ROADMAP 已讀部分為準，完整獨立世界觀檔案及所有分支素材尚未窮舉；後續按設備補查。GitHub default branch 搜尋 EVE/ARK/ART03 未返回結果，不視為不存在；main ART03_AGENTS 路徑404、ART03分支查無，故建立獨立分支。
實際私人ZIP讀取：Project Epoch/ART-01/ART01_Batch00_NPC_reference_V1.zip，29640192 bytes，SHA256 2c92441ec7f2a53a7e96cc9e94ef63d1592e5c866f4244fc6bac354fde49478a；CRC正常、8/8解碼、8/8與索引SHA256一致、縮圖視覺檢視完成。生成器引用 not_tested（初始化不生成）；ART-02 曾有跨工具引用阻塞，不保證本輪可引用。不得公開原圖。
EVE：已確認歷史白球/陶瓷、黑面板冰藍獨眼、前後懸浮環；現行 eve.white.00 256 CanvasTexture、42世界畫布單位、機身約19、groundAnchor 213/256、13層、四近似視角、九眼、五移動六功能（含none）；為runtime原型非正式母圖/分層PNG。舊96×65 WebP保留歷史。跟隨、入場掃描、危險優先、點擊回饋保護；不改數值。現有DEV EVE lab不是本次新建；未實測。EVE全稱歷史有衝突，不定案。
ARK：ROADMAP P1-4模組採集器取代傳統採集用途、切割/破碎/挖掘/精密採樣/剝離/封存為路線紀錄，不據此新增正式功能或外觀；P2-9升級模組。尚待原圖確認穿戴、固定接口、實際結構；完整功能實作未確認。ark_base僅暫定ID。
目前設備 EVE/ARK Batch00 入庫待原圖；原始設備圖片位置/色票/尺寸/部件數/錨點未確認。各八向正式0/8；正式獨立部件、狀態、模組、動畫均未開始，不猜分母；無待驗收新圖、無生成未保存圖。模板見 templates/。
交接安全：黃色注意（部門文件可在獨立分支取得、共用原圖已實際核對；設備正式原圖尚待提供，生成器引用未測）。可換對話接續初始化紀錄，不代表能直接生成。新對話先讀本分支 HANDOFF、REGISTRY、共用索引並重新驗證。下一步 Batch00-intake：使用者提供 EVE、ARK 現有圖片；優先確認原始來源/版本/私有保存、檔案SHA256、外觀/色票/結構/可動部件、缺件、驗收狀態；先生成0張，完成母圖驗收後才補繪。不得擅自重新設計。本人操作：提供既有EVE/ARK圖；不重傳已取回NPC原圖，不需合併本分支。

