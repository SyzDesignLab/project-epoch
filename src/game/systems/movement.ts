import { LEGACY_BOUNDS, type WorldBounds, type WorldPoint } from '../config/dimensions';
import { PLAYER_RADIUS, PLAYER_SPEED, WORLD_INSET, primitiveObstacles, type Obstacle } from '../config/primitiveTerrain';

export type Direction = 'up' | 'down' | 'left' | 'right';

export function directionVector(directions: ReadonlySet<Direction>): WorldPoint {
  const x = Number(directions.has('right')) - Number(directions.has('left'));
  const y = Number(directions.has('down')) - Number(directions.has('up'));
  const length = Math.hypot(x, y);
  return length ? { x: x / length, y: y / length } : { x: 0, y: 0 };
}

export function directionFromKey(key: string): Direction | undefined {
  switch (key.toLowerCase()) {
    case 'w': case 'arrowup': return 'up';
    case 's': case 'arrowdown': return 'down';
    case 'a': case 'arrowleft': return 'left';
    case 'd': case 'arrowright': return 'right';
    default: return undefined;
  }
}

export function isWalkable(point: WorldPoint, obstacles: readonly Obstacle[] = primitiveObstacles,bounds:WorldBounds=LEGACY_BOUNDS): boolean {
  const edge = WORLD_INSET + PLAYER_RADIUS;
  return Number.isFinite(point.x) && Number.isFinite(point.y) &&
    point.x >= edge && point.x <= bounds.width - edge &&
    point.y >= edge && point.y <= bounds.height - edge &&
    (!bounds.circle||Math.hypot(point.x-bounds.circle.center.x,point.y-bounds.circle.center.y)<=bounds.circle.radius-edge) &&
    obstacles.every((obstacle) =>
      Math.hypot(point.x - obstacle.x, point.y - obstacle.y) >= obstacle.radius + PLAYER_RADIUS);
}

/** Bounded time steps and axis-separated collision allow sliding without crossing obstacles. */
export function movePlayer(position: WorldPoint, directions: ReadonlySet<Direction>, deltaMs: number, speed = PLAYER_SPEED, obstacles: readonly Obstacle[] = primitiveObstacles,bounds:WorldBounds=LEGACY_BOUNDS): WorldPoint {
  if (!Number.isFinite(deltaMs) || deltaMs <= 0) return position;
  const vector = directionVector(directions);
  if (!vector.x && !vector.y) return position;
  const distance = speed * Math.min(deltaMs, 100) / 1000;
  return moveWithCollision(position, vector, distance, obstacles,bounds);
}

/** Shared collision for actors with the preview player radius. */
export function moveWithCollision(position: WorldPoint, vector: WorldPoint, distance: number, obstacles: readonly Obstacle[] = primitiveObstacles,bounds:WorldBounds=LEGACY_BOUNDS): WorldPoint {
  if (!Number.isFinite(distance) || distance <= 0 || !Number.isFinite(vector.x) || !Number.isFinite(vector.y)) return position;
  const steps = Math.max(1, Math.ceil(distance / 4));
  const edge = WORLD_INSET + PLAYER_RADIUS;
  let current = position;
  for (let i = 0; i < steps; i++) {
    const x = Math.max(edge, Math.min(bounds.width - edge, current.x + vector.x * distance / steps));
    const y = Math.max(edge, Math.min(bounds.height - edge, current.y + vector.y * distance / steps));
    const horizontal = { x, y: current.y };
    if (isWalkable(horizontal, obstacles,bounds)) current = horizontal;
    const vertical = { x: current.x, y };
    if (isWalkable(vertical, obstacles,bounds)) current = vertical;
  }
  return current;
}
