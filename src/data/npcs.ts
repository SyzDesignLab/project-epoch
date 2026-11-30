import type {NpcDefinition} from '../core/model/dialogue';
export const npcDefinitions:readonly NpcDefinition[]=[
 {id:'npc.merchant',name:'朔',role:'旅人交易所商人',symbol:'朔',start:'welcome',nodes:{
  welcome:{text:'又見面了，旅人。森林不缺資源，缺的是懂得利用它們的人。',choices:[
   {id:'trade',text:'這裡如何交易？',next:'trade'},
   {id:'smith',text:'談談鍛造工藝。',next:'smith',condition:{kind:'smithing',minimum:100}},
   {id:'ancient',text:'你知道古文明嗎？',next:'ancient',condition:{kind:'era',era:'ancient'}},
   {id:'secret',text:'你似乎還有話想說……',next:'secret',hidden:true},
   {id:'leave',text:'下次再聊。',next:'end'}]},
  trade:{text:'將採集物或製成品交給我，就能換取錢幣。工藝越精良，通常越有價值。',choices:[{id:'trade_end',affinity:10,text:'我明白了。',next:'end'}]},
  smith:{text:'你已經掌握基本鍛造了。真正的工匠知道，材料與手藝各有極限。',choices:[{id:'smith_end',affinity:15,text:'謝謝你的提醒。',next:'end'}]},
  ancient:{text:'據說森林深處有比我們更古老的痕跡。別只相信眼前的年代。',choices:[{id:'ancient_end',affinity:20,text:'我會留意。',next:'end'}]},
  secret:{text:'我曾在一塊石片上見過會發光的文字。那不是我們的文字。這件事，先替我保密吧。',choices:[{id:'secret_end',text:'我會記住的。',next:'end'}]},
  end:{text:'路上小心，旅人。',choices:[]}
 }},
 {id:'npc.wanderer',name:'澪',role:'無名旅人',symbol:'澪',start:'welcome',nodes:{
  welcome:{text:'你也覺得奇怪嗎？這片森林，有時會傳來不屬於這個時代的聲音。',choices:[
   {id:'forest',text:'你聽到了什麼？',next:'forest'},
   {id:'shop',text:'你覺得我的店鋪如何？',next:'shop',condition:{kind:'appeal',minimum:3}},
   {id:'secret',text:'你剛才欲言又止。',next:'secret',hidden:true},
   {id:'leave',text:'先告辭了。',next:'end'}]},
  forest:{text:'像鐘聲，又像金屬摩擦。可是當我循聲而去，什麼也沒有。',choices:[{id:'forest_end',affinity:10,text:'或許有一天能找到答案。',next:'end'}]},
  shop:{text:'這裡讓人想停下腳步。也許下次，我會帶一段不同的故事來。',choices:[{id:'shop_end',affinity:15,text:'隨時歡迎你。',next:'end'}]},
  secret:{text:'那個聲音不是第一次出現。我記得一扇門，門上有一圈藍光……但我不記得自己從哪裡來。',choices:[{id:'secret_end',text:'我會陪你尋找答案。',next:'end'}]},
  end:{text:'願你找到自己想去的時代。',choices:[]}
 }}
];
export function findNpc(id:string){return npcDefinitions.find(n=>n.id===id);}
export function findNode(npc:NpcDefinition,id:string){return Object.hasOwn(npc.nodes,id)?npc.nodes[id]:undefined;}
