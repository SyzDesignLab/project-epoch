export const eraIds = [
  'primitive', 'ancient', 'steam', 'modern', 'cyber', 'stellar',
] as const;

export type EraId = (typeof eraIds)[number];

export interface EraDefinition {
  readonly id: EraId;
  readonly name: string;
}

export interface CivilizationProgress {
  readonly currentEra: EraId;
  readonly unlockedEraIds: readonly EraId[];
}

export function isEraId(value: unknown): value is EraId {
  return eraIds.some((id) => id === value);
}
