import {QuestList} from '../../quests/components/QuestList';
import {useState} from 'react';
import {Panel} from '../../../components/ui/Panel';
import {routeHref} from '../../../app/navigation';
import {npcDefinitions} from '../../../data/npcs';
import {gameCatalog} from '../../../data/catalog';
import type {GameState} from '../../../core/model/gameState';
import {dialogueView} from '../../../core/dialogue/rules';
import {chooseDialogue,restartDialogue} from '../../../core/dialogue/operations';
import type {useLocalSave} from '../../save/useLocalSave';
export function NpcDialoguePanel({state,save}:{state:GameState;save:ReturnType<typeof useLocalSave>}){
 const [selected,setSelected]=useState<string|null>(null);
 const npc=npcDefinitions.find(n=>n.id===selected);
 const view=npc&&dialogueView(state,npc);
 return <Panel><h2>據點 · NPC 互動</h2><p className="muted">角色與對話為開發預覽，選擇分支後自動保存。部分選項依文明、鍛造、店鋪與彼此的關係出現。不同話題可能開啟新的故事。</p>
 <div className="npc-list">{npcDefinitions.map(n=><button type="button" key={n.id} disabled={save.busy} aria-pressed={selected===n.id} onClick={()=>setSelected(n.id)}><span className="npc-avatar" aria-hidden="true">{n.symbol}</span><span><strong>{n.name}</strong><small>{n.role}</small></span></button>)}</div>
 {npc&&view&&<section className="npc-dialogue" aria-label={npc.name+'的對話'}>
 <div className="npc-speaker"><strong>{npc.name}</strong><span className="muted">{npc.role}</span></div><p aria-live="polite">{view.node.text}</p>
 <div className="npc-choices">{view.choices.map(c=><button type="button" key={c.id} disabled={save.busy} onClick={()=>void save.mutateState(s=>chooseDialogue(s,gameCatalog,npc.id,view.progress.nodeId,c.id),'對話進度已保存。')}>{c.text}</button>)}
 {!view.node.choices.length&&<button type="button" disabled={save.busy} onClick={()=>void save.mutateState(s=>restartDialogue(s,gameCatalog,npc.id,view.progress.nodeId),'已開始新一輪對話。')}>再次交談</button>}
 {npc.id==='npc.merchant'&&<a href={routeHref('shop')}>前往交易所</a>}
 <button type="button" disabled={save.busy} onClick={()=>setSelected(null)}>關閉對話</button></div>
 </section>}
 {npc&&<><h3>委託</h3><QuestList state={state} save={save} npcId={npc.id}/><a href={routeHref('quests')}>查看任務紀錄</a></>}
 {save.busy&&<p role="status">儲存中…</p>}{save.error&&<><p role="alert">{save.error}</p><button type="button" disabled={save.busy} onClick={()=>void save.reload()}>重新讀取存檔</button></>}{save.message&&<p role="status">{save.message}</p>}
 </Panel>;
}
