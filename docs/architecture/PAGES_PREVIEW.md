# GitHub Pages development preview

預計網址：https://syzdesignlab.github.io/project-epoch/

Repo 管理者須在 Settings > Pages > Build and deployment > Source 選 GitHub Actions。先設定再 Merge Batch 005；若已合併才設定，至 Actions > Deploy development preview > Run workflow 選 main 手動觸發。

pages.yml 僅 main push 或手動 main 觸發，npm ci、lint、test、build 通過後上傳 dist，以官方 deploy-pages 部署。PR 不部署；build 權限 contents: read，deploy job 才給 pages: write 和 id-token: write。Vite base './'、hash 路由支援 project site 子路徑。部署狀態以 Actions 與實際網站為準。GitHub Pages 是公開靜態預覽，不是後端或正式商業發行。網站與 localhost 的 IndexedDB 分離，透過設定頁匯出匯入 JSON。

本批未能透過 connector 修改或確認 Pages Settings；部署未執行。正式發行、PWA、後端與市場依原路線。
