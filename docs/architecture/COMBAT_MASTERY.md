# Combat & bounded mastery — Batch 012

Pure combat state owns position, facing, health, enemy, cooldowns, windup and mastery. Scene renders it and sends event/health/mastery changes to React; UI queues one-shot J/K or touch actions. Movement base 135 (previously 180), max frame 100ms, shared collision. Player attack radial 65px, terrain line sampling, damage max(1,attack-defense), interval 650ms adjusted by mastery. Enemy range45, windup400ms, cooldown1200ms after resolution; orange warning. Dodge lasts200ms, 425px/s, cooldown1500ms, collision and temporary invulnerability, last facing if no directional input. Defeat disables actions and gathering; no rewards or penalties yet. Re-entry resets combat HP to saved character HP and enemy to full; gathering remains immediate.

Mastery: 0–100 integer per skill, linear percentage caps run25%, attack frequency25%, attack power40%. Attack interval =650/(1+bonus), attack floor(base*(1+bonus)); running 135–168.75. Earn 1 point per100 actual normal movement px, 1 attackSpeed per hit, 1 attackPower per nonfatal hit or 4 per killing hit. No training from missed attacks or stationary wall pushes. Dodge travel excluded. Absolute mastery snapshot manually persisted through existing CAS, componentwise max; no duplicate addition. Unsaved progress and fractional distance remainder lost on exit/retry. Optional Character.mastery validated and projected by codec, old schema2 accepted. Equipment and item modifiers not implemented; future independently capped layers, additional skills. All values provisional.

Manual acceptance: keyboard and touch, attack hit/miss/cooldown, enemy windup and damage, dodge collision, defeat/retry, gathering, mastery cap and explicit persistence/reload. Browser tests outstanding. No new dependencies.

## Batch 013

Dodge mastery 0–100, effective cooldown 1500*(1-0.2*points/100), speed 425*(1+0.1*points/100), duration200ms fixed. Dodge speed locked at action start. Award +1 only if actual enemy windup resolves during immunity and current or dodge-origin position is hittable. No empty dodge/ordinary escape award. Old 3-key mastery normalized to fourth key dodge:0. Canvas left mouse attack, solo Ctrl key release dodge, mobile buttons remain. Enemy chase100, windup500. Other rules and manual mastery checkpoint unchanged.

## Batch 014

Mastery now saved on confirmed withdrawal/defeat, not manual checkpoint. Both outcomes preserve earned mastery and restore HP. Orange windup progress bar exposes existing 500ms timing; dodge rule unchanged.


## Batch 038 最新規格
Batch038：依使用者回饋降低玩家基礎移速135→90、滿熟練112.5，迅猛龍巡邏55→35、追擊100→70；古文明守衛原速度明確保留55/100。攻擊、閃避、熟練度比例、地圖、HUD、存檔不改。角色旁菱形為選取持有物品的hud-held-item及缺Icon的◆替代符號，非鎖定或警示；本批保留。新增探索副本V2規格：環境受控的大型圓形隨機副本、有限且可換升級背包、鏡頭跟隨、固定北朝上且真實線條的掃描小地圖；見docs/design/EXPLORATION_V2.md。039優先鏡頭與座標分離，040圓形副本，041背包，042掃描小地圖，043獨立植被；3600直徑、24格均暫定提案，未實作。前PR43已合併，main 44f2e6f7f5e0b0443ca47c452bff35e462cdfd2e，CI46726054326與Pages46726054381成功。當前CI與實際手感待確認。無新素材/依賴，不需手動上傳。


