import type { EraDefinition } from '../core/model/civilization';

/** Proposed era labels, not a mandatory linear progression. */
export const eraDefinitions: readonly EraDefinition[] = [
  { id: 'primitive', name: '原始時代' },
  { id: 'ancient', name: '古文明時代' },
  { id: 'steam', name: '蒸氣時代' },
  { id: 'modern', name: '現代文明' },
  { id: 'cyber', name: '賽博時代' },
  { id: 'stellar', name: '星際時代' },
];
