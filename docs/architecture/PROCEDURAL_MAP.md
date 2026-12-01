# Seeded maps — Batch 015
PrimitiveMap stores seed, spawn, obstacles, resources, enemy definition. generatePrimitiveMap uses bounded shuffled slots and unsigned 32-bit deterministic LCG, no retry loop. Random seed via crypto; same seed reproduces layout under current algorithm. Central spawn (480,270); four obstacle disks separated from boundary, spawn and patrol rectangle; nine nodes sampled from walkable grid points with spacing, same IDs and rewards; raptor corner spawn and four patrol waypoints. Geometry uses expanded obstacle separation to leave connected continuous walkable space. No general pathfinding guarantee for chase. All runtime rules use one map passed via SceneBridge, avoiding mismatched render vs collision/loot. Legacy fixed map remains default in pure rule tests. Map snapshot only in memory; seed displayed, not persisted, no manual replay feature. Existing settlement preserves old saves. Tests sample 256 seeds, not exhaustive 2^32. Map size fixed, same biome/counts; not final art or scrolling world.

Batch 028: ancient map reuses collision generation with a separate seed domain and replaces resource/enemy definitions; primitive generation remains unchanged. See ERA_TRAVEL.md.


## Batch 032 最新修正
Batch032：依使用者指定野生莓果更名「遠骨漿果」（非遠古漿果），保留 item.berries、原節點ID、交易、堆疊、追加配方與存檔；原始／古文明節點同步顯示新名。新增 item.fern_shoot 蕨類嫩芽，material、普通採集、堆疊99、原始時代可徒手採集×3、NPC售出基價2（暫定），新固定節點resource.primitive_fern_1 (350,430)，隨機原始地圖10資源點（原9不移除），古文明仍9點且不新增蕨芽。沿用採集、探索背包、撤離／戰敗、倉庫、取得圖鑑與存檔規則。暫用綠色蕨芽場景符號及物資預設圖示，無新PNG、無新依賴。料理、藥物、種植、食用效果未實作。動畫只提供美術及工程規格，不聲稱已導入角色或生物動畫：優先透明PNG精靈表，固定格512×512、固定腳底錨點、先測單方向再擴四／八向；可用Spine骨架輸出PNG幀，實時換裝視需求再評估授權與runtime；環境微動、HUD回饋由Phaser tween/CSS處理。詳細見docs/design/ANIMATION_SPEC.md。原帳號順延033、其餘路線順延；尚未採用大規模路線重排。CI待確認，使用者自行Merge。無素材上傳要求；日後上傳必列分支、目錄、檔名、連結與覆蓋/刪除規則。


## Batch 033 白堊紀地表
Batch033：使用者改由ChatGPT製作地圖美術與工程，保留柔和日系手繪，白堊紀風格以蕨類/苔蘚/針葉落葉及天然裸土為主，非特定古生態精確復原。生成2×2地表圖集，裁4張512×512 RGB PNG，窄邊混合後水平及垂直最外緣像素一致；仍需視覺檢查重複圖樣。新ZIP docs/assets/Project_Epoch_Cretaceous_Terrain.zip，SHA256 93d5f722deadd238a83a3dde0250d96b23e05c766d7bf0facdd3b0d4743c88c9，使用者需上傳至batch/033-cretaceous-terrain，新增檔、不覆蓋原HUD/石頭。predev/prebuild自動解包，CI terrain:verify強制驗證。四種貼圖由Phaser CanvasTexture每次探索只合成一次，依種子產生苔蘚/腐植土混合區及穿過出生點的蜿蜒小徑；原始時代有素材時取代綠格，古文明保留舊格。缺圖fallback保留。世界仍960×540、碰撞與採集點/戰鬥/HUD/存檔皆不改，小路純美術不保證避開每個障礙。新增布局測試256種種子及瀏覽器資源載入檢查。草地被踩擺動需要獨立植被sprite，工具採集動作需要角色/工具動畫；本批不實作、不宣稱完成。無新依賴；實際瀏覽器及CI待確認，勿Merge直到素材上傳及全綠。原帳號順延034，其餘順延，未改其他批次內容。


## Batch 034 自然森林地表（覆蓋舊道路規格）
Batch034：依使用者Flow畫風參考（深色細線稿、低飽和青綠/嫩綠、暖灰棕、平塗水彩色塊）重製四張512×512地表PNG，18px窄邊混合、最外緣相同，ZIP/manifest/CRC本機校驗。展示排版圖不作遊戲素材。沿用原檔 docs/assets/Project_Epoch_Cretaceous_Terrain.zip 與四個內部路徑，使用者上傳至 batch/034-natural-forest-terrain 同名覆蓋舊包；SHA256 266202be561bb2e3b428842944f80b7fda29d173acaca4773626672f43b82dae。不要新增v2檔，不刪HUD/岩石。原始時代不留下人類痕跡：完全移除跨地圖道路生成器；地表以蕨類、苔蘚、腐植土與分離的小型天然裸土斑塊組合，裸土貼圖保留供未來道路使用，但不生成路徑。使用不規則48點輪廓及窄羽化，降低直線拼接/整片模糊；不是專用手繪過渡tile，仍需視覺驗收重複與植物截切。加入256種種子測試（分離裸土、無road輸出）與瀏覽器新地表模式檢查，固定960×540世界、碰撞、HUD、採集、戰鬥、存檔及古文明不變。草叢/蕨類仍是平面地表，獨立植被與動畫尚未做，原石頭畫風也未改。無新依賴。CI需上傳替換包後驗證，僅使用者Merge。原帳號順延035。
