/** Capacity presets only; acquisition and equipment UI are deliberately not exposed. */
export const backpackCapacities={basic:24,expanded:36,advanced:48} as const;
export type BackpackTier=keyof typeof backpackCapacities;
export function validBackpackTier(value:unknown):value is BackpackTier{
 return typeof value==='string'&&Object.prototype.hasOwnProperty.call(backpackCapacities,value);
}
export function backpackCapacity(tier:BackpackTier='basic'):number{return backpackCapacities[tier];}
