# Project Epoch

跨時代沙盒冒險 RPG；React 網頁遊戲，支援手機與桌面為目標。目前為介面導航預覽及核心資料模型，尚無可玩系統。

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
