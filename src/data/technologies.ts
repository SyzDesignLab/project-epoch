import type {TechnologyDefinition,ResearchTrack} from '../core/model/technology';
export const researchTracks:readonly {id:ResearchTrack;name:string}[]=[{id:'craft',name:'工藝技術'},{id:'survival',name:'生存技術'},{id:'society',name:'聚落經營'},{id:'gateway',name:'文明突破'}];
export const technologies:readonly TechnologyDefinition[]=[
 {id:'tech.stonecraft',name:'石器工藝',description:'整理石器製造的基礎知識。',track:'craft',era:'primitive',prerequisites:[],materials:[{definitionId:'item.stone',quantity:3},{definitionId:'item.wood',quantity:2}],recipe:'recipe.stone_blade'},
 {id:'tech.fire',name:'火種利用',description:'掌握火種保存與食物加工的原理。',track:'survival',era:'primitive',prerequisites:[],materials:[{definitionId:'item.wood',quantity:2},{definitionId:'item.fiber',quantity:2}],recipe:'recipe.roasted_meat'},
 {id:'tech.settlement',name:'聚落發展',description:'建立讓旅人願意停留的生活空間。',track:'society',era:'primitive',prerequisites:[],materials:[{definitionId:'item.wood',quantity:3}],appeal:3},
 {id:'tech.metallurgy',name:'冶煉先驅',description:'研究礦石與高溫加工的可能性。',track:'craft',era:'primitive',prerequisites:['tech.stonecraft'],materials:[{definitionId:'item.flint',quantity:2},{definitionId:'item.bone',quantity:2}],smithingXp:100},
 {id:'tech.agriculture',name:'農耕雛形',description:'研究土壤與植物的生長規律。',track:'survival',era:'primitive',prerequisites:['tech.fire'],materials:[{definitionId:'item.clay',quantity:3},{definitionId:'item.berries',quantity:2}]},
 {id:'tech.exchange',name:'商業交流',description:'建立聚落之間的交易秩序。',track:'society',era:'primitive',prerequisites:['tech.settlement'],materials:[],currency:10,quest:'quest.merchant_supplies'},
 {id:'tech.ancient_gateway',name:'文明曙光',description:'匯聚三條研究路線，開啟古文明的旅程資格。',track:'gateway',era:'primitive',prerequisites:['tech.metallurgy','tech.agriculture','tech.exchange'],materials:[{definitionId:'item.stone',quantity:5},{definitionId:'item.wood',quantity:5}],unlockEra:'ancient'}
];
export function findTechnology(id:string){return technologies.find(t=>t.id===id);}
