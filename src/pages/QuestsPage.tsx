import {Panel} from '../components/ui/Panel';
import {routeHref} from '../app/navigation';
import {QuestList} from '../features/quests/components/QuestList';
import type {useLocalSave} from '../features/save/useLocalSave';
export function QuestsPage({save}:{save:ReturnType<typeof useLocalSave>}){
 return <div className="page-stack"><div className="page-heading"><span className="eyebrow">SYSTEM / QUESTS</span><h1>任務紀錄</h1><p className="muted">對話解鎖任務，接受後可查看進度。交付時重新檢查背包；已完成任務不可重複領取。</p></div>
 {save.busy&&<p role="status">儲存中…</p>}{save.error&&<p role="alert">{save.error}</p>}{save.message&&<p role="status">{save.message}</p>}
 {save.slot?.kind==='valid'?<QuestList state={save.slot.envelope.state} save={save}/>:!save.busy&&<Panel><p>請先建立角色或修復存檔。</p><a href={routeHref('character')}>角色</a> · <a href={routeHref('settings')}>設定</a></Panel>}
 {save.error&&<button disabled={save.busy} type="button" onClick={()=>void save.reload()}>重新讀取存檔</button>}
 <a href={routeHref('home')}>前往據點與 NPC 交談</a></div>;
}
