export interface Health {
  readonly current: number;
  readonly max: number;
}

export function createHealth(max: number, current = max): Health {
  if (!Number.isSafeInteger(max) || max <= 0 || !Number.isSafeInteger(current) || current < 0 || current > max) {
    throw new Error('Invalid health');
  }
  return { current, max };
}

export function applyDamage(health: Health, amount: number): Health {
  if (!Number.isSafeInteger(amount) || amount < 0) throw new Error('Invalid damage');
  return createHealth(health.max, Math.max(0, health.current - amount));
}

export function isDefeated(health: Health): boolean { return health.current === 0; }
