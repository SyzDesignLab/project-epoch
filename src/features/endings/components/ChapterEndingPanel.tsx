import { Panel } from '../../../components/ui/Panel';
import { routeHref } from '../../../app/navigation';
import { chapterEndings,findEnding } from '../../../data/endings';
import { endingView } from '../../../core/endings/rules';
import { chooseChapterEnding } from '../../../core/endings/operations';
import type { GameState } from '../../../core/model/gameState';
import { gameCatalog } from '../../../data/catalog';
import type { useLocalSave } from '../../save/useLocalSave';

export function ChapterEndingPanel({state,save}:{state:GameState;save:ReturnType<typeof useLocalSave>}){
  const selected=findEnding(state.chapterOneEndingId);
  return <Panel><span className="eyebrow">STORY / CHAPTER 01</span><h2>第一章 · 文明的曙光</h2>
    {selected?<><h3>{selected.title}</h3><p>{selected.epilogue}</p><p className="muted">章節結局已保存。旅程並未結束，你仍可探索、研究、經營及往返時代。</p><a href={routeHref('explore')}>繼續探索</a></>:<>
      <p>解鎖古文明並切換至該時代後，可選擇第一章的故事方向。部分路線需完成特定任務。</p>
      <p className="muted">每個角色只能選擇一次本章結局；不消耗資源、不影響原有功能。此為階段性結局，非六個時代的最終結局。</p>
      <div className="portal-grid">{chapterEndings.map(ending=>{
        const view=endingView(state,ending);
        if(!view.visible)return null;
        return <div className="portal" key={ending.id}><strong>{ending.title}</strong><p>{ending.description}</p>
          <small>{!view.unlocked?'尚未解鎖古文明':state.civilization.currentEra!=='ancient'?'請先切換至古文明':!view.questReady?'請先完成對應任務':'可選擇'}</small>
          <button type="button" disabled={save.busy||!view.ready} onClick={()=>{
            if(window.confirm('選擇「'+ending.title+'」作為第一章結局？本角色無法重新選擇本章，但可繼續遊玩。')){
              void save.mutateState(s=>chooseChapterEnding(s,gameCatalog,ending.id),'第一章結局已保存。');
            }
          }}>確認結局</button></div>;
      })}</div>
      <a href={routeHref('quests')}>查看任務</a>
    </>}
  </Panel>;
}
