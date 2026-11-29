export const PLAYER_RADIUS = 17;
export { BASE_RUN_SPEED as PLAYER_SPEED } from '../../core/progression/mastery';
export const WORLD_INSET = 8;

export interface Obstacle { readonly x:number; readonly y:number; readonly radius:number }

export const primitiveObstacles = [
  { x: 125, y: 110, radius: 44 },
  { x: 780, y: 125, radius: 50 },
  { x: 200, y: 405, radius: 38 },
  { x: 825, y: 420, radius: 48 },
] as const;
