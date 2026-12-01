import type {ItemDefinition} from '../model/item';
export const WAREHOUSE_STACK_LIMIT=99_990_000;
/** Preserve independent equipment, decoration and blueprint instances. */
export function warehouseStackLimit(definition:ItemDefinition):number {
 return definition.maxStack>1?WAREHOUSE_STACK_LIMIT:1;
}
