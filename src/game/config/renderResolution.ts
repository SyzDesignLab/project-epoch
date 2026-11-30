import { WORLD_WIDTH, WORLD_HEIGHT } from './dimensions';
/** Fixed bounded 2x backing buffer, separate from world/gameplay units. */
export const RENDER_SCALE = 2;
export const RENDER_WIDTH = WORLD_WIDTH * RENDER_SCALE;
export const RENDER_HEIGHT = WORLD_HEIGHT * RENDER_SCALE;
export const TEXT_RESOLUTION = RENDER_SCALE;
