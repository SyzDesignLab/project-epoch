import { useLootNotifications,LootNotifications } from '../features/explore/components/LootNotifications';
import { basicCraftNotice,advancedCraftNotice } from '../features/crafting/logic/craftNotice';
import { SmithingStatus } from '../features/crafting/components/SmithingStatus';
import { workmanshipLabels } from '../core/crafting/smithing';
import { executeAdvanced,type AdvancedRequest,type AdvancedResult } from '../core/crafting/advanced';
import { rarityLabels,effectLabels } from '../features/inventory/logic/presentation';
import { craftItems } from '../core/crafting/operations';
import { useState } from 'react';
import { Panel } from '../components/ui/Panel';
import { routeHref } from '../app/navigation';
import { gameCatalog } from '../data/catalog';
import { previewBlueprintIds } from '../data/previewBlueprints';
import { claimPreviewBlueprint, learnRecipe } from '../core/recipes/operations';
import type { RecipeId, ItemInstanceId } from '../core/model/ids';
import type { useLocalSave } from '../features/save/useLocalSave';
import { RecipeCard } from '../features/crafting/components/RecipeCard';

function Workshop({save}:{save:ReturnType<typeof useLocalSave>}) {
  const [filter,setFilter]=useState<'all'|'learned'|'unlearned'>('all');
  const [result,setResult]=useState('');
  const {notices,notify}=useLootNotifications();
  if(save.slot?.kind!=='valid')return null;
  const state=save.slot.envelope.state;
  const recipes=[...gameCatalog.recipes.values()];
  const visible=recipes.filter(recipe=>filter==='all'||(filter==='learned')===state.knownRecipeIds.includes(recipe.id));
  function claim(id:RecipeId){void save.mutateState(current=>claimPreviewBlueprint(current,gameCatalog,id,previewBlueprintIds),'圖紙已加入永久背包並保存。');}
  function learn(id:RecipeId,instance:ItemInstanceId){void save.mutateState(current=>learnRecipe(current,gameCatalog,id,instance),'配方已學習並保存。');}
  function craft(id:RecipeId,count:number){
    let notice:ReturnType<typeof basicCraftNotice>|undefined;
    setResult('');
    void save.mutateState(current=>{const next=craftItems(current,gameCatalog,id,count);notice=basicCraftNotice(current,gameCatalog,id,count);return next;},'製造完成，成品已入背包並保存。',()=>{if(notice)notify(notice.label,notice.quantity,notice.itemId,notice.options);});
  }
  function advanced(request:AdvancedRequest){
    setResult('');
    let outcome:AdvancedResult|undefined;
    void save.mutateState(current=>{outcome=executeAdvanced(current,gameCatalog,request);return outcome.state;},'進階製造結果已保存。',()=>{if(outcome){const notice=advancedCraftNotice(outcome,gameCatalog,request.recipeId);if(notice)notify(notice.label,notice.quantity,notice.itemId,notice.options);setResult(outcome.outcome==='failure'?'製造失敗：選定材料已消耗，沒有成品。':'製造成功：'+(outcome.customName??gameCatalog.recipes.get(request.recipeId)?.name)+' ×'+outcome.quantity+' · '+rarityLabels[outcome.outcome]+(outcome.workmanship?' · '+workmanshipLabels[outcome.workmanship.grade]:'')+(outcome.effects.length?' · '+outcome.effects.map(e=>effectLabels[e.kind]+' +'+e.value).join('、'):''));}});
  }
  return <>
    <LootNotifications notices={notices}/>
    {result&&<Panel><p role="status">{result}</p></Panel>}
    <Panel>
      <SmithingStatus state={state}/>
      <h2>配方圖鑑 {state.knownRecipeIds.length} / {recipes.length}</h2>
      <p>開發預覽：免費模擬取得尚未學習且未持有的三種原始圖紙（不代表正式掉落）；若丟棄未學習圖紙可重新領取。史詩圖紙可由指定隱藏任務取得，其他正式來源待後續開發。學習只消耗圖紙，不需要製造材料。</p>
      <div className="recipe-filters" role="group" aria-label="配方篩選">
        {(['all','learned','unlearned'] as const).map(value=><button type="button" key={value} aria-pressed={filter===value} onClick={()=>setFilter(value)}>{{all:'全部',learned:'已學習',unlearned:'未學習'}[value]}</button>)}
      </div>
    </Panel>
    {visible.length===0&&<Panel><p>此分類目前沒有配方。</p></Panel>}
    <div className="recipe-grid">{visible.map(recipe=><RecipeCard key={recipe.id} state={state} recipe={recipe} busy={save.busy} claim={claim} learn={learn} craft={craft} advanced={advanced}/>)}</div>
  </>;
}
export function WorkshopPage({save}:{save:ReturnType<typeof useLocalSave>}) {
  return <div className="page-stack">
    <div className="page-heading"><span className="eyebrow">SYSTEM / WORKSHOP</span><h1>工坊 · 圖紙與配方</h1><p className="muted">取得圖紙、研究配方，查看永久背包材料。已學配方可進行基礎或進階製造。</p></div>
    {save.busy&&<p role="status">讀取或儲存中…</p>}
    {save.error&&<p role="alert" className="save-error">{save.error}</p>}
    {save.message&&<p role="status">{save.message}</p>}
    {save.slot?.kind==='valid'&&<Workshop key={save.slot.envelope.state.character.id} save={save}/>}
    {save.slot?.kind==='empty'&&!save.busy&&<Panel><h2>尚未建立角色</h2><a href={routeHref('character')}>前往建立角色</a></Panel>}
    {(!save.slot||save.slot.kind==='invalid')&&!save.busy&&<Panel><h2>無法讀取存檔</h2><a href={routeHref('settings')}>前往設定</a></Panel>}
    {save.error&&<button type="button" className="character-primary" disabled={save.busy} onClick={()=>void save.reload()}>重新讀取存檔</button>}
    <a href={routeHref('inventory')}>查看永久背包</a>
  </div>;
}
