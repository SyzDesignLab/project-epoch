import {DecorationEditor} from '../features/shop/components/DecorationEditor';
import {useState} from 'react';
import {Panel} from '../components/ui/Panel';
import {ItemIcon} from '../components/ui/ItemIcon';
import {routeHref} from '../app/navigation';
import {gameCatalog} from '../data/catalog';
import {buyOffers,buyNpc,sellNpc,sellUnitPrice,MAX_TRADE_QUANTITY} from '../core/trade/operations';
import type {GameState} from '../core/model/gameState';
import type {useLocalSave} from '../features/save/useLocalSave';
import {categoryIcons,rarityLabels,effectLabels} from '../features/inventory/logic/presentation';
import {workmanshipLabels} from '../core/crafting/smithing';
import {parseQuantity,adjustQuantity} from '../features/inventory/logic/quantity';

function TradeRow({name,detail,price,max,busy,action,submit,icon}:{name:string;detail:string;price:number;max:number;busy:boolean;action:string;submit:(n:number)=>void;icon:React.ReactNode}){
 const [quantity,setQuantity]=useState('1');
 const count=parseQuantity(quantity,max);
 return <div className="shop-row"><div className="item-art-row">{icon}<div><strong>{name}</strong><p className="muted">{detail}</p></div></div>
 <p>單價 {price} 錢幣 · {action}上限 {max}</p>
 <div className="quantity-stepper"><button type="button" disabled={busy||!max} onClick={()=>setQuantity(adjustQuantity(quantity,-10,max))}>−10</button><input aria-label={name+'交易數量'} inputMode="numeric" value={quantity} disabled={busy} onChange={e=>setQuantity(e.target.value)}/><button type="button" disabled={busy||!max} onClick={()=>setQuantity(adjustQuantity(quantity,10,max))}>+10</button><button type="button" disabled={busy||!max} onClick={()=>setQuantity(String(max))}>最大</button></div>
 <button type="button" className="character-primary" disabled={busy||count===null} onClick={()=>{if(count!==null&&window.confirm(action+' '+name+' ×'+count+'，共 '+price*count+' 錢幣？'))submit(count);}}>{action}{count===null?'':' · '+price*count+' 錢幣'}</button></div>;
}
function Shop({state,save}:{state:GameState;save:ReturnType<typeof useLocalSave>}){
 const [tab,setTab]=useState<'buy'|'sell'|'decorate'>('sell');
 const [category,setCategory]=useState('all');
 const offers=buyOffers(state,gameCatalog).filter(o=>category==='all'||gameCatalog.items.get(o.id)?.category===category);
 const items=state.inventory.filter(i=>sellUnitPrice(i,gameCatalog)>0);
 return <>
 <Panel><h2>旅人交易所 · NPC 開發預覽</h2><p>持有錢幣：<strong>{state.currency}</strong></p><p className="muted">販售採集物或製成品取得錢幣。NPC 購買單價為普通無額外屬性物品的出售價 ×1.5（不足一錢幣無條件進位）。購買庫存有限、依角色保存，暫不補貨；出售不會增加商店庫存。圖紙與玩家市場尚未開放。</p>
 <div className="recipe-filters" role="group" aria-label="商店功能"><button type="button" aria-pressed={tab==='buy'} onClick={()=>setTab('buy')}>購買</button><button type="button" aria-pressed={tab==='sell'} onClick={()=>setTab('sell')}>出售</button><button type="button" aria-pressed={tab==='decorate'} onClick={()=>setTab('decorate')}>我的店鋪</button></div></Panel>
 {tab==='decorate'?<DecorationEditor state={state} save={save}/>:<Panel><h2>{tab==='buy'?'NPC 商品':'可出售物品'}</h2>
 {tab==='buy'&&<div className="inventory-filters"><label>商品分類<select value={category} onChange={e=>setCategory(e.target.value)}><option value="all">全部分類</option><option value="material">材料</option><option value="decoration">裝飾</option></select></label></div>}
 {tab==='buy'?offers.map(o=><TradeRow key={o.id} name={gameCatalog.items.get(o.id)!.name} detail={'普通 · 剩餘 '+o.remaining+' / '+o.stock} price={o.price} max={o.maximum} busy={save.busy} action="購買" icon={<ItemIcon id={o.id} fallback={categoryIcons[gameCatalog.items.get(o.id)!.category]} size={42}/>} submit={n=>void save.mutateState(s=>buyNpc(s,gameCatalog,o.id,n),'購買完成，物品及錢幣已保存。')}/>):items.length?items.map(i=>{
 const d=gameCatalog.items.get(i.definitionId)!;
 return <TradeRow key={i.id} name={i.customName??d.name} detail={rarityLabels[i.rarity]+(i.workmanship?' · '+workmanshipLabels[i.workmanship.grade]:'')+' · 持有 '+i.quantity+(i.effects.length?' · '+i.effects.map(e=>effectLabels[e.kind]+' +'+e.value).join('、'):'')} price={sellUnitPrice(i,gameCatalog)} max={Math.min(i.quantity,MAX_TRADE_QUANTITY)} busy={save.busy} action="出售" icon={<ItemIcon id={i.definitionId} fallback={categoryIcons[d.category]} size={42}/>} submit={n=>void save.mutateState(s=>sellNpc(s,gameCatalog,i.id,n),'出售完成，錢幣及背包已保存。')}/>;
 }):<p>尚無可出售物品，先前往探索或工坊。</p>}
 </Panel>}</>;
}
export function ShopPage({save}:{save:ReturnType<typeof useLocalSave>}){
 return <div className="page-stack"><div className="page-heading"><span className="eyebrow">SYSTEM / TRADE</span><h1>商店 · NPC 交易</h1></div>
 {save.busy&&<p role="status">讀取或儲存中…</p>}{save.error&&<p role="alert">{save.error}</p>}{save.message&&<p role="status">{save.message}</p>}
 {save.slot?.kind==='valid'?<Shop key={save.slot.envelope.state.character.id} state={save.slot.envelope.state} save={save}/>:!save.busy&&<Panel><p>請先建立角色或修復存檔。</p><a href={routeHref('character')}>角色</a> · <a href={routeHref('settings')}>設定</a></Panel>}
 {save.error&&<button type="button" disabled={save.busy} onClick={()=>void save.reload()}>重新讀取存檔</button>}
 <a href={routeHref('inventory')}>查看背包</a></div>;
}
