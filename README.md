# Project Epoch

跨時代沙盒冒險 RPG；React 網頁遊戲，支援手機與桌面為目標。目前僅為工程基礎。

## 開發方式

需 Node.js 22.12+ 與 npm。

```sh
npm install
npm run dev
npm run typecheck
npm run lint
npm test
npm run build
```

`npm run preview` 預覽建置結果。`npm run format` 整理格式。

目前尚未提交經 npm 生成的 lockfile；應在可執行 npm 的環境生成並提交，之後 CI 改用 npm ci。

## 文件入口

- [永久交接](HANDOFF.md)
- [協作規則](AGENTS.md)
- [路線圖](ROADMAP.md)
- [遊戲企劃](docs/design/GDD.md)
- [技術架構](docs/architecture/ARCHITECTURE.md)
