import type { PlayableEra } from '../../core/civilization/operations';
import {resourceYield} from './resourceYield';
import type { ResourceNode } from '../../data/resourceNodes';
import { generatePrimitiveMap, generateCircularMap, type PrimitiveMap } from './primitiveMap';

const ancientResources: readonly Pick<ResourceNode,'itemId'|'quantity'|'label'|'kind'>[] = [
  {itemId:'item.stone',quantity:5,label:'遺跡石材',kind:'stone'},
  {itemId:'item.stone',quantity:4,label:'遺跡石材',kind:'stone'},
  {itemId:'item.clay',quantity:5,label:'陶土堆',kind:'clay'},
  {itemId:'item.clay',quantity:4,label:'陶土堆',kind:'clay'},
  {itemId:'item.flint',quantity:3,label:'燧石',kind:'flint'},
  {itemId:'item.flint',quantity:2,label:'燧石',kind:'flint'},
  {itemId:'item.wood',quantity:3,label:'殘存木料',kind:'wood'},
  {itemId:'item.fiber',quantity:3,label:'植物纖維',kind:'fiber'},
  {itemId:'item.berries',quantity:2,label:'遠骨漿果',kind:'berries'},
];
export function mapEra(map: PrimitiveMap): PlayableEra { return map.era ?? 'primitive'; }
export function generateEraMap(era: PlayableEra, seed: number): PrimitiveMap {
  if (era==='primitive') return generateCircularMap(seed);
  if (era!=='ancient'||!Number.isInteger(seed)||seed<0||seed>0xffffffff) throw new Error('Invalid era or map seed');
  const base=generatePrimitiveMap((seed ^ 0xa4c19327)>>>0);
  return { ...base, seed, era,
    resources:base.resources.slice(0,ancientResources.length).map((node,index)=>({...node,...ancientResources[index]!,id:`resource.ancient_${index+1}` as const,quantity:resourceYield(seed,index,ancientResources[index]!.quantity)})),
    enemy:{...base.enemy,id:'enemy.ancient_guardian',species:'guardian',name:'遺跡守衛',level:2,maxHealth:40,attack:5,defense:1,patrolSpeed:55,chaseSpeed:100},
  };
}
