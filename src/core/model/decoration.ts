import type {ItemInstance} from './item';
export const rotations=[0,90,180,270] as const;
export type Rotation=typeof rotations[number];
export interface Position {readonly x:number;readonly y:number;readonly rotation:Rotation}
export interface PlacedDecoration extends Position {readonly item:ItemInstance}
