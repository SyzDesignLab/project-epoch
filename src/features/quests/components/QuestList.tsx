import { QUEST_PIN_LIMIT, toggleQuestPin } from '../../../core/hud/preferences';
import {Panel} from '../../../components/ui/Panel';
import {gameCatalog} from '../../../data/catalog';
import {questDefinitions} from '../../../data/quests';
import {findNpc} from '../../../data/npcs';
import {questView} from '../../../core/quests/rules';
import {acceptQuest,claimQuest} from '../../../core/quests/operations';
import {rarityLabels} from '../../inventory/logic/presentation';
import type {GameState} from '../../../core/model/gameState';
import type {useLocalSave} from '../../save/useLocalSave';
export function QuestList({state,save,npcId}:{state:GameState;save:ReturnType<typeof useLocalSave>;npcId?:string}){
 const views=questDefinitions.filter(q=>!npcId||q.npcId===npcId).map(q=>questView(state,q)).filter(v=>v.status!=='locked');
 return <div className="page-stack">{views.length?views.map(v=>{
 const q=v.quest,recipe=q.reward.blueprint&&gameCatalog.recipes.get(q.reward.blueprint);
 const blueprintKnown=recipe&&state.knownRecipeIds.includes(recipe.id);
 return <Panel key={q.id}><h3>{q.title}</h3><p className="muted">{findNpc(q.npcId)?.name} · {q.hidden?'隱藏任務':'一般任務'} · {v.status==='claimed'?'已完成':v.status==='accepted'?(v.ready?'可交付':'進行中'):'可接受'}</p>
 <p>{q.description}</p>
 {v.status!=='claimed'&&<ul className="quest-requirements">{v.lines.map(r=><li key={r.itemId}><span>{gameCatalog.items.get(r.itemId)?.name}{r.crafted?'（親手製造）':''}{r.consume?'（交付）':'（展示，不消耗）'}</span><strong>{Math.min(r.held,r.quantity)} / {r.quantity}</strong></li>)}</ul>}
 <p>獎勵：{q.reward.currency} 錢幣{q.reward.item?' · '+rarityLabels[q.reward.item.rarity]+' '+gameCatalog.items.get(q.reward.item.definitionId)?.name+' ×'+q.reward.item.quantity:''}{recipe?' · '+rarityLabels[recipe.blueprintRarity]+'圖紙（'+(blueprintKnown?recipe.name:'未知')+'）':''}</p>
 {v.status==='available'&&<button type="button" disabled={save.busy} onClick={()=>void save.mutateState(s=>acceptQuest(s,gameCatalog,q.id),'已接受任務。')}>接受任務</button>}
 {(v.status==='accepted'||v.status==='claimed')&&<button type="button" aria-pressed={state.pinnedQuestIds?.includes(q.id)??false} disabled={save.busy||(!state.pinnedQuestIds?.includes(q.id)&&(state.pinnedQuestIds?.length??0)>=QUEST_PIN_LIMIT)} onClick={()=>void save.mutateState(s=>toggleQuestPin(s,q.id),'任務釘選已保存。')}>{state.pinnedQuestIds?.includes(q.id)?'取消釘選':'釘選至 HUD'}（{state.pinnedQuestIds?.length??0}/{QUEST_PIN_LIMIT}）</button>}
 {v.status==='accepted'&&<button type="button" className="character-primary" disabled={save.busy||!v.ready} onClick={()=>{if(window.confirm('確認交付標示的材料並領取一次性獎勵？'))void save.mutateState(s=>claimQuest(s,gameCatalog,q.id),'任務完成，獎勵已保存。');}}>交付並領取獎勵</button>}
 </Panel>;
 }):<p className="muted">{npcId?'目前沒有新的任務。':'目前沒有可見任務，前往據點與 NPC 交談。'}</p>}</div>;
}