## Batch 039 最新規則（覆蓋舊規格）
Batch039：NPC普通無額外屬性商品購買單價＝對應出售基準價×1.5，整數錢幣無條件進位（例如纖維1→2、樹脂3→5）；庫存、貨幣與高稀有/工藝出售倍率不改。玩家基礎90、滿熟練112.5維持；幼年迅猛龍巡邏35、追擊135（比基礎快50%、滿熟練快20%），領地追擊240、偵測140、失去目標210；沿用脫離領地返回與閃避，古文明守衛不改。現階段HP、攻防及攻擊冷卻維持，後續按物種體型、武器與實機平衡調整，不能把化石速度推估直接換算成遊戲數值。倫敦自然史博物館估計迅猛龍短距可能超過40 km/h，並非已知實測值。鏡頭先在960×540既有矩形世界驗證：視窗800×450、1920×1080 backing buffer維持，2.4 camera zoom，65ms平滑時間常數、到邊界停止；實際地圖未擴大、未生成圓形副本。每影格共享相機原點，敵人四角框/頭頂框、材料框與手持圖示對齊，世界覆蓋層裁切，HUD固定，點擊用Phaser相機反投影。小地圖深青黑實底#081e29，原PNG外框及北朝上/生物點位保留，障礙輪廓提高對比；完整掃描線條仍排042。無新素材/依賴、不需手動上傳。前PR44已合併，main 5d7a7f2664e24fece6d4e280f8be6cdc108cdb39，CI/Pages 46729446773、46729446911成功。本批新增單元及Chromium跟隨/座標/雷達測試；最新CI及實際手感未驗證。下一批040圓形副本。


## Batch 041 最新規則
Batch041：前PR46已合併，main 8a7d7785c6e7b9442f29854d08c5db15261d7e7c，CI/Pages 46740370910、46740371046成功。出售上限改為該堆疊實際持有量，移除舊99件限制，仍檢查數量、貨幣安全整數、庫存、CAS；購買維持原庫存、貨幣、1.5倍規則。白堊紀圓形副本目標12–16隻幼年迅猛龍（種子決定，找不到合法點寧可較少），領地中心距至少440、出生點安全半徑300、各自AI/HP/攻擊/重生，死亡120–180秒有效遊戲時間後，離玩家至少480及其他領地至少440的有效點隨機再生，無合法位置5秒再試；不改原速度、領地、單次攻擊最近/面向優先。小地圖顯示附近全部敵人，頭頂框跟最近存活敵人，戰利品以單次探索累計擊殺數去重並按原規則結算。古文明單敵不變。地形由同幀批量製作改為每影格最多1塊、預載96、重用scratch、最多12張快取、初始區塊就緒才開始遊戲，保留畫風、解析度及接縫羽化；不是worker，仍須實測卡頓。岩石遮住玩家時依前景圖像邊界判定，平滑淡至28%不透明度，離開恢復；物理碰撞不變，未有樹木素材，未實作所有未來植被。手機嘗試原生橫向鎖定；直式時遮罩並暫停，提供使用者觸發全螢幕再鎖定；不支援（如部分iOS）須手動轉橫向，離開探索解除鎖定；不強制旋轉整個DOM、不影響桌面與其他頁。新增單元及瀏覽器回歸，最新CI、實際幀率及真機方向鎖尚未驗證。無新素材/依賴，不需上傳。有限背包順延042、掃描小地圖043、植被044、帳號045。


## Batch 043 最新規則
Batch043：前PR48已合併，main 37b61e9b806234fe693bf6c777d3bdc67712cb75，CI及Pages 46820796478、46820796454成功。依使用者指定優先掃描地圖與HUD細修，有限背包順延044。小地圖與展開地圖共用實際seed、地形輪廓及障礙資料，青藍描線與格線、不透明底、北朝上、保留原PNG外框與箭頭；小圖玩家居中240單位掃描、全圖顯示實際完整圓形/古文明矩形地形及玩家位置，敵對紅點僅附近活體，中立綠/NPC紫保留圖例（尚無對應場景生物資料），不顯示資源或撤離點。點擊小地圖或M開關探索地圖，沿用HudModal及暫停、ESC及關閉鍵；不影響B、不擅自新增迷霧、縮放或導航。掃描輪廓使用實際邏輯地形輪廓（非地表羽化像素描摹），靜態SVG地形memo化。資訊框及任務內容統一字級clamp(12px,1.75cqw,24px)，名稱粗體、描述同尺寸；材料/生物框加寬至28cqw/340px，去除任務中段額外深色方形背景，保留原框PNG。採集鍵7.3→9.2%寬、右17%、底21%，依紅框位置估算，攻擊/閃避/撤離不改。攻擊與閃避同時輸入時閃避先行，保留一次攻擊請求，閃避完成且冷卻就緒才執行，沿用當下射程/最近敵人與碰撞判定，不保證命中、不累積連擊；電腦Ctrl+左鍵觸發同組，手機維持多指操作。單元與Chromium測試新增，最新CI與實際美術/觸控待驗證。無新素材或依賴，不需上傳。下一批044有限背包，045植被，046帳號。

