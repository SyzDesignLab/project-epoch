import { projectInfo } from '../core/projectInfo';

export function App() {
  return (
    <main>
      <p>PROJECT / 001</p>
      <h1>{projectInfo.name}</h1>
      <p>工程基礎測試頁面 · 尚未開始遊戲內容</p>
      <p>Version {projectInfo.version}</p>
    </main>
  );
}
