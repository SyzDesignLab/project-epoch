# ADR 0001 — Web stack

狀態：使用者已確認 React 網頁方向；其餘套件為工程提案。

採 React、TypeScript、Vite 為基礎，後續以 Phaser 處理即時動作。原因：分離 DOM 介面與遊戲循環、便於學習及維護。代價：需管理兩個執行環境的生命週期與同步。後端方案尚未決定。