## Batch 044 最新規則
Batch044：前PR49已合併，main 71cf973a080e1600e36493f5320076d58787cf5e，CI/Pages 46826131913、46826133312成功。依使用者回饋，掃描地圖地形改實色依原地形順序繪製、移除各斑塊輪廓、淡格線與增加地形圖例；岩石、北向、敵人與玩家資料不變。探索四種熟練度練習門檻×5（暫定），保留原0–100、能力加成與既有點數；每100實走距離/命中/有效閃避1練習，擊殺4攻擊力練習，每5練習換1熟練，新增optional masteryPractice 0–4、撤離/戰敗CAS結算保存、按絕對進度合併，不重複增加；100以下的移動距離餘數仍如舊不跨副本。撤離移左側紅框、三個右側操作鍵集中橘框（以畫面百分比估算），背包半透明圓底，任務框以CSS斜切青粉框與SVG圖示重建，標題和內容同字型同大小，原素材保留但任務框不再使用原含字PNG。保留釘選/收合/捲動。此次優先HUD修正，有限背包順延045、植被碰撞/風動/踩踏046、帳號047，碰撞動畫未實作。無新素材或依賴；最新CI、實機畫面、數值手感及真機觸控待驗證。


## Batch059 方向性敵方攻擊
Batch059（第三階段程式判定子批，版本0.0.61）：PR66已合併，main 413f8abe68599c0f6aae165276a2f7eb08d8fb02，CI 47080204952及Pages 47080204740成功。新增共用方向性戰鬥狀態：正面120°咬擊、側後甩尾，兩者45世界單位、500ms前搖；鎖定朝向及位置，命中僅一次，障礙物和閃避判定保留；咬擊後搖300ms、尾擊400ms、各自1200/1600ms冷卻及原1200ms共用間隔（新數值暫定），傷害仍4，玩家及其他既有數值不改。受傷180ms短暫色彩回饋，無永久僵直，死亡清除攻擊；單/多敵共用規則及新增五項測試。尾擊前搖條暫用紫色區別，既有HUD配色、EVE、存檔及地圖不變。上一批alert-sw.webp仍缺，正式A07炸毛追擊、A08咬擊、A09甩尾及A10受傷逐幀美術未完成；不以普通貼圖、警戒姿勢或色彩回饋冒充正式動畫。完整八向仍待補。本批未執行CI或實機，僅使用者Merge；須先驗證方向、閃避、傷害、效能並補美術，不宣稱第三階段完整驗收。


## Batch059 最新同步
Batch059同步補修（PR67）：PR68已合併，main 5310653201b2530c673c1c2a014c8ce35e7e6fcc，CI47086813076與Pages47086813392成功，使用者實機確認已炸毛。PR67原head 8fadbce99d432b9fc8e1db064bf3851508346cc4 的CI47084572809成功但尚未合併。本次在原PR同步main（保留已驗收alert-sw.png及loader），修復玩家相對前景錯誤：草根、迅猛龍腳底、玩家腳底和岩石底點改為共用worldFootDepth排序；保留遮擋玩家的透明效果、碰撞及植被踩踏規則，EVE仍在上層。敵對生物資訊框在160範圍內優先，隱藏資源詳細資訊框但保留資源小鎖定框、採集及安全規則，離開範圍/死亡後恢復。新增深度與優先規則單測。AGENTS加入永久每批遊戲測試步驟，ROADMAP加入已找回P0–P3優先清單，守光祭及其他節慶移至最後；後續細分為提案。仍缺A07–A10正式逐幀戰鬥素材及完整八向，不宣稱美術完工。新CI、真機及視覺未驗證；僅使用者Merge。


