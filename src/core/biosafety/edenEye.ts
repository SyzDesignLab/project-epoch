/** EDEN EYE — fictional cross-era biosafety rules, not real biological measurements. */
export type SafetyClass='0'|'1'|'2'|'3'|'4'|'X';
export const safetyRules:Record<SafetyClass,string>={'0':'允許跨紀元回收','1':'需基礎消毒','2':'需密封保存','3':'需特殊容器及許可','4':'禁止傳輸','X':'無法辨識／未知時序異常'};
export interface TransferEvidence{readonly disinfected?:boolean;readonly sealed?:boolean;readonly specialContainer?:boolean;readonly permit?:boolean}
export function transferAuthorized(level:SafetyClass,evidence:TransferEvidence={}):boolean{
 switch(level){
  case '0':return true;
  case '1':return evidence.disinfected===true;
  case '2':return evidence.sealed===true;
  case '3':return evidence.specialContainer===true&&evidence.permit===true;
  default:return false;
 }
}
// Temporary allowlist of existing preview expedition loot; no canonical species risk is assigned.
// Future items are denied by default until the research catalogue is populated.
const previewSamples=new Set(['item.wood','item.stone','item.bone','item.fiber','item.dinosaur_meat','item.flint','item.clay','item.berries','item.fern_shoot']);
export function scanSample(id:string){
 const level:SafetyClass=previewSamples.has(id)?'0':'X';
 return {level,authorized:transferAuthorized(level),rule:safetyRules[level],provisional:true};
}
