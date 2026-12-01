# Expedition settlement — Batch 014

Expedition (game/systems/expedition.ts) owns player ID, gathered node IDs, one enemy-victory flag. Loot derived from definitions; no client-entered quantities. Nine fixed nodes each once per run, fresh on entry, old global markers ignored by this scene but preserved on save. Raptor reward 4 meat/2 bone once; temporary bag and acquisition notice, no persistent reward until settlement. Defeat retention floor(total*0.5) by item type; withdrawal all. All earned mastery merges by max, HP restored to max, existing inventory retained and addItems respects metadata/stack limits. Single CAS save, React holds a frozen outcome/ref and prevents double-submit; failure retains pending memory and permits explicit reload/retry if same player/era. CAS protects stale writes; no durable idempotency key, no persistent expedition resume. Separate simultaneous tabs may run independent expeditions; not an authoritative multiplayer system. Old schema2 unchanged.
Scene pauses via readPaused, avoids combat after outcome. Normal nav hidden in exploration, explicit return after settlement or error escape. Browser close/refresh/back/crash can discard pending state; beforeunload only best effort. No permanent item deduction on defeat. Numbers provisional. No map randomization or final HUD yet.

## Batch 015

Expedition stores generated PrimitiveMap in memory; loot derived from its own resource nodes. One seed per entry, error reload same seed resets pending expedition after confirmation. No durable seed/resume.

Batch 028: settlement checks the expedition map era against active and unlocked era; victory loot depends on map era. See ERA_TRAVEL.md.


## Batch 037 最新規則（覆蓋先前規格）
Batch037：顯示名稱原始時代→白堊紀（HUD、首頁、紀元通道、探索標題、物品來源共用catalog），內部primitive ID、舊存檔、時代門檻、地圖與配方不改。倉庫相容且原可堆疊的材料/消耗品單格99,990,000（9999萬），add/merge/consolidate/validation/UI一致；原maxStack留給探索（材料99、烤肉20、獨立裝備/工具/家具/圖紙1），不合併不同品質或個別屬性，1MiB存檔與單次新增10000安全門檻不變；已有舊堆疊可按整理倉庫合併，不強制改ID。探索背包將權威loot總量拆成不超過各物品上限的可見格，快捷欄最多顯示一格數量，同一物品仍可在背包中查看全部，不另計物資；尚無總格數容量限制（24格/頁），未新增掉落/負重。採集及敵人戰利品按取得先後自動分配至第一個null快捷格，已有同物品捷徑不重複，保留手動設定（即使未持有），十格滿時僅背包；自動配置只限本次探索，手動配置仍依原存檔流程保存；無物資提前入倉庫。B鍵開關探索背包並沿用暫停，文字輸入/設定視窗不誤觸，保留背包按鈕及其他快捷鍵。依截圖紅色方塊，將右側攻擊/閃避/採集整組重定位，中心約x80–89%、y66–79%，不移撤離、搖桿、背包、快捷欄；窄直式按可操作空間重新配置。原HUD素材不變。前PR42已合併，main 316732c8f4bf10e09309a5179d30884c38e60378，main CI與Pages成功（46722603742、46722603688）。本批新增上限、舊存檔、堆疊、快捷欄、B鍵及布局測試；最新CI/實機尚待確認。無新素材、無新依賴，不需上傳。原帳號順延038。
