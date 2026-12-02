import {ItemIcon} from '../../../components/ui/ItemIcon';
import type {ItemDefinition,Rarity} from '../../../core/model/item';
import {scanSample} from '../../../core/biosafety/edenEye';
import {gameCatalog} from '../../../data/catalog';
import {describeItem} from '../../../data/itemDescriptions';
import {EdenScanReadout} from '../../explore/components/EdenScanReadout';
import {categoryIcons,categoryLabels,rarityLabels} from '../logic/presentation';
export interface ItemScanProps{definition:ItemDefinition;quantity:number;rarity:Rarity;name?:string}
export function ItemScanCard({definition,quantity,rarity,name}:ItemScanProps){
 return <section className="item-scan-card" aria-label="伊甸之眼物品介紹">
  <EdenScanReadout sampleId={definition.id} name={(name??definition.name)+' ×'+quantity} meta={rarityLabels[rarity]+' · '+categoryLabels[definition.category]+' · '+(gameCatalog.eras.get(definition.originEra)?.name??'未知')} scan={scanSample(definition.id)} icon={<ItemIcon id={definition.id} fallback={categoryIcons[definition.category]} size={48}/>}/>
  <div className="item-scan-description"><b>物品介紹 / SPECIMEN NOTES</b><p>{describeItem(definition.id)}</p></div>
 </section>;
}