## Batch059 再次補修
Batch059再次補修：main仍為5310653201b2530c673c1c2a014c8ce35e7e6fcc，PR67未合併，原head f3a9b29c19c7267f5cdbd581a4dd864fc2dc0f8f CI47091089831成功；使用者回報雙大資訊框及轉頭攻擊發生在未部署059的0.0.60，保留原敵對優先修正。另修正059近距45內冷卻時維持既有朝向與位置，先依原方向判斷咬/尾，範圍外仍追擊，沒有更改攻擊距離/傷害/冷卻；生物資訊框meta明示準備咬擊、準備甩尾、攻擊後搖，原橘/紫前搖條保留。新增近距繞側後方及範圍外追擊回歸測試。手機撤離/戰敗先補功能性固定視窗、獨立可捲動物資清單、底部始終可達的保存/返回按鈕、錯誤重試；以portal避免探索畫布裁切，保留原CAS結算規則及原生撤離確認。新增手機橫直向Chromium保存流程測試。正式介面美術排059c（暫定），下一批059b先完成A07–A10逐幀正式戰鬥素材及方向驗收，後續059c再060/061。AGENTS永久新增每批說明下一批與相依。新CI及真機尚未驗證，僅使用者Merge，不需另上傳素材。

實機：確認PR67最新CI全綠、合併、Pages部署成功，再Ctrl+F5進白堊紀；敵人和資源同時附近只顯示敵人大框；靠近龍正面等待咬擊前搖，趁前/後搖繞到側後45單位內，保持近距直到冷卻結束，觀察紫色前搖條及準備甩尾文字（正式尾擊動作尚無）；手機撤離後清單內上下滑、橫直向切換、確認保存始終可按、保存後返回據點。若失敗提供截圖、種子及版本。下一批059b正式戰鬥美術，059c正式結算介面。


## Batch059b
Batch059b（0.0.62）：PR67已合併，main 3fbf82cbfd026d2b0c93592f2355642b429c0f7a，CI47095235147與Pages47095235316成功。依使用者指定，不顯示嘶咬/甩尾/攻擊後搖新文字（移除059新增前搖文字與meta變更，保留原警戒及攻擊狀態、橘紫前搖條）。每隻迅猛龍獨立3次嘶咬+1次甩尾，完成攻擊即計數（命中/未命中/閃避均計，解除警戒重置），第四擊不回退成嘶咬，距離內先選姿態（玩家正面則轉為側身）再鎖向前搖；原45距離，嘶咬500ms前搖300ms後搖、尾擊暫定800ms前搖500ms後搖；尾擊攻擊力8（原4×2），防禦仍按原公式，非強制實際扣血翻倍。原移動速度/其他冷卻維持。資源名稱拆出固定正常字形與描邊、避免地面植被覆蓋；世界大資訊框每幀以實際HUD控件矩形與生物血量/前搖條、玩家輪廓為禁區，優先在頭上，無位置先隱藏，不縮放字體，保留敵對優先。新增循環、單多敵傷害、HUD矩形單測及Chromium可見卡檢查（實機必須驗證有卡片時的效果，檢查可能無卡片）。新CI/真機待驗收。正式戰鬥美術未完成，下一批059c A07–A10，再059d正式結算畫面、060/061；使用者Merge，無新素材。


