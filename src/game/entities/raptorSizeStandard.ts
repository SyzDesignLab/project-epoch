/** Batch00: the user's existing alert display is the immutable reference.
 * Authored atlas registration, not silhouette area / per-frame bounding boxes.
 * Legacy source-art ratios are fixed candidates pending visual sign-off. */
export const RAPTOR_SIZE_STANDARD={
 alertReferenceCell:256,alertWorld:68*256/192,
 basicWorld:68,combatPackedWorld:144,combatSquareWorld:68*256/192,
 packedCell:640,tailCanvas:960,
 footGroundRadiusFactor:.7,lockOffsetX:-8,lockAboveFoot:26,cardAboveFoot:79,
 healthY:-62,windupY:-73,lockSize:58,
} as const;
export type RaptorSizeFamily='basic'|'alert'|'combat-packed'|'combat-square'|'tail';
export function raptorWorldSize(family:RaptorSizeFamily):number{
 const s=RAPTOR_SIZE_STANDARD;
 switch(family){
  case 'basic':return s.basicWorld;
  case 'alert':return s.alertWorld;
  case 'combat-square':return s.combatSquareWorld;
  case 'combat-packed':return s.combatPackedWorld;
  case 'tail':return s.combatPackedWorld*s.tailCanvas/s.packedCell;
 }
}
export interface RaptorRegistration {size:number;footX:number;footY:number}
export function raptorRegistration(family:RaptorSizeFamily):RaptorRegistration{
 return {size:raptorWorldSize(family),footX:family==='basic'?.42:.5,
  footY:family==='basic'?186/192:family==='tail'?.62:248/256};
}
