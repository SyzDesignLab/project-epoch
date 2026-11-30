import {workmanshipLabels,SMITH_TITLES} from '../../../core/crafting/smithing';
import { useState } from 'react';
import type { GameState } from '../../../core/model/gameState';
import type { RecipeId,ItemInstanceId } from '../../../core/model/ids';
import { inspectAdvanced,type AdvancedRequest } from '../../../core/crafting/advanced';
import { inspectCraft,planCraft } from '../../../core/crafting/operations';
import { gameCatalog } from '../../../data/catalog';
import { modifiersFor } from '../../../data/craftingModifiers';
import { effectLabels,rarityLabels } from '../../inventory/logic/presentation';

export function AdvancedCraftControls({state,id,busy,craft}:{state:GameState;id:RecipeId;busy:boolean;craft:(request:AdvancedRequest)=>void}){
 const [manual,setManual]=useState(false);
 const [counts,setCounts]=useState<Record<string,string>>({});
 const [extra,setExtra]=useState('');
 const [name,setName]=useState('');
 const recipe=gameCatalog.recipes.get(id)!;
 const ready=inspectCraft(state,gameCatalog,id).maximum>0;
 const auto=ready?planCraft(state,gameCatalog,id,1):[];
 const base=manual?Object.entries(counts).filter(([,v])=>v!==''&&v!=='0').map(([instanceId,quantity])=>({instanceId:instanceId as ItemInstanceId,quantity:/^\d+$/.test(quantity)?Number(quantity):NaN})):auto;
 const request:AdvancedRequest={recipeId:id,materials:base,...(extra?{extraId:extra as ItemInstanceId}:{}),...(name.trim()?{customName:name}:{})};
 let preview:ReturnType<typeof inspectAdvanced>|undefined;
 let error='';
 try{preview=inspectAdvanced(state,gameCatalog,request);}catch(reason){error=reason instanceof Error?reason.message:String(reason);}
 const options=state.inventory.filter(stack=>modifiersFor(id).some(m=>m.materialId===stack.definitionId));
 const reset=()=>{setCounts(Object.fromEntries(auto.map(x=>[x.instanceId,String(x.quantity)])));setExtra('');};
 return <details className="craft-controls">
  <summary>進階製造 · 自訂商品</summary>
  <p>每次一組。失敗會消耗全部選定材料且無成品；境界不足可試作累積經驗，初始石刀可穩定練習。</p>
  {recipe.allowCustomName&&<label className="inventory-quantity">商品名稱（選填，最多48字）<input type="text" value={name} onChange={e=>setName(e.target.value)} disabled={busy} maxLength={96} placeholder={recipe.name}/></label>}
  <label><input type="checkbox" checked={manual} disabled={busy} onChange={e=>{setManual(e.target.checked);reset();}}/> 手動選擇背包材料分堆</label>
  {manual?<><button type="button" disabled={busy||!ready} onClick={reset}>重新自動分配</button>{recipe.ingredients.map(requirement=><fieldset key={requirement.definitionId}><legend>{gameCatalog.items.get(requirement.definitionId)?.name} · 需求 {requirement.quantity}</legend>
    {state.inventory.filter(x=>x.definitionId===requirement.definitionId).map(stack=><label className="advanced-stack" key={stack.id}><span>{stack.customName??gameCatalog.items.get(stack.definitionId)?.name} · {rarityLabels[stack.rarity]} · 持有 {stack.quantity}<small className="muted"> {stack.id.slice(-8)}</small></span><input type="text" inputMode="numeric" aria-label={'使用數量 '+stack.id} disabled={busy} value={counts[stack.id]??'0'} onChange={e=>setCounts(old=>({...old,[stack.id]:e.target.value}))}/></label>)}
    </fieldset>)}</>:<ul>{auto.map(line=><li key={line.instanceId}>{gameCatalog.items.get(line.definitionId)?.name} · {rarityLabels[line.rarity]} ×{line.quantity}</li>)}</ul>}
  {recipe.optionalMaterialSlots>0&&<label className="inventory-quantity">追加材料（選填，消耗1個）<select value={extra} disabled={busy} onChange={e=>setExtra(e.target.value)}><option value="">不追加</option>{options.map(stack=>{const modifier=modifiersFor(id).find(m=>m.materialId===stack.definitionId)!;return <option key={stack.id} value={stack.id}>{gameCatalog.items.get(stack.definitionId)?.name} · {rarityLabels[stack.rarity]} ×{stack.quantity} · {effectLabels[modifier.effect.kind]} +{modifier.effect.value} · {stack.id.slice(-8)}</option>;})}</select></label>}
  {preview?<>{preview.smith.grade&&<p>鍛造需求：{SMITH_TITLES[preview.smith.required??0]} · 成功時工藝：{workmanshipLabels[preview.smith.grade]}{preview.smith.grade==='rough'?'（隨機單項性能 −30%）':preview.smith.grade==='imperfect'?'（隨機單項性能 −15%）':preview.smith.grade==='masterwork'?'（基礎性能 +10%）':''}</p>}<p>材料評分 {preview.score} / 3 · 成功率 {100-preview.chances[0]!.percent}%</p>
    <ul className="craft-chances">{preview.chances.map(line=><li key={line.outcome}><span>{line.outcome==='failure'?'失敗':rarityLabels[line.outcome]}</span><progress value={line.percent} max={100}/><span>{line.percent}%</span></li>)}</ul>
    <p>成功時附加效果：{preview.effects.map(e=>effectLabels[e.kind]+' +'+e.value).join('、')||'無'}</p>
    <p className="muted">效果目前只記錄於物品；裝備、食用及實際能力生效尚未開放。機率為暫定平衡。</p>
    <p>確認消耗：</p><ul>{preview.plan.map(line=><li key={line.instanceId}>{gameCatalog.items.get(line.definitionId)?.name} · {rarityLabels[line.rarity]} ×{line.quantity} · {line.instanceId.slice(-8)}</li>)}</ul>
  </>:<p role="status">{error}</p>}
  <button type="button" className="character-primary" disabled={busy||!preview} onClick={()=>{if(preview&&window.confirm('確定進階製造？失敗率 '+preview.chances[0]!.percent+'%，失敗將消耗全部選定材料且無成品。'))craft(request);}}>進階製造並保存結果</button>
 </details>;
}
