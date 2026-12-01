import {warehouseStackLimit} from '../../../core/inventory/limits';
import {workmanshipLabels,workmanshipStats} from '../../../core/crafting/smithing';
import { ItemIcon } from '../../../components/ui/ItemIcon';
import type { ItemDefinition, ItemInstance } from '../../../core/model/item';
import { gameCatalog } from '../../../data/catalog';
import { categoryIcons, categoryLabels, effectLabels, rarityLabels } from '../logic/presentation';

export function ItemDetails({ item, definition }: { item: ItemInstance; definition: ItemDefinition }) {
  return (
    <div className="item-detail">
      <ItemIcon id={definition.id} fallback={categoryIcons[definition.category]} size={96} />
      <h2>{item.customName ?? definition.name}</h2>
      <p className={'item-rarity rarity-' + item.rarity}>{rarityLabels[item.rarity]} · {categoryLabels[definition.category]}</p>
      <dl className="save-details">
        {item.customName && <><dt>基礎物品</dt><dd>{definition.name}</dd></>}
        <dt>數量</dt><dd>{item.quantity} / {warehouseStackLimit(definition).toLocaleString('en-US')}</dd>
        <dt>來源時代</dt><dd>{gameCatalog.eras.get(definition.originEra)?.name}</dd>
        <dt>使用需求</dt><dd>{gameCatalog.eras.get(definition.requiredUseEra)?.name}</dd>
        <dt>交易資格（預留）</dt><dd>{definition.tradeable ? '可交易類型' : '不可交易類型'}</dd>
        {item.craftedBy && <><dt>製作者 ID</dt><dd>{item.craftedBy}</dd></>}
        {item.workmanship&&<><dt>工藝品相</dt><dd>{workmanshipLabels[item.workmanship.grade]}{item.workmanship.defect?' · '+effectLabels[item.workmanship.defect]+'瑕疵':''}</dd><dt>工藝調整後性能</dt><dd>{workmanshipStats(definition,item).map(e=>effectLabels[e.kind]+' '+e.value).join('、')}</dd></>}
        <dt>基礎效果</dt><dd>{'baseEffects' in definition && definition.baseEffects.length ? definition.baseEffects.map((effect) => effectLabels[effect.kind] + ' +' + effect.value).join('、') : '無'}</dd>
        <dt>附加效果</dt><dd>{item.effects.length ? item.effects.map((effect) => effectLabels[effect.kind] + ' +' + effect.value).join('、') : '無'}</dd>
      </dl>
      <details><summary>進階識別資訊（開發用）</summary><p className="muted">此 ID 用於區分個別物品或堆疊，不是密碼。</p><p className="item-id">{item.id}</p></details>
      {definition.category==='blueprint'?<p className="muted">可於倉庫或工坊學習此圖紙，學習會消耗一份圖紙並永久解鎖配方。</p>:<p className="muted">裝備與一般物品使用尚未開放；可交易物品可於商店出售。</p>}
    </div>
  );
}
