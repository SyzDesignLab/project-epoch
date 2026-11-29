# 技術架構

現有：React、TypeScript strict、Vite、Vitest、ESLint、Prettier。暫定後續：Phaser 3、Zustand、React Router、CSS Modules、IndexedDB、Playwright；依功能需求與相容性再加入。

src/app 負責初始化；src/core 為純 TypeScript 規則；src/styles 為全域樣式。未來按需求建立 src/pages、components、features/{character,inventory,crafting,shop,market,civilization,npc,quests,housing}、game/{scenes,entities,systems,maps,effects}、data、stores、services、hooks、types、utils。各 feature 可細分 components、logic、hooks、services、types、tests。禁止為目錄而建立空檔案。

React 管理 UI，Phaser 管理逐幀遊戲與碰撞；透過明確事件介面傳遞狀態，避免每幀觸發 React 渲染。遊戲內容採資料驅動，物品定義與實例分離，存檔需版本遷移。未來市場以伺服器權威資產、原子交易及驗證為原則；本機存檔不可直接成為可交易資產。

素材放 public/assets 下依 characters、environments、items、audio 分類；記錄來源及授權。不得將秘密放進瀏覽器或 VITE_ 環境變數。
