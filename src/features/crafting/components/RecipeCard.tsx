import { ItemIcon } from '../../../components/ui/ItemIcon';
import { Panel } from '../../../components/ui/Panel';
import type { GameState } from '../../../core/model/gameState';
import type { RecipeDefinition } from '../../../core/model/recipe';
import type { RecipeId, ItemInstanceId } from '../../../core/model/ids';
import { inspectRecipe } from '../../../core/recipes/operations';
import { gameCatalog } from '../../../data/catalog';
import { previewBlueprintIds } from '../../../data/previewBlueprints';
import { categoryIcons } from '../../inventory/logic/presentation';

export function RecipeCard({state,recipe,busy,claim,learn}:{state:GameState;recipe:RecipeDefinition;busy:boolean;claim:(id:RecipeId)=>void;learn:(id:RecipeId,instance:ItemInstanceId)=>void}) {
  const status=inspectRecipe(state,gameCatalog,recipe);
  const output=gameCatalog.items.get(recipe.output.definitionId);
  const blueprint=gameCatalog.items.get(recipe.blueprintId);
  const copy=status.copies[0];
  return <Panel>
    <div className="recipe-heading">
      <ItemIcon id={recipe.output.definitionId} fallback={output?categoryIcons[output.category]:'◆'} size={56}/>
      <div><h2>{recipe.name}</h2><p className="muted">{gameCatalog.eras.get(recipe.requiredEra)?.name} · 產出 ×{recipe.output.quantity}</p></div>
    </div>
    <p className="recipe-status">{status.learned?'已學習':!status.eraReady?'文明未解鎖':copy?'已持有圖紙':'尚未取得圖紙'}</p>
    <p>{blueprint?.name} · 背包持有 {status.copies.reduce((sum,item)=>sum+item.quantity,0)}</p>
    {!status.learned&&status.eraReady&&(copy?
      <button className="character-primary" type="button" disabled={busy} onClick={()=>learn(recipe.id,copy.id)}>學習配方（消耗圖紙 ×1）</button>:
      previewBlueprintIds.includes(recipe.id)&&<button className="character-primary" type="button" disabled={busy} onClick={()=>claim(recipe.id)}>領取預覽圖紙</button>)}
    <h3>所需材料</h3>
    <ul className="recipe-materials">{status.materials.map(line=>{
      const item=gameCatalog.items.get(line.definitionId);
      return <li key={line.definitionId}>
        <span className="item-art-row"><ItemIcon id={line.definitionId} fallback={item?categoryIcons[item.category]:'◆'} size={32}/>{item?.name??line.definitionId}</span>
        <span className={line.missing?'recipe-missing':'recipe-enough'}>{line.held} / {line.quantity} · {line.missing?'缺 '+line.missing:'足夠'}</span>
      </li>;
    })}</ul>
    <p>{status.materialsReady?'材料充足':'材料不足'} · {status.learned&&status.eraReady&&status.materialsReady?'已符合基礎製造條件':'尚未符合全部製造條件'}</p>
    <p className="muted">預留追加材料欄：{recipe.optionalMaterialSlots} · {recipe.allowCustomName?'未來可自訂名稱':'固定名稱'}。製造尚未開放。</p>
  </Panel>;
}