## Batch059c
Batch059c（0.0.63）戰鬥美術接線子批：PR69已合併，main d646e217e139985a8e4231403d0de0cc3de472bb，CI47102345811、main CI/Pages47104121906/47104122220皆成功。新增專用combat-sw.png四乘四16格初版格式：0–3 A07炸毛跑循環按實際位移，4–7 A08嘶咬，8–11 A09尾擊，12–15 A10受傷；500/800ms前搖用前兩格、實際命中/未中/閃避判定完成當幀使用第6/10格、後搖收回末格；非攻擊時短受傷180ms，攻擊中保留攻擊姿態與短變色；警戒/收毛/死亡優先，維持既有三嘶咬一尾擊、攻擊力4/8、範圍、冷卻、速度、HUD、EVE及禁招式文字。新增單測及Chromium要求PNG實際存在、合法尺寸、載入16格、每格有內容與透明、每列至少3種不同像素。僅左三分之四及原鏡像，完整八向及更高幀數待補；四格是初版不是完整流暢度驗收。原始素材的二進位讀取接口失敗，無法在此直接檢視或匯入新生成圖；目前Repo未有combat-sw.png，CI預期會因缺檔停止，不可Merge。需將新圖集確認透明及格線/造型後加入同分支public/assets/sprites/creatures/raptor/combat-sw.png（不覆蓋basic-sw.webp或alert-sw.png），提交說明 Add raptor combat animation atlas。新CI、真機、逐幀視覺均未確認。使用者Merge；下一批先完成本批圖集入庫及驗收，完整八向另補，不先進059d；之後正式撤離/戰敗結算介面，再060/061。


## Batch059c2
Batch059c2 補修：PR70已合併，main cb5f2f946a346276fc67a5749973aa238f55ec49，CI47116388383、main CI/Pages47117624122/47117624609成功；使用者實測戰鬥龍異常放大、尾擊像抽搐、受傷太短。原640透明格被換算為226.67世界單位，導致原畫像素密度高於普通192px素材；改固定68/192×0.6世界單位/源像素（640格136世界單位），以本機參考姿勢校準，不逐格拉伸或改顏色，正常/警戒尺寸維持，實際身形仍需玩家驗收。A09採上傳原畫第13格，分離尾羽及軀幹、尾根固定、12個烘焙姿勢，預備反向蓄力→大角度掃出→收回，軀幹小幅重心轉動，命中第7格與原800ms前搖/500ms後搖同步，非新手繪原畫或完整3D旋身；保留原PNG。A10反應180→420ms，受擊向遠離玩家方向在140ms內碰撞限制後退12世界單位（ease-out），剩餘時間短暫停止主動追擊/新攻擊，已承諾攻擊繼續判定但位置隨實際後退；仍用原單受傷姿勢，未冒充四格獨立原畫。攻擊3/1循環、4/8攻擊力及其餘冷卻/移速、HUD與EVE不變，無招式文字。新增尺度、尾擊節奏、後退單測與瀏覽器實際烘焙至少8個不同透明輪廓檢查；目前未執行新CI/真機，不宣稱美術完成。無需上傳素材；使用者合併。下一批059d正式撤離/戰敗結算，前置本次驗收；八向及正式獨立逐幀仍待補。


## Batch059c3
Batch059c3 補修：PR71已合併，main 7a9ff87a8ea894be5d9935a993fa21608494883f，原CI47122265591/main CI與部署47127011441/47127011677均成功。使用者實測警戒正常但追擊/攻擊縮小、尾擊未朝玩家。本次移除固定0.6縮放，載入時取警戒圖8–11與奔跑圖0–3的下半身不透明面積平方根中位數，依實際圖集格大小和警戒世界尺寸校準一個共用戰鬥比例（不逐幀改尺寸、不變色或拉伸、腳底位置不變），尾擊大留白依同源像素比例顯示。尾擊承諾時以玩家相對位置量化八向tailAim，身體朝反向（尾朝玩家），起手100ms保留原左右朝向作預轉，之後切換面向，從原畫分離尾羽與軀幹烘焙5個局部方向×12格、左右鏡像；依尾根偏移及尾尖旋轉圓和目標射線交點計算命中格方向，目標離開已鎖定扇區則未中。尾擊改為朝鎖定方向±60度、原45距離，舊側後泛扇區只保留相容舊狀態；不追蹤移動目標，仍只命中一次。嘶咬三次接一次尾擊、4/8攻擊力、500/800ms前搖、受傷420ms與12世界單位碰撞擊退不變；不加攻擊文字，不改HUD/EVE或原圖檔。新增尺寸、目標方向、尾尖幾何、相反方向未中與瀏覽器五方向實際烘焙檢查。此為原畫程序化動作，不是真正八方向手繪旋身；新CI及實機待驗收。使用者明確修改指示直接執行並說明，無須再要求開始；不代Merge。
