import { AdvancedCraftControls } from './AdvancedCraftControls';
import type { AdvancedRequest } from '../../../core/crafting/advanced';
import { CraftControls } from './CraftControls';
import { ItemIcon } from '../../../components/ui/ItemIcon';
import { Panel } from '../../../components/ui/Panel';
import type { GameState } from '../../../core/model/gameState';
import type { RecipeDefinition } from '../../../core/model/recipe';
import type { RecipeId, ItemInstanceId } from '../../../core/model/ids';
import { blueprintQuality, blueprintSources, hideBlueprint } from '../../../core/recipes/quality';
import { inspectRecipe } from '../../../core/recipes/operations';
import { gameCatalog } from '../../../data/catalog';
import { previewBlueprintIds } from '../../../data/previewBlueprints';
import { categoryIcons, rarityLabels } from '../../inventory/logic/presentation';

export function RecipeCard({state,recipe,busy,claim,learn,craft,advanced}:{state:GameState;recipe:RecipeDefinition;busy:boolean;claim:(id:RecipeId)=>void;learn:(id:RecipeId,instance:ItemInstanceId)=>void;craft:(id:RecipeId,count:number)=>void;advanced:(request:AdvancedRequest)=>void}) {
  const status=inspectRecipe(state,gameCatalog,recipe);
  const output=gameCatalog.items.get(recipe.output.definitionId);
  const blueprint=gameCatalog.items.get(recipe.blueprintId);
  const copy=status.copies[0];
  const rarity=blueprintQuality(recipe);
  if(hideBlueprint(rarity,status.learned||Boolean(copy)))return <Panel><h2>未知</h2><p className={'item-rarity rarity-'+rarity}>{rarityLabels[rarity]}</p>{copy&&status.eraReady&&<button type="button" disabled={busy} onClick={()=>learn(recipe.id,copy.id)}>學習圖紙</button>}</Panel>;
  const sourceLabels={chest:'探索寶箱',monster:'怪物掉落',npc:'NPC互動',quest:'任務',purchase:'購買'};
  return <Panel>
    <div className="recipe-heading">
      <ItemIcon id={recipe.output.definitionId} fallback={output?categoryIcons[output.category]:'◆'} size={56}/>
      <div><h2>{recipe.name}</h2><p className="muted">{gameCatalog.eras.get(recipe.requiredEra)?.name} · 產出 ×{recipe.output.quantity}</p></div>
    </div>
    <p className={'item-rarity rarity-'+rarity}>{rarityLabels[rarity]} · 正式來源：{blueprintSources[rarity].map(source=>sourceLabels[source]).join('／')}</p>
    <p className="recipe-status">{status.learned?'已學習':!status.eraReady?'文明未解鎖':copy?'已持有圖紙':'尚未取得圖紙'}</p>
    <p>{blueprint?.name} · 倉庫持有 {status.copies.reduce((sum,item)=>sum+item.quantity,0)}</p>
    {!status.learned&&status.eraReady&&(copy?
      <button className="character-primary" type="button" disabled={busy} onClick={()=>learn(recipe.id,copy.id)}>學習配方（消耗圖紙 ×1）</button>:
      previewBlueprintIds.includes(recipe.id)&&<button className="character-primary" type="button" disabled={busy} onClick={()=>claim(recipe.id)}>領取測試圖紙（模擬來源）</button>)}
    <h3>所需材料</h3>
    <ul className="recipe-materials">{status.materials.map(line=>{
      const item=gameCatalog.items.get(line.definitionId);
      return <li key={line.definitionId}>
        <span className="item-art-row"><ItemIcon id={line.definitionId} fallback={item?categoryIcons[item.category]:'◆'} size={32}/>{item?.name??line.definitionId}</span>
        <span className={line.missing?'recipe-missing':'recipe-enough'}>{line.held} / {line.quantity} · {line.missing?'缺 '+line.missing:'足夠'}</span>
      </li>;
    })}</ul>
    <p>{status.materialsReady?'材料充足':'材料不足'} · {status.learned&&status.eraReady&&status.materialsReady?'已符合基礎製造條件':'尚未符合全部製造條件'}</p>
    <p className="muted">追加材料欄：{recipe.optionalMaterialSlots} · {recipe.allowCustomName?'可自訂名稱':'固定名稱'}。基礎與進階製造可自由選擇。</p>
    {status.learned&&<><CraftControls state={state} id={recipe.id} busy={busy} craft={craft}/><AdvancedCraftControls state={state} id={recipe.id} busy={busy} craft={advanced}/></>}
  </Panel>;
}
