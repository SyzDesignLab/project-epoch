import {canDropFurniture} from '../logic/pickup';
import {useFurniturePickup} from '../hooks/useFurniturePickup';
import {useState} from 'react';
import {Panel} from '../../../components/ui/Panel';
import {gameCatalog} from '../../../data/catalog';
import {decorationSpecs} from '../../../data/decorations';
import type {GameState} from '../../../core/model/gameState';
import type {ItemInstanceId} from '../../../core/model/ids';
import type {Position,Rotation} from '../../../core/model/decoration';
import {SHOP_WIDTH,SHOP_HEIGHT,entranceCells,occupiedCells,validLayout,shopMetrics,footprint} from '../../../core/decoration/layout';
import {claimShopStarter,placeDecoration,moveDecoration,retrieveDecoration} from '../../../core/decoration/operations';
import type {useLocalSave} from '../../save/useLocalSave';
import {rarityLabels} from '../../inventory/logic/presentation';
const origin:Position={x:0,y:0,rotation:0};
export function DecorationEditor({state,save}:{state:GameState;save:ReturnType<typeof useLocalSave>}){
 const [selected,setSelected]=useState<ItemInstanceId|null>(null);
 const [position,setPosition]=useState<Position>(origin);
 const layout=state.shopLayout??[];
 const bag=state.inventory.filter(i=>gameCatalog.items.get(i.definitionId)?.category==='decoration'&&decorationSpecs[i.definitionId]);
 const existing=layout.find(p=>p.item.id===selected);
 const item=existing?.item??bag.find(i=>i.id===selected);
 const spec=item&&decorationSpecs[item.definitionId];
 const metrics=shopMetrics(layout);
 const cells=new Map<string,typeof layout[number]>();
 for(const entry of layout)for(const cell of occupiedCells(entry.item.definitionId,entry))cells.set(cell,entry);
 const preview=item?new Set(occupiedCells(item.definitionId,position)):new Set<string>();
 const possible=!!item&&validLayout([...layout.filter(p=>p.item.id!==selected),{item,...position}],gameCatalog);
 const choose=(id:ItemInstanceId)=>{setSelected(id);const entry=layout.find(p=>p.item.id===id);setPosition(entry?{x:entry.x,y:entry.y,rotation:entry.rotation}:origin);};
 const [dropMessage,setDropMessage]=useState('');
 const pickup=useFurniturePickup({choose,preview:setPosition,cancel:()=>setSelected(null),busy:save.busy,drop:(id,target)=>{
  setSelected(null);
  if(save.busy||!canDropFurniture(layout,gameCatalog,id,target)){setDropMessage('位置不合法，家具已回到原處。');return;}
  setDropMessage('');
  const original=layout.find(p=>p.item.id===id);
  if(original&&original.x===target.x&&original.y===target.y&&original.rotation===target.rotation)return;
  void save.mutateState(current=>moveDecoration(current,gameCatalog,id,target),'家具已放下並保存。');
 }});
 const name=(id:string)=>gameCatalog.items.get(id)?.name??id;
 const submit=()=>{if(!item||!possible)return;const id=item.id;void save.mutateState(current=>existing?moveDecoration(current,gameCatalog,id,position):placeDecoration(current,gameCatalog,id,position),'店鋪配置已保存。',()=>setSelected(null));};
 const size=item&&footprint(item.definitionId,position.rotation);
 return <>
 <Panel><h2>我的店鋪 · 原始時代</h2><p className="muted">8 × 6 格開發預覽。長按已擺放家具約半秒即可拿起，拖到新位置，鬆手即自動放下並保存；非法位置回原處。也可點選家具後旋轉。入口保留，不可重疊。</p>
 <div className="shop-metrics"><span>舒適度 <strong>{metrics.comfort}</strong></span><span>吸引力 <strong>{metrics.appeal}</strong></span><span>風格 <strong>{metrics.styles.join('、')||'無'}</strong></span></div><p className="muted">吸引力可能解鎖 NPC 對話，尚不影響營收或實際來訪。</p>
 <button type="button" className="character-primary" disabled={save.busy||state.shopStarterClaimed===true} onClick={()=>void save.mutateState(s=>claimShopStarter(s,gameCatalog),'已領取三件店鋪測試家具。')}>{state.shopStarterClaimed?'已領取測試家具':'免費領取測試家具（一次）'}</button>
 </Panel>
 <Panel><h2>店鋪配置</h2><div ref={pickup.gridRef} className="decoration-grid" role="group" aria-label="店鋪配置格線">{Array.from({length:SHOP_WIDTH*SHOP_HEIGHT},(_,index)=>{
 const x=index%SHOP_WIDTH,y=Math.floor(index/SHOP_WIDTH),key=x+':'+y;
 const entry=cells.get(key),door=entranceCells.some(p=>p.x===x&&p.y===y),ghost=preview.has(key);
 const label=entry?name(entry.item.definitionId):door?'入口':'空地';
 return <button type="button" key={key} disabled={save.busy} data-furniture-cell="true" data-x={x} data-y={y} className={'decoration-cell'+(entry?' occupied':'')+(entry&&existing?.item.id===entry.item.id?' picked':'')+(door?' entrance':'')+(ghost?(possible?' ghost-ok':' ghost-bad'):'')} aria-label={'第'+(x+1)+'欄第'+(y+1)+'列 '+label} title={label} onPointerDown={e=>pickup.down(e,entry,x,y)} onPointerMove={pickup.move} onPointerUp={pickup.up} onPointerCancel={pickup.abort} onLostPointerCapture={pickup.abort} onContextMenu={e=>{if(entry)e.preventDefault();}} onClick={e=>pickup.click(e,()=>{if(item)setPosition(old=>({...old,x,y}));else if(entry)choose(entry.item.id);})}>{ghost&&item&&position.x===x&&position.y===y?decorationSpecs[item.definitionId]?.symbol:entry&&existing?.item.id!==entry.item.id&&entry.x===x&&entry.y===y?decorationSpecs[entry.item.definitionId]?.symbol:door?'▾':entry?'·':''}</button>;
 })}</div><p className="muted">入口 ▾ · 青色框：可擺放 · 紅色框：不可擺放</p>{dropMessage&&<p role="status">{dropMessage}</p>}
 {item&&spec?<div className="decoration-controls"><p><strong>{item.customName??name(item.definitionId)}</strong> · {size?.width} × {size?.height} 格 · {position.rotation}°</p><p>位置 {position.x+1}, {position.y+1} · {possible?'可以擺放':'位置不合法'}</p>
 <div className="recipe-filters"><button type="button" disabled={save.busy} onClick={()=>setPosition(p=>({...p,rotation:((p.rotation+90)%360) as Rotation}))}>旋轉 90°</button><button type="button" disabled={save.busy||!possible} onClick={submit}>{existing?'確認放下':'確認擺放'}</button><button type="button" disabled={save.busy} onClick={()=>setSelected(null)}>取消</button>{existing&&<button type="button" disabled={save.busy} onClick={()=>void save.mutateState(s=>retrieveDecoration(s,gameCatalog,item.id),'家具已收回背包。',()=>setSelected(null))}>收回背包</button>}</div>
 </div>:<p>選擇背包家具，或長按／點擊已擺放的家具。</p>}</Panel>
 <Panel><h2>背包裝飾（{bag.length}）</h2>{bag.length?bag.map(i=><button key={i.id} type="button" className="decoration-pick" disabled={save.busy} aria-pressed={selected===i.id} onClick={()=>choose(i.id)}>{decorationSpecs[i.definitionId]?.symbol} {i.customName??name(i.definitionId)} · {rarityLabels[i.rarity]} · {i.id.slice(-8)}</button>):<p>沒有未擺放的家具，可領取測試家具或向 NPC 購買。</p>}
 <h2>已擺放（{layout.length}）</h2>{layout.length?layout.map(p=><button key={p.item.id} type="button" className="decoration-pick" disabled={save.busy} aria-pressed={selected===p.item.id} onClick={()=>choose(p.item.id)}>{p.item.customName??name(p.item.definitionId)} · {p.x+1}, {p.y+1} · {p.rotation}°</button>):<p>尚未擺放家具。</p>}</Panel>
 </>;
}
