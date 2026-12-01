export const WORLD_WIDTH = 960;
export const WORLD_HEIGHT = 540;
export const GRID_SIZE = 60;
export const SPAWN_POINT = { x: WORLD_WIDTH / 2, y: WORLD_HEIGHT / 2 } as const;

export interface WorldPoint { readonly x: number; readonly y: number }

export function toWorldPoint(x: number, y: number, bounds:WorldBounds=LEGACY_BOUNDS): WorldPoint {
  return {
    x: Math.round(Math.max(0, Math.min(bounds.width, x))),
    y: Math.round(Math.max(0, Math.min(bounds.height, y))),
  };
}

export interface WorldBounds {readonly width:number;readonly height:number;readonly circle?:{readonly center:WorldPoint;readonly radius:number}}
export const LEGACY_BOUNDS:WorldBounds={width:WORLD_WIDTH,height:WORLD_HEIGHT};
export const CRETACEOUS_DIAMETER=3600;
export const CRETACEOUS_BOUNDS:WorldBounds={width:CRETACEOUS_DIAMETER,height:CRETACEOUS_DIAMETER,circle:{center:{x:1800,y:1800},radius:1800}};
