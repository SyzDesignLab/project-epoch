import type {QuestDefinition} from '../core/model/quest';
export const questDefinitions:readonly QuestDefinition[]=[
 {id:'quest.merchant_supplies',npcId:'npc.merchant',title:'旅人的第一筆訂單',description:'朔需要五顆石頭，並想看看你親手製造的石刀。',afterChoice:'trade_end',requirements:[{itemId:'item.stone',quantity:5,consume:true},{itemId:'item.stone_blade',quantity:1,crafted:true}],reward:{currency:20,item:{definitionId:'item.resin',quantity:2,rarity:'uncommon'}}},
 {id:'quest.wanderer_echo',npcId:'npc.wanderer',title:'森林深處的迴響',description:'澪請你帶回兩份恐龍骨，或許能從這些遺物中找到線索。',afterChoice:'secret_end',hidden:true,requirements:[{itemId:'item.bone',quantity:2,consume:true}],reward:{currency:30,blueprint:'recipe.bone_blade'}}
];
export function findQuest(id:string){return questDefinitions.find(q=>q.id===id);}
