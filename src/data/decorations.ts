import type {ItemDefinitionId} from '../core/model/ids';
export interface DecorationSpec {readonly width:number;readonly height:number;readonly comfort:number;readonly appeal:number;readonly style:string;readonly symbol:string}
export const decorationSpecs:Readonly<Partial<Record<ItemDefinitionId,DecorationSpec>>> = {
 'item.wood_table':{width:2,height:1,comfort:1,appeal:2,style:'原始自然',symbol:'▰'},
 'item.stone_stool':{width:1,height:1,comfort:2,appeal:1,style:'原始自然',symbol:'▣'},
 'item.fern_planter':{width:1,height:2,comfort:2,appeal:3,style:'原始自然',symbol:'✿'},
};
export const starterDecorations=['item.wood_table','item.stone_stool','item.fern_planter'] as const;
