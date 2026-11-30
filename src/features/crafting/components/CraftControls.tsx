import {workmanshipLabels,SMITH_TITLES} from '../../../core/crafting/smithing';
import { useState } from 'react';
import type { GameState } from '../../../core/model/gameState';
import type { RecipeId } from '../../../core/model/ids';
import { inspectCraft, planCraft, MAX_CRAFT_BATCH } from '../../../core/crafting/operations';
import { gameCatalog } from '../../../data/catalog';
import { parseQuantity } from '../../inventory/logic/quantity';
import { rarityLabels } from '../../inventory/logic/presentation';

export function CraftControls({state,id,busy,craft}:{state:GameState;id:RecipeId;busy:boolean;craft:(id:RecipeId,count:number)=>void}){
  const [quantity,setQuantity]=useState('1');
  const status=inspectCraft(state,gameCatalog,id);
  const count=parseQuantity(quantity,status.basicMaximum);
  const plan=count===null?[]:planCraft(state,gameCatalog,id,count);
  const valid=count!==null&&!busy;
  const adjust=(delta:number)=>setQuantity(String(Math.max(1,Math.min(status.basicMaximum,(Number.isSafeInteger(Number(quantity))?Number(quantity):1)+delta))));
  if(!status.smith.basicReady)return <section className="craft-controls"><h3>基礎製造尚未熟練</h3><p>需達 {SMITH_TITLES[status.smith.required??0]} 才能穩定製造。可在進階製造中試作，或練習初始石刀。</p></section>;
  return <section className="craft-controls">
    <h3>基礎製造</h3>
    <p className="muted">本次必定成功，成品普通品質{status.smith.grade?' · 工藝 '+workmanshipLabels[status.smith.grade]:''}。每次最多 {MAX_CRAFT_BATCH} 組；現有材料可製造 {status.basicMaximum} 組。</p>
    <label className="inventory-quantity">製造組數
      <div className="quantity-stepper">
        <button type="button" disabled={busy||!status.basicMaximum} onClick={()=>adjust(-10)}>−10</button>
        <input type="text" inputMode="numeric" value={quantity} onChange={e=>setQuantity(e.target.value)} disabled={busy} aria-label="製造組數"/>
        <button type="button" disabled={busy||!status.basicMaximum} onClick={()=>adjust(10)}>+10</button>
      </div>
    </label>
    <button type="button" disabled={busy||!status.basicMaximum} onClick={()=>setQuantity(String(status.basicMaximum))}>最大數量</button>
    {count===null?<p role="status">{status.basicMaximum?'輸入有效的製造組數。':'材料不足或文明尚未解鎖。'}</p>:<>
      <p>預計產出 ×{count*status.outputQuantity}</p>
      <p className="muted">預計消耗（低品質優先，同品質依背包順序）：</p>
      <ul>{plan.map(line=><li key={line.instanceId}>{gameCatalog.items.get(line.definitionId)?.name} · {rarityLabels[line.rarity]} ×{line.quantity}</li>)}</ul>
    </>}
    <button type="button" className="character-primary" disabled={!valid} onClick={()=>{if(count!==null&&window.confirm('確定消耗上述材料並製造 '+count+' 組？'))craft(id,count);}}>製造並自動存檔</button>
  </section>;
}
