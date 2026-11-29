# Project Epoch

跨時代沙盒冒險 RPG；React 網頁遊戲，支援手機與桌面為目標。目前提供角色建立、角色屬性、本機存檔與介面導航；戰鬥與其他遊戲玩法尚未開放。

## 開發方式

需 Node.js 22.12+ 與 npm。

```sh
npm ci
npm run dev
npm run typecheck
npm run lint
npm test
npm run build
```

`npm run preview` 預覽建置結果。`npm run format` 整理格式。

已提交 npm 實際生成的 package-lock.json；請使用 npm ci 重現依賴安裝。

## 文件入口

- [永久交接](HANDOFF.md)
- [協作規則](AGENTS.md)
- [路線圖](ROADMAP.md)
- [遊戲企劃](docs/design/GDD.md)
- [技術架構](docs/architecture/ARCHITECTURE.md)

- [核心資料模型](docs/architecture/DATA_MODEL.md)

- [存檔架構](docs/architecture/SAVE_SYSTEM.md)

首頁引導建立角色；設定頁可重新讀取、手動存檔及匯入匯出 JSON。存檔依網站來源與瀏覽器保存；請自行備份。

- [GitHub Pages 開發預覽](docs/architecture/PAGES_PREVIEW.md)

預計預覽網址：https://syzdesignlab.github.io/project-epoch/ 。需管理者先在 Settings > Pages 選 GitHub Actions，合併後部署；尚未驗證上線。
