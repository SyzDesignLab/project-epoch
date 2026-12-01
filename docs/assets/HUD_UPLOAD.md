# HUD artwork upload
Batch 030 需要使用者提供的 Project_Epoch_HUD_52_assets.zip（二進位包，原始44張＋3拆件＋5新增按鍵）。上傳至本分支的 `docs/assets/Project_Epoch_HUD_52_assets.zip`，不要解壓上傳或改檔名。包SHA256：`34c8cc497dafeea9e8365664ea94cc5a7fc10d1f5e06dbf1b7f3242bcaf52dfd`。
npm run dev / build 自動讀包、驗證並解出52 PNG至 public/assets/ui/hud/；npm run hud:verify 要求包存在，檢查每張SHA256。未有包時程式fallback可測，但CI最後驗證會失敗，請勿Merge。僅使用者Merge。
來源：使用者介面.zip 及搖桿外圈、中心圓、攻擊、設定、採集五PNG，保留透明通道；未上傳AI源檔或參考截圖。未來素材修訂需更新archive SHA和manifest。