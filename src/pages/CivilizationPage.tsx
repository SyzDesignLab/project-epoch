import {ChapterEndingPanel} from '../features/endings/components/ChapterEndingPanel';
import {EraTravelPanel} from '../features/technology/components/EraTravelPanel';
import {Panel} from '../components/ui/Panel';
import {routeHref} from '../app/navigation';
import {gameCatalog} from '../data/catalog';
import {technologies,researchTracks} from '../data/technologies';
import {TechnologyCard} from '../features/technology/components/TechnologyCard';
import type {useLocalSave} from '../features/save/useLocalSave';
export function CivilizationPage({save}:{save:ReturnType<typeof useLocalSave>}){
 const state=save.slot?.kind==='valid'?save.slot.envelope.state:undefined;
 return <div className="page-stack"><div className="page-heading"><span className="eyebrow">SYSTEM / TECHNOLOGY</span><h1>文明 · 科技樹</h1><p className="muted">自由選擇研究分支，完成前置研究、指定條件與資源投入，逐步開啟下一個時代。</p></div>
 {save.busy&&<p role="status">讀取或儲存中…</p>}{save.error&&<p role="alert">{save.error}</p>}{save.message&&<p role="status">{save.message}</p>}
 {state?<><Panel><h2>文明進度</h2><p>目前時代：{gameCatalog.eras.get(state.civilization.currentEra)?.name}</p>
 <p>已研究 {state.researchedTechIds?.length??0} / {technologies.length}</p>
 <div className="research-eras">{[...gameCatalog.eras.values()].map(e=><span key={e.id} className={state.civilization.unlockedEraIds.includes(e.id)?'era-unlocked':'era-locked'}>{e.name} · {state.civilization.currentEra===e.id?'目前':state.civilization.unlockedEraIds.includes(e.id)?'已解鎖':'未解鎖'}</span>)}</div>
 <p className="muted">完成文明曙光後可從紀元通道前往古文明；後續時代與研究效果尚未開放。</p></Panel>
 <EraTravelPanel state={state} save={save}/>
 <ChapterEndingPanel state={state} save={save}/>
 {researchTracks.map(track=><section key={track.id} className="page-stack"><h2>{track.name}</h2><div className="research-track">{technologies.filter(t=>t.track===track.id).map(t=><TechnologyCard key={t.id} tech={t} state={state} save={save}/>)}</div></section>)}
 </>:!save.busy&&<Panel><p>請先建立角色或修復存檔。</p><a href={routeHref('character')}>角色</a> · <a href={routeHref('settings')}>設定</a></Panel>}
 {save.error&&<button type="button" disabled={save.busy} onClick={()=>void save.reload()}>重新讀取存檔</button>}
 <a href={routeHref('quests')}>查看任務</a> · <a href={routeHref('crafting')}>前往工坊</a></div>;
}
