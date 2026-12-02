import {ItemScanCard} from '../../inventory/components/ItemScanCard';
import {ItemScanPopover,useItemScanPopover} from '../../inventory/components/ItemScanPopover';
import {useState} from 'react';
import {ItemIcon} from '../../../components/ui/ItemIcon';
import {gameCatalog} from '../../../data/catalog';
import {categoryIcons,categoryLabels} from '../../inventory/logic/presentation';
import {assignQuickbar,quickbarSlots,QUICKBAR_SIZE} from '../../../core/hud/preferences';
import type {GameState} from '../../../core/model/gameState';
import type {ItemDefinitionId} from '../../../core/model/ids';
import {expeditionStacks,occupiedBackpackSlots,type LootLine} from '../../../game/systems/expedition';
import type {useLocalSave} from '../../save/useLocalSave';
const PAGE_SIZE=24;
export function ExpeditionBackpack({state,save,loot,capacity,selected,onSelect,initialIndex,onQuickbarChange}:{state:GameState;save:ReturnType<typeof useLocalSave>;loot:readonly LootLine[];capacity:number;selected:ItemDefinitionId|null;onSelect:(id:ItemDefinitionId|null)=>void;initialIndex:number;onQuickbarChange:(index:number,id:ItemDefinitionId|null)=>void}){
 const popover=useItemScanPopover();
 const [query,setQuery]=useState('');
 const [category,setCategory]=useState('all');
 const [rarity,setRarity]=useState('all');
 const [page,setPage]=useState(0);
 const [index,setIndex]=useState(initialIndex);
 const slots=quickbarSlots(state);
 const stacks=expeditionStacks(loot,gameCatalog);
 const used=occupiedBackpackSlots(loot,gameCatalog);
 const pages=Math.max(1,Math.ceil(capacity/PAGE_SIZE)),current=Math.min(page,pages-1);
 const visible=Array.from({length:Math.min(PAGE_SIZE,capacity-current*PAGE_SIZE)},(_,i)=>{
  const line=stacks[current*PAGE_SIZE+i];
  if(!line)return undefined;
  const item=gameCatalog.items.get(line.id);
  return item&&(category==='all'||item.category===category)&&(rarity==='all'||rarity==='common')&&(!query.trim()||(item.name+' '+item.id).toLowerCase().includes(query.trim().toLowerCase()))?line:undefined;
 });
 const detail=selected?gameCatalog.items.get(selected):undefined;
 const amount=loot.find(line=>line.id===selected)?.quantity??0;
 return <>
  <div className="expedition-capacity" data-used={used} data-capacity={capacity}><strong>探索背包容量 {used} / {capacity} 格</strong><progress aria-label="探索背包容量" value={used} max={capacity}/><span>{used===capacity?'格數已滿，仍可填入未滿的同類堆疊。':'剩餘 '+(capacity-used)+' 格'}</span></div>
  <p className="muted">本次探索取得的物資 · 共 {loot.reduce((n,line)=>n+line.quantity,0)} 件。結算後進入據點倉庫。點選物品後指定下方快捷格並保存；可堆疊材料每格最多 99 件，消耗品依各自上限；快捷欄與背包共用同一份物資，不會重複計算。</p>
  <div className="inventory-filters"><label>搜尋物品<input type="search" value={query} placeholder="名稱或 ID" onChange={e=>{setQuery(e.target.value);setPage(0);}}/></label>
  <label>分類<select value={category} onChange={e=>{setCategory(e.target.value);setPage(0);}}><option value="all">全部分類</option>{Object.entries(categoryLabels).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
  <label>稀有度<select value={rarity} onChange={e=>{setRarity(e.target.value);setPage(0);}}><option value="all">全部稀有度</option><option value="common">普通</option></select></label></div>
  {!visible.some(Boolean)&&<p className="muted">目前沒有符合條件的探索物品。</p>}
  <div className="inventory-grid">{visible.map((line,i)=>{if(!line)return <div className="inventory-slot empty-slot" key={'empty'+i} aria-hidden="true"/>;const item=gameCatalog.items.get(line.id);return item&&<button key={line.id+':'+(current*PAGE_SIZE+i)} type="button" className="inventory-slot rarity-common" aria-pressed={selected===line.id} {...popover.bind(line.id+':'+i,{definition:item,quantity:line.quantity,rarity:'common'})} onClick={event=>{onSelect(line.id);popover.tap(line.id+':'+i,{definition:item,quantity:line.quantity,rarity:'common'},event);}}><ItemIcon id={line.id} fallback={categoryIcons[item.category]} size={40}/><span className="item-name">{item.name}</span><span className="item-count">×{line.quantity}</span></button>;})}</div>
  <div className="inventory-pagination save-actions"><button disabled={current===0} onClick={()=>setPage(current-1)}>上一頁</button><span>第 {current+1} / {pages} 頁</span><button disabled={current+1>=pages} onClick={()=>setPage(current+1)}>下一頁</button></div>
  <div className="hud-bag-details"><strong>{detail?detail.name:'選擇物品'}</strong>{detail&&<span>{categoryLabels[detail.category]} · 本次持有 {amount}</span>}
  {detail&&<section className="eden-bag-readout"><ItemScanCard definition={detail} quantity={amount} rarity="common"/></section>}
  <ItemScanPopover preview={popover.preview&&visible.some(line=>line?.id===popover.preview?.item.definition.id)?popover.preview:null} onDismiss={popover.clear}/>
  <p className="muted">請在背包內配置十格捷徑。探索時以數字鍵、滾輪或點選切換手持物品，不會開啟背包。實際裝備、食用及倉庫出發攜帶尚未開放。</p>
  <label>快捷欄位置 <select value={index} onChange={e=>setIndex(Number(e.target.value))}>{Array.from({length:QUICKBAR_SIZE},(_,i)=><option key={i} value={i}>{(i+1)%10} · {slots[i]?gameCatalog.items.get(slots[i]!)?.name:'空白'}</option>)}</select></label>
  <div className="save-actions"><button disabled={save.busy||!selected||amount===0} onClick={()=>{if(selected&&amount>0)void save.mutateState(s=>assignQuickbar(s,gameCatalog,index,selected),'快捷欄已保存。',()=>onQuickbarChange(index,selected));}}>放入第 {(index+1)%10} 格</button><button disabled={save.busy||!slots[index]} onClick={()=>void save.mutateState(s=>assignQuickbar(s,gameCatalog,index,null),'快捷欄已清除。',()=>onQuickbarChange(index,null))}>清除此格</button></div></div>
  {save.error&&<p role="alert">{save.error}</p>}{save.message&&<p role="status">{save.message}</p>}
 </>;
}
