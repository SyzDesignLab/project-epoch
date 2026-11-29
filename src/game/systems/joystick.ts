import type { Direction } from './movement';

export const JOYSTICK_DEAD_ZONE = 0.22;
export interface StickSample {
  readonly x: number;
  readonly y: number;
  readonly directions: readonly Direction[];
}

/** Input is displacement in units of the permitted stick travel radius. */
export function sampleJoystick(x: number, y: number): StickSample {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return { x: 0, y: 0, directions: [] };
  const length = Math.hypot(x, y);
  if (length < JOYSTICK_DEAD_ZONE) return { x: 0, y: 0, directions: [] };
  const scale = Math.max(1, length);
  const sector = (Math.round(Math.atan2(y, x) / (Math.PI / 4)) + 8) % 8;
  const sectors: readonly (readonly Direction[])[] = [
    ['right'], ['right', 'down'], ['down'], ['down', 'left'],
    ['left'], ['left', 'up'], ['up'], ['up', 'right'],
  ];
  return { x: x / scale, y: y / scale, directions: sectors[sector] ?? [] };
}
