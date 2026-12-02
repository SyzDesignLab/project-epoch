# 第一次配置線上測試服務（非正式發布）
 
本批提供可選Supabase adapter，不代表已建立服務。先合併PR及確認CI正常，再做以下操作。全程只使用專屬DEV測試專案，不使用正式玩家資料。不必現在購買方案，實際可用方案、額度及費用以服務頁面為準；需要付費時先停止並確認。不得把密碼、secret key、service_role key或使用者JWT貼到聊天、GitHub、截圖或Vite變數。
 
## 1. 建立DEV專案
開啟 https://supabase.com/dashboard ，登入自己的帳號，選 New project，名稱可填 project-epoch-dev，選擇組織、適用區域與方案，設定並自行安全保存資料庫密碼。不要與其他專案共用資料庫。無需將資料庫密碼提供給開發助手。
 
## 2. 建立資料表及權限
在該DEV專案左側 SQL Editor 選 New query。從本repo的 supabase/migrations/202612020001_epoch_online_assets.sql 複製完整SQL，確認為新建的專屬測試專案後按 Run。這份migration只需成功執行一次；若出錯不要任意刪除資料表或重跑，先查看錯誤。
 
## 3. 測試帳號
Authentication > Users > Add user，建立自己的兩個測試帳號（可使用已驗證的測試信箱），設定密碼自行保存。只做管理者建立的測試帳號，先在Authentication的Sign In / Providers或對應設定頁停用公開註冊。UI名稱可能隨服務更新。帳號觸發器會建立零餘額錢包。不得直接開放公開註冊或正式交易。
 
## 4. 連接GitHub的DEV預覽
Supabase專案的Connect或Settings > API Keys頁面取得 Project URL（https://專案代號.supabase.co）以及Publishable key（sb_publishable_ 開頭）。兩者是前端公開配置；絕不能用sb_secret、service_role、資料庫密碼替代。
 
GitHub repository > Settings > Secrets and variables > Actions > Variables > New repository variable，分別新增：
- EPOCH_DEV_SUPABASE_URL：Project URL
- EPOCH_DEV_SUPABASE_PUBLISHABLE_KEY：Publishable key
 
在Actions選 Deploy development preview > Run workflow > main > Run workflow；也可在下一次合併時由main自動重新部署。不要啟用正式玩家入口。沒有這些變數時原預覽維持本機遊玩。
 
## 5. 驗收
部署後原遊戲網址 > 設定與存檔 > 線上渡界者帳號。用測試帳號登入，應顯示身分已驗證、伺服器貨幣0與尚無物資；確認原本機角色未變。登出並換另一測試帳號。離開設定頁需重登入。公開註冊、完整Session管理、信箱驗證/重設密碼、雲端進度、交易及付款均未開放。
 
SQL權限測試：在DEV的SQL Editor以管理者執行 supabase/tests/asset_boundary.sql，使用暫時測試列與角色切換驗證，最後rollback；不在正式環境執行。此腳本及真實連線目前尚未執行。若未通過不得公開服務。資料表僅供自己的JWT讀取，不具備可用的資產寫入API。正式階段需實作可信的發放/消耗/交易帳本，確認所有權威動作、權限、限流與監控，並建立獨立STAGING及LIVE專案。不得將DEV憑證套用到LIVE。
 
官方文件：
- https://supabase.com/docs/guides/auth/passwords
- https://supabase.com/docs/guides/database/postgres/row-level-security
- https://supabase.com/docs/guides/getting-started/api-keys
