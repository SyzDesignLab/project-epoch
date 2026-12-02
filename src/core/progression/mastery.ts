export const MASTERY_MAX = 100;
export const masteryKeys = ['running', 'attackSpeed', 'attackPower', 'dodge'] as const;
export type MasteryKey = typeof masteryKeys[number];
export type Mastery = Readonly<Record<MasteryKey, number>>;
export const emptyMastery: Mastery = { running: 0, attackSpeed: 0, attackPower: 0, dodge: 0 };
export const masteryCaps: Mastery = { running: 0.25, attackSpeed: 0.25, attackPower: 0.4, dodge: 0.2 };
export const BASE_RUN_SPEED = 90;
export const BASE_ATTACK_INTERVAL = 650;
export const BASE_DODGE_COOLDOWN = 1500;
export const BASE_DODGE_SPEED = 425;
export const DODGE_DURATION = 200;

export function validMastery(value: unknown): boolean {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  const keys = masteryKeys.filter(key => key !== 'dodge' || Object.prototype.hasOwnProperty.call(record, key));
  return Object.keys(record).length === keys.length && keys.every(key => {
    const n = record[key];
    return typeof n === 'number' && Number.isSafeInteger(n) && n >= 0 && n <= MASTERY_MAX;
  });
}
/** Older schema-2 saves have only the first three mastery keys. */
export function normalizeMastery(value: Partial<Mastery> | undefined): Mastery {
  return { ...emptyMastery, ...value };
}
export function trainMastery(value: Mastery, key: MasteryKey, points: number): Mastery {
  if (!Number.isSafeInteger(points) || points < 0) throw new Error('Invalid mastery points');
  return { ...value, [key]: Math.min(MASTERY_MAX, value[key] + points) };
}
export function mergeMastery(saved: Mastery, earned: Mastery): Mastery {
  return { running: Math.max(saved.running, earned.running), attackSpeed: Math.max(saved.attackSpeed, earned.attackSpeed), attackPower: Math.max(saved.attackPower, earned.attackPower), dodge: Math.max(saved.dodge, earned.dodge) };
}
export function masteryBonus(value: Mastery, key: MasteryKey): number {
  return Math.max(0, Math.min(MASTERY_MAX, value[key])) / MASTERY_MAX * masteryCaps[key];
}
export function effectiveDodge(mastery: Mastery) {
  return { cooldown: BASE_DODGE_COOLDOWN * (1 - masteryBonus(mastery, 'dodge')),
    speed: BASE_DODGE_SPEED * (1 + masteryBonus(mastery, 'dodge') / 2) };
}
export function effectiveStats(baseAttack: number, mastery: Mastery) {
  return { speed: BASE_RUN_SPEED * (1 + masteryBonus(mastery, 'running')),
    attackInterval: BASE_ATTACK_INTERVAL / (1 + masteryBonus(mastery, 'attackSpeed')),
    attack: Math.floor(baseAttack * (1 + masteryBonus(mastery, 'attackPower'))) };
}

/** Five practice units per whole skill point; partial units survive settlement. */
export const MASTERY_PRACTICE_COST=5;
export function validMasteryPractice(value:unknown):boolean{
 return validMastery(value)&&masteryKeys.every(k=>(value as Mastery)[k]<MASTERY_PRACTICE_COST)&&Object.keys(value as object).length===masteryKeys.length;
}
export function earnPractice(mastery:Mastery,practice:Mastery,key:MasteryKey,units:number){
 if(!Number.isSafeInteger(units)||units<0)throw new Error('Invalid practice units');
 const total=practice[key]+units;
 const next=trainMastery(mastery,key,Math.floor(total/MASTERY_PRACTICE_COST));
 return {mastery:next,practice:{...practice,[key]:next[key]===MASTERY_MAX?0:total%MASTERY_PRACTICE_COST}};
}
export function mergeMasteryPractice(saved:Mastery,savedPractice:Mastery,earned:Mastery,earnedPractice:Mastery):Mastery{
 const result={...emptyMastery};
 for(const k of masteryKeys)result[k]=Math.max(saved[k],earned[k])===MASTERY_MAX?0:saved[k]>earned[k]?savedPractice[k]:earned[k]>saved[k]?earnedPractice[k]:Math.max(savedPractice[k],earnedPractice[k]);
 return result;
}
