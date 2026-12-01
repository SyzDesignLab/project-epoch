import { Panel } from '../../../components/ui/Panel';
import { routeHref } from '../../../app/navigation';
import { canTravelTo, isPlayableEra, travelToEra } from '../../../core/civilization/operations';
import type { GameState } from '../../../core/model/gameState';
import { gameCatalog } from '../../../data/catalog';
import type { useLocalSave } from '../../save/useLocalSave';

export function EraTravelPanel({state,save}:{state:GameState;save:ReturnType<typeof useLocalSave>}) {
  const current = state.civilization.currentEra;
  return <Panel>
    <h2>紀元通道</h2>
    <p className="muted">已開放的時代可自由往返。角色、物品、熟練度、工坊、任務與店鋪共用進度，不消耗錢幣或材料。探索請先結算再切換。</p>
    <div className="portal-grid">
      {[...gameCatalog.eras.values()].map(era => {
        const unlocked=state.civilization.unlockedEraIds.includes(era.id);
        return <div key={era.id} className="portal">
          <strong>{era.name}</strong>
          <span className="muted">{current===era.id?'目前時代':!unlocked?'尚未解鎖':!isPlayableEra(era.id)?'已解鎖 · 場景尚未開放':'已解鎖 · 可前往'}</span>
          {era.id==='primitive'&&<small>白堊紀森林</small>}
          {era.id==='ancient'&&<small>古文明遺跡 · 測試地圖</small>}
          {current===era.id&&isPlayableEra(era.id)?<a href={routeHref('explore')}>進入探索 →</a>:
            <button type="button" disabled={save.busy||!canTravelTo(state,era.id)} onClick={()=>{
              if(window.confirm('確定切換至'+era.name+'？既有進度將完整保留。')) {
                void save.mutateState(s=>travelToEra(s,gameCatalog,era.id),'已切換至'+era.name+'。');
              }
            }}>切換時代</button>}
        </div>;
      })}
    </div>
  </Panel>;
}
