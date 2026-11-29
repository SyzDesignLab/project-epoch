export type PlayerId = `player.${string}`;
export type ItemDefinitionId = `item.${string}`;
export type ItemInstanceId = `instance.${string}`;
export type RecipeId = `recipe.${string}`;

export function hasIdPrefix(value: unknown, prefix: string): boolean {
  return typeof value === 'string' &&
    value.startsWith(prefix + '.') &&
    /^[a-z0-9][a-z0-9_-]{0,79}$/.test(value.slice(prefix.length + 1));
}
