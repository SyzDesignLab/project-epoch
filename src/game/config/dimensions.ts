export const WORLD_WIDTH = 960;
export const WORLD_HEIGHT = 540;
export const GRID_SIZE = 60;
export const SPAWN_POINT = { x: WORLD_WIDTH / 2, y: WORLD_HEIGHT / 2 } as const;

export interface WorldPoint { readonly x: number; readonly y: number }

export function toWorldPoint(x: number, y: number): WorldPoint {
  return {
    x: Math.round(Math.max(0, Math.min(WORLD_WIDTH, x))),
    y: Math.round(Math.max(0, Math.min(WORLD_HEIGHT, y))),
  };
}
