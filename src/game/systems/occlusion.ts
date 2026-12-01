import type {WorldPoint} from '../config/dimensions';
/** Fade only foreground art intersecting the player silhouette; collision stays in movement. */
export function occlusionAlpha(player:WorldPoint,footY:number,bounds:{x:number;y:number;width:number;height:number}){
 const r=17;
 return player.y<footY&&player.x+r>bounds.x&&player.x-r<bounds.x+bounds.width&&player.y+r>bounds.y&&player.y-r<bounds.y+bounds.height ? .28 : 1;
}
