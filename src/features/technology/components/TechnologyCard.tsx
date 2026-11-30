import {Panel} from '../../../components/ui/Panel';
import {gameCatalog} from '../../../data/catalog';
import {findTechnology} from '../../../data/technologies';
import {findQuest} from '../../../data/quests';
import {researchView} from '../../../core/technology/rules';
import {researchTechnology} from '../../../core/technology/operations';
import {shopMetrics} from '../../../core/decoration/layout';
import type {GameState} from '../../../core/model/gameState';
import type {TechnologyDefinition} from '../../../core/model/technology';
import type {useLocalSave} from '../../save/useLocalSave';
export function TechnologyCard({state,tech,save}:{state:GameState;tech:TechnologyDefinition;save:ReturnType<typeof useLocalSave>}){
 const view=researchView(state,tech);
 const status=view.learned?'已研究':view.ready?'可研究':'尚未符合條件';
 const gates=[
  {key:'era',label:'文明：'+gameCatalog.eras.get(tech.era)?.name},
  ...(tech.recipe?[{key:'recipe',label:'已學配方：'+gameCatalog.recipes.get(tech.recipe)?.name}]:[]),
  ...(tech.smithingXp?[{key:'smithing',label:'鍛造經驗 '+(state.smithingXp??0)+' / '+tech.smithingXp}]:[]),
  ...(tech.appeal?[{key:'appeal',label:'店鋪吸引力 '+shopMetrics(state.shopLayout??[]).appeal+' / '+tech.appeal}]:[]),
  ...(tech.quest?[{key:'quest',label:'完成任務：'+findQuest(tech.quest)?.title}]:[]),
  ...(tech.currency?[{key:'currency',label:'錢幣 '+state.currency+' / '+tech.currency+'（消耗）'}]:[])
 ];
 return <Panel><div className={'research-card '+(view.learned?'researched':view.ready?'research-ready':'research-locked')}>
 <h3>{tech.name}</h3><p className="research-status">{status}</p><p>{tech.description}</p>
 {view.learned?<p className="muted">研究成果永久保留。</p>:<>
 <ul className="research-requirements">
 {view.prerequisites.map(p=><li key={p.id} className={p.ready?'recipe-enough':'recipe-missing'}>{p.ready?'✓':'○'} 前置：{findTechnology(p.id)?.name}</li>)}
 {gates.map(g=>{const ready=view.gates.some(x=>x.key===g.key&&x.ready);return <li key={g.key} className={ready?'recipe-enough':'recipe-missing'}>{ready?'✓':'○'} {g.label}</li>;})}
 {view.materials.map(m=><li key={m.definitionId} className={m.held>=m.quantity?'recipe-enough':'recipe-missing'}>{m.held>=m.quantity?'✓':'○'} {gameCatalog.items.get(m.definitionId)?.name} {m.held} / {m.quantity}（消耗）</li>)}
 </ul>
 <button className="character-primary" type="button" disabled={save.busy||!view.ready} onClick={()=>{if(window.confirm('確認消耗標示的研究材料與錢幣？'))void save.mutateState(s=>researchTechnology(s,gameCatalog,tech.id),'研究完成，科技進度已保存。');}}>研究科技</button></>}
 {tech.unlockEra&&<p>研究成果：解鎖{gameCatalog.eras.get(tech.unlockEra)?.name}資格（解鎖後可於紀元通道切換）。</p>}
 </div></Panel>;
}
