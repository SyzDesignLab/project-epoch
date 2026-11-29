export const MASTERY_MAX = 100;
export const masteryKeys = ['running', 'attackSpeed', 'attackPower'] as const;
export type MasteryKey = typeof masteryKeys[number];
export type Mastery = Readonly<Record<MasteryKey, number>>;
export const emptyMastery: Mastery = { running: 0, attackSpeed: 0, attackPower: 0 };
export const masteryCaps: Mastery = { running: 0.25, attackSpeed: 0.25, attackPower: 0.4 };
export const BASE_RUN_SPEED = 135;
export const BASE_ATTACK_INTERVAL = 650;

export function validMastery(value: unknown): value is Mastery {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  return Object.keys(record).length === masteryKeys.length && masteryKeys.every((key) => {
    const n = record[key];
    return typeof n === 'number' && Number.isSafeInteger(n) && n >= 0 && n <= MASTERY_MAX;
  });
}
export function trainMastery(value: Mastery, key: MasteryKey, points: number): Mastery {
  if (!Number.isSafeInteger(points) || points < 0) throw new Error('Invalid mastery points');
  return { ...value, [key]: Math.min(MASTERY_MAX, value[key] + points) };
}
export function mergeMastery(saved: Mastery, earned: Mastery): Mastery {
  return { running: Math.max(saved.running, earned.running), attackSpeed: Math.max(saved.attackSpeed, earned.attackSpeed), attackPower: Math.max(saved.attackPower, earned.attackPower) };
}
export function masteryBonus(value: Mastery, key: MasteryKey): number {
  return Math.max(0, Math.min(MASTERY_MAX, value[key])) / MASTERY_MAX * masteryCaps[key];
}
export function effectiveStats(baseAttack: number, mastery: Mastery) {
  return { speed: BASE_RUN_SPEED * (1 + masteryBonus(mastery, 'running')),
    attackInterval: BASE_ATTACK_INTERVAL / (1 + masteryBonus(mastery, 'attackSpeed')),
    attack: Math.floor(baseAttack * (1 + masteryBonus(mastery, 'attackPower'))) };
}
