import { CRETACEOUS_DIAMETER } from '../config/dimensions';
/** Ground-contact Y orders world art independently of the camera and player.
 * Reserve layers 0–2 for ground/resources and 8+ for airborne EVE/feedback. */
export function worldFootDepth(footY:number):number{
 const y=Number.isFinite(footY)?Math.max(0,Math.min(CRETACEOUS_DIAMETER,footY)):0;
 return 3+4*y/CRETACEOUS_DIAMETER;
}
