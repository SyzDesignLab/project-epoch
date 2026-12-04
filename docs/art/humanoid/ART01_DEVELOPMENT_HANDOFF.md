# ART-01 → 遊戲企劃與開發交付
每角色交付原始參考（合法可分享位置）、正常/Q版母圖、方向圖、自然姿勢、骨架/服裝/可動部件、表情/手部、已完成動畫、atlas/manifest、實際可取ZIP或路徑、QA/限制/缺件。公開Repo僅已獲授權/驗收可公開的素材；原始未公開檔另存可取得的私有位置。禁止假完成。
建議正式runtime素材位置 public/assets/sprites/characters/<character_id>/，對話圖 public/assets/characters/<character_id>/，均為候選路徑，待開發部門核對資產registry及實際匯入方式再定，勿自行修改程式。角色文檔 docs/art/humanoid/characters/<character_id>/。原始圖、世界尺寸與渲染錨點分開；相機、像素畫布、接地點及深度排序先確認。開發部門確認帧數/fps/loop/動作事件（命中、採集等）與現有邏輯同步，ART-01不自行設定戰鬥數值。
每次交付記錄：來源/版本/sha256、尺寸/定位、狀態、驗收者/日期、分支/PR、授權及缺件。若沒有真正的分層或逐幀素材明示。開發部門依 AGENTS 門檻安排獨立整合PR、CI、PC/手機實測；ART-01不代Merge，不擅自改PR74。當前尚無可交付正式角色圖。

共同永久畫風已批准，所有人物及生物美術交付先讀 ../CHARACTER_CREATURE_MASTER_ART_REFERENCE.md（art/ART-01-initialization分支），正常/Q版用途分開，取得私有原始包後再生成。不得將批准母板當作已驗收遊戲Sprite、動畫或公開授權。

V1.1 跨部門強制入口 ../MASTER_ART_REFERENCE_ACCESS_STANDARD.md 及 ../MASTER_ART_REFERENCE_INDEX.json。交接必記原圖ID、實際保存位置、版本、SHA256/解碼實際驗證、生成器引用狀態、驗證日期、缺件/最小操作，不將聊天舊圖或暫存視為永久。未經同意不替換、刪除、公開母板。
