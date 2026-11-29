# Batch 016 — Stone Asset Integration
## 範圍
前批PR15已合併，main 6a2860009447d4624b672b65bf0f539de9aca31a，CI 46287746884、Pages 46287746974 成功。插入素材批次，原016配方順延017，總37批。
使用者提供五張透明石頭PNG，工作容器中整理為七張PNG：圖1 256×256 icon，圖2 stone-a、圖3 front/side/back 各stone-b/c/d、圖4/5 rock-large-a/b，場景長邊512，保留比例透明邊距。未重繪。素材包由聊天提供，使用者已上傳七張 PNG，原多一層 project-epoch-stone-assets/ 目錄；commit 36bb2eb6 修正至 public/assets/，與原包 Git blob SHA 一致。SHA256 清單 docs/assets/stone-sha256.txt 及 CI 閘門保留。
程式：集中asset registry、Vite base URL、共用ItemIcon、Phaser preload與幾何fallback、seed與ID決定外觀，底部錨點及比例限制。背包、詳情、拖曳影子、資源浮窗、取得通知、探索背包與結算。岩塊替代障礙圖形但碰撞圓不變。其他資產保留符號，未實作商店或配方。無新依賴、schema、存檔、戰鬥、採集或結算規則變動。
## 驗收
npm ci/typecheck/lint/test/build，4項新純測試，sha256sum -c docs/assets/stone-sha256.txt 必須成功。實際桌面/手機確認透明背景、圖示清晰、變體、原碰撞、近距離採集、耗盡與拖曳、結算；暫移一個圖測試fallback後復原，不需修改存檔。未實際瀏覽器驗收。CI 46288490852：npm ci、typecheck、lint（2 warnings）、166項測試、build均通過；最後SHA256校驗因七個檔案缺失而失敗。使用者上傳後 CI 46289263452 因多一層資料夾仍失敗；修正 commit 36bb2eb6 後 CI 46289381485 全成功：npm ci、typecheck、lint（2 warnings，0 errors）、20檔166項測試、build、七張 PNG SHA256 均 OK。最新文件提交以 PR Checks 為準。仍有建置大小與 Actions runtime 棄用警告。
## 下一批
素材及完整 CI 已驗證，同一 PR #16 待最終文件檢查及審查，不另開新批。使用者合併且CI/Pages成功後才開始017圖紙與配方。
